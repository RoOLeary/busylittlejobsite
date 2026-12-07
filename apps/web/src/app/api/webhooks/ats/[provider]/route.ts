import { greenhouseMapper } from "@bljobsite/ats-greenhouse";
import { JobRepository, getDb } from "@bljobsite/db";
import { tenantJobsTag } from "@/lib/jobs";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

/**
 * Generic webhook entrypoint (provider-specific verification TBD).
 * Expects JSON: { tenantId, payload } for v0 dev; replace with signed ATS payloads in production.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ provider: string }> },
) {
  const { provider } = await context.params;
  const syncSecret = process.env.SYNC_WORKER_SECRET;
  if (syncSecret) {
    const header = request.headers.get("x-bljobsite-sync-secret");
    if (header !== syncSecret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const body = (await request.json()) as {
    tenantId: string;
    payload: Record<string, unknown>;
  };

  if (!body.tenantId || !body.payload) {
    return NextResponse.json({ error: "tenantId and payload required" }, { status: 400 });
  }

  const db = await getDb();
  const jobs = new JobRepository(db);

  if (provider === "greenhouse") {
    const mapped = greenhouseMapper.map(body.payload, { tenantId: body.tenantId });
    await jobs.upsertFromSync(body.tenantId, mapped);
    revalidateTag(tenantJobsTag(body.tenantId));
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: `Unsupported provider: ${provider}` }, { status: 400 });
}