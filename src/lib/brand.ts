export const VENUE_NAME = "Bendungan Kateng";
export const VENUE_LOCATION = "Desa Kateng, Kabupaten Lombok Tengah, Nusa Tenggara Barat";
export const VENUE_SHORT_LOCATION = "Desa Kateng, Lombok Tengah";
export const VENUE_TAGLINE =
  "Nikmati pesona wisata alam Bendungan Kateng di Desa Kateng, Lombok Tengah dengan pemesanan tiket digital yang cepat dan praktis.";
export const DEFAULT_TICKET_LABEL = "Tiket Masuk Bendungan Kateng";

export function resolveVenueName(configuredName?: string | null): string {
  const trimmed = String(configuredName || "").trim();
  if (!trimmed || /kolam\s*mandala|benteng\s*bendungan\s*kateng/i.test(trimmed)) {
    return VENUE_NAME;
  }
  return trimmed;
}

export function resolveVenueTagline(configuredTagline?: string | null): string {
  const trimmed = String(configuredTagline || "").trim();
  if (!trimmed || /kolam\s*mandala|kolam\s*renang/i.test(trimmed)) {
    return VENUE_TAGLINE;
  }
  return trimmed;
}

export function resolveTicketLabel(configuredLabel?: string | null): string {
  const trimmed = String(configuredLabel || "").trim();
  if (!trimmed || /kolam\s*mandala|benteng\s*bendungan\s*kateng/i.test(trimmed)) {
    return DEFAULT_TICKET_LABEL;
  }
  return trimmed;
}

export const DEFAULT_LOGO_URL = "/brand/bendungan-kateng-logo.svg";
export const DEFAULT_POOL_PHOTO_URL = "/images/bendungan-kateng.jpg";
export const DEFAULT_HERO_VIDEO_URL = "/videos/hero-vidio.mp4";

/**
 * Resolves the active Bendungan Kateng logo URL, upgrading empty or legacy studio defaults
 * to the canonical placeholder emblem.
 */
export function resolveBrandLogoUrl(configuredUrl?: string | null): string {
  const trimmed = String(configuredUrl || "").trim();
  if (
    !trimmed ||
    trimmed === "/brand/kolam-mandala-logo-studio.png" ||
    trimmed === "/brand/kolam-mandala-logo.png"
  ) {
    return DEFAULT_LOGO_URL;
  }
  return trimmed;
}

/**
 * Resolves the active Bendungan Kateng photo URL, falling back to the canonical
 * local placeholder photo when no custom URL is configured.
 */
export function resolvePoolPhotoUrl(configuredUrl?: string | null): string {
  const trimmed = String(configuredUrl || "").trim();
  if (!trimmed || trimmed === "/images/kolam-mandala-pool.jpg") {
    return DEFAULT_POOL_PHOTO_URL;
  }
  return trimmed;
}

/**
 * Resolves the active Bendungan Kateng hero video URL, falling back to the canonical
 * local hero video when no custom URL is configured.
 */
export function resolveHeroVideoUrl(configuredUrl?: string | null): string {
  const trimmed = String(configuredUrl || "").trim();
  return trimmed || DEFAULT_HERO_VIDEO_URL;
}

export function resolveGoogleMapsUrls(configuredCoordinates?: string | null): {
  queryLabel: string;
  embedUrl: string;
  externalUrl: string;
} {
  const trimmed = String(configuredCoordinates || "").trim();
  const query = trimmed || `${VENUE_NAME}, ${VENUE_LOCATION}`;
  const encoded = encodeURIComponent(query);
  return {
    queryLabel: trimmed || VENUE_LOCATION,
    embedUrl: `https://www.google.com/maps?q=${encoded}&z=15&output=embed`,
    externalUrl: `https://www.google.com/maps/search/?api=1&query=${encoded}`,
  };
}
