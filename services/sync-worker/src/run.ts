import { fetchGreenhouseJobs, greenhouseMapper } from "@bljobsite/ats-greenhouse";
import {
  AtsConnectionRepository,
  JobRepository,
  SyncRunRepository,
  closeDb,
  ensureIndexes,
  getDb,
} from "@bljobsite/db";

async function requestRevalidate(tenantId: string): Promise<void> {
  const base = process.env.APP_URL ?? "http://localhost:3000";
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    console.warn("REVALIDATE_SECRET not set; skipping revalidation");
    return;
  }
  const res = await fetch(`${base}/api/internal/revalidate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${secret}`,
    },
    body: JSON.stringify({ tenantId }),
  });
  if (!res.ok) {
    console.warn("Revalidate failed:", res.status, await res.text());
  }
}

async function syncGreenhouseConnection(
  connection: Awaited<
    ReturnType<AtsConnectionRepository["listEnabledForPoll"]>
  >[number],
): Promise<void> {
  const token =
    connection.boardToken ?? process.env.GREENHOUSE_BOARD_TOKEN ?? undefined;
  if (!token) {
    throw new Error(`No board token for connection ${connection._id}`);
  }

  const db = await getDb();
  const jobs = new JobRepository(db);
  const runs = new SyncRunRepository(db);
  const connections = new AtsConnectionRepository(db);

  const run = await runs.start(connection.tenantId, connection._id);
  let upserted = 0;
  const errors: string[] = [];

  try {
    const rawJobs = await fetchGreenhouseJobs(token);
    const externalIds: string[] = [];

    for (const raw of rawJobs) {
      try {
        const mapped = greenhouseMapper.map(
          raw as unknown as Record<string, unknown>,
          { tenantId: connection.tenantId },
        );
        externalIds.push(mapped.external.externalId);
        await jobs.upsertFromSync(connection.tenantId, mapped);
        upserted += 1;
      } catch (e) {
        errors.push(e instanceof Error ? e.message : String(e));
      }
    }

    const closed = await jobs.closeMissing(
      connection.tenantId,
      "greenhouse",
      externalIds,
    );

    await connections.touchSuccess(connection._id);
    await runs.finish(run._id, {
      status: errors.length ? "failed" : "succeeded",
      jobsUpserted: upserted,
      jobsClosed: closed,
      errors,
    });

    await requestRevalidate(connection.tenantId);
    console.log(
      `Synced greenhouse for tenant ${connection.tenantId}: ${upserted} upserted, ${closed} closed`,
    );
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    await runs.finish(run._id, {
      status: "failed",
      jobsUpserted: upserted,
      jobsClosed: 0,
      errors: [message, ...errors],
    });
    throw e;
  }
}

async function main() {
  const db = await getDb();
  await ensureIndexes(db);
  const connections = new AtsConnectionRepository(db);
  const list = await connections.listEnabledForPoll();

  if (!list.length) {
    console.log("No enabled poll connections; enable one in ats_connections or seed.");
    await closeDb();
    return;
  }

  for (const conn of list) {
    if (conn.provider === "greenhouse") {
      await syncGreenhouseConnection(conn);
    } else {
      console.warn(`Unsupported provider for poll: ${conn.provider}`);
    }
  }

  await closeDb();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});