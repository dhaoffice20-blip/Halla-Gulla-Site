import pages from '@/data/pages.json';
import StaticPage from '@/components/StaticPage';

export const metadata = {
  title: pages['why-us'].title
};

export default function WhyUsPage() {
  return <StaticPage page={pages['why-us']} />;
}
