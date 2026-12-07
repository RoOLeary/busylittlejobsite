import { tenantJobTag, tenantJobsTag } from "@/lib/jobs";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const auth = request.headers.get("authorization");
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    tenantId: string;
    jobSlug?: string;
  };

  if (!body.tenantId) {
    return NextResponse.json({ error: "tenantId required" }, { status: 400 });
  }

  revalidateTag(tenantJobsTag(body.tenantId));
  if (body.jobSlug) {
    revalidateTag(tenantJobTag(body.tenantId, body.jobSlug));
  }

  return NextResponse.json({ revalidated: true });
}