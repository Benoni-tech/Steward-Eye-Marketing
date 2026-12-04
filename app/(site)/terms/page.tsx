import LegalPage from '@/components/LegalPage';
import { meta } from '@/lib/seo';
import '@/styles/home.css';
import '@/styles/blog.css';

const P = {
  path: '/terms',
  title: 'Terms of Service',
  description: 'How working with Steward Eye works: quotes and prices in cedis, payments by MoMo or bank, ad spend, who owns your website and domain, and stopping a plan.',
};
export const metadata = meta(P);

export default function TermsPage() {
  return (
    <LegalPage {...P} updated="4 December 2026">
      <p>These terms explain how working with Steward Eye works. By booking a call or starting a package, you agree to them. Questions? WhatsApp or call us on <a href="https://wa.me/233533806791">053 380 6791</a>.</p>

      <h2>Prices and quotes</h2>
      <p>Prices on this site are in Ghana cedis and are starting points. We confirm the final price after a free call, before any work starts. Some industries and larger sites need more work, so they are quoted separately.</p>

      <h2>Paying</h2>
      <ul>
        <li>We take payment by MoMo or bank transfer.</li>
        <li><b>Websites</b>: 60% to start and 40% at launch.</li>
        <li><b>Monthly plans</b>: paid at the start of each month. If you pay for 3, 6 or 12 months upfront, you get the discount shown for that period.</li>
        <li><b>Ad spend</b> is separate. It is paid straight to Meta, TikTok or Google, not to us. Any ad credit included in a package is used as described on that package.</li>
      </ul>

      <h2>Monthly plans</h2>
      <p>Monthly plans run month to month after the first three months. You can add or drop a service at the end of any month, and we adjust your price from the next month.</p>

      <h2>What we need from you</h2>
      <p>Your logo, photos, product details and the accounts we need to work on. We send monthly plans and campaigns for your approval before they go out. Delays in getting these to us can delay the work.</p>

      <h2>Who owns what</h2>
      <ul>
        <li>Your domain is registered in your business name, and the website we build is yours. You get all the logins at launch.</li>
        <li>Hosting and domain renew at the price on your package (GH₵900 a year for standard sites once the free period ends). We remind you a month before.</li>
        <li>If you leave, we help you move your site and domain wherever you want.</li>
      </ul>

      <h2>Results</h2>
      <p>We can&apos;t promise a number of sales, followers or a position on Google. Nobody honestly can. We promise work that is done properly, on time, and reported to you honestly.</p>

      <h2>SMS and email</h2>
      <p>We only send messages to your own customers: people who bought from you, messaged you or filled your forms. We never buy lists, and every message gives people a way to stop receiving them.</p>

      <h2>Free tools and the health check</h2>
      <p>The health check and free tools give general guidance, not professional advice for your exact situation.</p>

      <h2>Things outside our control</h2>
      <p>Facebook, Instagram, TikTok, Google and the mobile networks set their own rules and sometimes change them or go down. We are not responsible for their outages, decisions or policy changes, but we will help you work through them.</p>

      <h2>The law</h2>
      <p>These terms are governed by the laws of Ghana.</p>

      <h2>Changes to these terms</h2>
      <p>If we change these terms, we will update this page and the date at the top. The terms in place when you start a package apply to that package.</p>
    </LegalPage>
  );
}
