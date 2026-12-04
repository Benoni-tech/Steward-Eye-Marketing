import type { NextRequest } from 'next/server';
import { handle, ok } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { store } from '@/lib/db';

export const runtime = 'nodejs';

export const GET = handle(async (_req: NextRequest) => {
  await requireAdmin();
  const db = await store();
  const leads = await db.list('leads', { orderBy: ['createdAt', 'desc'], limit: 500 });
  return ok({ leads });
});
