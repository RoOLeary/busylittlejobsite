"use client";

import { ApplicantAssistantChat } from "@/components/applicant-assistant-chat";
import {
  ApplicantAssistantProvider,
  useApplicantAssistant,
} from "@/components/applicant-assistant-context";
import { AssistantAvatar } from "@/components/assistant-avatar";
import { ApplicantAssistantQueryOpener } from "@/components/applicant-assistant-triggers";
import { Suspense, useEffect } from "react";

function ApplicantAssistantFab() {
  const { open, openAssistant } = useApplicantAssistant();

  return (
    <button
      type="button"
      onClick={() => openAssistant()}
      className={`fixed right-5 bottom-5 z-[60] flex items-center gap-2 rounded-full border-2 border-black bg-white py-1.5 pr-4 pl-1.5 shadow-[4px_4px_0_0_#000] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_0_#000] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 md:right-8 md:bottom-8 ${
        open ? "pointer-events-none scale-95 opacity-0" : "opacity-100"
      }`}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls="applicant-assistant-sheet"
    >
      <AssistantAvatar size="md" />
      <span className="text-xs font-bold tracking-wide text-black uppercase">Ask assistant</span>
    </button>
  );
}

function ApplicantAssistantSheetPanel() {
  const { open, closeAssistant, chatKey, bootstrap } = useApplicantAssistant();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAssistant();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, closeAssistant]);

  return (
    <>
      <div
        role="presentation"
        className={`fixed inset-0 z-[70] bg-black/50 transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={closeAssistant}
        aria-hidden={!open}
      />

      <div
        id="applicant-assistant-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="My application"
        className={`fixed top-0 right-0 z-[80] flex h-[100dvh] w-full max-w-xl flex-col border-l-2 border-black bg-white shadow-[-8px_0_24px_rgba(0,0,0,0.15)] transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "pointer-events-none translate-x-full"
        }`}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b-2 border-black bg-black px-4 py-4 text-white">
          <div className="flex gap-3">
            <AssistantAvatar size="lg" className="border-white/30" />
            <div>
              <p className="text-xs font-bold tracking-widest text-red-500 uppercase">Careers assistant</p>
              <h2 className="mt-1 text-xl font-bold tracking-tight md:text-2xl">My application</h2>
              <p className="mt-2 text-sm text-white/65">
                I&apos;ll confirm it&apos;s you, then share progress and answer questions about your hiring
                steps.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAssistant}
            className="shrink-0 border-2 border-white/40 px-3 py-2 text-xs tracking-widest uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
          >
            Close
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {open && (
            <ApplicantAssistantChat
              key={chatKey}
              layout="sheet"
              initialEmail={bootstrap.email}
              initialReference={bootstrap.reference}
            />
          )}
        </div>
      </div>
    </>
  );
}

export function ApplicantAssistantHost() {
  return (
    <>
      <Suspense fallback={null}>
        <ApplicantAssistantQueryOpener />
      </Suspense>
      <ApplicantAssistantFab />
      <ApplicantAssistantSheetPanel />
    </>
  );
}

export function ApplicantAssistantRoot({ children }: { children: React.ReactNode }) {
  return (
    <ApplicantAssistantProvider>
      {children}
      <ApplicantAssistantHost />
    </ApplicantAssistantProvider>
  );
}