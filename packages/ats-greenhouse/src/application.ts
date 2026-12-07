import type { ApplicationField, ApplicationFormDefinition } from "@bljobsite/core";

interface GreenhouseField {
  name: string;
  type: string;
  values?: { label: string; value: number | string }[];
}

interface GreenhouseQuestion {
  label: string;
  required: boolean;
  fields: GreenhouseField[];
  description?: string | null;
}

export interface GreenhouseJobDetail {
  id: number;
  questions?: GreenhouseQuestion[];
}

function mapFieldType(ghType: string): ApplicationField["type"] | null {
  switch (ghType) {
    case "input_text":
      return "text";
    case "textarea":
      return "textarea";
    case "input_file":
      return "file";
    case "input_hidden":
      return "hidden";
    case "multi_value_single_select":
      return "select";
    case "multi_value_multi_select":
      return "multi_select";
    default:
      return null;
  }
}

export function parseGreenhouseApplicationForm(
  job: GreenhouseJobDetail,
): ApplicationFormDefinition {
  const fields: ApplicationField[] = [];

  for (const question of job.questions ?? []) {
    for (const field of question.fields) {
      const type = mapFieldType(field.type);
      if (!type || type === "hidden") continue;

      fields.push({
        name: field.name,
        label: question.label,
        type,
        required: question.required,
        description: question.description ?? undefined,
        accept: type === "file" ? ".pdf,.doc,.docx" : undefined,
        options: field.values?.map((v) => ({
          label: v.label,
          value: String(v.value),
        })),
      });
    }
  }

  return {
    provider: "greenhouse",
    externalJobId: String(job.id),
    fields,
  };
}

export async function fetchGreenhouseJobForm(
  boardToken: string,
  jobId: string,
): Promise<ApplicationFormDefinition> {
  const url = `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(boardToken)}/jobs/${encodeURIComponent(jobId)}?questions=true`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) {
    throw new Error(`Greenhouse job ${res.status}: ${await res.text()}`);
  }
  const job = (await res.json()) as GreenhouseJobDetail;
  return parseGreenhouseApplicationForm(job);
}

function basicAuthHeader(apiKey: string): string {
  const token = Buffer.from(`${apiKey}:`).toString("base64");
  return `Basic ${token}`;
}

export async function submitGreenhouseApplication(args: {
  boardToken: string;
  jobId: string;
  apiKey: string;
  body: FormData;
}): Promise<void> {
  const url = `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(args.boardToken)}/jobs/${encodeURIComponent(args.jobId)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: basicAuthHeader(args.apiKey),
    },
    body: args.body,
  });

  if (!res.ok) {
    throw new Error(`Greenhouse application ${res.status}: ${await res.text()}`);
  }
}