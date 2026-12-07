import type { Tenant } from "@bljobsite/core";

export function showsApplicantAssistant(tenant: Tenant): boolean {
  return tenant.features.applicantAssistant !== false;
}