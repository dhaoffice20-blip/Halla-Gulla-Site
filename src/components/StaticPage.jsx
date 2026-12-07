'use client';

import { useEffect } from 'react';

function addDestinationsFooterLink(body) {
  const destinationsFooterLink = '<li><a href="/destinations"><i class="fas fa-chevron-right"></i>Destinations</a></li>';
  if (!body || body.includes(destinationsFooterLink)) return body;

  return body.replace(
    '<li><a href="/packages"><i class="fas fa-chevron-right"></i>Packages</a></li>',
    `<li><a href="/packages"><i class="fas fa-chevron-right"></i>Packages</a></li>\n          ${destinationsFooterLink}`
  );
}

function addHotelsNavLink(body) {
  if (!body || body.includes('href="/hotels"')) return body;

  return body.replace(
    '<a href="/why-us">Why Us</a>',
    '<a href="/hotels">Hotels</a>\n      <a href="/why-us">Why Us</a>'
  );
}

function addDestinationsNavLink(body) {
  if (!body || body.includes('href="/destinations"')) return body;

  return body.replace(
    '<a href="/packages">Packages</a>',
    '<a href="/packages">Packages</a>\n      <a href="/destinations">Destinations</a>'
  );
}

function renderStarsForScore(score) {
  const rating = Number(score);
  if (!Number.isFinite(rating)) return '';

  const roundedToHalf = Math.round(rating * 2) / 2;
  const fullStars = Math.floor(roundedToHalf);
  const hasHalfStar = roundedToHalf % 1 !== 0;
  const emptyStars = Math.max(0, 5 - fullStars - (hasHalfStar ? 1 : 0));
  const stars = [
    ...Array.from({ length: fullStars }, () => '<i class="fas fa-star" aria-hidden="true"></i>'),
    ...(hasHalfStar ? ['<i class="fas fa-star-half-alt" aria-hidden="true"></i>'] : []),
    ...Array.from({ length: emptyStars }, () => '<i class="far fa-star" aria-hidden="true"></i>')
  ].join('');

  return `<span class="review-stars" aria-label="${score} out of 5 stars">${stars}</span>`;
}

function replaceReviewPlaceholders(body) {
  if (!body) return body;

  return body.replace(
    /<div class="review-rating">(?:\?{5}|[^<]*?)\s*<span class="review-score">([0-9.]+)<\/span><\/div>/g,
    (_, score) => `<div class="review-rating">${renderStarsForScore(score)} <span class="review-score">${score}</span></div>`
  );
}

function addReviewStarStyles(style) {
  if (!style || style.includes('.review-stars')) return style;

  return `${style}

    .review-rating {
      align-items: center;
      display: flex;
      gap: 10px;
    }

    .review-stars {
      color: #ffcc00;
      display: inline-flex;
      gap: 2px;
      letter-spacing: 0;
      line-height: 1;
    }

    .review-stars i {
      color: #ffcc00;
      font-size: 0.82rem;
    }
  `;
}

function addPackageCardStyles(style) {
  if (!style || style.includes('.clickable-package-card')) return style;

  return `${style}

    .clickable-package-card {
      cursor: pointer;
      overflow: hidden;
      transition: transform 0.28s ease, box-shadow 0.28s ease;
    }

    .clickable-package-card:focus-visible {
      outline: 3px solid rgba(255, 204, 0, 0.75);
      outline-offset: 4px;
    }

    .clickable-package-card:hover {
      transform: translateY(-6px);
      box-shadow: 0 24px 58px rgba(26, 71, 42, 0.14);
    }

    .package-image-badges {
      bottom: 16px;
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      left: 16px;
      position: absolute;
      z-index: 2;
    }

    .package-image-badges .duration-badge {
      align-items: center;
      display: inline-flex;
      gap: 7px;
      margin: 0;
      position: static;
    }

    .package-body h3 {
      margin-top: 0;
    }

    .package-card-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 18px;
    }

    .package-card-pills span {
      align-items: center;
      background: #ffcc00;
      border-radius: 999px;
      color: #1a472a;
      display: inline-flex;
      font-size: 0.84rem;
      font-weight: 900;
      gap: 6px;
      justify-content: center;
      min-width: 82px;
      padding: 8px 11px;
    }

    .package-card-pills span i {
      color: #1a472a;
    }

    .package-feature-price {
      align-items: center;
      display: flex;
      gap: 14px;
      justify-content: space-between;
    }

    .package-feature-price span {
      align-items: center;
      display: inline-flex;
      gap: 8px;
    }

    .package-feature-price strong {
      color: #1a472a;
      font-size: 1.28rem;
      font-weight: 900;
      letter-spacing: 0;
      white-space: nowrap;
    }

    .package-actions {
      display: block;
    }

    .package-actions .package-book-link {
      font-size: 1.08rem;
      justify-content: center;
      padding: 15px 20px;
      width: 100%;
    }

    .hotel-card .package-meta {
      align-items: center;
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }

    .hotel-card .package-meta span {
      align-items: center;
      background: #ffcc00;
      border-radius: 999px;
      color: #1a472a;
      display: inline-flex;
      font-size: 0.7rem;
      font-weight: 850;
      gap: 5px;
      padding: 6px 8px;
    }

    .hotel-card .package-meta span i {
      color: #1a472a;
    }

    .hotel-card-price {
      align-items: center;
      background: #f4faf6;
      border: 1px solid #dcefe3;
      border-radius: 18px;
      display: flex;
      justify-content: space-between;
      gap: 14px;
      margin: 18px 0 14px;
      padding: 14px 16px;
    }

    .hotel-card-price span {
      color: #516251;
      font-size: 0.86rem;
      font-weight: 800;
    }

    .hotel-card-price strong {
      color: #1a472a;
      font-size: 1.2rem;
      font-weight: 950;
      white-space: nowrap;
    }
  `;
}

function hydrateReviewStars() {
  document.querySelectorAll('.review-rating').forEach((ratingElement) => {
    const scoreElement = ratingElement.querySelector('.review-score');
    if (!scoreElement) return;

    const score = scoreElement.textContent?.trim();
    if (!score || ratingElement.querySelector('.review-stars')) return;

    ratingElement.innerHTML = `${renderStarsForScore(score)} <span class="review-score">${score}</span>`;
  });
}

function initPackageCardLinks() {
  document.querySelectorAll('.clickable-package-card[data-href]').forEach((card) => {
    if (card.dataset.cardLinkReady === 'true') return;
    card.dataset.cardLinkReady = 'true';

    function openCard() {
      const href = card.getAttribute('data-href');
      if (href) window.location.href = href;
    }

    card.addEventListener('click', (event) => {
      if (event.target.closest('a, button, input, select, textarea')) return;
      openCard();
    });

    card.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      openCard();
    });
  });
}

function initSiteMenu() {
  const trigger = document.querySelector('.site-menu-trigger');
  document.querySelector('.site-menu-overlay')?.remove();
  document.querySelector('.site-menu-drawer')?.remove();
  document.body.classList.remove('site-menu-open');

  if (!trigger) return;

  const drawer = document.createElement('aside');
  drawer.className = 'site-menu-drawer';
  drawer.setAttribute('aria-hidden', 'true');
  drawer.innerHTML = `
    <div class="site-menu-head">
      <div class="site-menu-brand">
        <img src="/assets/black-logo.png" alt="Halla Gulla logo" />
      </div>
      <button class="site-menu-close" type="button" aria-label="Close site menu">&times;</button>
    </div>
    <div class="site-menu-body">
      <h2>Explore Halla Gulla</h2>
      <nav class="site-menu-grid" aria-label="Side menu">
        <a class="site-menu-card" href="/"><i class="fas fa-house"></i><span>Home</span></a>
        <a class="site-menu-card" href="/about"><i class="fas fa-circle-info"></i><span>About</span></a>
        <a class="site-menu-card" href="/packages"><i class="fas fa-suitcase-rolling"></i><span>Packages</span></a>
        <a class="site-menu-card" href="/hotels"><i class="fas fa-hotel"></i><span>Hotels</span></a>
        <a class="site-menu-card" href="/destinations"><i class="fas fa-mountain-sun"></i><span>Destinations</span></a>
        <a class="site-menu-card" href="/why-us"><i class="fas fa-star"></i><span>Why Us</span></a>
        <a class="site-menu-card" href="/booking"><i class="fas fa-calendar-check"></i><span>Booking</span></a>
        <a class="site-menu-card" href="/contact"><i class="fas fa-headset"></i><span>Contact</span></a>
      </nav>
    </div>
    <div class="site-menu-actions">
      <a class="site-menu-contact whatsapp" href="https://wa.link/k8l1po">
        <i class="fab fa-whatsapp"></i><span>WhatsApp us</span>
      </a>
      <a class="site-menu-contact" href="mailto:Info@hallagulla.pk">
        <i class="fas fa-paper-plane"></i><span>Email: Info@hallagulla.pk</span>
      </a>
    </div>
  `;

  const overlay = document.createElement('div');
  overlay.className = 'site-menu-overlay';
  document.body.appendChild(overlay);
  document.body.appendChild(drawer);

  const closeButton = drawer.querySelector('.site-menu-close');

  function openMenu() {
    document.body.classList.add('site-menu-open');
    trigger.setAttribute('aria-expanded', 'true');
    drawer.setAttribute('aria-hidden', 'false');
  }

  function closeMenu() {
    document.body.classList.remove('site-menu-open');
    trigger.setAttribute('aria-expanded', 'false');
    drawer.setAttribute('aria-hidden', 'true');
  }

  trigger.addEventListener('click', openMenu);
  closeButton.addEventListener('click', closeMenu);
  overlay.addEventListener('click', closeMenu);
  document.addEventListener('keydown', function onEscape(event) {
    if (event.key === 'Escape') closeMenu();
  });
}

export default function StaticPage({ page }) {
  useEffect(() => {
    document.title = page.title;

    try {
      // The original static pages keep their small DOM scripts here.
      Function(page.script)();
    } catch (error) {
      console.error('Page script failed:', error);
    }

    initSiteMenu();
    hydrateReviewStars();
    initPackageCardLinks();

    return () => {
      document.body.classList.remove('site-menu-open');
      document.querySelector('.site-menu-overlay')?.remove();
      document.querySelector('.site-menu-drawer')?.remove();
    };
  }, [page]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: addPackageCardStyles(addReviewStarStyles(page.style)) }} />
      <div
        dangerouslySetInnerHTML={{
          __html: replaceReviewPlaceholders(
            addHotelsNavLink(addDestinationsNavLink(addDestinationsFooterLink(page.body)))
          )
        }}
      />
    </>
  );
}
