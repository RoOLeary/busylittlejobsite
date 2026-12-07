import { jobSlug, type Job, type JobStatus } from "@bljobsite/core";
import type { Db } from "mongodb";

export interface ListJobsOptions {
  status?: JobStatus;
  limit?: number;
  skip?: number;
  q?: string;
}

export class JobRepository {
  constructor(private readonly db: Db) {}

  private col() {
    return this.db.collection<Job>("jobs");
  }

  async listOpen(tenantId: string, opts: ListJobsOptions = {}): Promise<Job[]> {
    const filter: Record<string, unknown> = {
      tenantId,
      status: opts.status ?? "open",
    };
    if (opts.q?.trim()) {
      filter.$text = { $search: opts.q.trim() };
    }
    return this.col()
      .find(filter)
      .sort(opts.q ? { score: { $meta: "textScore" } } : { publishedAt: -1 })
      .skip(opts.skip ?? 0)
      .limit(opts.limit ?? 50)
      .toArray();
  }

  async findBySlug(tenantId: string, slug: string): Promise<Job | null> {
    return this.col().findOne({ tenantId, slug, status: { $ne: "archived" } });
  }

  async upsertFromSync(
    tenantId: string,
    partial: Omit<
      Job,
      "_id" | "tenantId" | "slug" | "createdAt" | "updatedAt" | "searchText"
    > & {
      external: Job["external"];
      searchText?: string;
    },
  ): Promise<Job> {
    const now = new Date();
    const slug = jobSlug(partial.title, partial.external.externalId);
    const searchText =
      partial.searchText ??
      [partial.title, partial.department, partial.team, partial.location.places.join(" ")]
        .filter(Boolean)
        .join(" ");

    const existing = await this.col().findOne({
      tenantId,
      "external.provider": partial.external.provider,
      "external.externalId": partial.external.externalId,
    });

    const doc: Job = {
      _id: existing?._id ?? crypto.randomUUID(),
      tenantId,
      slug: existing?.slug ?? slug,
      ...partial,
      searchText,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    await this.col().updateOne(
      {
        tenantId,
        "external.provider": partial.external.provider,
        "external.externalId": partial.external.externalId,
      },
      { $set: doc },
      { upsert: true },
    );

    return doc;
  }

  async closeMissing(
    tenantId: string,
    provider: Job["external"]["provider"],
    activeExternalIds: string[],
  ): Promise<number> {
    const result = await this.col().updateMany(
      {
        tenantId,
        "external.provider": provider,
        status: "open",
        "external.externalId": { $nin: activeExternalIds },
      },
      { $set: { status: "closed", closedAt: new Date(), updatedAt: new Date() } },
    );
    return result.modifiedCount;
  }
}