import ToolPage from '@/components/tools/ToolPage';
import SignTool from '@/components/tools/SignTool';
import { toolFonts } from '@/components/tools/signFonts';
import { meta } from '@/lib/seo';
import '@/styles/home.css';
import '@/styles/tool-page.css';

const P = {
  path: '/tools/sign',
  title: 'Free E-Signature Tool For Businesses in Ghana',
  description: 'Sign a PDF online for free. Draw, type or upload your signature, place it on any page and save the signed PDF. Nothing is uploaded. No sign up.',
};
export const metadata = meta(P);

const Squiggle = () => (
  <svg viewBox="0 0 260 90" width="100%" height="100%" aria-hidden="true">
    <path d="M10 62c18-30 34-48 44-48s-4 44 10 44 22-34 34-34-2 30 12 30 18-18 30-22c10-3 6 20 20 18 16-2 30-22 50-26" fill="none" stroke="#1E3A8A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M30 76h200" stroke="#cfccc4" strokeWidth="2" strokeDasharray="6 6" />
  </svg>
);

export default function Page() {
  return (
    <ToolPage
      slug="sign"
      className={toolFonts}
      seo={P}
      hero={{
        title: <>Sign anything <b>online</b> in a minute</>,
        lede: 'Draw, type or upload your signature. Download it for your documents, or sign a PDF right here and save it. No printing, no scanning.',
        cta: 'Sign now',
        chips: ['Draw', 'Type', 'Upload', 'Signed PDF'],
      }}
      forList={{ label: 'For the paperwork that comes with business', items: ['Contracts', 'Quotes', 'Offer letters', 'Tenancy forms', 'Delivery notes', 'Consent forms'] }}
      why={{
        title: 'Why sign online here?',
        lede: 'Printing a page just to sign it, then scanning it back, wastes a trip and a morning. Sign on your phone and send it back the same minute.',
        cards: (
          <>
            <article className="rg-card big">
              <div className="mock" aria-hidden="true">
                <div className="mk-f"><small>Make your signature</small><span className="mk-pills"><b>Draw</b><i>Type</i><i>Upload</i></span></div>
                <div className="mk-sig"><Squiggle /></div>
              </div>
              <h3>Draw, type or upload</h3>
              <p>Sign with your finger or a mouse, pick a handwriting style for your name, or upload a photo of your signature on paper.</p>
            </article>
            <article className="rg-card">
              <h3>Sign a real document</h3>
              <p>Upload the PDF, or a photo of the page. Drag your signature, name and date into place on any page, then save the signed PDF.</p>
              <div className="mk-bal" aria-hidden="true"><span><small>Signature</small>Placed</span><span className="due"><small>Saved as</small>Signed PDF</span></div>
            </article>
            <article className="rg-card tile">
              <b className="num">PNG</b>
              <h3>Transparent background</h3>
              <p>Drop your signature into Word, Canva or any PDF editor.</p>
            </article>
            <article className="rg-card tile or">
              <b className="num">GH₵ 0</b>
              <h3>Private and free</h3>
              <p>Your signature never leaves your phone.</p>
            </article>
          </>
        ),
      }}
      steps={[
        {
          title: 'Make your signature',
          text: 'Draw it, type your name in a handwriting style, or upload a photo of it. Black or blue ink.',
          art: <div className="mk-card sig"><Squiggle /></div>,
        },
        {
          title: 'Add the page',
          text: 'Just need the signature? Download it now. Signing something? Upload the PDF, or a photo of the page.',
          art: (
            <div className="mk-card col">
              <div className="mk-row"><span>Service agreement</span><b>Page 1</b></div>
              <div className="mk-row"><span>Client signature and date</span><b>—</b></div>
              <div className="mk-row tot"><span>Ready to sign</span><b>✓</b></div>
            </div>
          ),
        },
        {
          title: 'Place it and save',
          text: 'Drag your signature, name and today’s date into place on any page, then save the signed PDF and send it back.',
          art: <div className="mk-chat light"><div className="mk-page"><i /><i /><i className="s" /><div className="mk-sigline"><Squiggle /></div></div><div className="mk-pdf">PDF</div></div>,
        },
      ]}
      make={{ title: 'Sign it now', lede: 'Choose whether you just need your signature or want to sign a page. Everything happens on this device.', tool: <SignTool /> }}
      plan={{ title: 'Sign online', sub: 'For every document', points: ['Sign PDFs', 'Draw, type or upload', 'Transparent PNG'] }}
      faq={[
        ['Is it really free?', 'Yes. No sign up and no limit. It is one of the free tools we build for Ghana businesses.'],
        ['Is my signature stored anywhere?', 'No. Your signature and your document stay in this browser on your own device. Nothing is uploaded to us or anyone else.'],
        ['Is an electronic signature valid in Ghana?', 'Ghana’s Electronic Transactions Act, 2008 (Act 772) recognises electronic signatures for many everyday agreements. Some documents, such as wills and land transfers, still need a signature in ink. For anything important, check with a lawyer.'],
        ['Can I sign a PDF?', 'Yes. Upload the PDF, go to the page that needs signing, place your signature and save. You get the same PDF back with your signature written into it, and the text stays sharp. PDFs locked with a password need the password removed first.'],
        ['Can I sign a Word document?', 'Save it as a PDF first. In Word, choose File, Save as, and pick PDF. Then upload that PDF here.'],
        ['My uploaded signature has a grey background. What do I do?', 'Sign on clean white paper with a dark pen, in good light, and take the photo straight on. We turn the white paper transparent, so a brighter photo gives a cleaner result.'],
        ['How do I use the PNG in Word?', 'Download the PNG, then in Word choose Insert, Pictures and pick the file. The background is transparent, so it sits on the signature line like ink.'],
      ]}
      faqSub="Everything about signing online with Steward Eye."
      end={<>No printer. No scanner. <b>Just sign.</b></>}
    />
  );
}
