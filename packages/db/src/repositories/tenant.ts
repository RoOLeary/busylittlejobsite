import type { Tenant } from "@bljobsite/core";
import type { Db } from "mongodb";

export class TenantRepository {
  constructor(private readonly db: Db) {}

  private col() {
    return this.db.collection<Tenant>("tenants");
  }

  async findBySlug(slug: string): Promise<Tenant | null> {
    return this.col().findOne({ slug, status: "active" });
  }

  async findByDomain(host: string): Promise<Tenant | null> {
    const normalized = host.toLowerCase().split(":")[0];
    return this.col().findOne({
      domains: normalized,
      status: "active",
    });
  }

  async upsert(tenant: Tenant): Promise<void> {
    const { _id, ...rest } = tenant;
    await this.col().updateOne(
      { _id },
      { $set: { ...rest, _id } },
      { upsert: true },
    );
  }
}