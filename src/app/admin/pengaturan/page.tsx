"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Save } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { DEFAULT_HERO_VIDEO_URL, DEFAULT_POOL_PHOTO_URL } from "@/lib/brand";
import { clearClientPublicConfigCache } from "@/lib/client-cache";
import { hasPermission } from "@/lib/permissions";
import { DEFAULT_TICKET_PRICES } from "@/lib/ticket-pricing";
import type { SettingItem } from "@/lib/types";

const SETTING_META: Array<{
  key: string;
  label: string;
  help: string;
  type?: "text" | "number" | "textarea";
}> = [
  { key: "venue_name", label: "Nama Tempat", help: "Ditampilkan di header, footer, dan bukti transaksi." },
  { key: "venue_tagline", label: "Deskripsi Singkat Layanan", help: "Ditampilkan di halaman utama pengunjung." },
  { key: "ticket_label", label: "Nama Tiket Masuk", help: "Label judul tiket yang muncul pada formulir pemesanan." },
  {
    key: "ticket_price_local_adult",
    label: "Harga Tiket Tamu Lokal (Rp)",
    help: "Tarif per orang untuk pengunjung kategori Tamu Lokal (default Rp 3.000).",
    type: "number",
  },
  {
    key: "ticket_price_general_adult",
    label: "Harga Tiket Pengunjung Umum (Rp)",
    help: "Tarif per orang untuk pengunjung kategori Umum (default Rp 5.000).",
    type: "number",
  },
  { key: "operating_hours", label: "Jam Operasional", help: "Contoh: Setiap Hari, 07.00 - 18.00 WITA." },
  { key: "logo_url", label: "URL Logo Bendungan Kateng", help: "Tautan gambar logo resmi (opsional)." },
  { key: "pool_photo_url", label: "URL Foto Wisata Bendungan", help: "Tautan foto wisata untuk halaman utama (opsional)." },
  {
    key: "hero_video_url",
    label: "URL Hero Video (Latar Belakang Beranda)",
    help: "Tautan video MP4 latar belakang di bagian atas halaman utama (default: /videos/hero-vidio.mp4).",
  },
  {
    key: "venue_address",
    label: "Alamat Kawasan",
    help: "Alamat lengkap kawasan wisata yang ditampilkan pada panel Lokasi & Jam Berkunjung.",
  },
  { key: "contact_info", label: "Telepon / WhatsApp Pengelola", help: "Nomor kontak yang ditampilkan pada panel informasi dan footer." },
  { key: "contact_email", label: "Email Pengelola", help: "Alamat email resmi pengelola (opsional)." },
  {
    key: "additional_info",
    label: "Informasi Tambahan",
    help: "Contoh: Pengelola Wisata Bendungan Kateng.",
  },
  {
    key: "map_coordinates",
    label: "Koordinat Google Maps",
    help: "Masukkan koordinat latitude, longitude (contoh: -8.781234, 116.298765) untuk mengatur titik peta lokasi.",
  },
  {
    key: "payment_expiry_minutes_cash",
    label: "Batas Waktu Bayar Tunai (menit)",
    help: "Durasi berlaku kode transaksi sebelum otomatis kedaluwarsa.",
    type: "number",
  },
];

async function compressImageToDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const maxDim = 420;
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas tidak didukung browser.");
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bitmap, 0, 0, w, h);
  return canvas.toDataURL("image/webp", 0.78);
}

export default function AdminPengaturanPage() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      const json = (await res.json()) as { ok: boolean; data?: SettingItem[]; error?: string };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "Gagal memuat pengaturan.");
      }
      const map: Record<string, string> = {
        ticket_price_local_adult: String(DEFAULT_TICKET_PRICES.local_adult),
        ticket_price_local_child: String(DEFAULT_TICKET_PRICES.local_child),
        ticket_price_general_adult: String(DEFAULT_TICKET_PRICES.general_adult),
        ticket_price_general_child: String(DEFAULT_TICKET_PRICES.general_child),
        pool_photo_url: DEFAULT_POOL_PHOTO_URL,
        hero_video_url: DEFAULT_HERO_VIDEO_URL,
      };
      for (const s of json.data) {
        if (s.setting_value != null && String(s.setting_value).trim() !== "") {
          map[s.setting_name] = String(s.setting_value);
        } else if (!(s.setting_name in map)) {
          map[s.setting_name] = "";
        }
      }
      setValues(map);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const settingsPayload = SETTING_META.map((m) => ({
        setting_name: m.key,
        setting_value: values[m.key] == null ? "" : String(values[m.key]),
      }));
      settingsPayload.push({
        setting_name: "ticket_price",
        setting_value:
          values.ticket_price_general_adult == null
            ? String(DEFAULT_TICKET_PRICES.general_adult)
            : String(values.ticket_price_general_adult),
      });
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: settingsPayload }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Gagal menyimpan pengaturan.");
      }
      clearClientPublicConfigCache();
      setFeedback("Pengaturan harga tiket dan operasional berhasil disimpan.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      title="Pengaturan Tiket & Operasional"
      subtitle="Atur harga tiket per pengunjung, media beranda, dan jam operasional"
    >
      {(admin) => {
        const canWrite = hasPermission(admin.role, "settings:write");
        return (
          <div className="max-w-3xl space-y-5">
            {feedback && (
              <div className="bg-[#E8F2F8] border border-[#B4C7BC] text-[#0F4C3A] rounded-2xl p-3.5 text-sm font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{feedback}</span>
              </div>
            )}
            {error && (
              <div
                role="alert"
                className="bg-[#FEF2F2] border border-[#FECACA] text-[#BA1A1A] rounded-2xl p-3.5 text-sm flex items-center gap-2"
              >
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {loading ? (
              <div className="bg-white border border-[#D4DFD8] rounded-[20px] p-6 h-64 animate-pulse" />
            ) : (
              <form
                onSubmit={handleSave}
                className="bg-white border border-[#D4DFD8] rounded-[20px] p-6 sm:p-7 space-y-5 shadow-serenity"
              >
                {SETTING_META.map((item) => (
                  <div key={item.key} className="space-y-1.5">
                    <label htmlFor={`set-${item.key}`} className="block text-sm font-bold text-[#182420]">
                      {item.label}
                    </label>
                    <p className="text-xs text-[#4A5D55]">{item.help}</p>
                    <input
                      id={`set-${item.key}`}
                      type={item.type === "number" ? "number" : "text"}
                      min={item.type === "number" ? 0 : undefined}
                      disabled={!canWrite}
                      value={values[item.key] ?? ""}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, [item.key]: e.target.value }))
                      }
                      className="w-full min-h-[44px] px-4 rounded-xl border border-[#D4DFD8] bg-[#F7F5F0] text-sm text-[#182420] disabled:opacity-70"
                    />
                  </div>
                ))}

                {canWrite && (
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="min-h-[46px] px-6 rounded-full bg-[#0F4C3A] hover:bg-[#0B3B2D] disabled:bg-[#B4C7BC] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                    >
                      <Save className="w-4 h-4" aria-hidden="true" />
                      <span>{saving ? "Menyimpan..." : "Simpan Semua Pengaturan"}</span>
                    </button>
                  </div>
                )}
              </form>
            )}
          </div>
        );
      }}
    </AdminShell>
  );
}
