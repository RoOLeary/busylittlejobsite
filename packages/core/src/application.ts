import type { AtsProvider } from "./types.js";

export type ApplicationFieldType =
  | "text"
  | "textarea"
  | "file"
  | "hidden"
  | "select"
  | "multi_select";

export interface ApplicationFieldOption {
  label: string;
  value: string;
}

export interface ApplicationField {
  name: string;
  label: string;
  type: ApplicationFieldType;
  required: boolean;
  options?: ApplicationFieldOption[];
  accept?: string;
  description?: string;
}

export interface ApplicationFormStep {
  id: string;
  title: string;
  description?: string;
  fields: ApplicationField[];
}

export interface ApplicationFormDefinition {
  provider: AtsProvider;
  externalJobId: string;
  /** Single-page forms (e.g. parsed from Greenhouse). */
  fields?: ApplicationField[];
  /** Multi-step forms (demo / tenant-configured). */
  steps?: ApplicationFormStep[];
}

export function flattenApplicationFields(def: ApplicationFormDefinition): ApplicationField[] {
  if (def.steps?.length) {
    return def.steps.flatMap((step) => step.fields);
  }
  return def.fields ?? [];
}

export function applicationFormIsMultistep(def: ApplicationFormDefinition): boolean {
  return (def.steps?.length ?? 0) > 1;
}