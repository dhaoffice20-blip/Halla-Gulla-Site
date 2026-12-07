const { pageShell, sidebar } = require('./adminViews');

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatDate(value) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value));
}

function formatHighlights(value = []) {
  return Array.isArray(value) ? value.join('\n') : String(value || '');
}

function formatItinerary(value = []) {
  if (!Array.isArray(value)) return String(value || '');

  return value
    .map((item) => {
      const title = String(item.title || '').trim();
      const text = String(item.text || '').trim();
      return text ? `${title} | ${text}` : title;
    })
    .filter(Boolean)
    .join('\n');
}

function renderPackagesList({ admin, packages, search, currentPage, totalPages, total }) {
  const query = search ? `&search=${encodeURIComponent(search)}` : '';

  return pageShell({
    title: 'Packages - Halla Gulla Admin',
    body: `<main class="admin-shell">
      ${sidebar('Packages')}
      <section class="admin-main">
        <div class="admin-page-head">
          <div>
            <p class="section-kicker">Admin Dashboard</p>
            <h1>Packages</h1>
            <p class="admin-muted">Manage tour packages shown on the frontend package listing.</p>
          </div>
          <a class="admin-btn admin-btn-small" href="/admin/packages/new">
            <i class="fas fa-plus"></i> Add New
          </a>
        </div>

        <form class="admin-search" action="/admin/packages" method="GET">
          <div class="admin-field">
            <label for="search">Search Packages</label>
            <input id="search" name="search" type="search" placeholder="Search by name, destination, duration, price" value="${escapeHtml(search)}" />
          </div>
          <button class="admin-btn admin-btn-small" type="submit">
            <i class="fas fa-magnifying-glass"></i> Search
          </button>
          <a class="admin-link-btn" href="/admin/packages">Reset</a>
        </form>

        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Package</th>
                <th>Destination</th>
                <th>Duration</th>
                <th>Price</th>
                <th>Featured</th>
                <th>Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${
                packages.length
                  ? packages
                      .map(
                        (item) => `<tr>
                          <td><img class="admin-thumb" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.packageName)}" /></td>
                          <td>
                            <strong>${escapeHtml(item.packageName)}</strong>
                            <span>${escapeHtml(item.description)}</span>
                          </td>
                          <td>${escapeHtml(item.destination)}</td>
                          <td>${escapeHtml(item.duration)}</td>
                          <td>${escapeHtml(item.afterPrice || item.price)}</td>
                          <td>${item.featured ? 'Yes' : 'No'}</td>
                          <td>${formatDate(item.updatedAt)}</td>
                          <td>
                            <div class="admin-actions">
                              <a class="admin-icon-btn" href="/admin/packages/${item.id}/edit" aria-label="Edit ${escapeHtml(item.packageName)}">
                                <i class="fas fa-pen"></i>
                              </a>
                              <form action="/admin/packages/${item.id}" method="POST" onsubmit="return confirm('Delete this package?');">
                                <input type="hidden" name="_method" value="DELETE" />
                                <button class="admin-icon-btn danger" type="submit" aria-label="Delete ${escapeHtml(item.packageName)}">
                                  <i class="fas fa-trash"></i>
                                </button>
                              </form>
                            </div>
                          </td>
                        </tr>`
                      )
                      .join('')
                  : `<tr><td colspan="8" class="admin-empty">No packages found.</td></tr>`
              }
            </tbody>
          </table>
        </div>

        <div class="admin-pagination">
          <span>Showing ${packages.length} of ${total} packages</span>
          <div>
            <a class="${currentPage <= 1 ? 'disabled' : ''}" href="/admin/packages?page=${currentPage - 1}${query}">Previous</a>
            <span>Page ${currentPage} of ${totalPages}</span>
            <a class="${currentPage >= totalPages ? 'disabled' : ''}" href="/admin/packages?page=${currentPage + 1}${query}">Next</a>
          </div>
        </div>
      </section>
    </main>`
  });
}

function renderPackageForm({ admin, mode, packageData, errors = [] }) {
  const isEdit = mode === 'edit';
  const title = isEdit ? 'Edit Package' : 'Add Package';
  const action = isEdit ? `/admin/packages/${packageData.id}?_method=PUT` : '/admin/packages';

  return pageShell({
    title: `${title} - Halla Gulla Admin`,
    body: `<main class="admin-shell">
      ${sidebar('Packages')}
      <section class="admin-main">
        <div class="admin-page-head">
          <div>
            <p class="section-kicker">Packages</p>
            <h1>${title}</h1>
            <p class="admin-muted">Use the same package details that appear on the frontend listing.</p>
          </div>
          <a class="admin-link-btn" href="/admin/packages">
            <i class="fas fa-arrow-left"></i> Back
          </a>
        </div>

        ${
          errors.length
            ? `<div class="admin-error">${errors.map((error) => escapeHtml(error)).join('<br />')}</div>`
            : ''
        }

        <form class="booking-form admin-package-form" action="${action}" method="POST" enctype="multipart/form-data">
          ${isEdit ? `<input type="hidden" name="existingImage" value="${escapeHtml(packageData.image)}" />` : ''}
          <div class="form-field">
            <label for="packageName">Package Name</label>
            <input id="packageName" name="packageName" type="text" placeholder="Hunza Valley Classic" value="${escapeHtml(packageData.packageName)}" required />
          </div>
          <div class="form-field">
            <label for="destination">Destination</label>
            <input id="destination" name="destination" type="text" placeholder="Hunza" value="${escapeHtml(packageData.destination)}" required />
          </div>
          <div class="form-field">
            <label for="duration">Duration</label>
            <select id="duration" name="duration" required>
              ${['', '3 Days', '5 Days', '7 Days', 'Custom Duration']
                .map((duration) => {
                  const label = duration || 'Select duration';
                  const selected = packageData.duration === duration ? ' selected' : '';
                  return `<option value="${escapeHtml(duration)}"${selected}>${escapeHtml(label)}</option>`;
                })
                .join('')}
            </select>
          </div>
          <div class="form-field">
            <label for="beforePrice">Before Price</label>
            <input id="beforePrice" name="beforePrice" type="text" placeholder="PKR 65,000" value="${escapeHtml(packageData.beforePrice)}" />
          </div>
          <div class="form-field">
            <label for="afterPrice">After Price</label>
            <input id="afterPrice" name="afterPrice" type="text" placeholder="PKR 55,000" value="${escapeHtml(packageData.afterPrice || packageData.price)}" required />
            <input name="price" type="hidden" value="${escapeHtml(packageData.afterPrice || packageData.price)}" />
          </div>
          <div class="form-field full">
            <label for="imageFile">Image</label>
            ${
              isEdit && packageData.image
                ? `<div class="admin-current-image"><img class="admin-thumb" src="${escapeHtml(packageData.image)}" alt="${escapeHtml(packageData.packageName)}" /><span>Current image selected</span></div>`
                : ''
            }
            <input id="imageFile" name="imageFile" type="file" accept="image/*"${isEdit ? '' : ' required'} />
          </div>
          <div class="form-field">
            <label for="featured">Featured</label>
            <select id="featured" name="featured">
              <option value="no"${!packageData.featured ? ' selected' : ''}>No</option>
              <option value="yes"${packageData.featured ? ' selected' : ''}>Yes</option>
            </select>
          </div>
          <div class="form-field full">
            <label for="description">Description</label>
            <textarea id="description" name="description" placeholder="A balanced tour with scenic stops, hotel stay, and guided sightseeing..." required>${escapeHtml(packageData.description)}</textarea>
          </div>
          <div class="form-field full">
            <label for="highlights">Highlights</label>
            <textarea id="highlights" name="highlights" placeholder="Karimabad and heritage viewpoints&#10;Attabad Lake and Passu Cones&#10;Local bazaar and mountain photography">${escapeHtml(formatHighlights(packageData.highlights))}</textarea>
          </div>
          <div class="form-field full">
            <label for="itinerary">Itinerary</label>
            <textarea id="itinerary" name="itinerary" placeholder="Arrival and transfer | Pickup, hotel check-in, and light sightseeing.&#10;Sightseeing day | Scenic stops, local food, photography, and overnight stay.&#10;Breakfast and return | Checkout, return travel, and short stops.">${escapeHtml(formatItinerary(packageData.itinerary))}</textarea>
          </div>
          <button class="submit-btn admin-btn" type="submit">
            <i class="fas fa-floppy-disk"></i> ${isEdit ? 'Update Package' : 'Create Package'}
          </button>
        </form>
      </section>
    </main>`
  });
}

module.exports = {
  renderPackageForm,
  renderPackagesList
};
