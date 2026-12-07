import { notFound } from 'next/navigation';
import pages from '@/data/pages.json';
import StaticPage from '@/components/StaticPage';
import HotelModel from '@/server/models/Hotel';
import { roomTypeLabels, toHotelSlug } from '@/server/utils/hotelFrontend';

export const dynamic = 'force-dynamic';

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatPrice(value = '') {
  const raw = String(value || '').trim();
  if (!raw) return 'On request';

  const numeric = Number(raw.replace(/pkr/gi, '').replace(/,/g, '').trim());
  if (!Number.isFinite(numeric)) return escapeHtml(raw);

  return `PKR ${numeric.toLocaleString('en-US')}`;
}

function priceNumber(value = '') {
  const numeric = Number(String(value || '').replace(/pkr/gi, '').replace(/,/g, '').trim());
  return Number.isFinite(numeric) ? numeric : Number.POSITIVE_INFINITY;
}

async function findHotel(slug) {
  const hotels = await HotelModel.getAllHotels();
  return hotels.find((hotel) => toHotelSlug(hotel.hotelName) === slug) || null;
}

function hotelDetailScript() {
  return `
  (function() {
    "use strict";
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', function() {
      if (window.scrollY > 50) navbar.classList.add('scrolled');
      else navbar.classList.remove('scrolled');
    });

    const beforePrice = document.querySelector('[data-hotel-before-price]');
    const afterPrice = document.querySelector('[data-hotel-after-price]');
    const bookLink = document.querySelector('[data-hotel-book-link]');

    document.querySelectorAll('[data-room-card]').forEach(function(card) {
      card.addEventListener('click', function() {
        document.querySelectorAll('[data-room-card]').forEach(function(item) {
          item.classList.toggle('active', item === card);
        });

        if (beforePrice) beforePrice.textContent = card.dataset.beforePrice || '';
        if (afterPrice) afterPrice.textContent = card.dataset.afterPrice || '';

        if (bookLink) {
          const url = new URL(bookLink.href, window.location.origin);
          url.searchParams.set('roomType', card.dataset.roomType || '');
          bookLink.href = url.pathname + url.search;
        }
      });
    });
  })();
`;
}

function createDetailBody(hotel) {
  const packagesBody = pages.packages.body;
  const mainStart = packagesBody.indexOf('<main class="container">');
  const footerStart = packagesBody.indexOf('<footer class="site-footer">');
  const beforeMain = packagesBody
    .slice(0, mainStart)
    .replace('<a class="active" href="/packages">Packages</a>', '<a href="/packages">Packages</a>')
    .replace('<a href="/why-us">Why Us</a>', '<a class="active" href="/hotels">Hotels</a>\n      <a href="/why-us">Why Us</a>')
    .replace(/<section class="inner-banner">[\s\S]*?<\/section>\s*/, '');
  const footer = packagesBody.slice(footerStart);
  const image = hotel.images?.[0] || '/assets/about-main-1.jpg';
  const rooms = [
    ['single', 'Single'],
    ['double', 'Double'],
    ['triple', 'Triple'],
    ['quad', 'Quadruple']
  ].filter(([key]) => hotel.roomTypes?.[key]);
  const lowestRoom = rooms.reduce((lowest, room) => {
    const [key] = room;
    const price = priceNumber(hotel.roomPrices?.[key]);
    return price < lowest.price ? { room, price } : lowest;
  }, { room: rooms[0], price: Number.POSITIVE_INFINITY }).room;
  const defaultRoomKey = lowestRoom?.[0] || '';
  const defaultBeforePrice = formatPrice(hotel.roomBeforePrices?.[defaultRoomKey]);
  const defaultAfterPrice = formatPrice(hotel.roomPrices?.[defaultRoomKey]);
  const bookingUrl = `/hotels/${toHotelSlug(hotel.hotelName)}/booking`;

  return `${beforeMain}

  <style>
    .navbar {
      background: #fff !important;
      border-bottom: 1px solid rgba(0, 0, 0, 0.08);
      box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
    }

    .navbar .nav-links a {
      color: #1a1a1a !important;
    }

    .navbar .nav-links a:hover,
    .navbar .nav-links a.active {
      color: #ffcc00 !important;
    }

    .navbar .contact-info {
      color: #1a472a !important;
    }

    .container.package-detail-page {
      padding-top: 190px !important;
    }

    .package-detail-hero {
      align-items: start;
      display: grid;
      gap: 36px;
      grid-template-columns: minmax(0, 0.98fr) minmax(320px, 0.82fr);
      margin-bottom: 46px;
    }

    .package-detail-media {
      border-radius: 22px;
      box-shadow: 0 18px 44px rgba(26, 71, 42, 0.12);
      height: 300px;
      overflow: hidden;
    }

    .package-detail-media img {
      display: block;
      height: 100%;
      object-fit: cover;
      width: 100%;
    }

    .package-detail-copy {
      padding-top: 6px;
    }

    .detail-breadcrumbs {
      align-items: center;
      color: #657565;
      display: flex;
      flex-wrap: wrap;
      font-size: 0.95rem;
      font-weight: 800;
      gap: 10px;
      margin-bottom: 14px;
    }

    .detail-breadcrumbs a {
      color: #ffcc00;
      text-decoration: none;
    }

    .package-detail-copy h1 {
      color: #1a472a;
      font-size: clamp(2rem, 3.8vw, 3rem);
      line-height: 1.08;
      margin-bottom: 16px;
    }

    .detail-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 24px;
    }

    .detail-pill {
      align-items: center;
      background: #eaf6ef;
      border: 1px solid rgba(26, 71, 42, 0.16);
      border-radius: 999px;
      color: #1a472a;
      display: inline-flex;
      font-size: 12px;
      font-weight: 900;
      gap: 8px;
      padding: 8px 12px;
    }

    .hotel-detail-prices {
      align-items: center;
      display: flex;
      flex-wrap: wrap;
      gap: 22px;
      margin-bottom: 24px;
    }

    .hotel-price-before {
      color: #b51f1f;
      display: inline-flex;
      font-size: 1.04rem;
      font-weight: 950;
      overflow: hidden;
      padding: 0 4px;
      position: relative;
      transform: translateX(6px);
    }

    .hotel-price-before::after {
      background: #d33a3a;
      content: '';
      height: 2px;
      left: 0;
      position: absolute;
      right: 0;
      top: 50%;
      transform: translateY(-50%);
    }

    .hotel-price-after {
      color: #1a472a;
      font-size: 1.22rem;
      font-weight: 950;
    }

    .package-detail-copy > p {
      color: #405240;
      font-size: 1rem;
      line-height: 1.7;
      margin-bottom: 24px;
    }

    .package-detail-copy .book-link {
      background: #ffcc00;
      color: #1a472a;
      display: inline-flex;
      font-size: 1.08rem;
      justify-content: center;
      margin-top: 0;
      min-width: 220px;
      padding: 15px 26px;
    }

    .package-detail-copy .book-link i {
      color: #1a472a;
    }

    .package-detail-grid {
      display: grid;
      gap: 24px;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    }

    .package-detail-panel {
      background: #fff;
      border: 1px solid #edf3ed;
      border-radius: 24px;
      box-shadow: 0 18px 50px rgba(26, 71, 42, 0.07);
      padding: 28px;
    }

    .package-detail-panel h2 {
      color: #1a472a;
      margin-bottom: 18px;
    }

    .hotel-room-grid {
      display: grid;
      gap: 16px;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .hotel-room-card {
      background: #f8faf8;
      border: 1px solid #edf3ed;
      border-radius: 18px;
      cursor: pointer;
      padding: 18px;
      transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease;
    }

    .hotel-room-card:hover,
    .hotel-room-card.active {
      border-color: #ffcc00;
      box-shadow: 0 14px 34px rgba(26, 71, 42, 0.12);
      transform: translateY(-3px);
    }

    .hotel-room-card i {
      color: #ffcc00;
      margin-bottom: 12px;
    }

    .hotel-room-card h3 {
      color: #1a472a;
      font-size: 1.05rem;
      margin-bottom: 8px;
    }

    .hotel-room-card strong {
      color: #1a472a;
      font-size: 1.2rem;
      font-weight: 950;
    }

    .hotel-room-card del {
      color: #b51f1f;
      display: inline-block;
      font-size: 0.95rem;
      font-weight: 900;
      margin-bottom: 6px;
      text-decoration-color: #d33a3a;
      text-decoration-thickness: 2px;
    }

    .hotel-room-card span {
      color: #516251;
      display: block;
      font-size: 0.82rem;
      font-weight: 800;
      margin-bottom: 4px;
    }

    .hotel-facility-grid {
      display: grid;
      gap: 12px 18px;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .hotel-facility-grid li {
      align-items: center;
      background: #f8faf8;
      border: 1px solid #edf3ed;
      border-radius: 14px;
      color: #516251;
      display: flex;
      gap: 10px;
      list-style: none;
      padding: 12px 14px;
    }

    .hotel-facility-grid i {
      color: #ffcc00;
    }

    @media (max-width: 900px) {
      .package-detail-hero,
      .package-detail-grid {
        grid-template-columns: 1fr;
      }

      .container.package-detail-page {
        padding-top: 180px !important;
      }

      .package-detail-media {
        height: 280px;
      }
    }
  </style>

  <main class="container package-detail-page hotel-detail-page">
    <section class="package-detail-hero">
      <div class="package-detail-media">
        <img src="${escapeHtml(image)}" alt="${escapeHtml(hotel.hotelName)}" />
      </div>
      <div class="package-detail-copy">
        <div class="detail-breadcrumbs">
          <a href="/">Home</a>
          <i class="fas fa-chevron-right"></i>
          <a href="/hotels">Hotels</a>
          <i class="fas fa-chevron-right"></i>
          <span>${escapeHtml(hotel.hotelName)}</span>
        </div>
        <h1>${escapeHtml(hotel.hotelName)}</h1>
        <div class="detail-pills">
          <span class="detail-pill"><i class="fas fa-location-dot"></i> ${escapeHtml(hotel.location)}</span>
          <span class="detail-pill"><i class="fas fa-bed"></i> ${escapeHtml(rooms.map(([, label]) => label).join(' / ') || 'Rooms')}</span>
          <span class="detail-pill"><i class="fas fa-tag"></i> Starting from ${escapeHtml(hotel.price || 'On request')}</span>
        </div>
        <p>${escapeHtml(hotel.description)}</p>
        <div class="hotel-detail-prices">
          <span class="hotel-price-before" data-hotel-before-price>${defaultBeforePrice}</span>
          <span class="hotel-price-after" data-hotel-after-price>${defaultAfterPrice}</span>
        </div>
        <a class="book-link" data-hotel-book-link href="${bookingUrl}"><i class="fas fa-paper-plane"></i> Book Hotel</a>
      </div>
    </section>

    <section class="package-detail-grid">
      <article class="package-detail-panel">
        <p class="section-kicker">Rooms</p>
        <h2>Available room types</h2>
        <div class="hotel-room-grid">
          ${
            rooms.length
              ? rooms
                  .map(
                    ([key, label]) => `<article class="hotel-room-card${key === defaultRoomKey ? ' active' : ''}" data-room-card data-room-type="${escapeHtml(key)}" data-before-price="${formatPrice(hotel.roomBeforePrices?.[key])}" data-after-price="${formatPrice(hotel.roomPrices?.[key])}">
                      <i class="fas fa-bed"></i>
                      <h3>${escapeHtml(label)} Room</h3>
                      <span>Starting from</span>
                      <del>${formatPrice(hotel.roomBeforePrices?.[key])}</del>
                      <strong>${formatPrice(hotel.roomPrices?.[key])}</strong>
                    </article>`
                  )
                  .join('')
              : '<article class="hotel-room-card"><i class="fas fa-bed"></i><h3>Available on request</h3><strong>On request</strong></article>'
          }
        </div>
      </article>

      <article class="package-detail-panel">
        <p class="section-kicker">Facilities</p>
        <h2>Hotel facilities</h2>
        <ul class="hotel-facility-grid">
          ${(hotel.facilities || []).map((item) => `<li><i class="fas fa-check"></i> ${escapeHtml(item)}</li>`).join('')}
        </ul>
      </article>
    </section>
  </main>

  ${footer}`;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const hotel = await findHotel(slug);

  return {
    title: hotel ? `${hotel.hotelName} - Halla Gulla` : 'Hotel - Halla Gulla'
  };
}

export default async function HotelDetailPage({ params }) {
  const { slug } = await params;
  const hotel = await findHotel(slug);

  if (!hotel) notFound();

  const page = {
    ...pages.packages,
    title: `${hotel.hotelName} - Halla Gulla`,
    body: createDetailBody(hotel),
    script: hotelDetailScript()
  };

  return <StaticPage page={page} />;
}
