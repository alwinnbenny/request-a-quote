# Request a Quote

Post service requests, set a budget in AED and track how many quotes each request receives.

## Set up

Install Node.js 24 or newer and create a PostgreSQL database.

Create `backend/.env` with your database connection string. Replace the example values below.

```dotenv
DATABASE_URL="postgresql://user:password@localhost:5432/quotes_dev"
```

From the project root, run these commands once.

```sh
cd backend
npm ci
npm run generate
npm run migrate
cd ../frontend
npm ci
```

## Start the app

Open two terminals at the project root. Keep both running.

**Terminal 1 — Backend**

```sh
cd backend
npm run dev
```

**Terminal 2 — Frontend**

```sh
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Keep the app local because the API has no authentication.

## Use the app

1. Enter a request title, choose a category and fill in the budget and city.
2. Click **Post request**.
3. Find your request under **Recent requests**. Use the category filter to narrow the list.
4. To submit or view individual quotes, follow the [API instructions](backend/README.md). Refresh the page to see the updated quote count.

## Run checks

- In `backend`, run `npm run typecheck` and `npm test`. Tests write to the configured database, so use a development or test database.
- In `frontend`, run `npm run build`.
