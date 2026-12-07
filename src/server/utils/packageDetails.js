const { toPackageSlug } = require('./packageFrontend');

const destinations = {
  hunza: {
    label: 'Hunza',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200',
    highlights: ['Karimabad and heritage viewpoints', 'Attabad Lake and Passu Cones', 'Local bazaar and mountain photography']
  },
  swat: {
    label: 'Swat',
    image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200',
    highlights: ['Mingora and Fizagat riverside', 'Malam Jabba or Kalam route', 'Green valleys and peaceful hotel stays']
  },
  naran: {
    label: 'Naran Kaghan',
    image: 'https://images.unsplash.com/photo-1470770903676-69b98201ea1c?w=1200',
    highlights: ['Naran bazaar and Kunhar River', 'Lake viewpoints and jeep options', 'Babusar or Lulusar seasonal route']
  },
  kashmir: {
    label: 'Kashmir',
    image: 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=1200',
    highlights: ['Muzaffarabad and valley route', 'Neelum or Keran scenic stops', 'Relaxed green valley sightseeing']
  },
  kalam: {
    label: 'Kalam',
    image: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=1200',
    highlights: ['Kalam bazaar and riverside stays', 'Ushu Forest and mountain roads', 'Mahodand side trip where available']
  },
  skardu: {
    label: 'Skardu',
    image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200',
    highlights: ['Shangrila and Upper Kachura', 'Shigar and Cold Desert', 'Fort visits and dramatic mountain views']
  }
};

function durationPlan(days) {
  const count = Number(days) || 3;
  const plan = [];

  for (let day = 1; day <= count; day += 1) {
    if (day === 1) {
      plan.push({
        title: 'Arrival and transfer',
        text: 'Pickup, travel coordination, hotel check-in, and light sightseeing depending on arrival time.'
      });
    } else if (day === count) {
      plan.push({
        title: 'Breakfast and return',
        text: 'Final breakfast, checkout, return travel, and short stops where timing allows.'
      });
    } else {
      plan.push({
        title: `Sightseeing day ${day}`,
        text: 'Guided sightseeing, scenic stops, local food time, photography, and comfortable overnight stay.'
      });
    }
  }

  return plan;
}

function defaultPackages() {
  return Object.entries(destinations).flatMap(([key, destination]) =>
    [3, 5, 7].map((days) => ({
      id: `${key}-${days}-days`,
      packageName: `${days} Days ${destination.label} Tour`,
      destination: destination.label,
      duration: `${days} Days`,
      price: 'On Request',
      beforePrice: '',
      afterPrice: 'On Request',
      description: `A ${days} days ${destination.label} tour with scenic travel, hotel coordination, sightseeing, and flexible stops for families and groups.`,
      image: destination.image,
      featured: days === 5,
      highlights: destination.highlights,
      itinerary: durationPlan(days),
      createdAt: null,
      updatedAt: null
    }))
  );
}

function normalizeForDetails(item = {}) {
  const days = Number(String(item.duration || '').match(/\d+/)?.[0] || 3);
  const destinationKey = Object.keys(destinations).find((key) =>
    String(item.destination || '').toLowerCase().includes(key)
  );
  const destination = destinations[destinationKey] || destinations.kashmir;

  return {
    ...item,
    id: item.id || toPackageSlug(item.packageName),
    packageName: item.packageName,
    destination: item.destination,
    duration: item.duration,
    price: item.price || 'On Request',
    beforePrice: item.beforePrice || '',
    afterPrice: item.afterPrice || item.price || 'On Request',
    image: item.image || destination.image,
    highlights: Array.isArray(item.highlights) && item.highlights.length ? item.highlights : destination.highlights,
    itinerary: Array.isArray(item.itinerary) && item.itinerary.length ? item.itinerary : durationPlan(days)
  };
}

function findPackageDetail(slug, adminPackages = []) {
  const allPackages = adminPackages.map(normalizeForDetails);
  return allPackages.find((item) => toPackageSlug(item.packageName) === slug) || null;
}

module.exports = {
  defaultPackages,
  findPackageDetail
};
