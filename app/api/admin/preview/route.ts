import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { handle, readJson, ok } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { sanitizeArticle } from '@/lib/sanitize';

export const runtime = 'nodejs';

/** Cleans the editor's HTML exactly as saving would, so Preview shows what the public page will show. */
export const POST = handle(async (req: NextRequest) => {
  await requireAdmin();
  const { content } = await readJson(req, z.object({ content: z.string().max(400_000) }), 600 * 1024);
  return ok({ html: sanitizeArticle(content) });
});
