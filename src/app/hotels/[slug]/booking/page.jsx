import { notFound } from 'next/navigation';
import pages from '@/data/pages.json';
import StaticPage from '@/components/StaticPage';
import HotelModel from '@/server/models/Hotel';
import { toHotelSlug } from '@/server/utils/hotelFrontend';

export const dynamic = 'force-dynamic';

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

async function findHotel(slug) {
  const hotels = await HotelModel.getAllHotels();
  return hotels.find((hotel) => toHotelSlug(hotel.hotelName) === slug) || null;
}

function hotelRoomOptions(roomTypes = {}) {
  return [
    ['single', 'Single'],
    ['double', 'Double'],
    ['triple', 'Triple'],
    ['quad', 'Quadruple'],
    ['sharing', 'Sharing']
  ];
}

function createHotelBookingBody(hotel) {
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
  const roomOptions = hotelRoomOptions(hotel.roomTypes);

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

    .container.hotel-booking-page {
      padding-top: 190px !important;
    }

    .hotel-booking-shell {
      align-items: start;
      display: grid;
      gap: 36px;
      grid-template-columns: minmax(0, 0.9fr) minmax(360px, 1.1fr);
    }

    .hotel-booking-summary {
      display: grid;
      gap: 22px;
    }

    .hotel-booking-media {
      border-radius: 22px;
      box-shadow: 0 18px 44px rgba(26, 71, 42, 0.12);
      height: 300px;
      overflow: hidden;
    }

    .hotel-booking-media img {
      display: block;
      height: 100%;
      object-fit: cover;
      width: 100%;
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

    .hotel-booking-copy h1 {
      color: #1a472a;
      font-size: clamp(2rem, 3.8vw, 3rem);
      line-height: 1.08;
      margin-bottom: 18px;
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

    .hotel-booking-copy p {
      color: #405240;
      font-size: 1rem;
      line-height: 1.7;
      margin-bottom: 0;
    }

    .hotel-booking-form {
      background: #fff;
      border: 1px solid #edf3ed;
      border-radius: 24px;
      box-shadow: 0 18px 50px rgba(26, 71, 42, 0.07);
      display: grid;
      gap: 18px;
      grid-template-columns: 1fr 1fr;
      padding: 28px;
    }

    .hotel-booking-form input,
    .hotel-booking-form select,
    .hotel-booking-form textarea {
      width: 100%;
      border: 2px solid #e4ece4;
      border-radius: 16px;
      background: #fff;
      color: #1e2e1e;
      font-size: 1rem;
      padding: 14px 16px;
      transition: all 0.25s ease;
    }

    .hotel-booking-form input:focus,
    .hotel-booking-form select:focus,
    .hotel-booking-form textarea:focus {
      border-color: #ffcc00;
      outline: none;
      box-shadow: 0 0 0 5px rgba(255, 204, 0, 0.16);
    }

    .hotel-booking-form .form-field.full,
    .hotel-booking-form .submit-btn,
    .hotel-booking-form .booking-success-message {
      grid-column: 1 / -1;
    }

    @media (max-width: 900px) {
      .hotel-booking-shell,
      .hotel-booking-form {
        grid-template-columns: 1fr;
      }

      .container.hotel-booking-page {
        padding-top: 180px !important;
      }

      .hotel-booking-media {
        height: 280px;
      }
    }
  </style>

  <main class="container hotel-booking-page">
    <section class="hotel-booking-shell">
      <div class="hotel-booking-summary">
        <div class="hotel-booking-media">
          <img src="${escapeHtml(image)}" alt="${escapeHtml(hotel.hotelName)}" />
        </div>
        <div class="hotel-booking-copy">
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
            <span class="detail-pill"><i class="fas fa-tag"></i> Starting from ${escapeHtml(hotel.price || 'On request')}</span>
          </div>
          <p>${escapeHtml(hotel.description)}</p>
        </div>
      </div>

      <form class="hotel-booking-form">
        <div class="form-field">
          <label for="hotelGuestName">Full Name</label>
          <input id="hotelGuestName" name="name" type="text" placeholder="Your name" required />
        </div>
        <div class="form-field">
          <label for="hotelGuestPhone">Phone Number</label>
          <input id="hotelGuestPhone" name="phone" type="tel" placeholder="03004233453" required />
        </div>
        <div class="form-field">
          <label for="hotelGuestEmail">Email Address</label>
          <input id="hotelGuestEmail" name="email" type="email" placeholder="you@example.com" />
        </div>
        <div class="form-field">
          <label for="hotelRoomType">Room Type</label>
          <select id="hotelRoomType" name="roomType" required>
            <option value="">Select room type</option>
            ${roomOptions
              .map(
                ([value, label]) =>
                  `<option value="${escapeHtml(value)}">${escapeHtml(label)}</option>`
              )
              .join('')}
          </select>
        </div>
        <div class="form-field">
          <label for="hotelDateFrom">From</label>
          <input id="hotelDateFrom" name="from" type="date" required />
        </div>
        <div class="form-field">
          <label for="hotelDateTo">To</label>
          <input id="hotelDateTo" name="to" type="date" required />
        </div>
        <div class="form-field full">
          <label for="hotelNotes">Special request | notes</label>
          <textarea id="hotelNotes" name="notes" placeholder="Room preference, arrival time, number of guests, or any special request..."></textarea>
        </div>
        <button class="submit-btn" type="submit">
          <i class="fas fa-paper-plane"></i> Submit Hotel Booking
        </button>
        <p class="booking-success-message" aria-live="polite"></p>
      </form>
    </section>
  </main>

  ${footer}`;
}

const hotelBookingScript = `
  (function() {
    "use strict";
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', function() {
      if (window.scrollY > 50) navbar.classList.add('scrolled');
      else navbar.classList.remove('scrolled');
    });

    document.querySelectorAll('.hotel-booking-form').forEach(function(form) {
      const requestedRoomType = new URLSearchParams(window.location.search).get('roomType');
      const roomSelect = form.querySelector('#hotelRoomType');
      if (requestedRoomType && roomSelect) {
        Array.from(roomSelect.options).forEach(function(option) {
          if (option.value === requestedRoomType) option.selected = true;
        });
      }

      form.addEventListener('submit', function(event) {
        event.preventDefault();
        const message = form.querySelector('.booking-success-message');
        if (message) {
          message.textContent = 'Your request has been submitted. Our team will contact you soon.';
          message.style.display = 'block';
        }
        form.reset();
      });
    });
  })();
`;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const hotel = await findHotel(slug);

  return {
    title: hotel ? `Book ${hotel.hotelName} - Halla Gulla` : 'Book Hotel - Halla Gulla'
  };
}

export default async function HotelBookingPage({ params }) {
  const { slug } = await params;
  const hotel = await findHotel(slug);

  if (!hotel) notFound();

  const page = {
    ...pages.packages,
    title: `Book ${hotel.hotelName} - Halla Gulla`,
    body: createHotelBookingBody(hotel),
    script: hotelBookingScript
  };

  return <StaticPage page={page} />;
}
