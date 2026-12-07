import pages from '@/data/pages.json';
import StaticPage from '@/components/StaticPage';

export const metadata = {
  title: pages.terms.title
};

export default function TermsPage() {
  return <StaticPage page={pages.terms} />;
}
