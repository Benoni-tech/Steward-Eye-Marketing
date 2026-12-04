/**
 * Structured data for search engines (schema.org JSON-LD).
 * A JSON data block is never run as a script, so the security policy doesn't block it.
 * "<" is escaped so text inside can't close the tag.
 */
export default function JsonLd({ data }: { data: object }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
