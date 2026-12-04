import { NextResponse } from 'next/server';
import { SESSION_COOKIE, verifyAdminSessionToken } from '@/lib/adminAuth';
import { rejectInvalidAdminHost } from '@/lib/adminHost';
import { getContent, updateContent, backupContent, purgeOldBackups } from '@/lib/content';
import { validateContentPayload } from '@/lib/contentValidation';
import { checkRateLimit } from '@/lib/rateLimit';
import { readJsonWithLimit } from '@/lib/requestLimits';
import { logContentUpdate, logRateLimitHit, logApiError } from '@/lib/auditLogger';
import { revalidateSite } from '@/lib/revalidateSite';

export const runtime = 'nodejs';

// Satu brand jauh di bawah 16 KB; batas ini mencegah body raksasa.
const MAX_BODY_BYTES = 16 * 1024;

const text = (value) => (typeof value === 'string' ? value.trim() : '');

// Ambil hanya field yang dipakai brand; field lain dibuang.
function normalizeBrand(input) {
  const solutions = Array.isArray(input?.solutions)
    ? input.solutions
        .map((sol) => ({ name: text(sol?.name), slug: text(sol?.slug) }))
        .filter((sol) => sol.name && sol.slug)
    : [];

  return {
    name: text(input?.name),
    slug: text(input?.slug),
    logo: text(input?.logo),
    website: text(input?.website),
    description: text(input?.description),
    solutions,
  };
}

async function isAdmin(request) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  return Boolean(await verifyAdminSessionToken(token, request));
}

export async function GET() {
  try {
    const products = getContent('products');
    return NextResponse.json({ success: true, brands: products.brands || [] });
  } catch (error) {
    console.error('Error reading Brands:', error);
    return NextResponse.json({ error: 'Failed to read brands' }, { status: 500 });
  }
}

export async function POST(request) {
  const invalidHost = rejectInvalidAdminHost(request);
  if (invalidHost) return invalidHost;

  if (!(await isAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const rateLimit = await checkRateLimit(request, 'admin_brand_create', {
    limit: 20,
    windowSeconds: 10 * 60,
    lockoutSeconds: 10 * 60,
  });
  if (!rateLimit.allowed) {
    await logRateLimitHit('/api/brands', request);
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfter) } }
    );
  }

  const parsed = await readJsonWithLimit(request, MAX_BODY_BYTES);
  if (!parsed.ok) return parsed.response;

  const brand = normalizeBrand(parsed.body);

  if (!brand.name || !brand.slug) {
    return NextResponse.json({ error: 'Name & Slug are required' }, { status: 400 });
  }

  // next/image hanya mengizinkan gambar lokal / arthamitra.co.id; logo domain lain membuat halaman Products error.
  if (brand.logo && !brand.logo.startsWith('/')) {
    return NextResponse.json({ error: 'Logo must be an internal image path' }, { status: 400 });
  }

  let products;
  try {
    products = getContent('products');
  } catch (err) {
    await logApiError('/api/brands', 500, err?.message, request);
    return NextResponse.json({ error: 'Failed to read brands' }, { status: 500 });
  }

  const brands = Array.isArray(products.brands) ? products.brands : [];
  const duplicate = brands.some(
    (b) => b?.slug === brand.slug || String(b?.name || '').toLowerCase() === brand.name.toLowerCase()
  );
  if (duplicate) {
    return NextResponse.json({ error: 'Brand with this name or slug already exists' }, { status: 400 });
  }

  const updated = { ...products, brands: [...brands, brand] };

  // Validasi yang sama dengan tombol Save di admin (PUT /api/content).
  const validation = validateContentPayload('products', updated);
  if (!validation.ok) {
    return NextResponse.json({ error: 'Invalid brand data', details: validation.errors }, { status: 400 });
  }

  try {
    backupContent('products');
    purgeOldBackups('products');
  } catch {
    // Backup gagal tidak menghentikan penyimpanan (sama seperti /api/content).
  }

  try {
    updateContent('products', updated);
  } catch (err) {
    await logApiError('/api/brands', 500, err?.message, request);
    return NextResponse.json({ error: 'Failed to add brand' }, { status: 500 });
  }

  await logContentUpdate('products', 'admin', request);
  revalidateSite();

  return NextResponse.json({ success: true, message: 'Brand added successfully', brands: updated.brands });
}