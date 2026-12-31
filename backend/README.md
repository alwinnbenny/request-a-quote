# Quote API

Run commands from the backend directory. Install dependencies with `npm ci`. Set DATABASE_URL in .env to a PostgreSQL connection string for a development database. Run the following for a fresh setup.

    npm run generate
    npm run migrate
    npm run dev

The default URL is http://127.0.0.1:5000. HOST, PORT and FRONTEND_URL are optional. The browser origin defaults to http://localhost:3000. Keep this unauthenticated API on loopback.

## Routes

- GET /health returns the HTTP server status.
- GET /api/requests returns an array, newest first. Optional query parameters include city, category, page (default 1) and limit (default 25, maximum 100). Filters match a full value ignoring case.
- POST /api/requests creates a request. Example JSON follows.

    {"title":"Fix a leaking tap","category":"Plumbing","city":"Kochi","budget":"1200.00"}

- GET, PUT and DELETE /api/requests/:id read, replace or delete one request. PUT requires all fields. Delete its quotes before deleting a request.
- GET /api/requests/:id/quotes lists quotes from lowest to highest amount. Request responses include the same list.
- POST /api/requests/:id/quotes creates a quote with JSON such as `{"amount":"950.50"}`.
- GET, PUT and DELETE /api/requests/:id/quotes/:quoteId read, replace or delete a quote. PUT takes the same body as POST.

Send application/json. Money fields accept positive numbers or decimal strings up to 99999999.99 with at most two decimal places. Responses serialize money as strings. Text fields are trimmed and limited to 150 characters.

Creates return 201, deletes return 204 and reads or replacements return 200. Errors have an error string. Invalid input returns 400, missing records return 404 and dependent quotes block deletion with 409.

## Checks

Run `npm run typecheck` and `npm test`. Tests use the configured PostgreSQL database and clean up their own records. Use a migrated development or test database.
