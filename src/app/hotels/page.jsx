import pages from '@/data/pages.json';
import StaticPage from '@/components/StaticPage';
import HotelModel from '@/server/models/Hotel';
import HotelFrontend from '@/server/utils/hotelFrontend';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Hotels - Halla Gulla'
};

const hotelsScript = `
  (function() {
    "use strict";
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', function() {
      if (window.scrollY > 50) navbar.classList.add('scrolled');
      else navbar.classList.remove('scrolled');
    });
  })();
`;

export default async function HotelsPage() {
  const hotels = await HotelModel.getAllHotels();
  const page = {
    ...pages.packages,
    title: 'Hotels - Halla Gulla',
    body: HotelFrontend.createHotelsPageBody(pages.packages.body, hotels),
    script: hotelsScript
  };

  return <StaticPage page={page} />;
}
