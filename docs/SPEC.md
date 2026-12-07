# bljobsite — specification (v0)

## Vision

Employers keep jobs in their ATS. **bljobsite** normalizes postings into MongoDB, invalidates cached pages on change, and serves a tenant-branded careers site without manual reposting.

## Stack

- **Frontend / BFF:** Next.js App Router, React, TypeScript, Tailwind
- **Deploy:** [OpenNext](https://opennext.js.org/) on AWS (CloudFront + Lambda)
- **Data:** MongoDB (Atlas recommended: backups, change streams)
- **Ingest:** Webhooks + polling workers (Lambda/SQS in production)

## Tenancy

- **v0:** Subdomain `{slug}.careers.example.com` or dev fallback `DEFAULT_TENANT_SLUG`
- **v1:** Custom domains via CNAME + SSL

All data access is scoped by `tenantId`.

## Canonical entities

- `Tenant` — branding, domains, feature flags
- `AtsConnection` — provider, encrypted credentials ref, sync cursor
- `Job` — normalized posting (`external.provider` + `external.externalId` unique per tenant)
- `SyncRun` — observability per connection
- `ApplicationReceipt` (planned) — tenant-scoped lookup for applicant assistant (`reference`, `emailHash`, `atsApplicationId`, `jobId`, stage cache)

## Realtime model

MongoDB is the source of truth. Public pages use **ISR + tagged revalidation**. Change streams (or post-sync hooks) call `POST /api/internal/revalidate` with `REVALIDATE_SECRET`.

## Security

- Webhook HMAC verification per ATS
- Sanitized HTML descriptions on ingest
- No cross-tenant queries (enforced in repositories)

## Phases

| Phase | Deliverable |
|-------|-------------|
| P0 | Shell UI, seed data, tenant middleware |
| P1 | Greenhouse sync + upsert + revalidate |
| P2 | Filters + search |
| P3 | Apply flows (on-site forms → ATS; Greenhouse v0) |
| P4 | More ATS + admin UI |
| P5 | Applicant assistant — floating trigger + slide-in sheet, verify (email + reference + factor), ATS stage sync, tenant toggle `features.applicantAssistant` |