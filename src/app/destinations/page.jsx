import pages from '@/data/pages.json';
import StaticPage from '@/components/StaticPage';
import { createDestinationsBody } from '@/server/utils/destinationContent';

export const metadata = {
  title: 'Destinations - Halla Gulla'
};

export default function DestinationsPage() {
  const page = {
    ...pages.about,
    title: 'Destinations - Halla Gulla',
    body: createDestinationsBody(pages.about.body)
  };

  return <StaticPage page={page} />;
}
