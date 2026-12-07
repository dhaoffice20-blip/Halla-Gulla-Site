import pages from '@/data/pages.json';
import StaticPage from '@/components/StaticPage';

export const metadata = {
  title: pages.privacy.title
};

export default function PrivacyPage() {
  return <StaticPage page={pages.privacy} />;
}
