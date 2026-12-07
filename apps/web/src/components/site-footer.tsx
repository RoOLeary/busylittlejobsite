import type { Tenant } from "@bljobsite/core";
import Link from "next/link";
import { showsApplicantAssistant } from "@/lib/applicant-assistant";
import { ApplicantAssistantNavTrigger } from "./applicant-assistant-triggers";
import { BrandWordmark, isProductBrand } from "./brand-wordmark";

export function SiteFooter({ tenant }: { tenant: Tenant }) {
  return (
    <footer className="bg-black px-4 py-8 text-white md:px-8">
      <div className="container mx-auto flex flex-col items-center justify-between gap-4 md:flex-row md:gap-8">
        <p className="text-center text-sm md:text-left">
          © {new Date().getFullYear()}{" "}
          {isProductBrand(tenant.branding.siteName) ? (
            <BrandWordmark className="text-white" />
          ) : (
            tenant.name
          )}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-6 md:justify-end">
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
        </div>
      </div>
    </footer>
  );
}