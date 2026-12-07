# Halla Gulla Next.js

This project has been migrated from static HTML/CSS into a structured Next.js app while keeping the existing design and page behavior.

## Run Locally

Install Node.js first, then run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Admin Login

Admin routes are served by the custom Express server in `server.js`.

- Login: `http://localhost:3000/admin`
- Dashboard: `http://localhost:3000/admin/dashboard`
- Default username: `admin`
- Default password: `admin123`

Set the values in `.env` for a real deployment. Use `.env.example` as the template.

## Routes

- `/`
- `/about`
- `/packages`
- `/why-us`
- `/booking`
- `/contact`
- `/privacy`
- `/terms`

## Structure

- `src/app` contains the Next.js routes.
- `src/components/StaticPage.jsx` renders the migrated page markup and runs the original page scripts.
- `src/data/pages.json` contains the migrated HTML/CSS/script content from the old pages.
- `src/server` contains the Express admin backend, admin model, auth middleware, routes, and views.
- `public/assets` contains images and logo assets used by the app.
