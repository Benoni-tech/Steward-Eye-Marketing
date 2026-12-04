import type { NextRequest } from 'next/server';
import { handle, readJson, ok, clientIp } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';
import { toolLeadSchema } from '@/lib/validation';
import { store } from '@/lib/db';
import { sendSms } from '@/lib/sms';
import { env } from '@/lib/env';

export const runtime = 'nodejs';

const TOOL_NAMES: Record<string, { source: string; topic: string; ask: string }> = {
  'content-ideas': { source: 'Free tool: Content ideas', topic: 'Social media', ask: 'Wants the 30-day content plan on WhatsApp' },
};

/** Public: a free tool asks for name and WhatsApp number before sending something. Saved as a lead. */
export const POST = handle(async (req: NextRequest) => {
  rateLimit('lead:' + clientIp(req), 5, 60 * 60_000);
  const b = await readJson(req, toolLeadSchema, 8 * 1024);

  // bots fill hidden fields and submit instantly; answer "ok" so they learn nothing
  if (b.website || (b.startedAt && Date.now() - b.startedAt < 3000)) return ok({ ok: true });

  const t = TOOL_NAMES[b.tool];
  const d = b.details || {};
  const note = [t.ask, d.industry, d.city, d.goal && `goal: ${d.goal}`, d.posts].filter(Boolean).join(', ');
  const db = await store();

  // the same number asking again within a day doesn't make a second lead
  const now = Date.now();
  const recent = await db.list('leads', { where: [['phone', '==', b.phone]], limit: 20 });
  if (recent.some((l) => l.source === t.source && Number(l.createdAt) > now - 86_400_000)) return ok({ ok: true });

  await db.add('leads', {
    name: b.name, phone: b.phone, business: '', topic: t.topic, source: t.source,
    stage: 'new', note, value: 0, consent: true, consentAt: now, createdAt: now, updatedAt: now,
  });
  void sendSms(env().SMS_ADMIN_PHONE, `New lead from ${t.source}: ${b.name}, ${b.phone}. ${note}.`);
  return ok({ ok: true }, 201);
});
