/** Greenhouse Job Board API — public listings for a board token */

export interface GreenhouseJob {
  id: number;
  title: string;
  updated_at: string;
  absolute_url: string;
  location?: { name: string };
  departments?: { id: number; name: string }[];
  offices?: { id: number; name: string }[];
  metadata?: unknown[];
  content?: string;
}

interface GreenhouseListResponse {
  jobs: GreenhouseJob[];
}

export async function fetchGreenhouseJobs(boardToken: string): Promise<GreenhouseJob[]> {
  const url = `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(boardToken)}/jobs?content=true`;
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Greenhouse API ${res.status}: ${await res.text()}`);
  }
  const data = (await res.json()) as GreenhouseListResponse;
  return data.jobs ?? [];
}