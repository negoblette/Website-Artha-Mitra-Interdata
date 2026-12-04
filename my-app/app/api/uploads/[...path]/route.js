import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const runtime = 'nodejs';

const uploadsDir = path.join(process.cwd(), 'data', 'uploads');

const MIME_TYPES = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

export async function GET(request, { params }) {
  const { path: filePath } = await params;
  const fileName = Array.isArray(filePath) ? filePath.join('/') : filePath;

  // Prevent path traversal
  if (fileName.includes('..') || fileName.includes('\\')) {
    return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
  }

  const fullPath = path.join(uploadsDir, fileName);

  // Ensure resolved path is still inside uploadsDir (pakai pemisah folder, bukan sekadar awalan string)
  const resolved = path.resolve(fullPath);
  const resolvedUploads = path.resolve(uploadsDir) + path.sep;
  if (!resolved.startsWith(resolvedUploads)) {
    return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
  }

  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const ext = path.extname(fileName).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  const fileBuffer = fs.readFileSync(fullPath);

  return new NextResponse(fileBuffer, {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      // File upload hanya gambar: bila dibuka langsung, tidak boleh menjalankan script apa pun (mis. SVG).
      'Content-Security-Policy': "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox",
      ...(ext === '.svg' ? { 'Content-Disposition': 'attachment' } : {}),
    },
  });
}
