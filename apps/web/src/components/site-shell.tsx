import type { Tenant } from "@bljobsite/core";
import type { ReactNode } from "react";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function SiteShell({ tenant, children }: { tenant: Tenant; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader tenant={tenant} />
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter tenant={tenant} />
    </div>
  );
}