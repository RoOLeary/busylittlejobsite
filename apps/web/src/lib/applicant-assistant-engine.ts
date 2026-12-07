export type AssistantMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export type PipelineStep = {
  id: string;
  label: string;
  hint: string;
};

export type VerifiedApplication = {
  email: string;
  reference: string;
  jobTitle: string;
  currentStepIndex: number;
  pipeline: PipelineStep[];
  updatedAtLabel: string;
};

export type ConversationPhase =
  | "greeting"
  | "await_email"
  | "await_reference"
  | "await_last_name"
  | "verified";

export type ConversationState = {
  phase: ConversationPhase;
  email?: string;
  reference?: string;
  lastName?: string;
  application?: VerifiedApplication;
  attempts: number;
};

const DEFAULT_PIPELINE: PipelineStep[] = [
  { id: "submitted", label: "Submitted", hint: "Received by the ATS" },
  { id: "review", label: "In review", hint: "Recruiter or hiring manager" },
  { id: "interview", label: "Interviews", hint: "If selected for next rounds" },
  { id: "decision", label: "Decision", hint: "Offer or close-out" },
];

const DEMO_JOB_TITLES: Record<string, string> = {
  SENI: "Senior Frontend Engineer",
  PLAT: "Platform Engineer",
  BRAN: "Brand Designer",
  PEOP: "People Operations Partner",
  CUST: "Customer Success Manager",
  TECH: "Technical Writer",
};

let messageSerial = 0;

export function nextAssistantMessageId(): string {
  messageSerial += 1;
  return `ap-msg-${messageSerial}`;
}

export function initialConversationState(): ConversationState {
  return { phase: "greeting", attempts: 0 };
}

/** Use these in local mock mode to reach the verified pipeline UI without applying first. */
export const DEMO_APPLICANT_CREDENTIALS = {
  email: "applicant@example.com",
  reference: "BLJ-PLAT-DEMO",
  lastName: "Applicant",
} as const;

export function greetingMessages(): AssistantMessage[] {
  return [
    {
      id: nextAssistantMessageId(),
      role: "assistant",
      content:
        "Hi — I'm the careers assistant for this site. I can walk you through hiring stages, timelines, and what happens next once I know which application is yours.",
    },
    {
      id: nextAssistantMessageId(),
      role: "assistant",
      content: "To get started, what email did you use when you applied?",
    },
  ];
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function isReference(value: string): boolean {
  return /^BLJ-[A-Z0-9]{2,12}-[A-Z0-9]{2,8}$/i.test(value.trim());
}

function jobTitleFromReference(ref: string): string {
  const match = ref.trim().match(/^BLJ-([A-Z0-9]{2,12})-/i);
  const code = match?.[1]?.toUpperCase().slice(0, 4) ?? "";
  if (code && DEMO_JOB_TITLES[code]) return DEMO_JOB_TITLES[code];
  for (const [key, title] of Object.entries(DEMO_JOB_TITLES)) {
    if (code.startsWith(key) || key.startsWith(code)) return title;
  }
  return "Open role";
}

function verifyApplicant(
  email: string,
  reference: string,
  lastName: string,
): VerifiedApplication | null {
  if (!isEmail(email) || !isReference(reference)) return null;
  const last = lastName.trim();
  if (last.length < 2) return null;

  return {
    email: email.trim(),
    reference: reference.trim().toUpperCase(),
    jobTitle: jobTitleFromReference(reference),
    currentStepIndex: 1,
    pipeline: DEFAULT_PIPELINE,
    updatedAtLabel: "Updated today (demo)",
  };
}

export type TurnResult = {
  state: ConversationState;
  assistantMessages: AssistantMessage[];
  userMessage: AssistantMessage;
};

export function advanceConversation(
  state: ConversationState,
  userText: string,
): TurnResult {
  const trimmed = userText.trim();
  const userMessage: AssistantMessage = {
    id: nextAssistantMessageId(),
    role: "user",
    content: trimmed || "…",
  };

  const replies: AssistantMessage[] = [];
  const next: ConversationState = { ...state };

  const push = (content: string) => {
    replies.push({ id: nextAssistantMessageId(), role: "assistant", content });
  };

  if (state.phase === "greeting") {
    next.phase = "await_email";
    push("What email address did you use when you applied?");
    return { state: next, assistantMessages: replies, userMessage };
  }

  if (state.phase === "await_email") {
    if (!isEmail(trimmed)) {
      push("That doesn't look like an email address. Try again — e.g. name@example.com.");
      return { state: next, assistantMessages: replies, userMessage };
    }
    next.email = trimmed;
    next.phase = "await_reference";
    push("Got it. What's your application reference? You'll find it in your confirmation email (starts with BLJ-).");
    return { state: next, assistantMessages: replies, userMessage };
  }

  if (state.phase === "await_reference") {
    if (!isReference(trimmed)) {
      push("References look like BLJ-ROLE-ABCD. Check your confirmation email and send the full code.");
      return { state: next, assistantMessages: replies, userMessage };
    }
    next.reference = trimmed.toUpperCase();
    next.phase = "await_last_name";
    push("Last step: what's your family name (last name) as it appears on the application?");
    return { state: next, assistantMessages: replies, userMessage };
  }

  if (state.phase === "await_last_name") {
    next.lastName = trimmed;
    const application = verifyApplicant(
      next.email ?? "",
      next.reference ?? "",
      trimmed,
    );
    if (!application) {
      next.attempts += 1;
      if (next.attempts >= 3) {
        push(
          "I couldn't match those details. In production we'd offer a magic link to your email — for this demo, double-check reference and last name, or contact the careers inbox.",
        );
        next.phase = "await_email";
        next.email = undefined;
        next.reference = undefined;
        next.lastName = undefined;
      } else {
        push(
          "I couldn't verify that combination yet. Demo accepts any valid email, a BLJ- reference, and a last name of at least two letters. Try your last name again.",
        );
        next.phase = "await_last_name";
      }
      return { state: next, assistantMessages: replies, userMessage };
    }

    next.application = application;
    next.phase = "verified";
    push(
      `You're verified for ${application.jobTitle} (${application.reference}). Here's where things stand — then ask me about next steps or timelines.`,
    );
    return { state: next, assistantMessages: replies, userMessage };
  }

  if (state.phase === "verified" && state.application) {
    const answer = answerVerifiedQuestion(trimmed, state.application);
    push(answer);
    return { state: next, assistantMessages: replies, userMessage };
  }

  push("Tell me your application email to get started.");
  next.phase = "await_email";
  return { state: next, assistantMessages: replies, userMessage };
}

function answerVerifiedQuestion(text: string, app: VerifiedApplication): string {
  const q = text.toLowerCase();
  const step = app.pipeline[app.currentStepIndex];

  if (q.includes("step") || q.includes("stage") || q.includes("pipeline") || q.includes("progress")) {
    const lines = app.pipeline
      .map((s, i) => {
        const marker =
          i < app.currentStepIndex ? "✓" : i === app.currentStepIndex ? "→" : "○";
        return `${marker} ${s.label} — ${s.hint}`;
      })
      .join("\n");
    return `Progress for ${app.reference}:\n${lines}\n\nYou're currently at “${step?.label ?? "In review"}”. ${app.updatedAtLabel}.`;
  }

  if (q.includes("status") || q.includes("where")) {
    return `Status: “${step?.label ?? "In review"}” for ${app.jobTitle}. Your application is with the hiring team after ATS submission. (${app.updatedAtLabel})`;
  }

  if (q.includes("next") || q.includes("what now") || q.includes("happens")) {
    if (app.currentStepIndex < 1) {
      return "Next up is recruiter review. You'll get email if they want to move forward — no action needed on your side right now.";
    }
    if (app.currentStepIndex === 1) {
      return "While you're in review, the team is screening applications. If you're shortlisted, you'll be invited to interviews. Typical first touch: 1–2 weeks.";
    }
    return "Watch for email from the recruiting team with scheduling or updates. You can reply to your confirmation thread with your reference.";
  }

  if (q.includes("feedback") || q.includes("reject") || q.includes("why")) {
    return "Employers control how much feedback candidates see. Many only share detailed notes at offer or rejection stage. This assistant will surface whatever your tenant allows from the ATS later.";
  }

  if (q.includes("time") || q.includes("when") || q.includes("how long")) {
    return "For this role, most candidates hear back within 1–2 weeks of submission. Busy periods can take longer — include reference " + app.reference + " if you follow up.";
  }

  if (q.includes("interview")) {
    return app.currentStepIndex >= 2
      ? "Interview stages appear in your pipeline once scheduled. Check email for calendar invites."
      : "You're not at interviews yet in this demo pipeline. If the team advances you, this view will move to Interviews and you'll get email.";
  }

  return `Ask about status, pipeline steps, what happens next, or timelines for ${app.jobTitle} (${app.reference}).`;
}

export function suggestedPrompts(phase: ConversationPhase): string[] {
  switch (phase) {
    case "await_email":
      return [DEMO_APPLICANT_CREDENTIALS.email];
    case "await_reference":
      return [DEMO_APPLICANT_CREDENTIALS.reference];
    case "await_last_name":
      return [DEMO_APPLICANT_CREDENTIALS.lastName];
    case "verified":
      return [
        "What's my status?",
        "Explain the pipeline steps",
        "What happens next?",
      ];
    default:
      return ["Check my application"];
  }
}

export function bootstrapFromQuery(
  email?: string | null,
  reference?: string | null,
): { state: ConversationState; extraMessages: AssistantMessage[] } {
  const base = initialConversationState();
  const extras: AssistantMessage[] = [];

  if (email && isEmail(email)) {
    base.email = email;
    base.phase = "await_reference";
    extras.push({
      id: nextAssistantMessageId(),
      role: "assistant",
      content: `I have ${email} on file from your link. Send your application reference (BLJ-…) to continue.`,
    });
    if (reference && isReference(reference)) {
      base.reference = reference.toUpperCase();
      base.phase = "await_last_name";
      extras.push({
        id: nextAssistantMessageId(),
        role: "assistant",
        content: `Reference ${base.reference} noted. What's your last name on the application?`,
      });
    }
    return { state: base, extraMessages: [...greetingMessages().slice(0, 1), ...extras] };
  }

  return { state: { ...base, phase: "await_email" }, extraMessages: greetingMessages() };
}