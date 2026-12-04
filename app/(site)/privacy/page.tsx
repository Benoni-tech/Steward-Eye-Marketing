import LegalPage from '@/components/LegalPage';
import { meta } from '@/lib/seo';
import '@/styles/home.css';
import '@/styles/blog.css';

const P = {
  path: '/privacy',
  title: 'Privacy Policy',
  description: 'What Steward Eye collects when you book a call, take the health check or visit the site, why we keep it, who helps us run it and how to have it deleted.',
};
export const metadata = meta(P);

export default function PrivacyPage() {
  return (
    <LegalPage {...P} updated="4 December 2026">
      <p>Steward Eye is a digital marketing agency in Ghana. This page explains, in plain words, what we collect on stewardeye.com, why, and what you can ask us to do with it. If anything is unclear, WhatsApp or call us on <a href="https://wa.me/233533806791">053 380 6791</a>.</p>

      <h2>What we collect</h2>
      <h3>When you book a call or take the health check</h3>
      <p>Your name, phone number, business name and what you want to talk about. For a booking, the time you picked. For the health check, your score and the area where you are losing the most customers. We use this to call you, send your report and prepare for the conversation.</p>
      <h3>When you message us on WhatsApp</h3>
      <p>Whatever you choose to send. Messages are handled by WhatsApp (Meta) under their own privacy policy.</p>
      <h3>When you visit the site</h3>
      <p>We count visits with our own simple analytics, not Google Analytics or ad trackers. We record the page, the site that sent you, whether you are on a phone, tablet or computer, roughly where you are (Ghana or outside Ghana), how long you stayed, how far you scrolled and the names of buttons you tap. We never store your IP address, your name or anything you type into a form with these counts.</p>
      <p>To count unique visitors, your browser keeps a random ID. Before we store it, we scramble it so it cannot be traced back to your browser.</p>

      <h2>Cookies</h2>
      <ul>
        <li><b>se_csrf</b>: a security cookie that stops other websites from sending forms in your name. It holds no personal details.</li>
        <li><b>Admin sign in</b>: only for our own team, when they sign in to manage the site.</li>
      </ul>
      <p>We do not use advertising cookies or third-party tracking cookies.</p>

      <h2>How we use it</h2>
      <ul>
        <li>To call you at the time you booked, and send a text to confirm it.</li>
        <li>To send the plan or report you asked for.</li>
        <li>To see which pages help people and which don&apos;t, so we can improve the site.</li>
      </ul>
      <p>We never sell your details, and we never add you to a mailing list you did not ask for.</p>

      <h2>Who helps us run it</h2>
      <ul>
        <li><b>Google Firebase</b> stores our database and blog images.</li>
        <li><b>Hostinger</b> hosts the website.</li>
        <li><b>Arkesel</b> sends booking texts.</li>
        <li><b>WhatsApp (Meta)</b> carries the messages you send us there.</li>
      </ul>
      <p>They only process data to provide these services to us.</p>

      <h2>How long we keep it</h2>
      <p>Visit counts are deleted automatically after 30 days, and the daily unique-visitor markers after 35 days. Booking and health check details are kept while we are talking or working with you, and deleted when you ask us to.</p>

      <h2>Your choices</h2>
      <p>Under Ghana&apos;s Data Protection Act, 2012 (Act 843), you can ask to see the details we hold about you, correct them or have them deleted. WhatsApp or call us on 053 380 6791 and we will do it.</p>

      <h2>Changes to this page</h2>
      <p>If we change how we handle your details, we will update this page and the date at the top.</p>
    </LegalPage>
  );
}
