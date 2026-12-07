import type { ApplicationField } from "@bljobsite/core";

export function validateApplicationFields(
  fields: ApplicationField[],
  formData: FormData,
): { ok: true } | { ok: false; errors: string[] } {
  const errors: string[] = [];

  for (const field of fields) {
    if (!field.required || field.type === "hidden") continue;

    if (field.type === "file") {
      const file = formData.get(field.name);
      if (!(file instanceof File) || file.size === 0) {
        errors.push(`${field.label} is required`);
      } else if (file.size > 5 * 1024 * 1024) {
        errors.push(`${field.label} must be under 5MB`);
      }
      continue;
    }

    if (field.type === "multi_select") {
      const values = formData.getAll(field.name);
      if (values.length === 0) errors.push(`${field.label} is required`);
      continue;
    }

    const raw = formData.get(field.name);
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!value) errors.push(`${field.label} is required`);
    else if (field.name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      errors.push("Enter a valid email address");
    }
  }

  return errors.length ? { ok: false, errors } : { ok: true };
}