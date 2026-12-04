import StaticPage from '@/components/StaticPage';
import JsonLd from '@/components/JsonLd';
import { homeWith } from '@/lib/home-sections';
import '@/styles/home.css';

/** A page made of home page sections, e.g. /pricing shows only the pricing section. */
export default function SectionPage({ sections, schema }: { sections: string[]; schema?: object[] }) {
  return (
    <>
      {schema?.map((s, i) => <JsonLd key={i} data={s} />)}
      <StaticPage html={homeWith(sections)} scripts={['/js/home.js']} className="solo" route={sections[0]} />
    </>
  );
}
