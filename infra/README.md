# Infrastructure (stub)

Target: **OpenNext** on AWS.

Suggested resources:

- **CloudFront** + Lambda (OpenNext output from `apps/web`)
- **SQS** queue for sync jobs (webhook → enqueue → worker)
- **Lambda / Fargate** for `services/sync-worker` on a schedule (EventBridge)
- **Secrets Manager** for ATS tokens and `REVALIDATE_SECRET`
- **MongoDB Atlas** with VPC peering or IP allowlist

Build:

```bash
cd apps/web
npm run build:opennext
# Deploy `.open-next` per OpenNext AWS docs
```

Tagged cache keys used by the app:

- `tenant:{tenantId}:jobs`
- `tenant:{tenantId}:job:{jobSlug}`