"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ApplicantAssistantBootstrap = {
  email?: string | null;
  reference?: string | null;
};

type ApplicantAssistantContextValue = {
  open: boolean;
  chatKey: number;
  bootstrap: ApplicantAssistantBootstrap;
  openAssistant: (bootstrap?: ApplicantAssistantBootstrap) => void;
  closeAssistant: () => void;
};

const ApplicantAssistantContext = createContext<ApplicantAssistantContextValue | null>(null);

export function ApplicantAssistantProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [chatKey, setChatKey] = useState(0);
  const [bootstrap, setBootstrap] = useState<ApplicantAssistantBootstrap>({});

  const openAssistant = useCallback((next?: ApplicantAssistantBootstrap) => {
    if (next && (next.email || next.reference)) {
      setBootstrap({
        email: next.email ?? undefined,
        reference: next.reference ?? undefined,
      });
      setChatKey((k) => k + 1);
    }
    setOpen(true);
  }, []);

  const closeAssistant = useCallback(() => {
    setOpen(false);
  }, []);

  const value = useMemo(
    () => ({ open, chatKey, bootstrap, openAssistant, closeAssistant }),
    [open, chatKey, bootstrap, openAssistant, closeAssistant],
  );

  return (
    <ApplicantAssistantContext.Provider value={value}>{children}</ApplicantAssistantContext.Provider>
  );
}

export function useApplicantAssistant(): ApplicantAssistantContextValue {
  const ctx = useContext(ApplicantAssistantContext);
  if (!ctx) {
    throw new Error("useApplicantAssistant must be used within ApplicantAssistantProvider");
  }
  return ctx;
}

export function useApplicantAssistantOptional(): ApplicantAssistantContextValue | null {
  return useContext(ApplicantAssistantContext);
}