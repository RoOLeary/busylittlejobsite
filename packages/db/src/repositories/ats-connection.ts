import type { AtsConnection } from "@bljobsite/core";
import type { Db } from "mongodb";

export class AtsConnectionRepository {
  constructor(private readonly db: Db) {}

  private col() {
    return this.db.collection<AtsConnection>("ats_connections");
  }

  async listEnabledForPoll(): Promise<AtsConnection[]> {
    return this.col()
      .find({
        enabled: true,
        $or: [{ "sync.mode": "poll" }, { "sync.mode": "both" }],
      })
      .toArray();
  }

  async listByTenant(tenantId: string): Promise<AtsConnection[]> {
    return this.col().find({ tenantId, enabled: true }).toArray();
  }

  async findGreenhouseForTenant(tenantId: string): Promise<AtsConnection | null> {
    return this.col().findOne({ tenantId, provider: "greenhouse" });
  }

  async touchSuccess(id: string): Promise<void> {
    await this.col().updateOne(
      { _id: id },
      { $set: { "sync.lastSuccessAt": new Date(), updatedAt: new Date() } },
    );
  }

  async upsert(connection: AtsConnection): Promise<void> {
    const { _id, ...rest } = connection;
    await this.col().updateOne({ _id }, { $set: { ...rest, _id } }, { upsert: true });
  }
}