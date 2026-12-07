import type { SyncRun } from "@bljobsite/core";
import type { Db } from "mongodb";

export class SyncRunRepository {
  constructor(private readonly db: Db) {}

  private col() {
    return this.db.collection<SyncRun>("sync_runs");
  }

  async start(tenantId: string, connectionId: string): Promise<SyncRun> {
    const run: SyncRun = {
      _id: crypto.randomUUID(),
      tenantId,
      connectionId,
      status: "running",
      startedAt: new Date(),
      jobsUpserted: 0,
      jobsClosed: 0,
      errors: [],
    };
    await this.col().insertOne(run);
    return run;
  }

  async finish(
    id: string,
    patch: Pick<SyncRun, "status" | "jobsUpserted" | "jobsClosed" | "errors">,
  ): Promise<void> {
    await this.col().updateOne(
      { _id: id },
      {
        $set: {
          ...patch,
          finishedAt: new Date(),
        },
      },
    );
  }
}