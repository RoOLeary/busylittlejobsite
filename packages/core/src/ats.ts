import type { Job } from "./types.js";

export type RawAtsJob = Record<string, unknown>;

export interface AtsJobMapper<Context = unknown> {
  provider: Job["external"]["provider"];
  map(raw: RawAtsJob, ctx: Context): Omit<
    Job,
    "_id" | "tenantId" | "slug" | "createdAt" | "updatedAt" | "searchText"
  > & { searchText?: string };
}