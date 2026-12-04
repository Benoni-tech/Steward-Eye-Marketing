import type { NextRequest } from 'next/server';
import { handle, readJson, ok, clientIp } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';
import { trackSchema } from '@/lib/validation';
import { record } from '@/lib/analytics';

export const runtime = 'nodejs';

/** Public: anonymous page views, time on page, button clicks and health check results. */
export const POST = handle(async (req: NextRequest) => {
  rateLimit('track:' + clientIp(req), 90, 60_000);
  const e = await readJson(req, trackSchema, 4 * 1024);
  await record(req, e);
  return ok({ ok: true }, 202);
});
