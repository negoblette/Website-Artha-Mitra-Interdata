import { revalidatePath } from 'next/cache';
import { clearResolutionCache } from '@/lib/referenceResolver';

/**
 * Refresh every cached public page after a content change.
 *
 * Pages are cached for up to 60 seconds (`export const revalidate = 60`). Content files are
 * cross-referenced (the homepage pulls items from solution.json / products.json / insight.json,
 * and the navbar/footer come from global.json), so a save in one file can change several pages.
 * Revalidating the root layout refreshes all of them at once, and clearing the reference cache
 * makes sure the homepage does not keep serving resolved items from before the save.
 */
export function revalidateSite() {
  try {
    clearResolutionCache();
  } catch {}
  try {
    revalidatePath('/', 'layout');
  } catch {}
}
