# Deploying CostMint

CostMint is a fullstack Next.js app (Server Actions, NextAuth, Prisma). It must
run on a Node host with a PostgreSQL database — it cannot be exported as a
static site.

Recommended: **Vercel** (app) + **Neon** or **Supabase** (Postgres).

## 1. Create a PostgreSQL database

1. Create a project on [Neon](https://neon.tech) or [Supabase](https://supabase.com).
2. Copy the **pooled** connection string (Neon: the `-pooler` host; Supabase:
   port `6543`). It looks like:

   ```
   postgresql://USER:PASSWORD@HOST:PORT/DB?sslmode=require
   ```

## 2. Apply database migrations

Run against the production database (once, from your machine):

```bash
# .env format
DATABASE_URL="postgresql://..." npx prisma migrate deploy
npx prisma db seed   # optional demo data
```

On Windows PowerShell:

```powershell
$env:DATABASE_URL="postgresql://..."
npx prisma migrate deploy
```

## 3. Deploy to Vercel

### Dashboard

1. Push the repository to GitHub, then in Vercel choose **Add New → Project**
   and import the repository. Vercel detects Next.js; keep the default build
   settings (`npm run build`, output handled automatically).
2. Add the environment variables from the table below (**Production** and
   **Preview**), then press **Deploy**.
3. After the first deploy, set `NEXTAUTH_URL` to the real deployment URL and
   redeploy.

### CLI

```bash
vercel login
vercel link          # link this folder to a Vercel project
```

Set the environment variables (Production + Preview):

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | pooler connection string from step 1 |
| `NEXTAUTH_SECRET` | `openssl rand -hex 32` (or any 32-byte random hex) |
| `NEXTAUTH_URL` | `https://<your-project>.vercel.app` |
| `SMTP_HOST` | e.g. `smtp.gmail.com` |
| `SMTP_PORT` | e.g. `587` |
| `SMTP_USER` | your SMTP username |
| `SMTP_PASS` | your SMTP / Gmail App Password |
| `SMTP_FROM` | from address |

Add them in the dashboard or via CLI:

```bash
vercel env add DATABASE_URL production
vercel env add NEXTAUTH_SECRET production
vercel env add NEXTAUTH_URL production
vercel env add SMTP_HOST production
vercel env add SMTP_PORT production
vercel env add SMTP_USER production
vercel env add SMTP_PASS production
vercel env add SMTP_FROM production
```

Then deploy:

```bash
vercel --prod
```

`postinstall` runs `prisma generate`, so no extra build step is needed.

## 4. Point the mobile app at the deployed URL

After deploy, copy the production URL into the GitHub repository variable:

**Settings → Secrets and variables → Actions → Variables → New variable**

- Name: `CAPACITOR_SERVER_URL`
- Value: `https://<your-project>.vercel.app`

The Android workflow injects this URL at build time.

## Known limitation: avatar uploads on Vercel

`updateProfileImage` writes to `public/uploads`, but Vercel's filesystem is
read-only/ephemeral, so uploaded avatars will not persist in production. For a
production avatar, switch storage to [Vercel Blob](https://vercel.com/docs/storage/vercel-blob)
or another object store (S3/R2). Ask and this can be wired up.
