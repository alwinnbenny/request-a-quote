# Request a Quote

The Next.js form posts requests to Express. PostgreSQL stores requests and quotes. Budgets are in AED.

## Local setup

Use Node.js 24 or newer and PostgreSQL. For a fresh checkout, run `npm ci` in both backend and frontend. Set DATABASE_URL in backend/.env to your PostgreSQL connection string. Run `npm run generate` and `npm run migrate` in backend.

Start `npm run dev` in backend and frontend in separate terminals. Open http://localhost:3000. Next.js forwards requests to http://127.0.0.1:5000. Set API_URL in frontend/.env.local if you change the Express address. Keep both servers on trusted local networks as the API has no authentication.

## Verification

Run `npm test` and `npm run typecheck` in backend with a migrated test database. Run `npm run build` in frontend.

The list uses GET /api/requests?summary=true for _count.quotes and GET /api/requests/categories for filter choices. See [API documentation](backend/README.md) for submitting quotes and other endpoints.
