function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function roomTypeLabels(roomTypes = {}) {
  return [
    ['single', 'Single'],
    ['double', 'Double'],
    ['triple', 'Triple'],
    ['quad', 'Quad']
  ]
    .filter(([key]) => roomTypes[key])
    .map(([, label]) => label);
}

function toHotelSlug(value = '') {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function formatPrice(value = '') {
  const raw = String(value || '').trim();
  if (!raw) return 'On request';

  const numeric = Number(raw.replace(/pkr/gi, '').replace(/,/g, '').trim());
  if (!Number.isFinite(numeric)) return escapeHtml(raw);

  return `PKR ${numeric.toLocaleString('en-US')}`;
}

function renderHotelCard(hotel) {
  const name = escapeHtml(hotel.hotelName);
  const location = escapeHtml(hotel.location);
  const price = formatPrice(hotel.price);
  const description = escapeHtml(hotel.description);
  const image = escapeHtml(hotel.images?.[0] || '/assets/about-main-1.jpg');
  const facilities = (hotel.facilities || []).slice(0, 3);
  const rooms = roomTypeLabels(hotel.roomTypes);
  const viewUrl = `/hotels/${toHotelSlug(hotel.hotelName)}`;
  const bookingUrl = `/hotels/${toHotelSlug(hotel.hotelName)}/booking`;

  return `<article class="package-card hotel-card clickable-package-card" data-href="${viewUrl}" role="link" tabindex="0" aria-label="View details for ${name}">
        <div class="package-img">
          <img src="${image}" alt="${name}" />
        </div>
        <div class="package-body">
          <div class="package-meta">
            <span><i class="fas fa-location-dot"></i> ${location}</span>
            <span><i class="fas fa-bed"></i> ${escapeHtml(rooms.join(' / ') || 'Rooms')}</span>
          </div>
          <h3>${name}</h3>
          <p>${description}</p>
          <ul class="package-details">
            ${facilities
              .map((facility) => `<li><i class="fas fa-check"></i> ${escapeHtml(facility)}</li>`)
              .join('')}
            <li><i class="fas fa-check"></i> Room Types: ${escapeHtml(rooms.join(', ') || 'On request')}</li>
          </ul>
          <div class="hotel-card-price"><span>Starting from</span><strong>${price}</strong></div>
          <div class="package-actions">
            <a class="book-link package-book-link" href="${bookingUrl}"><i class="fas fa-paper-plane"></i> Book Hotel</a>
          </div>
        </div>
      </article>`;
}

function createHotelsPageBody(packagesBody, hotels = []) {
  const mainStart = packagesBody.indexOf('<main class="container">');
  const footerStart = packagesBody.indexOf('<footer class="site-footer">');
  const beforeMain = packagesBody
    .slice(0, mainStart)
    .replace('<a class="active" href="/packages">Packages</a>', '<a href="/packages">Packages</a>')
    .replace('<a href="/why-us">Why Us</a>', '<a class="active" href="/hotels">Hotels</a>\n      <a href="/why-us">Why Us</a>')
    .replace('<span>Packages</span>', '<span>Hotels</span>')
    .replace('<h1>Tour Packages</h1>', '<h1>Hotels</h1>');
  const footer = packagesBody.slice(footerStart);
  const hotelCards = hotels.length
    ? hotels.map(renderHotelCard).join('\n\n      ')
    : `<section class="empty-state" style="display: block;">
      <i class="fas fa-hotel"></i>
      <h3>No hotels added yet</h3>
      <p>Hotel options added from the admin panel will appear here automatically.</p>
    </section>`;

  return `${beforeMain}

  <main class="container">
    <div class="section-head">
      <div>
        <p class="section-kicker">Comfortable stays</p>
        <h2>Hotels for your travel plans.</h2>
      </div>
    </div>

    <section class="packages-grid" id="hotelsGrid">
      ${hotelCards}
    </section>
  </main>

  ${footer}`;
}

module.exports = {
  createHotelsPageBody,
  roomTypeLabels,
  toHotelSlug
};
