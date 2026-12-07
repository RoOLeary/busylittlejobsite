"use server";

import type { ApplicationField, Job } from "@bljobsite/core";
import { flattenApplicationFields } from "@bljobsite/core";
import { submitGreenhouseApplication } from "@bljobsite/ats-greenhouse";
import { getGreenhouseCredentials } from "@/lib/ats-credentials";
import { validateApplicationFields } from "@/lib/application-validation";
import { getJobApplicationForm } from "@/lib/application-form";
import { getJobBySlug } from "@/lib/jobs";
import { getTenant } from "@/lib/tenant";
import { useMockData } from "@/lib/use-mock-data";

export type ApplicationState = {
  success: boolean;
  errors?: string[];
  values?: Record<string, string>;
  applicationRef?: string;
};

function makeApplicationRef(job: Job, values: Record<string, string>): string {
  const email = values.email ?? values.Email ?? "";
  const tail = email.includes("@") ? email.split("@")[0]!.slice(-4) : "DEMO";
  const slugPart = job.slug.replace(/[^a-z0-9]/gi, "").slice(0, 4).toUpperCase() || "JOB";
  const suffix = tail.padStart(4, "X").slice(-4).toUpperCase();
  return `BLJ-${slugPart}-${suffix}`;
}

function collectValues(fields: ApplicationField[], formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const field of fields) {
    if (field.type === "file") continue;
    const raw = formData.get(field.name);
    if (typeof raw === "string") values[field.name] = raw;
  }
  return values;
}

function buildGreenhouseFormData(fields: ApplicationField[], source: FormData): FormData {
  const body = new FormData();
  for (const field of fields) {
    if (field.type === "multi_select") {
      for (const value of source.getAll(field.name)) {
        if (typeof value === "string" && value) {
          body.append(`${field.name}[]`, value);
        }
      }
      continue;
    }

    const value = source.get(field.name);
    if (value instanceof File) {
      if (value.size > 0) body.append(field.name, value);
    } else if (typeof value === "string" && value) {
      body.append(field.name, value);
    }
  }
  return body;
}

export async function submitApplication(
  _prev: ApplicationState,
  formData: FormData,
): Promise<ApplicationState> {
  const slug = String(formData.get("jobSlug") ?? "");
  if (!slug) return { success: false, errors: ["Missing role"] };

  const tenant = await getTenant();
  if (!tenant) return { success: false, errors: ["Site not found"] };

  const result = await getJobBySlug(slug);
  if (!result) return { success: false, errors: ["Role not found"] };
  const job: Job = result.job;

  const definition = await getJobApplicationForm(tenant, job);
  if (!definition) {
    return { success: false, errors: ["Applications are not available for this role"] };
  }

  const fields = flattenApplicationFields(definition);
  const check = validateApplicationFields(fields, formData);
  if (!check.ok) {
    return { success: false, errors: check.errors, values: collectValues(fields, formData) };
  }

  const values = collectValues(fields, formData);

  if (useMockData() && !process.env.GREENHOUSE_JOB_BOARD_API_KEY) {
    await new Promise((r) => setTimeout(r, 600));
    return { success: true, applicationRef: makeApplicationRef(job, values) };
  }

  const creds = await getGreenhouseCredentials(tenant._id);
  if (!creds?.jobBoardApiKey) {
    return {
      success: false,
      errors: ["Application API is not configured. Set GREENHOUSE_JOB_BOARD_API_KEY."],
      values: collectValues(fields, formData),
    };
  }

  try {
    await submitGreenhouseApplication({
      boardToken: creds.boardToken,
      jobId: job.external.externalId,
      apiKey: creds.jobBoardApiKey,
      body: buildGreenhouseFormData(fields, formData),
    });
    return { success: true, applicationRef: makeApplicationRef(job, values) };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Submission failed";
    return {
      success: false,
      errors: [message],
      values: collectValues(fields, formData),
    };
  }
}