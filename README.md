# Loonly

Personal finance for Canadian freelancers and side hustlers. Loonly keeps business and personal
money apart from day one and does the Canadian tax maths: expenses, income, GST/HST and a yearly
T2125 summary in one place.

**Live app:** [every-penni.vercel.app](https://every-penni.vercel.app/) ·
**[Try the demo](https://every-penni.vercel.app/?demo)**, no sign-up needed: it opens a private
account with sample data that is deleted after 24 hours.

![Loonly dashboard in light mode](./screenshots/dashboard-light.png)

## Features

- **Three ways to use it.** Personal spending only, self-employed, or both a job and a side
  business. The dashboard shows only what applies.
- **Expenses** marked as business, personal or partly business (for example, a phone bill that is
  40% business).
- **Income tracking** with what you earned versus what you spent each month.
- **GST/HST card:** how close you are to the $30,000 registration limit, quarter by quarter.
- **T2125 summary:** business expenses for the year, grouped by tax line.
- **Monthly budget** with a progress ring, and spending compared with last month.
- **Filters** by category and date range.
- **CSV export**, a full data download and account deletion.
- **Dark mode**, a privacy policy and terms of use.

![Loonly dashboard in dark mode](./screenshots/dashboard-dark.png)

## Engineering decisions

- **Business share per expense.** Each expense stores how much of it is business, so the T2125
  picks up only that part.
- **Dates as plain `YYYY-MM-DD` end to end.** This avoids the classic bug where a date shifts by one
  day because of time zones.
- **Defensive API.** Input validation on every route, rate-limited login and sign-up, and a strict
  CORS allow-list.
- **Re-runnable SQL migrations.** Schema changes live in `db/migrations/` and are safe to apply
  twice.
- **Plain SQL, no ORM.** Queries use `pg` with parameters, and sort columns come from an allow-list
  to prevent SQL injection.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS, Lucide icons |
| Backend | Node.js, Express 5, JWT, bcrypt |
| Database | PostgreSQL (Neon in production) |
| Hosting | Vercel (frontend), Render (API) |

## API

All routes except `/auth` need a JWT in the `Authorization` header. `POST /auth/demo` creates a
short-lived demo account (rate-limited to 5 per hour per IP) and deletes demo accounts older than
24 hours.

| Area | Endpoints |
| --- | --- |
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/demo` |
| Expenses | `GET`, `POST /expenses`, `PUT`, `DELETE /expenses/:id` |
| Income | `GET`, `POST /incomes`, `PUT`, `DELETE /incomes/:id` |
| Categories | `GET /categories` |
| Budgets | `GET`, `POST /budgets` |
| Tax | `GET /tax/summary`, `GET /tax/t2125` |
| Profile | `GET`, `PUT`, `DELETE /profile`, `GET /profile/export` |

## Project structure

```text
├── backend/
│   ├── server.js          # Express app, CORS, routes
│   └── src/
│       ├── routes/        # One file per API area
│       ├── middleware/    # JWT auth and rate limiting
│       └── utils/         # Input validation
├── frontend/
│   └── src/
│       ├── pages/         # Landing, auth, dashboard, T2125, legal
│       ├── components/    # Dashboard cards, forms and modals
│       ├── context/       # Auth, theme and toast state
│       └── utils/         # Dates, money, tax and CSV helpers
├── db/
│   ├── schema.sql
│   ├── seed.sql
│   └── migrations/        # 001 … 007, each safe to re-run
└── screenshots/
```

## Running locally

### 1. Database

Create a PostgreSQL database and run, in order:

1. `db/schema.sql`
2. `db/seed.sql`

For an existing database, apply the files in `db/migrations/` in order. Each one is safe to re-run.

### 2. Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
DATABASE_URL=your_database_url
JWT_SECRET=your_jwt_secret
PORT=3000

# Optional
DATABASE_SSL=false          # only for a local Postgres without SSL (Neon needs SSL)
CORS_ORIGINS=http://localhost:5173,https://every-penni.vercel.app
CORS_ALLOW_VERCEL_PREVIEWS=true   # also allow this project's Vercel preview URLs
JWT_EXPIRES_IN=1h
```

The server refuses to start without `JWT_SECRET`. Then:

```bash
npm start
```

### 3. Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```env
VITE_API_URL=http://localhost:3000

# Optional (defaults: CAD, en-CA)
VITE_CURRENCY=CAD
VITE_LOCALE=en-CA
```

Then:

```bash
npm run dev
```

## Next steps

- Automated tests for the API and the tax calculations
- Recurring expenses

## Author

Built by Daniel Rojas Barco · [Portfolio](https://daniel-rojas-dev.vercel.app/) ·
[LinkedIn](https://www.linkedin.com/in/daniel-rojas-developer) · [GitHub](https://github.com/darojasrm)
