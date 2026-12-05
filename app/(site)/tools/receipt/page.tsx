import ToolPage from '@/components/tools/ToolPage';
import ReceiptTool from '@/components/tools/ReceiptTool';
import { meta } from '@/lib/seo';
import '@/styles/home.css';
import '@/styles/tool-page.css';

const P = {
  path: '/tools/receipt',
  title: 'Free Receipt Generator For Businesses in Ghana',
  description: 'Make a receipt for cash, MoMo, bank or card payments in cedis, with the amount in words. Send it on WhatsApp or save it as a PDF. Free, no sign up.',
};
export const metadata = meta(P);

export default function Page() {
  return (
    <ToolPage
      slug="receipt"
      seo={P}
      hero={{
        title: <>The fastest way to give a <b>receipt</b></>,
        lede: 'Fill in who paid and what for. Get a clean receipt in cedis, with the amount in words, ready to send on WhatsApp or save as a PDF.',
        cta: 'Make a receipt',
        chips: ['MoMo', 'Cash', 'Bank transfer', 'Till slip'],
      }}
      forList={{ label: 'Made for businesses that get paid every day', items: ['Shops', 'Salons', 'Boutiques', 'Caterers', 'Pharmacies', 'Tailors', 'Phone repairs'] }}
      why={{
        title: 'Why this receipt tool?',
        lede: 'Handwritten receipts get lost and screenshots of MoMo messages don’t look like a business. This gives every customer a proper receipt in under a minute.',
        cards: (
          <>
            <article className="rg-card big">
              <div className="mock" aria-hidden="true">
                <div className="mk-f"><small>Received from</small><span>Kwesi Boateng</span></div>
                <div className="mk-f"><small>Paid by</small><span className="mk-pills"><b>MoMo</b><i>Cash</i><i>Bank</i></span></div>
                <div className="mk-btn">Send on WhatsApp</div>
              </div>
              <h3>Built for how Ghana pays</h3>
              <p>MoMo, cash, bank transfer or card. Add the transaction ID so there is never an argument about whether the money came.</p>
            </article>
            <article className="rg-card">
              <h3>Part payments, sorted</h3>
              <p>Customer paying in bits? The receipt shows what they paid, stamps it PART PAID and keeps the balance in view.</p>
              <div className="mk-bal" aria-hidden="true"><span><small>Paid</small>GH₵ 300.00</span><span className="due"><small>Balance</small>GH₵ 180.00</span></div>
            </article>
            <article className="rg-card tile">
              <b className="num">₵</b>
              <h3>Amount in words</h3>
              <p>“Four hundred and eighty Ghana cedis”, written for you.</p>
            </article>
            <article className="rg-card tile or">
              <b className="num">GH₵ 0</b>
              <h3>Free, always</h3>
              <p>No account. Nothing leaves your phone.</p>
            </article>
          </>
        ),
      }}
      steps={[
        {
          title: 'Add your business',
          text: 'Name, phone, location and your logo. Your browser remembers them, so you only do this once.',
          art: <div className="mk-card"><div className="mk-logo">AP</div><div className="mk-lines"><b>Ama&apos;s Perfumes</b><i /><i className="s" /></div></div>,
        },
        {
          title: 'Fill in the payment',
          text: 'Who paid, how they paid and what they paid for. The total and the amount in words fill themselves in.',
          art: (
            <div className="mk-card col">
              <div className="mk-row"><span>Oud Royale 50ml</span><b>450.00</b></div>
              <div className="mk-row"><span>Delivery within Accra</span><b>30.00</b></div>
              <div className="mk-row tot"><span>Total</span><b>GH₵ 480.00</b></div>
            </div>
          ),
        },
        {
          title: 'Send it or print it',
          text: 'Open WhatsApp with the receipt already written, or save a PDF. Full page or till slip size.',
          art: <div className="mk-chat"><div className="mk-bub"><b>Receipt RCT-0031</b>Paid: GH₵ 480.00 by MoMo<br />Thank you!<small>10:42 ✓✓</small></div><div className="mk-pdf">PDF</div></div>,
        },
      ]}
      make={{ title: 'Make your receipt now', lede: 'The example shows how it looks. Change anything and the receipt updates as you type. Your details stay on this device.', tool: <ReceiptTool /> }}
      plan={{ title: 'Receipt tool', sub: 'For every sale', points: ['Unlimited receipts', 'MoMo, cash, bank, card', 'WhatsApp and PDF'] }}
      faq={[
        ['Is it really free?', 'Yes. No sign up, no trial and no limit on how many receipts you make. It is one of the free tools we build for Ghana businesses.'],
        ['Where do my details go?', 'Nowhere. Your business name, logo and receipts stay in this browser on your own device. We never see them, and nothing is uploaded.'],
        ['Can I give a receipt for part payment?', 'Yes. Type what the customer actually paid in “Amount paid”. The receipt is stamped PART PAID and shows the balance still due.'],
        ['How does sending on WhatsApp work?', 'Add the customer’s WhatsApp number and the chat opens with the receipt written out, ready to send. Leave the number empty and WhatsApp lets you pick the chat yourself.'],
        ['Can I print it on a small till printer?', 'Yes. Choose “Till slip” under Size, then “Save PDF or print”. Pick your receipt printer in the print window.'],
        ['Does this replace a GRA VAT invoice?', 'No. It is proof that a customer paid you. If your business is VAT registered, keep issuing VAT invoices through GRA’s approved system as well.'],
      ]}
      faqSub="Everything about the free receipt generator."
      end={<>Fill. Send. <b>Get paid again.</b></>}
    />
  );
}
