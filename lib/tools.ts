/** The free tools. Ones in LIVE_TOOLS have their own page; the rest show "coming soon" (finished code in later/tools). */
export const LIVE_TOOLS: readonly string[] = ['receipt', 'invoice', 'sign'];
export const TOOLS = [
  { slug: 'invoice', name: 'Invoice generator', short: 'Invoice', desc: 'Make a clean invoice in cedis and send it on WhatsApp.', icon: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>' },
  { slug: 'receipt', name: 'Receipt generator', short: 'Receipt', desc: 'Receipts for cash, MoMo and bank payments, ready to share.', icon: '<path d="M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21z"/><path d="M9 8h6M9 12h6"/>' },
  { slug: 'whatsapp-qr', name: 'WhatsApp QR code', short: 'WhatsApp QR', desc: 'A QR code that opens a chat with your business.', icon: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>' },
  { slug: 'content-ideas', name: 'Content ideas', short: 'Content ideas', desc: '30 post ideas for your business and a weekly plan.', icon: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>' },
  { slug: 'sign', name: 'Sign online', short: 'Sign online', desc: 'Draw or type your signature and sign a document.', icon: '<path d="M4 18c3-6 5-9 6-9s-1 6 1 6 3-4 4-4 0 3 2 3 2-1 3-1"/><path d="M4 21h16"/>' },
  { slug: 'branding-kit', name: 'Branding kit', short: 'Branding kit', desc: 'Profile and cover images for every platform from one logo.', icon: '<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1.3"/><circle cx="12" cy="7.5" r="1.3"/><circle cx="15.5" cy="10" r="1.3"/><path d="M12 21c-1.5 0-2-1-2-2s1-1.5 2-1.5 2-.5 2-1.5"/>' },
] as const;
export type ToolSlug = (typeof TOOLS)[number]['slug'];
