"use client";

import React from "react";
import Link from "next/link";
import { usePublicConfig } from "./PublicConfigProvider";
import { resolveBrandLogoUrl } from "@/lib/brand";

export function VisitorFooter() {
  const { config } = usePublicConfig();
  const venueName = config?.settings?.venue_name || "Bendungan Kateng";
  const logoUrl = resolveBrandLogoUrl(config?.settings?.logo_url);
  const operatingHours = config?.settings?.operating_hours || "";
  const contactInfo = config?.settings?.contact_info || "";

  return (
    <footer className="no-print bg-[#0F4C3A] text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-white/15">
          <div className="md:col-span-5 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <img
                src={logoUrl}
                alt={`Logo ${venueName}`}
                width={56}
                height={56}
                className="w-14 h-14 object-contain bg-transparent drop-shadow-[0_0_8px_rgba(255,255,255,0.4)] shrink-0"
              />
              <div className="flex flex-col">
                <span className="font-display font-semibold text-xl text-white uppercase">
                  {venueName}
                </span>
                <span className="text-xs font-medium text-[#A8D5C2] uppercase tracking-wider">
                  Desa Kateng | Lombok Tengah | Nusa Tenggara Barat
                </span>
              </div>
            </div>
            <p className="text-sm text-white/85 max-w-sm pt-1 leading-relaxed">
              Platform resmi pembelian tiket masuk tanpa akun untuk destinasi wisata Bendungan Kateng.
            </p>
          </div>

          <div className="md:col-span-3 flex flex-col gap-2.5 text-sm">
            <span className="font-semibold text-base text-white">Navigasi</span>
            <Link href="/beli-tiket" className="text-white/85 hover:text-white py-0.5">
              Beli Tiket Masuk
            </Link>
            <Link href="/informasi" className="text-white/85 hover:text-white py-0.5">
              Informasi Kunjungan
            </Link>
            <Link href="/cek-transaksi" className="text-white/85 hover:text-white py-0.5">
              Status Transaksi
            </Link>
            <Link href="/admin/login" className="text-[#E69B70] hover:text-white py-0.5 font-medium">
              Portal Petugas &amp; Admin
            </Link>
          </div>

          <div className="md:col-span-4 flex flex-col gap-2.5 text-sm">
            <span className="font-semibold text-base text-white">Informasi Pengelola</span>
            <p className="text-white/85 leading-relaxed">
              {operatingHours
                ? `Jam Operasional: ${operatingHours}`
                : "Jam operasional akan ditampilkan setelah dikonfigurasi oleh pengelola."}
            </p>
            {contactInfo ? <p className="text-white/85">Kontak: {contactInfo}</p> : null}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/85">
          <span className="text-center sm:text-left">
            © 2026 Kelompok 106 KKN UNDIKMA | Desa Kateng, Lombok Tengah
          </span>
          <div className="flex items-center gap-4 shrink-0">
            <img
              src="/brand/logo-undikma.png"
              alt="Logo Universitas Pendidikan Mandalika (UNDIKMA)"
              width={44}
              height={44}
              className="h-11 w-auto object-contain bg-transparent"
            />
            <img
              src="/brand/logo-kkn-kateng.png"
              alt="Logo KKN Desa Kateng UNDIKMA"
              width={44}
              height={44}
              className="h-11 w-auto object-contain bg-transparent"
            />
            <img
              src="/brand/logo-lombok-tengah.png"
              alt="Logo Kabupaten Lombok Tengah"
              width={38}
              height={44}
              className="h-11 w-auto object-contain bg-transparent"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
