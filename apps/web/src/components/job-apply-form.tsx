"use client";

import type { ApplicationFormDefinition } from "@bljobsite/core";
import { applicationFormIsMultistep } from "@bljobsite/core";
import { useActionState, useRef, useState } from "react";
import { submitApplication, type ApplicationState } from "@/actions/submit-application";
import { validateApplicationFields } from "@/lib/application-validation";
import { ApplicantAssistantTrackButton } from "./applicant-assistant-triggers";
import { ApplyFormField } from "./apply-form-field";

const initialState: ApplicationState = { success: false };

export function JobApplyForm({
  jobSlug,
  jobTitle,
  form,
}: {
  jobSlug: string;
  jobTitle: string;
  form: ApplicationFormDefinition;
}) {
  const [state, formAction, pending] = useActionState(submitApplication, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const multistep = applicationFormIsMultistep(form);
  const steps = form.steps ?? [];
  const [stepIndex, setStepIndex] = useState(0);
  const [stepErrors, setStepErrors] = useState<string[] | null>(null);

  const currentStep = steps[stepIndex];

  const applicantEmail = state.values?.email ?? state.values?.Email;

  if (state.success) {
    return (
      <div role="status" className="max-w-xl border-l-4 border-red-500 pl-6">
        <p className="text-3xl font-bold tracking-tighter text-white uppercase md:text-4xl">
          Application sent
        </p>
        <p className="mt-4 text-lg text-white/80">
          Thanks for applying for {jobTitle}. The hiring team will follow up by email.
        </p>
        {state.applicationRef && (
          <p className="mt-4 font-mono text-sm text-white/60">
            Reference: <span className="text-white">{state.applicationRef}</span>
          </p>
        )}
        <ApplicantAssistantTrackButton
          email={applicantEmail}
          reference={state.applicationRef}
          className="mt-8 inline-block border-2 border-white bg-white px-6 py-3 text-sm font-bold tracking-widest text-black uppercase transition-colors hover:border-red-500 hover:bg-red-600 hover:text-white"
        >
          Track in My application
        </ApplicantAssistantTrackButton>
      </div>
    );
  }

  const flatFields = multistep ? steps.flatMap((s) => s.fields) : (form.fields ?? []);

  const tryAdvance = () => {
    if (!formRef.current || !currentStep) return;
    const data = new FormData(formRef.current);
    const check = validateApplicationFields(currentStep.fields, data);
    if (!check.ok) {
      setStepErrors(check.errors);
      return;
    }
    setStepErrors(null);
    setStepIndex((i) => Math.min(i + 1, steps.length - 1));
  };

  return (
    <form
      ref={formRef}
      action={formAction}
      className="max-w-xl space-y-7"
      encType="multipart/form-data"
      noValidate
    >
      <input type="hidden" name="jobSlug" value={jobSlug} />

      {multistep && currentStep && (
        <>
          <nav aria-label="Application steps" className="border-b border-white/20 pb-6">
            <ol className="flex flex-wrap gap-x-6 gap-y-3">
              {steps.map((step, i) => {
                const done = i < stepIndex;
                const active = i === stepIndex;
                return (
                  <li
                    key={step.id}
                    className={`text-xs tracking-widest uppercase ${
                      active
                        ? "font-bold text-white"
                        : done
                          ? "text-red-400"
                          : "text-white/40"
                    }`}
                  >
                    <span className="mr-2 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    {step.title}
                  </li>
                );
              })}
            </ol>
            <p className="mt-4 text-sm text-white/55">
              Step {stepIndex + 1} of {steps.length}
            </p>
          </nav>

          <div>
            <h3 className="text-2xl font-bold tracking-tight text-white">{currentStep.title}</h3>
            {currentStep.description && (
              <p className="mt-2 text-sm text-white/60">{currentStep.description}</p>
            )}
          </div>

          {steps.map((step, i) => (
            <div key={step.id} className={i === stepIndex ? "space-y-7" : "hidden"} aria-hidden={i !== stepIndex}>
              {step.fields.map((field) => (
                <ApplyFormField
                  key={field.name}
                  field={field}
                  defaultValue={state.values?.[field.name]}
                />
              ))}
            </div>
          ))}

          {stepErrors && (
            <ul
              role="alert"
              className="space-y-1 border-l-4 border-red-500 bg-white/5 py-2 pl-4 text-sm font-bold text-red-200"
            >
              {stepErrors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          )}

          {state.errors && (
            <ul
              role="alert"
              className="space-y-1 border-l-4 border-red-500 bg-white/5 py-2 pl-4 text-sm font-bold text-red-200"
            >
              {state.errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={() => {
                  setStepErrors(null);
                  setStepIndex((i) => i - 1);
                }}
                className="border-2 border-white/50 px-6 py-3 text-sm tracking-widest text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
              >
                Back
              </button>
            )}
            {stepIndex < steps.length - 1 ? (
              <button
                type="button"
                onClick={tryAdvance}
                className="border-2 border-red-500 bg-red-600 px-8 py-3 text-sm font-bold tracking-widest text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
              >
                Continue
              </button>
            ) : (
              <button
                type="submit"
                disabled={pending}
                className="border-2 border-red-500 bg-red-600 px-8 py-3.5 text-sm font-bold tracking-widest text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black disabled:cursor-wait disabled:opacity-60"
              >
                {pending ? "Submitting…" : "Submit application"}
              </button>
            )}
          </div>
        </>
      )}

      {!multistep && (
        <>
          {flatFields.map((field) => (
            <ApplyFormField
              key={field.name}
              field={field}
              defaultValue={state.values?.[field.name]}
            />
          ))}

          {state.errors && (
            <ul
              role="alert"
              className="space-y-1 border-l-4 border-red-500 bg-white/5 py-2 pl-4 text-sm font-bold text-red-200"
            >
              {state.errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          )}

          <button
            type="submit"
            disabled={pending}
            className="mt-6 w-full border-2 border-red-500 bg-red-600 px-8 py-3.5 text-sm font-bold tracking-widest text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black disabled:cursor-wait disabled:opacity-60 sm:w-auto"
          >
            {pending ? "Submitting…" : "Submit application"}
          </button>
        </>
      )}
    </form>
  );
}