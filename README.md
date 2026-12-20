# SalbaFits

SALBA FITS is a bespoke fashion storefront and administration portal built with Next.js and Supabase.

## Run locally

Requirements: Node.js and npm.

```powershell
npm install
Copy-Item .env.example .env.local
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`, then start the development server:

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For Supabase configuration and database setup, see [docs/admin-setup.md](docs/admin-setup.md). Current implementation status and known gaps are documented in [docs/project-status.md](docs/project-status.md).

## Validation

```powershell
npm run lint
npm run typecheck
npm test
npm run build
```
