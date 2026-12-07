import { showsApplicantAssistant } from "@/lib/applicant-assistant";
import { getTenant } from "@/lib/tenant";
import { redirect } from "next/navigation";

/** Deep links open the floating sheet on the home/jobs experience. */
export default async function MyApplicationPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; ref?: string }>;
}) {
  const tenant = await getTenant();
  if (!tenant || !showsApplicantAssistant(tenant)) {
    redirect("/");
  }

  const { email, ref } = await searchParams;
  const qs = new URLSearchParams({ assistant: "1" });
  if (email) qs.set("email", email);
  if (ref) qs.set("ref", ref);

  redirect(`/?${qs.toString()}`);
}