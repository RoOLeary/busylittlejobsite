import { AtsConnectionRepository, getDb } from "@bljobsite/db";
import { useMockData } from "./use-mock-data";

export interface GreenhouseCredentials {
  boardToken: string;
  jobBoardApiKey?: string;
}

export async function getGreenhouseCredentials(
  tenantId: string,
): Promise<GreenhouseCredentials | null> {
  if (useMockData()) {
    const boardToken = process.env.GREENHOUSE_BOARD_TOKEN ?? "demo";
    const jobBoardApiKey = process.env.GREENHOUSE_JOB_BOARD_API_KEY;
    return { boardToken, jobBoardApiKey };
  }

  const db = await getDb();
  const conn = await new AtsConnectionRepository(db).findGreenhouseForTenant(tenantId);
  if (!conn?.boardToken) return null;

  return {
    boardToken: conn.boardToken,
    jobBoardApiKey: process.env.GREENHOUSE_JOB_BOARD_API_KEY,
  };
}