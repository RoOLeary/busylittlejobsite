import type { Tenant } from "@bljobsite/core";
import Link from "next/link";
import { showsApplicantAssistant } from "@/lib/applicant-assistant";
import { ApplicantAssistantNavTrigger } from "./applicant-assistant-triggers";
import { BrandWordmark, isProductBrand } from "./brand-wordmark";

export function SiteHeader({ tenant }: { tenant: Tenant }) {
  return (
    <header className="fixed top-0 left-0 z-50 w-full border-b border-black bg-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-full h-0.5 bg-red-600"
      />
      <div className="container mx-auto flex h-15 items-center justify-between px-4 md:px-8">
        <Link
          href="/"
          className="font-display flex items-center gap-3 text-xl font-bold tracking-tighter transition-transform duration-300 ease-out hover:scale-105 focus-visible:scale-105 motion-reduce:transition-none"
        >
          {tenant.branding.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={tenant.branding.logoUrl} alt="" className="h-8 w-auto" />
          ) : null}
          {isProductBrand(tenant.branding.siteName) ? (
            <BrandWordmark />
          ) : (
            <span>{tenant.branding.siteName}</span>
          )}
        </Link>
        <nav className="flex items-center gap-6 md:gap-8">
          {showsApplicantAssistant(tenant) && (
            <ApplicantAssistantNavTrigger className="text-sm tracking-widest uppercase transition-colors hover:text-red-600">
              My application
            </ApplicantAssistantNavTrigger>
          )}
          <Link
            href="/jobs"
            className="text-sm tracking-widest uppercase transition-colors hover:text-red-600"
          >
            Open roles
          </Link>
        </nav>
      </div>
    </header>
  );
}