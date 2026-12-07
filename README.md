# bljobsite

Multi-tenant careers site shell: ATS job feeds sync into MongoDB and render automatically on branded sites (OpenNext / Next.js, TypeScript, Tailwind).

## Monorepo layout

| Path | Role |
|------|------|
| `apps/web` | Public careers UI + BFF routes (OpenNext-ready) |
| `packages/core` | Canonical types, slug helpers, ATS mapper interfaces |
| `packages/db` | MongoDB client, repositories, indexes, seed |
| `packages/ats-greenhouse` | Greenhouse Job Board → canonical `Job` |
| `services/sync-worker` | Polling worker + revalidation hook |
| `docs/SPEC.md` | Product & architecture spec |
| `infra/` | AWS / OpenNext deployment notes (stub) |

## Quick start

```bash
cp .env.example .env
# Start MongoDB locally, then:
npm install
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with `Host: demo.localhost` or set `DEFAULT_TENANT_SLUG=demo` (middleware falls back to demo tenant).

## Scripts

- `npm run dev` — Next.js dev server
- `npm run build` — production Next build
- `npm run build:opennext` — OpenNext adapter build (`apps/web`)
- `npm run sync:poll` — run one sync pass for all enabled ATS connections
- `npm run db:seed` — demo tenant + sample jobs

## Phase roadmap

See [docs/SPEC.md](./docs/SPEC.md).# busylittlejobsite
