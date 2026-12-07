import pages from '@/data/pages.json';
import StaticPage from '@/components/StaticPage';
import {
  destinationSliderScript,
  replaceHomeDestinationBlock
} from '@/server/utils/destinationContent';

export const metadata = {
  title: pages.index.title
};

export default function HomePage() {
  const page = {
    ...pages.index,
    body: replaceHomeDestinationBlock(pages.index.body),
    script: `${pages.index.script}\n${destinationSliderScript()}`
  };

  return <StaticPage page={page} />;
}
