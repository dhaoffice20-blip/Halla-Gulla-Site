const destinations = [
  {
    name: 'Kashmir',
    title: 'Kashmir Valley Escape',
    subtitle: "Discover Kashmir's calm lakes, green valleys, and high mountain views.",
    image: '/assets/kashmir-destination.webp',
    intro:
      'Kashmir is made for travelers who want cool mountain air, peaceful lakes, and scenery that feels fresh at every turn. From the green slopes of Neelam Valley to the quiet alpine water of Saral Lake, every stop brings a softer, slower kind of adventure.',
    detail:
      'Plan your Kashmir trip with comfortable transport, family-friendly stays, and enough time for viewpoints, local food, photography, and relaxed evenings surrounded by mountains.',
    highlights: [
      'Neelam Valley and alpine lake views',
      'Scenic road travel with photo stops',
      'Best for families, couples, and nature lovers'
    ]
  },
  {
    name: 'Hunza',
    title: 'Hunza Mountain Escape',
    subtitle: 'Discover Hunza forts, blue lakes, dramatic peaks, and peaceful valley roads.',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200',
    intro:
      'Hunza brings together high mountain views, heritage forts, clear water, and warm local culture. It is a beautiful choice for travelers who want scenic drives with enough comfort to enjoy every stop.',
    detail:
      'Explore Karimabad, Attabad Lake, Passu views, local bazaars, and calm hotel evenings with a route planned around families, friends, and photography lovers.',
    highlights: [
      'Attabad Lake, Passu Cones, and Karimabad',
      'Heritage forts and mountain viewpoints',
      'Best for first-time northern travelers'
    ]
  },
  {
    name: 'Swat',
    title: 'Swat Valley Retreat',
    subtitle: 'Discover green valleys, riverside views, Malam Jabba, Kalam, and fresh mountain air.',
    image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200',
    intro:
      'Swat is a refreshing valley route with green slopes, flowing rivers, and comfortable sightseeing options. It works beautifully for short breaks and longer family tours.',
    detail:
      'Plan days around Mingora, Fizagat, Malam Jabba, Bahrain, Kalam, and forest-side stops with easy pacing and practical hotel coordination.',
    highlights: [
      'Malam Jabba, Kalam, and riverside stops',
      'Green valley routes with relaxed travel',
      'Best for couples, families, and groups'
    ]
  },
  {
    name: 'Naran Kaghan',
    title: 'Naran Kaghan Lake Journey',
    subtitle: 'Discover lakes, rivers, mountain roads, and classic summer adventure routes.',
    image: '/assets/about-mini-2.webp',
    intro:
      'Naran Kaghan is known for lake routes, the Kunhar River, and dramatic summer scenery. It is ideal for travelers who want famous northern views with simple, lively travel days.',
    detail:
      'Enjoy Naran bazaar, Saif ul Malook, Lulusar, Babusar, and seasonal jeep options with enough time for photos, food, and calm breaks.',
    highlights: [
      'Saif ul Malook, Lulusar, and Babusar route',
      'Kunhar River and lake viewpoints',
      'Best for summer trips and groups'
    ]
  },
  {
    name: 'Kalam',
    title: 'Kalam Forest Adventure',
    subtitle: 'Discover forests, rivers, mountain roads, and highland views around Kalam.',
    image: '/assets/about-main-1.jpg',
    intro:
      'Kalam is for travelers who enjoy green forest routes, mountain rivers, and deeper valley exploration. It has a calm adventure feel with plenty of scenic stops.',
    detail:
      'Plan your route around Kalam bazaar, Ushu Forest, riverside hotels, and Mahodand-style excursions where road and weather conditions allow.',
    highlights: [
      'Ushu Forest and riverside stays',
      'Mahodand side trips where available',
      'Best for nature and adventure lovers'
    ]
  },
  {
    name: 'Skardu',
    title: 'Skardu Dream Route',
    subtitle: 'Discover lakes, forts, cold desert landscapes, and dramatic mountain views.',
    image: '/assets/about-main-2.jpg',
    intro:
      'Skardu feels wide, cinematic, and unforgettable. Lakes, forts, valleys, and desert scenery make it a premium route for travelers who want something grand.',
    detail:
      'Build your Skardu days around Shangrila, Upper Kachura, Shigar, Cold Desert, forts, viewpoints, and comfortable stays with flexible sightseeing time.',
    highlights: [
      'Shangrila, Upper Kachura, and Shigar',
      'Cold Desert and dramatic landscapes',
      'Best for photography and premium groups'
    ]
  }
];

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function renderDestinationFeature(destination, className = 'destination-feature') {
  return `<section class="${className}" aria-label="${escapeHtml(destination.name)} destination highlight">
      <div class="destination-copy">
        <h3>${escapeHtml(destination.title)}</h3>
        <p>${escapeHtml(destination.intro)}</p>
        <p>${escapeHtml(destination.detail)}</p>
        <ul class="destination-highlights">
          ${destination.highlights
            .map((highlight) => `<li><i class="fas fa-check-circle"></i> ${escapeHtml(highlight)}</li>`)
            .join('')}
        </ul>
      </div>
      <div class="destination-media">
        <img src="${escapeHtml(destination.image)}" alt="${escapeHtml(destination.title)}" loading="lazy" />
      </div>
    </section>`;
}

function renderDestinationSlider() {
  return `<section class="destination-slider-shell" aria-label="Destination slider">
      <div class="destination-slider-track">
        ${destinations.map((destination) => renderDestinationFeature(destination, 'destination-feature destination-slide')).join('')}
      </div>
      <div class="destination-slider-controls" aria-label="Destination slider controls">
        <button class="destination-slider-btn" type="button" data-destination-prev aria-label="Previous destination">
          <i class="fas fa-chevron-left"></i>
        </button>
        <div class="destination-slider-dots">
          ${destinations
            .map(
              (destination, index) =>
                `<button class="${index === 0 ? 'active' : ''}" type="button" data-destination-dot="${index}" aria-label="Show ${escapeHtml(destination.name)}"></button>`
            )
            .join('')}
        </div>
        <button class="destination-slider-btn" type="button" data-destination-next aria-label="Next destination">
          <i class="fas fa-chevron-right"></i>
        </button>
      </div>
    </section>`;
}

function replaceHomeDestinationBlock(body) {
  const start = body.indexOf('<h2 class="section-title">Destinations</h2>');
  const end = body.indexOf('<section class="home-section packages-showcase"');

  if (start === -1 || end === -1 || end <= start) return body;

  const replacement = `<h2 class="section-title"><a href="/destinations">Destinations</a></h2>
    <p class="section-sub">Explore Pakistan's most-loved valleys, lakes, forests, and mountain routes.</p>
    ${renderDestinationSlider()}

    `;

  return `${body.slice(0, start)}${replacement}${body.slice(end)}`;
}

function destinationSliderScript() {
  return `
    (function() {
      const shell = document.querySelector('.destination-slider-shell');
      if (!shell) return;

      const track = shell.querySelector('.destination-slider-track');
      const dots = Array.from(shell.querySelectorAll('[data-destination-dot]'));
      const prev = shell.querySelector('[data-destination-prev]');
      const next = shell.querySelector('[data-destination-next]');
      let active = 0;
      let timer = null;

      function showSlide(index) {
        if (!dots.length) return;
        active = (index + dots.length) % dots.length;
        track.style.transform = 'translateX(' + (-active * 100) + '%)';
        dots.forEach(function(dot, dotIndex) {
          dot.classList.toggle('active', dotIndex === active);
        });
      }

      function startAutoSlide() {
        window.clearInterval(timer);
        timer = window.setInterval(function() {
          showSlide(active + 1);
        }, 3000);
      }

      function moveTo(index) {
        showSlide(index);
        startAutoSlide();
      }

      prev?.addEventListener('click', function() { moveTo(active - 1); });
      next?.addEventListener('click', function() { moveTo(active + 1); });
      dots.forEach(function(dot) {
        dot.addEventListener('click', function() {
          moveTo(Number(dot.dataset.destinationDot));
        });
      });
      shell.addEventListener('mouseenter', function() { window.clearInterval(timer); });
      shell.addEventListener('mouseleave', startAutoSlide);
      startAutoSlide();
    })();
  `;
}

function createDestinationsBody(baseBody) {
  const mainStart = baseBody.indexOf('<main class="container">');
  const footerStart = baseBody.indexOf('<footer class="site-footer">');
  const beforeMain = baseBody
    .slice(0, mainStart)
    .replace('<a class="active" href="/about">About</a>', '<a href="/about">About</a>')
    .replace('<span>About Halla Gulla</span>', '<span>Destinations</span>')
    .replace(/<p class="eyebrow">About Halla Gulla<\/p>\s*<h1>[\s\S]*?<\/h1>\s*<p>[\s\S]*?<\/p>/, '<p class="eyebrow">Destinations</p><h1>Explore Pakistan with routes made for real travelers.</h1><p>From Kashmir and Hunza to Swat, Naran, Kalam, and Skardu, discover scenic places with comfortable planning and local support.</p>');
  const footer = baseBody.slice(footerStart);

  return `${beforeMain}

  <main class="container destinations-page">
    <h2 class="section-title">Destinations</h2>
    <p class="section-sub">Choose a place, compare the mood of each route, and start planning your next escape.</p>
    <div class="destinations-list">
      ${destinations.map((destination) => renderDestinationFeature(destination)).join('\n')}
    </div>
  </main>

  ${footer}`;
}

module.exports = {
  createDestinationsBody,
  destinationSliderScript,
  destinations,
  replaceHomeDestinationBlock
};
