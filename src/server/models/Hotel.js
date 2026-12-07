const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const dataFile =
  process.env.HOTELS_DB_FILE ||
  path.join(process.cwd(), 'src', 'server', 'data', 'hotels.json');

async function readHotels() {
  try {
    const data = await fs.readFile(dataFile, 'utf8');
    if (!data.trim()) return [];
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    if (error instanceof SyntaxError) return [];
    throw error;
  }
}

async function writeHotels(hotels) {
  await fs.mkdir(path.dirname(dataFile), { recursive: true });
  await fs.writeFile(dataFile, JSON.stringify(hotels, null, 2));
}

function splitLines(value = '') {
  return String(value)
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeHotelInput(input = {}) {
  const roomTypes = input.roomTypes || {};
  const roomBeforePrices = input.roomBeforePrices || {};
  const roomPrices = input.roomPrices || {};

  return {
    hotelName: String(input.hotelName || '').trim(),
    location: String(input.location || '').trim(),
    price: String(input.price || '').trim(),
    description: String(input.description || '').trim(),
    facilities: splitLines(input.facilities),
    roomTypes: {
      single: Boolean(input.single || roomTypes.single),
      double: Boolean(input.double || roomTypes.double),
      triple: Boolean(input.triple || roomTypes.triple),
      quad: Boolean(input.quad || roomTypes.quad)
    },
    roomBeforePrices: {
      single: String(input.singleBeforePrice || roomBeforePrices.single || '').trim(),
      double: String(input.doubleBeforePrice || roomBeforePrices.double || '').trim(),
      triple: String(input.tripleBeforePrice || roomBeforePrices.triple || '').trim(),
      quad: String(input.quadBeforePrice || roomBeforePrices.quad || '').trim()
    },
    roomPrices: {
      single: String(input.singlePrice || roomPrices.single || '').trim(),
      double: String(input.doublePrice || roomPrices.double || '').trim(),
      triple: String(input.triplePrice || roomPrices.triple || '').trim(),
      quad: String(input.quadPrice || roomPrices.quad || '').trim()
    },
    images: splitLines(input.images)
  };
}

function validateHotel(input) {
  const errors = [];

  if (!input.hotelName) errors.push('Hotel Name is required.');
  if (!input.location) errors.push('Location is required.');
  if (!input.price) errors.push('Price is required.');
  if (!input.description) errors.push('Description is required.');
  if (!input.facilities.length) errors.push('At least one facility is required.');
  if (!Object.values(input.roomTypes).some(Boolean)) {
    errors.push('Select at least one room type.');
  }
  if (!input.images.length) errors.push('Hotel image is required.');

  return errors;
}

async function listHotels({ search = '' } = {}) {
  const hotels = await readHotels();
  const normalizedSearch = String(search || '').trim().toLowerCase();

  if (!normalizedSearch) return hotels;

  return hotels.filter((hotel) =>
    [
      hotel.hotelName,
      hotel.location,
      hotel.price,
      hotel.description,
      ...(hotel.facilities || []),
      ...Object.keys(hotel.roomTypes || {}).filter((key) => hotel.roomTypes[key])
    ]
      .join(' ')
      .toLowerCase()
      .includes(normalizedSearch)
  );
}

async function getAllHotels() {
  return readHotels();
}

async function findHotelById(id) {
  const hotels = await readHotels();
  return hotels.find((hotel) => hotel.id === id) || null;
}

async function createHotel(input) {
  const hotels = await readHotels();
  const now = new Date().toISOString();
  const hotel = {
    id: crypto.randomUUID(),
    ...normalizeHotelInput(input),
    createdAt: now,
    updatedAt: now
  };

  hotels.unshift(hotel);
  await writeHotels(hotels);
  return hotel;
}

async function updateHotel(id, input) {
  const hotels = await readHotels();
  const index = hotels.findIndex((hotel) => hotel.id === id);

  if (index === -1) return null;

  const updatedHotel = {
    ...hotels[index],
    ...normalizeHotelInput(input),
    updatedAt: new Date().toISOString()
  };

  hotels[index] = updatedHotel;
  await writeHotels(hotels);
  return updatedHotel;
}

async function deleteHotel(id) {
  const hotels = await readHotels();
  const nextHotels = hotels.filter((hotel) => hotel.id !== id);

  if (nextHotels.length === hotels.length) return false;

  await writeHotels(nextHotels);
  return true;
}

module.exports = {
  createHotel,
  deleteHotel,
  findHotelById,
  getAllHotels,
  listHotels,
  normalizeHotelInput,
  updateHotel,
  validateHotel
};
