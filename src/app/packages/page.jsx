import pages from '@/data/pages.json';
import StaticPage from '@/components/StaticPage';
import PackageModel from '@/server/models/Package';
import PackageFrontend from '@/server/utils/packageFrontend';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: pages.packages.title
};

export default async function PackagesPage() {
  const packages = await PackageModel.getAllPackages();
  const packageScript = pages.packages.script
    .replace(/booking\.html\?/g, '/booking?')
    .replace(
      "const link = card.querySelector('.book-link');",
      "const link = card.querySelector('.book-link:not(.view-package-link)');"
    );
  const page = {
    ...pages.packages,
    body: PackageFrontend.injectAdminPackages(pages.packages.body, packages),
    script: packageScript
  };

  return <StaticPage page={page} />;
}
