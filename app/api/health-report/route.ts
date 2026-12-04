import type { NextRequest } from 'next/server';
import { handle, readJson, ok, clientIp } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';
import { healthReportSchema } from '@/lib/validation';
import { scoreHealth, HEALTH_PLAN } from '@/lib/health';
import { store } from '@/lib/db';
import { sendSms } from '@/lib/sms';
import { env } from '@/lib/env';

export const runtime = 'nodejs';

/** Public: "Send my plan" at the end of the health check. Scored here, saved as a lead with the full report. */
export const POST = handle(async (req: NextRequest) => {
  rateLimit('health:' + clientIp(req), 5, 60 * 60_000);
  const b = await readJson(req, healthReportSchema, 8 * 1024);
  if (b.website || (b.startedAt && Date.now() - b.startedAt < 3000)) return ok({ ok: true }); // bots

  const r = scoreHealth(b.answers);
  const plan = {
    goal: b.plan.goal !== undefined ? HEALTH_PLAN.goal[b.plan.goal] : '',
    budget: b.plan.budget !== undefined ? HEALTH_PLAN.budget[b.plan.budget] : '',
    when: b.plan.when !== undefined ? HEALTH_PLAN.when[b.plan.when] : '',
  };
  const firstLeak = r.leaks[0]?.area || '';
  const note = [
    `Health check: ${r.score}/100 on ${r.answered} questions.`,
    r.leaks.length ? `Leaks: ${r.leaks.map((l) => `${l.area} ${l.pct}%`).join(', ')}.` : 'No leaks.',
    plan.goal && `Wants: ${plan.goal}.`, plan.budget && `Budget: ${plan.budget}.`, plan.when && `Start: ${plan.when}.`,
  ].filter(Boolean).join(' ');

  const db = await store();
  const now = Date.now();
  // the same number sending again within a day updates their report instead of making a new lead
  const recent = await db.list('leads', { where: [['phone', '==', b.phone]], limit: 20 });
  const same = recent.find((l) => l.source === 'Health check' && Number(l.createdAt) > now - 86_400_000);
  const doc = {
    name: b.name, phone: b.phone, business: b.business, topic: 'Not sure yet', source: 'Health check',
    note, health: { score: r.score, firstLeak }, report: { areas: r.byArea, plan, answers: b.answers }, updatedAt: now,
  };
  if (same) await db.update('leads', same.id, doc);
  else {
    await db.add('leads', { ...doc, stage: 'new', value: 0, createdAt: now });
    void sendSms(env().SMS_ADMIN_PHONE, `Health check plan request: ${b.name}${b.business ? ` (${b.business})` : ''}, ${b.phone}. Score ${r.score}. ${firstLeak ? 'First leak: ' + firstLeak + '.' : ''}`);
  }
  return ok({ ok: true, score: r.score }, 201);
});
