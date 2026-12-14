"use client";

import React from "react";
import Link from "next/link";
import { Clock, Info, Mail, MapPin, Navigation, Phone, Ticket } from "lucide-react";
import { MotionCard } from "@/components/motion/MotionCard";
import { usePublicConfig } from "@/components/visitor/PublicConfigProvider";
import { resolveGoogleMapsUrls, VENUE_LOCATION, VENUE_NAME } from "@/lib/brand";

interface LocationMapSectionProps {
  venueName?: string;
}

export function LocationMapSection({ venueName = VENUE_NAME }: LocationMapSectionProps) {
  const { config, loading } = usePublicConfig();
  const coordinates = config?.settings?.map_coordinates || "";
  const maps = resolveGoogleMapsUrls(coordinates);

  const venueAddress =
    config?.settings?.venue_address ||
    "Desa Kateng, Kecamatan Praya Barat, Kabupaten Lombok Tengah, Nusa Tenggara Barat";
  const operatingHours = config?.settings?.operating_hours || "";
  const contactPhone = config?.settings?.contact_info || "";
  const contactEmail = config?.settings?.contact_email || "";
  const additionalInfo =
    config?.settings?.additional_info || `Pengelola Wisata ${venueName}`;

  return (
    <section id="lokasi-peta" className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <MotionCard className="bg-white text-[#182420] rounded-[24px] border border-[#D4DFD8] shadow-serenity p-6 sm:p-8 space-y-6">
        <div className="space-y-1 border-b border-[#D4DFD8] pb-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#C86D3B]">
            Informasi Operasional
          </span>
          <h2 className="font-display font-semibold text-2xl sm:text-3xl text-[#182420]">
            Lokasi &amp; Jam Berkunjung
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Column: Operational Info Stack */}
          <div className="lg:col-span-6 flex flex-col gap-3">
            <div className="rounded-2xl bg-[#F7F5F0] border border-[#D4DFD8] p-4 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#E6EFEA] border border-[#B4C7BC]/60 text-[#0F4C3A] inline-flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#186B52]">
                  Alamat Kawasan
                </p>
                <p className="text-sm text-[#182420] leading-relaxed">
                  {loading ? "Memuat alamat..." : venueAddress || VENUE_LOCATION}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F7F5F0] border border-[#D4DFD8] p-4 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#E6EFEA] border border-[#B4C7BC]/60 text-[#0F4C3A] inline-flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#186B52]">
                  Jam Operasional
                </p>
                <p className="text-sm font-mono-code font-semibold text-[#0F4C3A]">
                  {loading
                    ? "Memuat..."
                    : operatingHours || "Belum diatur pengelola"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#F7F5F0] border border-[#D4DFD8] p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#E6EFEA] border border-[#B4C7BC]/60 text-[#0F4C3A] inline-flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#186B52]">
                    Telepon / WhatsApp
                  </p>
                  <p className="text-sm font-medium text-[#182420] break-words">
                    {loading ? "..." : contactPhone || "-"}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F7F5F0] border border-[#D4DFD8] p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#E6EFEA] border border-[#B4C7BC]/60 text-[#0F4C3A] inline-flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#186B52]">
                    Email
                  </p>
                  <p className="text-sm font-medium text-[#182420] break-all">
                    {loading ? "..." : contactEmail || "-"}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F7F5F0] border border-[#D4DFD8] p-4 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#E6EFEA] border border-[#B4C7BC]/60 text-[#0F4C3A] inline-flex items-center justify-center shrink-0">
                <Info className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#186B52]">
                  Informasi Tambahan
                </p>
                <p className="text-sm text-[#182420] leading-relaxed">
                  {loading ? "Memuat..." : additionalInfo}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Embedded Google Map */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex-1 min-h-[260px] lg:min-h-full w-full rounded-2xl overflow-hidden border border-[#D4DFD8] bg-[#E6EFEA]">
              <iframe
                title={`Peta Google Maps ${venueName}`}
                src={maps.embedUrl}
                width={640}
                height={360}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full min-h-[260px] border-0"
              />
            </div>
          </div>
        </div>

        {/* Bottom Actions & Coordinates Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#D4DFD8]">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/beli-tiket"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#0F4C3A] hover:bg-[#0B3B2D] text-white text-sm font-semibold transition-colors"
            >
              <Ticket className="w-4 h-4" aria-hidden="true" />
              <span>Beli Tiket Masuk</span>
            </Link>

            <a
              href={maps.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#F7F5F0] hover:bg-[#E6EFEA] border border-[#B4C7BC] text-[#0F4C3A] text-sm font-medium transition-colors"
            >
              <Navigation className="w-4 h-4 text-[#C86D3B]" aria-hidden="true" />
              <span>Buka di Google Maps</span>
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#4A5D55]">
              <MapPin className="w-3.5 h-3.5 text-[#0F4C3A]" aria-hidden="true" />
              <span>
                {coordinates ? `Koordinat: ${coordinates}` : `Lokasi: ${VENUE_NAME}`}
              </span>
            </span>
            <span className="text-[#186B52] font-semibold">
              Google Maps Embed Terintegrasi
            </span>
          </div>
        </div>
      </MotionCard>
    </section>
  );
}
