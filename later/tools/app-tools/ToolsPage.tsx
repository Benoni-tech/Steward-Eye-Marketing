import StaticPage from '@/components/StaticPage';
import { toolsHtml } from '@/content/tools';
import { toolFonts } from './fonts';
import '@/styles/tools.css';

/** One page holds all six tools; the address decides which one shows. Moving between tools needs no reload. */
export default function ToolsPage({ view }: { view: string }) {
  return <StaticPage html={toolsHtml} scripts={['/js/tools.js']} route={view} className={toolFonts} />;
}
