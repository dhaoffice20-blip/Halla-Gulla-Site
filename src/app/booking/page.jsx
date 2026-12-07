import pages from '@/data/pages.json';
import StaticPage from '@/components/StaticPage';
import PackageModel from '@/server/models/Package';
import PackageFrontend from '@/server/utils/packageFrontend';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: pages.booking.title
};

export default async function BookingPage() {
  const packages = await PackageModel.getAllPackages();
  const page = {
    ...pages.booking,
    body: PackageFrontend.injectBookingPackageOptions(pages.booking.body, packages)
  };

  return <StaticPage page={page} />;
}
