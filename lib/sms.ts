import 'server-only';
import { env } from './env';

/**
 * Optional SMS alerts through Arkesel (https://arkesel.com). Without SMS_API_KEY this does nothing.
 * Register your sender ID with the networks first (it takes 2 to 3 weeks).
 */
export async function sendSms(to: string, message: string): Promise<void> {
  const e = env();
  if (!e.SMS_API_KEY || !to) return;
  const recipient = to.startsWith('0') ? '233' + to.slice(1) : to;
  try {
    const r = await fetch('https://sms.arkesel.com/api/v2/sms/send', {
      method: 'POST',
      headers: { 'api-key': e.SMS_API_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ sender: e.SMS_SENDER, message: message.slice(0, 300), recipients: [recipient] }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) console.warn('[sms] provider answered', r.status);
  } catch (err) {
    console.warn('[sms] not sent', (err as Error).message);
  }
}
