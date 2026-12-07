function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function toPlaceSlug(destination = '') {
  return String(destination)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function toDaysValue(duration = '') {
  const match = String(duration).match(/\d+/);
  return match ? match[0] : 'custom';
}

function toPackageSlug(value = '') {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function formatPrice(value = '') {
  const amount = String(value).trim();
  if (!amount) return 'PKR 0';

  const numericAmount = Number(amount.replace(/pkr/gi, '').replace(/,/g, '').trim());
  if (!Number.isFinite(numericAmount)) return `PKR ${escapeHtml(amount)}`;

  return `PKR ${numericAmount.toLocaleString('en-US')}`;
}

function truncateText(value = '', maxLength = 160) {
  const text = String(value || '').trim();
  if (text.length <= maxLength) return text;

  return `${text.slice(0, maxLength).trimEnd()}...`;
}

function renderFrontendPackageCard(item) {
  const name = escapeHtml(item.packageName);
  const destination = escapeHtml(item.destination);
  const duration = escapeHtml(item.duration);
  const price = formatPrice(item.afterPrice || item.price);
  const description = escapeHtml(truncateText(item.description, 160));
  const image = escapeHtml(item.image);
  const bookingUrl = `/booking?tab=package&package=${encodeURIComponent(item.packageName)}`;
  const viewUrl = `/packages/${toPackageSlug(item.packageName)}`;

  return `<article class="package-card clickable-package-card" data-href="${viewUrl}" data-place="${escapeHtml(toPlaceSlug(item.destination))}" data-days="${escapeHtml(toDaysValue(item.duration))}" role="link" tabindex="0" aria-label="View details for ${name}">
        <div class="package-img">
          <img src="${image}" alt="${name}" />
        </div>
        <div class="package-body">
          <div class="package-card-pills">
            <span><i class="fas fa-location-dot"></i> ${destination}</span>
            <span><i class="fas fa-clock"></i> ${duration}</span>
          </div>
          <h3>${name}</h3>
          <p>${description}</p>
          <ul class="package-details">
            <li><i class="fas fa-check"></i> Duration: ${duration}</li>
            <li><i class="fas fa-check"></i> Destination: ${destination}</li>
            <li class="package-feature-price"><span><i class="fas fa-check"></i> ${item.featured ? 'Featured package' : 'Available for booking'}</span><strong>${price}</strong></li>
          </ul>
          <div class="package-actions">
            <a class="book-link package-book-link" href="${bookingUrl}"><i class="fas fa-paper-plane"></i> Book Package</a>
          </div>
        </div>
      </article>`;
}

function injectAdminPackages(pageBody, packages = []) {
  const cards = packages.map(renderFrontendPackageCard).join('\n\n      ');
  return pageBody.replace(
    /<section class="packages-grid" id="packagesGrid">[\s\S]*?<\/section>\s*<section class="empty-state"/,
    `<section class="packages-grid" id="packagesGrid">\n      ${cards}\n    </section>\n\n    <section class="empty-state"`
  );
}

function renderBookingPackageOption(item) {
  const name = escapeHtml(item.packageName);
  const destination = escapeHtml(item.destination);
  const duration = escapeHtml(item.duration);

  return `<option data-place="${destination}" data-days="${duration}">${name} - ${duration}</option>`;
}

function injectBookingPackageOptions(pageBody, packages = []) {
  const options = packages.map(renderBookingPackageOption).join('\n              ');

  return pageBody.replace(
    /<select id="packageSelect" name="package" required>[\s\S]*?<\/select>/,
    `<select id="packageSelect" name="package" required>
              <option value="">Choose package</option>
              ${options}
            </select>`
  );
}

module.exports = {
  injectBookingPackageOptions,
  injectAdminPackages,
  renderFrontendPackageCard,
  toPackageSlug
};
