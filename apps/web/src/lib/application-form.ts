import type { ApplicationFormDefinition, Job, Tenant } from "@bljobsite/core";
import { demoApplicationForms } from "@bljobsite/core";
import { fetchGreenhouseJobForm } from "@bljobsite/ats-greenhouse";
import { getGreenhouseCredentials } from "./ats-credentials";
import { useMockData } from "./use-mock-data";

export function showsEmbeddedApply(tenant: Tenant): boolean {
  return tenant.features.applyMode === "embedded" || tenant.features.applyMode === "hybrid";
}

export function showsExternalApply(tenant: Tenant): boolean {
  return tenant.features.applyMode === "external" || tenant.features.applyMode === "hybrid";
}

export async function getJobApplicationForm(
  tenant: Tenant,
  job: Job,
): Promise<ApplicationFormDefinition | null> {
  if (!showsEmbeddedApply(tenant)) return null;
  if (job.external.provider !== "greenhouse") return null;

  if (useMockData()) {
    return demoApplicationForms[job.slug] ?? null;
  }

  const creds = await getGreenhouseCredentials(tenant._id);
  if (!creds?.boardToken) return null;

  try {
    return await fetchGreenhouseJobForm(creds.boardToken, job.external.externalId);
  } catch {
    return demoApplicationForms[job.slug] ?? null;
  }
}