const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const dataFile =
  process.env.ADMIN_DB_FILE ||
  path.join(process.cwd(), 'src', 'server', 'data', 'admins.json');

async function readAdmins() {
  try {
    const data = await fs.readFile(dataFile, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

async function writeAdmins(admins) {
  await fs.mkdir(path.dirname(dataFile), { recursive: true });
  await fs.writeFile(dataFile, JSON.stringify(admins, null, 2));
}

async function findByUsernameOrEmail(identifier) {
  const normalized = String(identifier || '').trim().toLowerCase();
  const admins = await readAdmins();
  return (
    admins.find(
      (admin) =>
        admin.username.toLowerCase() === normalized ||
        admin.email.toLowerCase() === normalized
    ) || null
  );
}

async function findById(id) {
  const admins = await readAdmins();
  return admins.find((admin) => admin.id === id) || null;
}

async function createAdmin({ username, email, password, role = 'admin' }) {
  const admins = await readAdmins();
  const now = new Date().toISOString();
  const admin = {
    id: crypto.randomUUID(),
    username,
    email,
    password: await bcrypt.hash(password, 12),
    role,
    createdAt: now,
    updatedAt: now
  };

  admins.push(admin);
  await writeAdmins(admins);
  return admin;
}

async function verifyPassword(admin, password) {
  if (!admin || !password) return false;
  return bcrypt.compare(password, admin.password);
}

async function ensureSeedAdmin() {
  const admins = await readAdmins();
  if (admins.length > 0) return;

  await createAdmin({
    username: process.env.ADMIN_USERNAME || 'admin',
    email: process.env.ADMIN_EMAIL || 'admin@hallagulla.pk',
    password: process.env.ADMIN_PASSWORD || 'admin123',
    role: process.env.ADMIN_ROLE || 'super_admin'
  });
}

module.exports = {
  createAdmin,
  ensureSeedAdmin,
  findById,
  findByUsernameOrEmail,
  verifyPassword
};
