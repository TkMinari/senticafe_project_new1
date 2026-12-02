# Cafelino — Coffee • Pastry

Customer feedback and manager dashboards run separately and use one shared
review API.

## Run locally

Install dependencies once:

```bash
npm install
```

Use Node.js 22.5 or newer (the API uses Node's built-in SQLite module).

Start the API and both dashboards:

```bash
npm run dev
```

- Customer menu and feedback: `http://localhost:5173`
- Manager login and dashboard: `http://localhost:5174/manager.html`
- Shared reviews API: `http://localhost:3001/api/health`

The customer and manager servers proxy API requests to the shared API server.
To start services separately, use `npm run api`, `npm run dev:customer`, and
`npm run dev:manager` in separate terminals.

When running locally, the customer QR code uses the current browser URL. To
make it reachable from other devices, set `VITE_CUSTOMER_URL` in `.env` to
the customer server's LAN or public URL and restart the customer server.

Build both dashboards with `npm run build`. The separate outputs are written
to `dist/customer` and `dist/manager`.

## Manager login

Set a private `MANAGER_EMAIL` and strong `MANAGER_PASSWORD` in `.env` or
`server/.env` before signing in. The manager dashboard includes Overview,
All Reviews, and Menu Performance. Customer feedback is only returned to an
authenticated manager session; customer pages can submit reviews but cannot
read saved feedback.

The manager server and API listen only on this computer. The manager login
uses an HTTP-only session cookie. Do not expose the manager app publicly
without deploying it behind HTTPS and reviewing the authentication setup.

## Reviews and persistence

The API stores reviews in the local SQLite database
`server/data/reviews.sqlite` and seeds it on first start. On its first start,
existing reviews from `server/data/reviews.json` are imported automatically;
the JSON file is left in place as a backup. Existing customer-submitted reviews
in browser storage are migrated to the shared store when the app connects. Keep
the API process running while either dashboard is in use.

The SQLite database stays on this computer and is intended for the local
capstone setup with one API process.

### Optional Supabase storage

The API can use a Supabase Postgres database instead of local SQLite. Run the
SQL in `server/supabase-schema.sql` in the Supabase SQL Editor, then set
`REVIEW_STORAGE=supabase`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` in
the private project `.env` file and restart the API. The service role key is
server-only; never add a `VITE_` prefix or put it in browser code.

On the first Supabase startup, the API imports existing local reviews once.
The SQLite database remains as a local backup. The API server must be able to
connect to Supabase over the internet.

## AI insights

AI insights use Gemini when `GEMINI_API_KEY` is set in the project `.env` file
(copy `.env.example` as a starting point) or in `server/.env`. Without a key,
the dashboard still provides local insights from review ratings and built-in
sentiment analysis. Restart the API after changing `.env`. Keep either `.env`
file private and do not commit or share the key.
Insights analyze reviews written in English, Filipino/Tagalog, or mixed
Taglish, and are generated in clear English.

## Sentiment analysis

`src/lib/sentiment.js` scores English, Filipino/Tagalog, and Taglish reviews in the browser,
using the review text and star rating to determine sentiment and topic tags.
