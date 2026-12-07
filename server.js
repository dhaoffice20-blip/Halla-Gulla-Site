const dotenv = require('dotenv');
const express = require('express');
const next = require('next');
const session = require('express-session');

const adminRoutes = require('./src/server/routes/adminRoutes');
const { ensureSeedAdmin } = require('./src/server/models/Admin');

dotenv.config();

const dev = process.env.NODE_ENV !== 'production';
const hostname = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 3000);
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(async () => {
  await ensureSeedAdmin();

  const server = express();

  server.use(express.urlencoded({ extended: false }));
  server.use(express.json());
  server.use((req, res, next) => {
    const method = req.body?._method || req.query?._method;
    if (method && ['PUT', 'DELETE'].includes(method)) {
      req.method = method;
    }
    next();
  });
  server.use(
    session({
      name: 'halla_gulla_admin',
      secret: process.env.SESSION_SECRET || 'change-this-secret-in-env',
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 1000 * 60 * 60 * 8
      }
    })
  );

  server.use('/admin', adminRoutes);

  server.all('*', (req, res) => handle(req, res));

  server.listen(port, hostname, () => {
    console.log(`Halla Gulla running at http://${hostname}:${port}`);
  });
});
