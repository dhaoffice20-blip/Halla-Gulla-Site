import pages from '@/data/pages.json';
import StaticPage from '@/components/StaticPage';

export const metadata = {
  title: pages.about.title
};

export default function AboutPage() {
  return <StaticPage page={pages.about} />;
}
