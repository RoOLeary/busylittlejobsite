export type AtsProvider = "greenhouse" | "lever" | "ashby" | "custom_webhook";

export type JobStatus = "draft" | "open" | "closed" | "archived";

export type LocationType = "remote" | "hybrid" | "onsite";

export type EmploymentType =
  | "full_time"
  | "part_time"
  | "contract"
  | "internship"
  | "temporary";

export type ApplyMode = "external" | "embedded" | "hybrid";

export interface TenantBranding {
  logoUrl?: string;
  primaryColor: string;
  siteName: string;
}

export interface TenantFeatures {
  search: boolean;
  filters: boolean;
  applyMode: ApplyMode;
  /** Applicant-facing status assistant (chat + verification). */
  applicantAssistant?: boolean;
}

export interface Tenant {
  _id: string;
  slug: string;
  name: string;
  status: "active" | "suspended";
  domains: string[];
  branding: TenantBranding;
  features: TenantFeatures;
  defaultLocale: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface JobLocation {
  type: LocationType;
  places: string[];
}

export interface JobExternalRef {
  provider: AtsProvider;
  externalId: string;
  url?: string;
}

export interface Job {
  _id: string;
  tenantId: string;
  slug: string;
  external: JobExternalRef;
  title: string;
  department?: string;
  team?: string;
  location: JobLocation;
  employmentType?: EmploymentType;
  descriptionHtml: string;
  applyUrl?: string;
  status: JobStatus;
  publishedAt?: Date;
  closedAt?: Date;
  updatedAtSource?: Date;
  searchText: string;
  metadata: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface AtsConnection {
  _id: string;
  tenantId: string;
  provider: AtsProvider;
  enabled: boolean;
  /** Reference label for secret store; dev may use inline board token env */
  secretRef?: string;
  boardToken?: string;
  sync: {
    mode: "webhook" | "poll" | "both";
    pollIntervalMinutes: number;
    lastCursor?: string;
    lastSuccessAt?: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

export type SyncRunStatus = "running" | "succeeded" | "failed";

export interface SyncRun {
  _id: string;
  tenantId: string;
  connectionId: string;
  status: SyncRunStatus;
  startedAt: Date;
  finishedAt?: Date;
  jobsUpserted: number;
  jobsClosed: number;
  errors: string[];
}