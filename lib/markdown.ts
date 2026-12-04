import 'server-only';
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

/**
 * Blog posts are written in Markdown. On save we turn them into HTML and clean it with an allowlist,
 * so even a stolen admin session can't plant scripts on public pages.
 */
const ALLOWED: sanitizeHtml.IOptions = {
  allowedTags: ['h2', 'h3', 'h4', 'p', 'br', 'hr', 'strong', 'em', 'b', 'i', 'u', 's', 'blockquote', 'ul', 'ol', 'li', 'a', 'img', 'figure', 'figcaption', 'code', 'pre', 'table', 'thead', 'tbody', 'tr', 'th', 'td'],
  allowedAttributes: { a: ['href', 'title', 'rel', 'target'], img: ['src', 'alt', 'title', 'width', 'height', 'loading'], th: ['align'], td: ['align'] },
  allowedSchemes: ['https', 'mailto', 'tel'],
  allowedSchemesByTag: { img: ['https'] },
  allowProtocolRelative: false,
  transformTags: {
    a: (tag, attribs) => {
      const href = attribs.href || '';
      const external = /^https:\/\//i.test(href) && !/^https:\/\/(www\.)?stewardeye\.com/i.test(href);
      return { tagName: 'a', attribs: { ...attribs, ...(external ? { rel: 'noopener noreferrer nofollow', target: '_blank' } : {}) } };
    },
    img: (tag, attribs) => ({ tagName: 'img', attribs: { ...attribs, loading: 'lazy' } }),
  },
};

export function renderMarkdown(md: string): string {
  // Images with alt text become figures with a caption (your rule: every post has at least 2 captions)
  const raw = marked.parse(md, { async: false, gfm: true, breaks: false }) as string;
  const withFigures = raw.replace(/<p>\s*(<img [^>]*alt="([^"]+)"[^>]*>)\s*<\/p>/g, '<figure>$1<figcaption>$2</figcaption></figure>');
  return sanitizeHtml(withFigures, ALLOWED);
}

/** Plain text for search snippets and reading time. */
export const plainText = (md: string) => sanitizeHtml(marked.parse(md, { async: false }) as string, { allowedTags: [], allowedAttributes: {} });
