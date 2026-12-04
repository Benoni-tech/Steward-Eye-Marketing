import type { NextRequest } from 'next/server';
import { handle, readJson, ok, fail, clientIp } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';
import { bookingSchema } from '@/lib/validation';
import { isBookableSlot, slotId } from '@/lib/slots';
import { store } from '@/lib/db';
import { countBooking } from '@/lib/analytics';
import { sendSms } from '@/lib/sms';
import { env } from '@/lib/env';

export const runtime = 'nodejs';

/** Public: book a free call. Validated, rate limited, bot-checked and protected against double booking. */
export const POST = handle(async (req: NextRequest) => {
  const ip = clientIp(req);
  rateLimit('book:' + ip, 5, 60 * 60_000); // 5 bookings an hour per connection is plenty for a person

  const b = await readJson(req, bookingSchema);

  // bots fill hidden fields and submit instantly; answer "ok" so they learn nothing
  if (b.website || (b.startedAt && Date.now() - b.startedAt < 3000)) return ok({ ok: true });

  const start = new Date(b.startsAt);
  if (!isBookableSlot(start)) return fail('That time is no longer open. Please pick another one.', 409);

  const db = await store();
  const sid = slotId(start);
  if ((await db.get('blocks', sid))) return fail('That time is no longer open. Please pick another one.', 409);

  // one booking per phone number in the future at a time
  const existing = await db.list('bookings', { where: [['phone', '==', b.phone], ['status', '==', 'booked']], limit: 5 });
  if (existing.some((x) => Number(x.startsAt) > Date.now())) {
    return fail('You already have a call booked with us. We\'ll call you then, or WhatsApp 053 380 6791 to change it.', 409);
  }

  // the slot document is the lock: create() fails if someone else took it a moment ago
  const createdAt = Date.now();
  const taken = await db.createOnce('slots', sid, { startsAt: start.getTime(), createdAt });
  if (!taken) return fail('Someone just booked that time. Please pick another one.', 409);

  const booking = {
    name: b.name, phone: b.phone, business: b.business, topic: b.topic,
    startsAt: start.getTime(), slot: sid, status: 'booked', note: '',
    health: b.health ?? null, createdAt,
  };
  const id = await db.add('bookings', booking);
  await db.set('slots', sid, { startsAt: start.getTime(), createdAt, bookingId: id });
  await db.add('leads', {
    name: b.name, phone: b.phone, business: b.business, topic: b.topic, source: 'Booking',
    stage: 'new', note: '', value: 0, bookingId: id, health: b.health ?? null, createdAt, updatedAt: createdAt,
  });
  await countBooking(b.topic);

  const when = start.toLocaleString('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  void sendSms(env().SMS_ADMIN_PHONE, `New call booked: ${b.name} (${b.business}), ${b.phone}, ${when}, ${b.topic}.`);
  void sendSms(b.phone, `Hi ${b.name.split(' ')[0]}, your free call with Steward Eye is booked for ${when} Ghana time. We'll call this number. Reply or WhatsApp 0533806791 to change it.`);

  return ok({ ok: true }, 201);
});
