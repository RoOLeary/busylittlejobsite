/** URL-safe slug: kebab-title + short external id suffix for uniqueness */
export function jobSlug(title: string, externalId: string): string {
  const base = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  const suffix = externalId.replace(/[^a-z0-9]/gi, "").slice(-8).toLowerCase();
  return suffix ? `${base}-${suffix}` : base || "job";
}

export function parseJobSlug(slug: string): { base: string; suffix?: string } {
  const parts = slug.split("-");
  const maybeSuffix = parts[parts.length - 1];
  if (maybeSuffix && /^[a-z0-9]{4,8}$/.test(maybeSuffix) && parts.length > 1) {
    return { base: parts.slice(0, -1).join("-"), suffix: maybeSuffix };
  }
  return { base: slug };
}