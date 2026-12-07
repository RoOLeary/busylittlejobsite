import type { Db } from "mongodb";

export async function ensureIndexes(database: Db): Promise<void> {
  await database.collection("tenants").createIndexes([
    { key: { slug: 1 }, unique: true },
    { key: { domains: 1 } },
  ]);

  await database.collection("jobs").createIndexes([
    { key: { tenantId: 1, status: 1, publishedAt: -1 } },
    {
      key: {
        tenantId: 1,
        "external.provider": 1,
        "external.externalId": 1,
      },
      unique: true,
    },
    { key: { tenantId: 1, slug: 1 }, unique: true },
    { key: { searchText: "text" } },
  ]);

  await database.collection("ats_connections").createIndexes([
    { key: { tenantId: 1, provider: 1 } },
    { key: { enabled: 1 } },
  ]);

  await database.collection("sync_runs").createIndexes([
    { key: { connectionId: 1, startedAt: -1 } },
    { key: { tenantId: 1, startedAt: -1 } },
  ]);
}