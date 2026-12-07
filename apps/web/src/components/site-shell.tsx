import type { Tenant } from "@bljobsite/core";
import type { ReactNode } from "react";
import { showsApplicantAssistant } from "@/lib/applicant-assistant";
import { ApplicantAssistantRoot } from "./applicant-assistant-sheet";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

function ShellLayout({ tenant, children }: { tenant: Tenant; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader tenant={tenant} />
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter tenant={tenant} />
    </div>
  );
}

export function SiteShell({ tenant, children }: { tenant: Tenant; children: ReactNode }) {
  const layout = <ShellLayout tenant={tenant}>{children}</ShellLayout>;

  if (showsApplicantAssistant(tenant)) {
    return <ApplicantAssistantRoot>{layout}</ApplicantAssistantRoot>;
  }

  return layout;
}