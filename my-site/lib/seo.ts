export function getSiteUrl() {
  const value = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!value) return undefined;

  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol)) return undefined;
    return url.toString().replace(/\/+$/, "");
  } catch {
    return undefined;
  }
}

export function publicAlternates(path: string) {
  const siteUrl = getSiteUrl();
  if (!siteUrl) return undefined;
  return { canonical: `${siteUrl}${path === "/" ? "" : path}` };
}
