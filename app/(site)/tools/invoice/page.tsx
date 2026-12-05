import ToolPage from '@/components/tools/ToolPage';
import InvoiceTool from '@/components/tools/InvoiceTool';
import { meta } from '@/lib/seo';
import '@/styles/home.css';
import '@/styles/tool-page.css';

const P = {
  path: '/tools/invoice',
  title: 'Free Invoice Generator For Businesses in Ghana',
  description: 'Make a clean invoice in cedis with your logo, MoMo details, discounts and taxes. Send it on WhatsApp or save it as a PDF. Free, no sign up.',
};
export const metadata = meta(P);

export default function Page() {
  return (
    <ToolPage
      slug="invoice"
      seo={P}
      hero={{
        title: <>Send an <b>invoice</b> that gets you paid</>,
        lede: 'Add what you sold and how to pay you. Get a clean invoice in cedis with your MoMo details on it, ready to send on WhatsApp or save as a PDF.',
        cta: 'Make an invoice',
        chips: ['MoMo details', 'Due date', 'Discounts', 'PDF'],
      }}
      forList={{ label: 'Made for businesses that bill their customers', items: ['Designers', 'Caterers', 'Photographers', 'Suppliers', 'Event planners', 'Builders', 'Consultants'] }}
      why={{
        title: 'Why this invoice tool?',
        lede: 'A WhatsApp message saying “it’s GH₵930” is easy to forget. An invoice with a due date and your MoMo number on it looks serious, and gets paid sooner.',
        cards: (
          <>
            <article className="rg-card big">
              <div className="mock" aria-hidden="true">
                <div className="mk-f"><small>Pay by MoMo</small><span>024 123 4567 · Ama Mensah</span></div>
                <div className="mk-f"><small>Reference</small><span>INV-0012</span></div>
                <div className="mk-btn">Send on WhatsApp</div>
              </div>
              <h3>Your MoMo number on every invoice</h3>
              <p>Customers see exactly where to pay and which reference to use, so you can match every payment to its invoice.</p>
            </article>
            <article className="rg-card">
              <h3>Discounts and taxes, worked out</h3>
              <p>Give a percentage or a cedi discount and add any tax by its rate. The total updates as you type.</p>
              <div className="mk-bal" aria-hidden="true"><span><small>Discount (5%)</small>− GH₵ 48.50</span><span className="due"><small>Total due</small>GH₵ 921.50</span></div>
            </article>
            <article className="rg-card tile">
              <b className="num">7d</b>
              <h3>A clear due date</h3>
              <p>Set when payment is due, so there’s no “I thought it was next month”.</p>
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
          text: 'Name, phone, logo and how customers pay you. Your browser remembers it all, so you only do this once.',
          art: <div className="mk-card"><div className="mk-logo">AP</div><div className="mk-lines"><b>Ama&apos;s Perfumes</b><i /><i className="s" /></div></div>,
        },
        {
          title: 'Add the customer and items',
          text: 'Who you’re billing, what you sold and when it’s due. Discounts and taxes are worked out for you.',
          art: (
            <div className="mk-card col">
              <div className="mk-row"><span>Oud Royale 50ml × 2</span><b>900.00</b></div>
              <div className="mk-row"><span>Gift box and wrapping</span><b>40.00</b></div>
              <div className="mk-row tot"><span>Total due</span><b>GH₵ 921.50</b></div>
            </div>
          ),
        },
        {
          title: 'Send it and get paid',
          text: 'Open WhatsApp with the invoice already written, or save a PDF to attach or print.',
          art: <div className="mk-chat"><div className="mk-bub"><b>Invoice INV-0012</b>Total due: GH₵ 921.50<br />Pay by MoMo: 024 123 4567<small>10:42 ✓✓</small></div><div className="mk-pdf">PDF</div></div>,
        },
      ]}
      make={{ title: 'Make your invoice now', lede: 'The example shows how it looks. Change anything and the invoice updates as you type. Your details stay on this device.', tool: <InvoiceTool /> }}
      plan={{ title: 'Invoice tool', sub: 'For every customer', points: ['Unlimited invoices', 'MoMo and bank details', 'WhatsApp and PDF'] }}
      faq={[
        ['Is it really free?', 'Yes. No sign up, no trial and no limit on how many invoices you make. It is one of the free tools we build for Ghana businesses.'],
        ['Where do my details go?', 'Nowhere. Your business details, logo and invoices stay in this browser on your own device. We never see them, and nothing is uploaded.'],
        ['What is the MoMo reference for?', 'It is the invoice number. Customers type it when they pay, so when the money comes in you know exactly which invoice it was for.'],
        ['Can I add VAT or other taxes?', 'Yes. Add each tax with its name and rate and it is worked out on the total after any discount. If your business is VAT registered, GRA expects VAT invoices from its approved system, so use this for everything else.'],
        ['How does sending on WhatsApp work?', 'Add the customer’s WhatsApp number and the chat opens with the invoice written out, ready to send. Leave the number empty and WhatsApp lets you pick the chat. For the full invoice, save the PDF and attach it.'],
        ['What do I give them once they pay?', 'A receipt. Our free receipt generator makes one in under a minute, with the amount in words.'],
      ]}
      faqSub="Everything about the free invoice generator."
      end={<>Bill it. Send it. <b>Get paid.</b></>}
    />
  );
}
