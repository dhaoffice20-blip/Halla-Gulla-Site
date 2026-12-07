const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const dataFile =
  process.env.PACKAGES_DB_FILE ||
  path.join(process.cwd(), 'src', 'server', 'data', 'packages.json');

async function readPackages() {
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

async function writePackages(packages) {
  await fs.mkdir(path.dirname(dataFile), { recursive: true });
  await fs.writeFile(dataFile, JSON.stringify(packages, null, 2));
}

function splitLines(value = '') {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);

  return String(value || '')
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeItinerary(value = '') {
  if (Array.isArray(value)) {
    return value
      .map((item) => ({
        title: String(item.title || '').trim(),
        text: String(item.text || '').trim()
      }))
      .filter((item) => item.title || item.text);
  }

  return splitLines(value).map((line, index) => {
    const [title, ...textParts] = line.split('|');
    const cleanTitle = String(title || '').trim();
    const cleanText = textParts.join('|').trim();

    return {
      title: cleanText ? cleanTitle : `Day ${index + 1}`,
      text: cleanText || cleanTitle
    };
  });
}

function normalizePackageInput(input = {}) {
  return {
    packageName: String(input.packageName || '').trim(),
    destination: String(input.destination || '').trim(),
    duration: String(input.duration || '').trim(),
    price: String(input.afterPrice || input.price || '').trim(),
    beforePrice: String(input.beforePrice || '').trim(),
    afterPrice: String(input.afterPrice || input.price || '').trim(),
    description: String(input.description || '').trim(),
    image: String(input.image || '').trim(),
    highlights: splitLines(input.highlights),
    itinerary: normalizeItinerary(input.itinerary),
    featured: input.featured === 'yes' || input.featured === true
  };
}

function validatePackage(input) {
  const errors = [];

  if (!input.packageName) errors.push('Package Name is required.');
  if (!input.destination) errors.push('Destination is required.');
  if (!input.duration) errors.push('Duration is required.');
  if (!input.afterPrice && !input.price) errors.push('After Price is required.');
  if (!input.description) errors.push('Description is required.');
  if (!input.image) errors.push('Image is required.');

  return errors;
}

async function listPackages({ search = '', page = 1, limit = 8 } = {}) {
  const allPackages = await readPackages();
  const normalizedSearch = String(search || '').trim().toLowerCase();
  const filtered = normalizedSearch
    ? allPackages.filter((item) =>
        [
          item.packageName,
          item.destination,
          item.duration,
          item.price,
          item.beforePrice,
          item.afterPrice,
          item.description,
          ...(item.highlights || []),
          ...(item.itinerary || []).flatMap((day) => [day.title, day.text])
        ]
          .join(' ')
          .toLowerCase()
          .includes(normalizedSearch)
      )
    : allPackages;

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(Math.max(Number(page) || 1, 1), totalPages);
  const start = (currentPage - 1) * limit;

  return {
    packages: filtered.slice(start, start + limit),
    total,
    totalPages,
    currentPage
  };
}

async function getAllPackages() {
  return readPackages();
}

async function findPackageById(id) {
  const packages = await readPackages();
  return packages.find((item) => item.id === id) || null;
}

async function createPackage(input) {
  const packages = await readPackages();
  const now = new Date().toISOString();
  const packageData = {
    id: crypto.randomUUID(),
    ...normalizePackageInput(input),
    createdAt: now,
    updatedAt: now
  };

  packages.unshift(packageData);
  await writePackages(packages);
  return packageData;
}

async function updatePackage(id, input) {
  const packages = await readPackages();
  const index = packages.findIndex((item) => item.id === id);

  if (index === -1) return null;

  const updatedPackage = {
    ...packages[index],
    ...normalizePackageInput(input),
    updatedAt: new Date().toISOString()
  };

  packages[index] = updatedPackage;
  await writePackages(packages);
  return updatedPackage;
}

async function deletePackage(id) {
  const packages = await readPackages();
  const nextPackages = packages.filter((item) => item.id !== id);

  if (nextPackages.length === packages.length) return false;

  await writePackages(nextPackages);
  return true;
}

module.exports = {
  createPackage,
  deletePackage,
  findPackageById,
  getAllPackages,
  listPackages,
  normalizePackageInput,
  updatePackage,
  validatePackage
};
