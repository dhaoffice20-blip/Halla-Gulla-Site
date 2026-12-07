import pages from '@/data/pages.json';
import StaticPage from '@/components/StaticPage';

export const metadata = {
  title: pages.contact.title
};

export default function ContactPage() {
  return <StaticPage page={pages.contact} />;
}
