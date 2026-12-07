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

function renderHotelsList({ hotels, search }) {
  return pageShell({
    title: 'Hotels - Halla Gulla Admin',
    body: `<main class="admin-shell">
      ${sidebar('Hotels')}
      <section class="admin-main">
        <div class="admin-page-head">
          <div>
            <p class="section-kicker">Admin Dashboard</p>
            <h1>Hotels</h1>
            <p class="admin-muted">Manage hotel options shown on the frontend hotel listing.</p>
          </div>
          <a class="admin-btn admin-btn-small" href="/admin/hotels/new">
            <i class="fas fa-plus"></i> Add New
          </a>
        </div>

        <form class="admin-search" action="/admin/hotels" method="GET">
          <div class="admin-field">
            <label for="search">Search Hotels</label>
            <input id="search" name="search" type="search" placeholder="Search by name, location, facility, room type" value="${escapeHtml(search)}" />
          </div>
          <button class="admin-btn admin-btn-small" type="submit">
            <i class="fas fa-magnifying-glass"></i> Search
          </button>
          <a class="admin-link-btn" href="/admin/hotels">Reset</a>
        </form>

        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Hotel</th>
                <th>Location</th>
                <th>Price</th>
                <th>Facilities</th>
                <th>Room Types</th>
                <th>Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${
                hotels.length
                  ? hotels
                      .map(
                        (hotel) => `<tr>
                          <td><img class="admin-thumb" src="${escapeHtml(hotel.images?.[0] || '')}" alt="${escapeHtml(hotel.hotelName)}" /></td>
                          <td>
                            <strong>${escapeHtml(hotel.hotelName)}</strong>
                            <span>${escapeHtml(hotel.description)}</span>
                          </td>
                          <td>${escapeHtml(hotel.location)}</td>
                          <td>${escapeHtml(hotel.price)}</td>
                          <td>${escapeHtml((hotel.facilities || []).join(', '))}</td>
                          <td>${escapeHtml(roomTypeLabels(hotel.roomTypes).join(', '))}</td>
                          <td>${formatDate(hotel.updatedAt)}</td>
                          <td>
                            <div class="admin-actions">
                              <a class="admin-icon-btn" href="/admin/hotels/${hotel.id}/edit" aria-label="Edit ${escapeHtml(hotel.hotelName)}">
                                <i class="fas fa-pen"></i>
                              </a>
                              <form action="/admin/hotels/${hotel.id}" method="POST" onsubmit="return confirm('Delete this hotel?');">
                                <input type="hidden" name="_method" value="DELETE" />
                                <button class="admin-icon-btn danger" type="submit" aria-label="Delete ${escapeHtml(hotel.hotelName)}">
                                  <i class="fas fa-trash"></i>
                                </button>
                              </form>
                            </div>
                          </td>
                        </tr>`
                      )
                      .join('')
                  : `<tr><td colspan="8" class="admin-empty">No hotels found.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </section>
    </main>`
  });
}

function checkboxField(name, label, checked) {
  return `<label class="admin-check">
    <input type="checkbox" name="${name}" value="yes"${checked ? ' checked' : ''} />
    <span>${label}</span>
  </label>`;
}

function renderHotelForm({ mode, hotelData, errors = [] }) {
  const isEdit = mode === 'edit';
  const title = isEdit ? 'Edit Hotel' : 'Add Hotel';
  const action = isEdit ? `/admin/hotels/${hotelData.id}?_method=PUT` : '/admin/hotels';
  const currentImage = hotelData.images?.[0] || '';

  return pageShell({
    title: `${title} - Halla Gulla Admin`,
    body: `<main class="admin-shell">
      ${sidebar('Hotels')}
      <section class="admin-main">
        <div class="admin-page-head">
          <div>
            <p class="section-kicker">Hotels</p>
            <h1>${title}</h1>
            <p class="admin-muted">Add hotel details that should appear on the frontend hotel listing.</p>
          </div>
          <a class="admin-link-btn" href="/admin/hotels">
            <i class="fas fa-arrow-left"></i> Back
          </a>
        </div>

        ${
          errors.length
            ? `<div class="admin-error">${errors.map((error) => escapeHtml(error)).join('<br />')}</div>`
            : ''
        }

        <form class="booking-form admin-hotel-form" action="${action}" method="POST" enctype="multipart/form-data">
          ${isEdit ? `<input type="hidden" name="existingImages" value="${escapeHtml((hotelData.images || []).join('\n'))}" />` : ''}
          <div class="form-field">
            <label for="hotelName">Hotel Name</label>
            <input id="hotelName" name="hotelName" type="text" placeholder="Serene View Hotel" value="${escapeHtml(hotelData.hotelName)}" required />
          </div>
          <div class="form-field">
            <label for="location">Location</label>
            <input id="location" name="location" type="text" placeholder="Hunza" value="${escapeHtml(hotelData.location)}" required />
          </div>
          <div class="form-field">
            <label for="price">Starting Price</label>
            <input id="price" name="price" type="text" placeholder="PKR 12,000" value="${escapeHtml(hotelData.price)}" required />
          </div>
          <div class="form-field full">
            <label for="description">Description</label>
            <textarea id="description" name="description" placeholder="Describe the hotel, view, comfort level, and nearby attractions..." required>${escapeHtml(hotelData.description)}</textarea>
          </div>
          <div class="form-field full">
            <label for="facilities">Facilities</label>
            <textarea id="facilities" name="facilities" placeholder="WiFi, Parking, Breakfast, Hot Water" required>${escapeHtml((hotelData.facilities || []).join('\n'))}</textarea>
          </div>
          <div class="form-field full">
            <label>Room Types</label>
            <div class="admin-check-grid">
              ${checkboxField('single', 'Single', hotelData.roomTypes?.single)}
              ${checkboxField('double', 'Double', hotelData.roomTypes?.double)}
              ${checkboxField('triple', 'Triple', hotelData.roomTypes?.triple)}
              ${checkboxField('quad', 'Quad', hotelData.roomTypes?.quad)}
            </div>
          </div>
          <div class="form-field">
            <label for="singleBeforePrice">Single Before Price</label>
            <input id="singleBeforePrice" name="singleBeforePrice" type="text" placeholder="PKR 8,000" value="${escapeHtml(hotelData.roomBeforePrices?.single)}" />
          </div>
          <div class="form-field">
            <label for="singlePrice">Single Room Price</label>
            <input id="singlePrice" name="singlePrice" type="text" placeholder="PKR 10,000" value="${escapeHtml(hotelData.roomPrices?.single)}" />
          </div>
          <div class="form-field">
            <label for="doubleBeforePrice">Double Before Price</label>
            <input id="doubleBeforePrice" name="doubleBeforePrice" type="text" placeholder="PKR 10,000" value="${escapeHtml(hotelData.roomBeforePrices?.double)}" />
          </div>
          <div class="form-field">
            <label for="doublePrice">Double Room Price</label>
            <input id="doublePrice" name="doublePrice" type="text" placeholder="PKR 12,000" value="${escapeHtml(hotelData.roomPrices?.double)}" />
          </div>
          <div class="form-field">
            <label for="tripleBeforePrice">Triple Before Price</label>
            <input id="tripleBeforePrice" name="tripleBeforePrice" type="text" placeholder="PKR 13,000" value="${escapeHtml(hotelData.roomBeforePrices?.triple)}" />
          </div>
          <div class="form-field">
            <label for="triplePrice">Triple Room Price</label>
            <input id="triplePrice" name="triplePrice" type="text" placeholder="PKR 15,000" value="${escapeHtml(hotelData.roomPrices?.triple)}" />
          </div>
          <div class="form-field">
            <label for="quadBeforePrice">Quadruple Before Price</label>
            <input id="quadBeforePrice" name="quadBeforePrice" type="text" placeholder="PKR 16,000" value="${escapeHtml(hotelData.roomBeforePrices?.quad)}" />
          </div>
          <div class="form-field">
            <label for="quadPrice">Quadruple Room Price</label>
            <input id="quadPrice" name="quadPrice" type="text" placeholder="PKR 18,000" value="${escapeHtml(hotelData.roomPrices?.quad)}" />
          </div>
          <div class="form-field full">
            <label for="imageFile">Image</label>
            ${
              isEdit && currentImage
                ? `<div class="admin-current-image"><img class="admin-thumb" src="${escapeHtml(currentImage)}" alt="${escapeHtml(hotelData.hotelName)}" /><span>Current image selected</span></div>`
                : ''
            }
            <input id="imageFile" name="imageFile" type="file" accept="image/*"${isEdit ? '' : ' required'} />
          </div>
          <button class="submit-btn admin-btn" type="submit">
            <i class="fas fa-floppy-disk"></i> ${isEdit ? 'Update Hotel' : 'Create Hotel'}
          </button>
        </form>
      </section>
    </main>`
  });
}

module.exports = {
  renderHotelForm,
  renderHotelsList
};
