"use client";

import { AssistantAvatar } from "@/components/assistant-avatar";
import {
  advanceConversation,
  bootstrapFromQuery,
  DEMO_APPLICANT_CREDENTIALS,
  greetingMessages,
  initialConversationState,
  nextAssistantMessageId,
  suggestedPrompts,
  type AssistantMessage,
  type ConversationState,
  type VerifiedApplication,
} from "@/lib/applicant-assistant-engine";
import { useEffect, useId, useMemo, useRef, useState } from "react";

const showDemoHint = process.env.NODE_ENV === "development";

export function ApplicantAssistantChat({
  initialEmail,
  initialReference,
  layout = "page",
}: {
  initialEmail?: string | null;
  initialReference?: string | null;
  layout?: "page" | "sheet";
}) {
  const sheet = layout === "sheet";
  const bootstrap = useMemo(
    () => bootstrapFromQuery(initialEmail, initialReference),
    [initialEmail, initialReference],
  );

  const inputId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const [conversation, setConversation] = useState<ConversationState>(bootstrap.state);
  const [messages, setMessages] = useState<AssistantMessage[]>(bootstrap.extraMessages);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);

  const prompts = suggestedPrompts(conversation.phase);
  const verified = conversation.phase === "verified" ? conversation.application : undefined;

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || thinking) return;

    setThinking(true);
    window.setTimeout(() => {
      const turn = advanceConversation(conversation, trimmed);
      setConversation(turn.state);
      setMessages((m) => [...m, turn.userMessage, ...turn.assistantMessages]);
      setThinking(false);
    }, 380);
  };

  const reset = () => {
    setConversation(initialConversationState());
    setMessages(greetingMessages());
    setDraft("");
  };

  const signOut = () => {
    setConversation({ phase: "await_email", attempts: 0 });
    setMessages([
      greetingMessages()[0]!,
      {
        id: nextAssistantMessageId(),
        role: "assistant",
        content: "You're signed out on this device. Share your email again whenever you want to look up an application.",
      },
      greetingMessages()[1]!,
    ]);
    setDraft("");
  };

  const pipelineAside = (
    <aside
      className={
        sheet
          ? "max-h-[40%] shrink-0 overflow-y-auto border-t-2 border-black bg-black text-white"
          : "border-t-2 border-black bg-black text-white lg:border-t-0 lg:border-l-2"
      }
    >
      <div className="px-4 py-5">
        <p className="text-xs font-bold tracking-widest text-red-500 uppercase">Your pipeline</p>
        {verified ? (
          <>
            <p className="mt-2 text-lg font-bold tracking-tight">{verified.jobTitle}</p>
            <p className="mt-1 font-mono text-xs text-white/50">{verified.updatedAtLabel}</p>
            <PipelineSteps application={verified} compact={sheet} />
          </>
        ) : (
          <p className="mt-4 text-sm leading-relaxed text-white/65">
            After we verify you in chat, I&apos;ll show which hiring stage you&apos;re in here.
          </p>
        )}
      </div>
    </aside>
  );

  return (
    <div
      className={
        sheet
          ? "flex h-full min-h-0 flex-col"
          : "grid grid-cols-1 gap-0 border-2 border-black lg:grid-cols-[minmax(0,1fr)_minmax(14rem,18rem)]"
      }
    >
      <div className={`flex flex-col bg-[#f4f4f5] ${sheet ? "min-h-0 flex-1" : "min-h-[28rem]"}`}>
        <header className="flex flex-wrap items-center gap-3 border-b border-black/10 bg-white px-4 py-3">
          <AssistantAvatar size="md" />
          <div className="min-w-0 flex-1">
            <p className="font-bold tracking-tight text-black">Careers assistant</p>
            <p className="truncate text-sm text-black/55">
              {verified
                ? `Viewing ${verified.reference}`
                : "Online · usually replies instantly"}
            </p>
          </div>
          <div className="flex gap-2">
            {verified ? (
              <button
                type="button"
                onClick={signOut}
                className="rounded-full border border-black/15 px-3 py-1.5 text-xs text-black/70 hover:border-black hover:text-black"
              >
                Sign out
              </button>
            ) : (
              <button
                type="button"
                onClick={reset}
                className="rounded-full border border-black/15 px-3 py-1.5 text-xs text-black/70 hover:border-black hover:text-black"
              >
                Restart
              </button>
            )}
          </div>
        </header>

        <div
          ref={listRef}
          role="log"
          aria-live="polite"
          className={`flex-1 space-y-4 overflow-y-auto px-3 py-4 sm:px-4 ${sheet ? "min-h-0" : ""}`}
        >
          {messages.map((msg) => (
            <MessageRow key={msg.id} message={msg} />
          ))}
          {thinking && <TypingRow />}
        </div>

        {showDemoHint && conversation.phase !== "verified" && (
          <p className="border-t border-black/5 bg-white/80 px-4 py-2 text-center text-[11px] leading-snug text-black/50">
            Dev demo: use {DEMO_APPLICANT_CREDENTIALS.email} → {DEMO_APPLICANT_CREDENTIALS.reference} →{" "}
            {DEMO_APPLICANT_CREDENTIALS.lastName}. Or apply on a role and use the reference from
            confirmation.
          </p>
        )}

        {prompts.length > 0 && (
          <div className="flex flex-wrap gap-2 border-t border-black/5 bg-white px-3 py-2">
            {prompts.map((label) => (
              <button
                key={label}
                type="button"
                disabled={thinking}
                onClick={() => send(label)}
                className="rounded-full border border-black/10 bg-[#f4f4f5] px-3 py-1.5 text-xs text-black/80 hover:border-red-600 hover:text-red-600 disabled:opacity-40"
              >
                {label}
              </button>
            ))}
          </div>
        )}

        <form
          className="flex items-center gap-2 border-t border-black/10 bg-white p-3"
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
        >
          <label htmlFor={inputId} className="sr-only">
            Message
          </label>
          <input
            id={inputId}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={inputPlaceholder(conversation.phase)}
            disabled={thinking}
            className="min-w-0 flex-1 rounded-full border border-black/15 bg-[#f4f4f5] px-4 py-2.5 text-sm focus:border-red-600 focus:bg-white focus:outline-none"
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={thinking || !draft.trim()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-600 text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Send message"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M5 12h12m0 0-5-5m5 5-5 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </form>
      </div>

      {pipelineAside}
    </div>
  );
}

function MessageRow({ message }: { message: AssistantMessage }) {
  const isUser = message.role === "user";
  if (isUser) {
    return (
      <div className="flex justify-end pl-10">
        <div className="max-w-[88%] rounded-2xl rounded-br-md bg-black px-3.5 py-2.5 text-sm leading-relaxed text-white">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-2 pr-6">
      <AssistantAvatar size="sm" className="mt-1" />
      <div className="max-w-[88%] rounded-2xl rounded-bl-md border border-black/8 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-black/90 shadow-sm">
        {message.content}
      </div>
    </div>
  );
}

function TypingRow() {
  return (
    <div className="flex gap-2 pr-6" aria-label="Assistant is typing">
      <AssistantAvatar size="sm" className="mt-1" />
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-black/8 bg-white px-4 py-3 shadow-sm">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-black/35 [animation-delay:0ms]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-black/35 [animation-delay:120ms]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-black/35 [animation-delay:240ms]" />
      </div>
    </div>
  );
}

function inputPlaceholder(phase: ConversationState["phase"]): string {
  switch (phase) {
    case "await_email":
      return "Your application email…";
    case "await_reference":
      return "BLJ-… reference";
    case "await_last_name":
      return "Last name";
    case "verified":
      return "Ask about status, steps, or timeline…";
    default:
      return "Type a message…";
  }
}

function PipelineSteps({
  application,
  compact,
}: {
  application: VerifiedApplication;
  compact?: boolean;
}) {
  return (
    <ol className={`space-y-0 ${compact ? "mt-4" : "mt-8"}`}>
      {application.pipeline.map((step, index) => {
        const done = index < application.currentStepIndex;
        const current = index === application.currentStepIndex;
        return (
          <li
            key={step.id}
            className={`relative flex gap-3 last:pb-0 ${compact ? "pb-4" : "pb-8"}`}
          >
            {index < application.pipeline.length - 1 && (
              <span
                aria-hidden
                className={`absolute top-3 left-[0.4rem] h-[calc(100%-0.5rem)] w-px ${
                  done ? "bg-red-500" : "bg-white/20"
                }`}
              />
            )}
            <span
              className={`relative z-10 mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center border-2 ${
                current
                  ? "border-red-500 bg-red-600"
                  : done
                    ? "border-red-500 bg-red-500"
                    : "border-white/35 bg-black"
              }`}
              aria-hidden
            />
            <div>
              <p
                className={`text-sm font-bold tracking-wide uppercase ${
                  current ? "text-white" : done ? "text-red-400" : "text-white/40"
                }`}
              >
                {step.label}
                {current && (
                  <span className="ml-2 text-[10px] font-bold text-red-400">Current</span>
                )}
              </p>
              <p className="mt-1 text-xs text-white/55">{step.hint}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}