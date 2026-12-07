import {
  demoJobs,
  demoTenant,
  type AtsConnection,
  type Job,
  type Tenant,
} from "@bljobsite/core";
import { closeDb, getDb } from "./client.js";
import { ensureIndexes } from "./indexes.js";

const demoConnection: AtsConnection = {
  _id: "conn-demo-gh",
  tenantId: demoTenant._id,
  provider: "greenhouse",
  enabled: false,
  boardToken: process.env.GREENHOUSE_BOARD_TOKEN,
  sync: {
    mode: "poll",
    pollIntervalMinutes: 15,
  },
  createdAt: new Date(),
  updatedAt: new Date(),
};

async function main() {
  const db = await getDb();
  await ensureIndexes(db);

  const tenants = db.collection<Tenant>("tenants");
  const jobs = db.collection<Job>("jobs");
  const connections = db.collection<AtsConnection>("ats_connections");

  await tenants.deleteMany({ slug: demoTenant.slug });
  await jobs.deleteMany({ tenantId: demoTenant._id });
  await connections.deleteMany({ tenantId: demoTenant._id });

  await tenants.insertOne(demoTenant);
  await jobs.insertMany(demoJobs);
  await connections.insertOne(demoConnection);

  console.log("Seeded demo tenant:", demoTenant.slug, `(${demoJobs.length} jobs)`);
  await closeDb();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});