# costmint

Make every peso count. A cinematic command center for project budgets. Log spend, watch it move, and keep every peso in frame.

## Tech stack

- Next.js 16 (App Router, Server Actions, Turbopack)
- React 19
- NextAuth v5 (credentials, JWT sessions)
- Prisma 7 + PostgreSQL
- Tailwind CSS v4
- Nodemailer (password reset emails)

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment template and fill in the values:

   ```bash
   cp .env.example .env
   ```

   Required variables:

   - `DATABASE_URL` — PostgreSQL connection string
   - `NEXTAUTH_SECRET` — random secret (`openssl rand -hex 32`)
   - `NEXTAUTH_URL` — app base URL
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` — for password reset emails

3. Generate the Prisma client, run migrations, and seed:

   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

4. Start the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate the Prisma client |
| `npm run db:migrate` | Create/apply dev migrations |
| `npm run db:deploy` | Apply migrations in production |
| `npm run db:seed` | Seed demo data |
| `npm run db:studio` | Open Prisma Studio |

## Deploy

Deploy the Next.js app to a Node host (e.g. Vercel) with a managed PostgreSQL
database, and set the environment variables above in the hosting dashboard.

## Mobile apps

See `MOBILE.md` for building Android/iOS wrappers that point at the deployed
web app and update automatically when the web app changes.
