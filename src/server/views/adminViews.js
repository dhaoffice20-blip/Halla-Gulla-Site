function pageShell({ title, body }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" />
  <link rel="stylesheet" href="/admin/styles.css" />
</head>
<body>${body}</body>
</html>`;
}

function logo() {
  return `<img class="admin-logo" src="/assets/halla-gulla-logo.webp" alt="Halla Gulla logo" />`;
}

function loginLogo() {
  return `<img class="admin-logo admin-login-logo" src="/assets/black-logo.png" alt="Halla Gulla logo" />`;
}

function renderLogin(error = '') {
  return pageShell({
    title: 'Admin Login - Halla Gulla',
    body: `<main class="admin-login-page">
  <section class="admin-login-card">
    <a class="admin-brand" href="/">
      ${loginLogo()}
    </a>
    <p class="section-kicker">Admin Panel</p>
    <h1>Welcome back</h1>
    <p class="admin-muted">Sign in to manage Halla Gulla content and bookings.</p>
    ${error ? `<div class="admin-error">${error}</div>` : ''}
    <form class="admin-form" action="/admin/login" method="POST">
      <div class="admin-field">
        <label for="identifier">Username or Email</label>
        <input id="identifier" name="identifier" type="text" placeholder="admin" required />
      </div>
      <div class="admin-field">
        <label for="password">Password</label>
        <input id="password" name="password" type="password" placeholder="Enter password" required />
      </div>
      <button class="admin-btn" type="submit">
        <i class="fas fa-right-to-bracket"></i> Login
      </button>
    </form>
  </section>
</main>`
  });
}

function sidebar(active = 'Dashboard') {
  const items = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: 'fa-gauge-high' },
    { label: 'Packages', href: '/admin/packages', icon: 'fa-suitcase-rolling' },
    { label: 'Hotels', href: '/admin/hotels', icon: 'fa-hotel' }
  ];

  return `<aside class="admin-sidebar">
    <a class="admin-sidebar-brand" href="/admin/dashboard">${logo()}</a>
    <nav>
      ${items
        .map(
          (item) => `<a class="${active === item.label ? 'active' : ''}" href="${item.href}">
            <i class="fas ${item.icon}"></i><span>${item.label}</span>
          </a>`
        )
        .join('')}
    </nav>
    <form action="/admin/logout" method="POST">
      <button class="admin-logout" type="submit">
        <i class="fas fa-arrow-right-from-bracket"></i><span>Logout</span>
      </button>
    </form>
  </aside>`;
}

function renderDashboard(admin) {
  return pageShell({
    title: 'Admin Dashboard - Halla Gulla',
    body: `<main class="admin-shell">
      ${sidebar('Dashboard')}
      <section class="admin-main">
        <p class="section-kicker">Admin Dashboard</p>
        <h1>Dashboard</h1>
        <p class="admin-muted">Logged in as ${admin.username} (${admin.role}).</p>
        <div class="admin-grid">
          <article class="admin-stat">
            <i class="fas fa-suitcase-rolling"></i>
            <span>Packages</span>
            <strong>Coming soon</strong>
          </article>
          <article class="admin-stat">
            <i class="fas fa-hotel"></i>
            <span>Hotels</span>
            <strong>Coming soon</strong>
          </article>
        </div>
      </section>
    </main>`
  });
}

function renderPlaceholder(admin, section) {
  return pageShell({
    title: `${section} - Halla Gulla Admin`,
    body: `<main class="admin-shell">
      ${sidebar(section)}
      <section class="admin-main">
        <p class="section-kicker">Admin Dashboard</p>
        <h1>${section}</h1>
        <p class="admin-muted">This section is protected and ready for the next step. Logged in as ${admin.username}.</p>
      </section>
    </main>`
  });
}

module.exports = {
  pageShell,
  renderDashboard,
  renderLogin,
  renderPlaceholder,
  sidebar
};
