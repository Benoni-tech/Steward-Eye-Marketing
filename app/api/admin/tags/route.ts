import { handle, ok } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { store } from '@/lib/db';

export const runtime = 'nodejs';

/** Tags in use, most used first (for "Choose from the most used tags"), plus focus keywords already used. */
export const GET = handle(async () => {
  await requireAdmin();
  const posts = await (await store()).list('posts', { limit: 1000 });
  const n = new Map<string, { name: string; count: number }>();
  const used: { id: string; keyword: string }[] = [];
  for (const p of posts) {
    for (const t of (Array.isArray(p.tags) ? p.tags : []) as string[]) {
      const k = t.toLowerCase(), v = n.get(k);
      n.set(k, { name: v?.name || t, count: (v?.count || 0) + 1 });
    }
    const kw = String((p.seo as { focusKeyword?: string } | undefined)?.focusKeyword || '').split(',')[0].trim();
    if (kw) used.push({ id: p.id, keyword: kw });
  }
  return ok({ tags: [...n.values()].sort((a, b) => b.count - a.count).slice(0, 60), keywords: used });
});
