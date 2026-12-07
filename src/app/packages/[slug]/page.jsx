import { notFound } from 'next/navigation';
import pages from '@/data/pages.json';
import StaticPage from '@/components/StaticPage';
import PackageModel from '@/server/models/Package';
import { findPackageDetail } from '@/server/utils/packageDetails';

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
  if (!raw) return '';

  const numeric = Number(raw.replace(/pkr/gi, '').replace(/,/g, '').trim());
  if (!Number.isFinite(numeric)) return escapeHtml(raw);

  return `PKR ${numeric.toLocaleString('en-US')}`;
}

function createDetailBody(packageData) {
  const packagesBody = pages.packages.body;
  const mainStart = packagesBody.indexOf('<main class="container">');
  const footerStart = packagesBody.indexOf('<footer class="site-footer">');
  const beforeMain = packagesBody
    .slice(0, mainStart)
    .replace(/<section class="inner-banner">[\s\S]*?<\/section>\s*/, '');
  const footer = packagesBody.slice(footerStart);
  const bookingUrl = `/booking?tab=package&package=${encodeURIComponent(packageData.packageName)}`;
  const beforePrice = formatPrice(packageData.beforePrice);
  const afterPrice = formatPrice(packageData.afterPrice || packageData.price);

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

    .package-detail-copy > p {
      color: #405240;
      font-size: 1rem;
      line-height: 1.7;
      margin-bottom: 24px;
    }

    .detail-prices {
      align-items: center;
      display: flex;
      flex-wrap: wrap;
      gap: 22px;
      margin-bottom: 24px;
    }

    .price-pill {
      display: inline-flex;
      font-weight: 950;
      position: relative;
    }

    .price-before {
      color: #b51f1f;
      font-size: 1.04rem;
      font-weight: 950;
      overflow: hidden;
      padding: 0 4px;
      transform: translateX(6px);
    }

    .price-before::after {
      background: #d33a3a;
      content: '';
      height: 2px;
      left: 0;
      position: absolute;
      right: 0;
      top: 50%;
      transform: translateY(-50%);
    }

    .price-after {
      color: #1a472a;
      font-size: 1.22rem;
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

  <main class="container package-detail-page">
    <section class="package-detail-hero">
      <div class="package-detail-media">
        <img src="${escapeHtml(packageData.image)}" alt="${escapeHtml(packageData.packageName)}" />
      </div>
      <div class="package-detail-copy">
        <div class="detail-breadcrumbs">
          <a href="/">Home</a>
          <i class="fas fa-chevron-right"></i>
          <a href="/packages">Packages</a>
          <i class="fas fa-chevron-right"></i>
          <span>${escapeHtml(packageData.packageName)}</span>
        </div>
        <h1>${escapeHtml(packageData.packageName)}</h1>
        <div class="detail-pills">
          <span class="detail-pill"><i class="fas fa-location-dot"></i> ${escapeHtml(packageData.destination)}</span>
          <span class="detail-pill"><i class="fas fa-clock"></i> ${escapeHtml(packageData.duration)}</span>
        </div>
        <p>${escapeHtml(packageData.description)}</p>
        <div class="detail-prices">
          ${beforePrice ? `<span class="price-pill price-before">${beforePrice}</span>` : ''}
          <span class="price-pill price-after">${afterPrice}</span>
        </div>
        <a class="book-link" href="${bookingUrl}"><i class="fas fa-paper-plane"></i> Book Package</a>
      </div>
    </section>

    <section class="package-detail-grid">
      <article class="package-detail-panel">
        <p class="section-kicker">Plan</p>
        <h2>Day by day itinerary</h2>
        <div class="itinerary-list">
          ${packageData.itinerary
            .map(
              (day, index) => `<div class="itinerary-item">
                <strong>Day ${index + 1}: ${escapeHtml(day.title)}</strong>
                <p>${escapeHtml(day.text)}</p>
              </div>`
            )
            .join('')}
        </div>
      </article>

      <article class="package-detail-panel">
        <p class="section-kicker">Highlights</p>
        <h2>What is included</h2>
        <ul class="package-details">
          ${packageData.highlights.map((item) => `<li><i class="fas fa-check"></i> ${escapeHtml(item)}</li>`).join('')}
        </ul>
      </article>
    </section>
  </main>

  ${footer}`;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const adminPackages = await PackageModel.getAllPackages();
  const packageData = findPackageDetail(slug, adminPackages);

  return {
    title: packageData ? `${packageData.packageName} - Halla Gulla` : 'Package - Halla Gulla'
  };
}

export default async function PackageDetailPage({ params }) {
  const { slug } = await params;
  const adminPackages = await PackageModel.getAllPackages();
  const packageData = findPackageDetail(slug, adminPackages);

  if (!packageData) notFound();

  const page = {
    ...pages.packages,
    title: `${packageData.packageName} - Halla Gulla`,
    body: createDetailBody(packageData),
    script: pages.packages.script.replace(/booking\.html\?/g, '/booking?')
  };

  return <StaticPage page={page} />;
}
