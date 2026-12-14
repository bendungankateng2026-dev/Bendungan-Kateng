import { apiError, apiOk } from "@/lib/api-response";
import {
  resolveTicketLabel,
  resolveVenueName,
  resolveVenueTagline,
} from "@/lib/brand";
import { callGas } from "@/lib/gas-client";
import { resolveTicketPricesFromSettings } from "@/lib/ticket-pricing";
import type { SettingItem } from "@/lib/types";

export const dynamic = "force-dynamic";

const PUBLIC_SETTING_KEYS = new Set([
  "venue_name",
  "venue_tagline",
  "ticket_label",
  "ticket_price",
  "ticket_price_local_adult",
  "ticket_price_local_child",
  "ticket_price_general_adult",
  "ticket_price_general_child",
  "operating_hours",
  "logo_url",
  "pool_photo_url",
  "hero_video_url",
  "contact_info",
  "contact_email",
  "venue_address",
  "additional_info",
  "map_coordinates",
  "payment_expiry_minutes_cash",
]);

export async function GET() {
  try {
    const settings = await callGas<SettingItem[]>("settings.get", {});

    const settingsMap: Record<string, string> = {};
    for (const s of settings) {
      if (PUBLIC_SETTING_KEYS.has(s.setting_name)) {
        settingsMap[s.setting_name] = s.setting_value == null ? "" : String(s.setting_value);
      }
    }

    settingsMap.venue_name = resolveVenueName(settingsMap.venue_name);
    settingsMap.venue_tagline = resolveVenueTagline(settingsMap.venue_tagline);
    settingsMap.ticket_label = resolveTicketLabel(settingsMap.ticket_label);

    const ticketPrices = resolveTicketPricesFromSettings(settingsMap);

    return apiOk({
      settings: settingsMap,
      ticket_prices: ticketPrices,
      ticket_price: ticketPrices.general_adult,
      ticket_label: settingsMap.ticket_label,
    });
  } catch (err) {
    return apiError(err instanceof Error ? err.message : "Gagal memuat konfigurasi tiket.", 500);
  }
}
