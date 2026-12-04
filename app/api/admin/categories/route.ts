import type { NextRequest } from 'next/server';
import { handle, readJson, ok, fail } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { categorySchema } from '@/lib/validation';
import { store } from '@/lib/db';

export const runtime = 'nodejs';
const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
const STARTERS = ['Getting customers', 'Social media', 'Websites', 'Ads', 'Branding', 'Business tips'];

/** Categories with how many posts use each. The first visit creates a starter set. */
export const GET = handle(async () => {
  await requireAdmin();
  const db = await store();
  let cats = await db.list('categories', { orderBy: ['name', 'asc'], limit: 200 });
  if (!cats.length) {
    for (const name of STARTERS) await db.set('categories', slugify(name), { name, description: '', createdAt: Date.now() });
    cats = await db.list('categories', { orderBy: ['name', 'asc'], limit: 200 });
  }
  const posts = await db.list('posts', { limit: 1000 });
  const n: Record<string, number> = {};
  for (const p of posts) if (p.categoryId) n[String(p.categoryId)] = (n[String(p.categoryId)] || 0) + 1;
  return ok({ categories: cats.map((c) => ({ id: c.id, name: c.name, count: n[c.id] || 0 })) });
});

export const POST = handle(async (req: NextRequest) => {
  await requireAdmin();
  const { name, slug } = await readJson(req, categorySchema, 1024);
  const id = slug || slugify(name);
  if (!id) return fail('Use letters or numbers in the name.', 400, { field: 'name' });
  const db = await store();
  if (!(await db.createOnce('categories', id, { name, description: '', createdAt: Date.now() }))) return fail('That category already exists.', 409, { field: 'name' });
  return ok({ category: { id, name, count: 0 } }, 201);
});
