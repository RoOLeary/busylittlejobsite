"use client";

import {
  useApplicantAssistant,
  useApplicantAssistantOptional,
} from "@/components/applicant-assistant-context";
import { useSearchParams } from "next/navigation";
import { useEffect, type ReactNode } from "react";

export function ApplicantAssistantNavTrigger({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const { openAssistant } = useApplicantAssistant();

  return (
    <button type="button" className={className} onClick={() => openAssistant()}>
      {children}
    </button>
  );
}

export function ApplicantAssistantTrackButton({
  email,
  reference,
  className,
  children,
}: {
  email?: string | null;
  reference?: string | null;
  className?: string;
  children: ReactNode;
}) {
  const ctx = useApplicantAssistantOptional();

  if (!ctx) {
    const qs = new URLSearchParams({ assistant: "1" });
    if (email) qs.set("email", email);
    if (reference) qs.set("ref", reference);
    return (
      <a href={`/?${qs.toString()}`} className={className}>
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={className}
      onClick={() => ctx.openAssistant({ email, reference })}
    >
      {children}
    </button>
  );
}

/** Opens the sheet when `?assistant=1` (+ optional email, ref) is present. */
export function ApplicantAssistantQueryOpener() {
  const searchParams = useSearchParams();
  const { openAssistant } = useApplicantAssistant();

  useEffect(() => {
    const flag = searchParams.get("assistant");
    if (flag !== "1" && flag !== "open") return;

    openAssistant({
      email: searchParams.get("email"),
      reference: searchParams.get("ref") ?? searchParams.get("reference"),
    });

    const url = new URL(window.location.href);
    url.searchParams.delete("assistant");
    url.searchParams.delete("email");
    url.searchParams.delete("ref");
    url.searchParams.delete("reference");
    const next = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState(null, "", next);
  }, [searchParams, openAssistant]);

  return null;
}