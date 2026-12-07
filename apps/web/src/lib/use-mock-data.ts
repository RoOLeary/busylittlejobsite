/**
 * In development, serve demo tenant/jobs from memory so the UI runs without MongoDB.
 * Set BLJOBSITE_MOCK=0 to force a real database connection locally.
 */
export function useMockData(): boolean {
  if (process.env.BLJOBSITE_MOCK === "0") return false;
  if (process.env.BLJOBSITE_MOCK === "1") return true;
  return process.env.NODE_ENV !== "production";
}