import 'server-only';
import sanitizeHtml from 'sanitize-html';
import { SITE } from './site';

/**
 * Cleans article HTML from the visual editor before it is saved.
 * Only plain article formatting survives: no scripts, styles, classes, iframes or event handlers,
 * https images only, and outside links open in a new tab with rel="noopener noreferrer nofollow".
 * Even a stolen admin session can't plant code on public pages.
 */
const HOST = (() => { try { return new URL(SITE.url).hostname.replace(/^www\./, ''); } catch { return 'stewardeye.com'; } })();

const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ['h2', 'h3', 'h4', 'p', 'br', 'hr', 'strong', 'em', 'b', 'i', 'u', 's', 'del', 'blockquote', 'ul', 'ol', 'li', 'a', 'img', 'figure', 'figcaption', 'code', 'pre', 'table', 'thead', 'tbody', 'tr', 'th', 'td'],
  allowedAttributes: { a: ['href', 'title', 'rel', 'target'], img: ['src', 'alt', 'title', 'width', 'height', 'loading'], th: ['align', 'colspan', 'rowspan'], td: ['align', 'colspan', 'rowspan'], ol: ['start'] },
  allowedSchemes: ['https', 'mailto', 'tel'],
  allowedSchemesByTag: { img: ['https'] },
  allowedSchemesAppliedToAttributes: ['href', 'src'],
  allowProtocolRelative: false,
  // headings above h2 would compete with the page title, so they become h2
  transformTags: {
    h1: 'h2', h5: 'h4', h6: 'h4', div: 'p',
    b: 'strong', i: 'em', strike: 's',
    a: (_tag, attribs) => {
      const href = (attribs.href || '').trim();
      const internal = href.startsWith('/') || href.startsWith('#') || new RegExp(`^https://(www\\.)?${HOST.replace(/\./g, '\\.')}(/|$)`, 'i').test(href);
      const out: Record<string, string> = { href };
      if (attribs.title) out.title = attribs.title;
      if (!internal && /^https:\/\//i.test(href)) { out.rel = 'noopener noreferrer nofollow'; out.target = '_blank'; }
      else if (attribs.target === '_blank') { out.target = '_blank'; out.rel = 'noopener'; }
      return { tagName: 'a', attribs: out };
    },
    img: (_tag, attribs) => ({ tagName: 'img', attribs: { ...attribs, loading: 'lazy' } }),
  },
};

export const sanitizeArticle = (html: string) =>
  sanitizeHtml(html, OPTIONS)
    .replace(/<p>(\s|&nbsp;|<br \/>)*<\/p>/g, '') // empty paragraphs from the editor
    .replace(/<figure>\s*(<figcaption>[\s\S]*?<\/figcaption>)?\s*<\/figure>/g, '') // figures with no image
    .replace(/<(strong|em|u|s|a)\b[^>]*>\s*<\/\1>/g, '') // empty formatting
    .trim();

/** Plain text of an article, for word counts and reading time. */
export const articleText = (html: string) => sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, ' ').trim();
