import type { ApplicationFormDefinition } from "./application.js";

const contactStep = {
  id: "contact",
  title: "About you",
  description: "How we can reach you about this role.",
  fields: [
    { name: "first_name", label: "First name", type: "text" as const, required: true },
    { name: "last_name", label: "Last name", type: "text" as const, required: true },
    { name: "email", label: "Email", type: "text" as const, required: true },
    { name: "phone", label: "Phone", type: "text" as const, required: false },
  ],
};

export const demoApplicationForms: Record<string, ApplicationFormDefinition> = {
  "senior-frontend-engineer-a1b2c3d4": {
    provider: "greenhouse",
    externalJobId: "4012341001",
    steps: [
      contactStep,
      {
        id: "materials",
        title: "Materials",
        description: "Share your CV and links we should review.",
        fields: [
          {
            name: "resume",
            label: "Resume",
            type: "file",
            required: true,
            accept: ".pdf,.doc,.docx",
            description: "PDF or Word, max 5MB.",
          },
          {
            name: "question_1001",
            label: "Portfolio or GitHub URL",
            type: "text",
            required: true,
          },
          {
            name: "cover_letter",
            label: "Cover letter",
            type: "textarea",
            required: false,
            description: "Optional — why this team?",
          },
        ],
      },
      {
        id: "fit",
        title: "Role fit",
        description: "A few specifics for this engineering role.",
        fields: [
          {
            name: "question_1003",
            label: "Primary frontend stack",
            type: "multi_select",
            required: true,
            options: [
              { label: "React / Next.js", value: "react" },
              { label: "Vue / Nuxt", value: "vue" },
              { label: "Svelte / SvelteKit", value: "svelte" },
              { label: "Angular", value: "angular" },
            ],
          },
          {
            name: "question_1004",
            label: "Years shipping production UI",
            type: "select",
            required: true,
            options: [
              { label: "3–5", value: "3" },
              { label: "5–8", value: "5" },
              { label: "8+", value: "8" },
            ],
          },
          {
            name: "question_1005",
            label: "Anything else we should know?",
            type: "textarea",
            required: false,
          },
        ],
      },
    ],
  },
  "people-operations-partner-e5f6g7h8": {
    provider: "greenhouse",
    externalJobId: "4012341002",
    steps: [
      contactStep,
      {
        id: "experience",
        title: "Experience",
        description: "People programs and how you work.",
        fields: [
          {
            name: "resume",
            label: "Resume",
            type: "file",
            required: true,
            accept: ".pdf,.doc,.docx",
          },
          {
            name: "question_1002",
            label: "Years in HR / People Ops",
            type: "select",
            required: true,
            options: [
              { label: "0–2", value: "0" },
              { label: "3–5", value: "1" },
              { label: "6+", value: "2" },
            ],
          },
          {
            name: "question_1006",
            label: "Programs you have owned",
            type: "multi_select",
            required: false,
            options: [
              { label: "Onboarding", value: "onboarding" },
              { label: "Policy & compliance", value: "policy" },
              { label: "Employee relations", value: "er" },
              { label: "Comp & benefits", value: "comp" },
            ],
          },
        ],
      },
    ],
  },
  "brand-designer-i9j0k1l2": {
    provider: "greenhouse",
    externalJobId: "4012341003",
    steps: [
      contactStep,
      {
        id: "portfolio",
        title: "Portfolio",
        fields: [
          {
            name: "question_2001",
            label: "Portfolio URL",
            type: "text",
            required: true,
          },
          {
            name: "resume",
            label: "Resume",
            type: "file",
            required: true,
            accept: ".pdf,.doc,.docx",
          },
        ],
      },
      {
        id: "craft",
        title: "Craft",
        description: "How you think about brand systems.",
        fields: [
          {
            name: "question_2002",
            label: "Tools you reach for daily",
            type: "multi_select",
            required: true,
            options: [
              { label: "Figma", value: "figma" },
              { label: "After Effects", value: "ae" },
              { label: "Illustrator", value: "ai" },
              { label: "Code (HTML/CSS)", value: "code" },
            ],
          },
          {
            name: "question_2003",
            label: "Link to work you are proud of",
            type: "text",
            required: true,
          },
          {
            name: "question_2004",
            label: "What makes a careers brand feel trustworthy?",
            type: "textarea",
            required: true,
          },
        ],
      },
    ],
  },
  "platform-engineer-m3n4o5p6": {
    provider: "greenhouse",
    externalJobId: "4012341004",
    steps: [
      contactStep,
      {
        id: "experience",
        title: "Infra experience",
        fields: [
          {
            name: "resume",
            label: "Resume",
            type: "file",
            required: true,
            accept: ".pdf,.doc,.docx",
          },
          {
            name: "question_3001",
            label: "Cloud platforms you've operated",
            type: "multi_select",
            required: true,
            options: [
              { label: "AWS", value: "aws" },
              { label: "GCP", value: "gcp" },
              { label: "Azure", value: "azure" },
              { label: "Other", value: "other" },
            ],
          },
          {
            name: "question_3002",
            label: "Link to a runbook or postmortem you've written",
            type: "text",
            required: false,
          },
        ],
      },
    ],
  },
  "customer-success-manager-q7r8s9t0": {
    provider: "greenhouse",
    externalJobId: "4012341005",
    steps: [
      contactStep,
      {
        id: "background",
        title: "Background",
        fields: [
          {
            name: "resume",
            label: "Resume",
            type: "file",
            required: true,
            accept: ".pdf,.doc,.docx",
          },
          {
            name: "question_4001",
            label: "ATS tools you've supported customers on",
            type: "multi_select",
            required: true,
            options: [
              { label: "Greenhouse", value: "gh" },
              { label: "Lever", value: "lever" },
              { label: "Ashby", value: "ashby" },
              { label: "Workday", value: "workday" },
            ],
          },
        ],
      },
      {
        id: "scenario",
        title: "Scenario",
        description: "Short answers — how you'd handle real launch week issues.",
        fields: [
          {
            name: "question_4002",
            label: "A customer's jobs stopped syncing yesterday. First three steps?",
            type: "textarea",
            required: true,
          },
          {
            name: "question_4003",
            label: "Earliest start date",
            type: "select",
            required: true,
            options: [
              { label: "Immediately", value: "now" },
              { label: "Within 4 weeks", value: "4w" },
              { label: "2+ months", value: "2m" },
            ],
          },
        ],
      },
    ],
  },
  "technical-writer-u1v2w3x4": {
    provider: "greenhouse",
    externalJobId: "4012341006",
    fields: [
      ...contactStep.fields,
      {
        name: "resume",
        label: "Resume",
        type: "file",
        required: true,
        accept: ".pdf,.doc,.docx",
      },
      {
        name: "question_5001",
        label: "Documentation portfolio URL",
        type: "text",
        required: true,
      },
      {
        name: "question_5002",
        label: "Writing sample (paste a short excerpt or link)",
        type: "textarea",
        required: true,
      },
    ],
  },
};