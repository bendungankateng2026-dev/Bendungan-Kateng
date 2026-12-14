"use client";

import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Clock,
  ExternalLink,
  Info,
  MapPin,
  Phone,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import { MotionCard } from "@/components/motion/MotionCard";
import { ScrollWordReveal } from "@/components/motion/ScrollWordReveal";
import { HowToVisitSection } from "@/components/visitor/HowToVisitSection";
import { LocationMapSection } from "@/components/visitor/LocationMapSection";
import { usePublicConfig } from "@/components/visitor/PublicConfigProvider";
import { VisitorFooter } from "@/components/visitor/VisitorFooter";
import { VisitorHeader } from "@/components/visitor/VisitorHeader";
import { resolvePoolPhotoUrl } from "@/lib/brand";
import { formatRupiah } from "@/lib/format";
import { resolveTicketPricesFromSettings } from "@/lib/ticket-pricing";

export default function InformasiPage() {
  const { config, loading, error, refreshConfig } = usePublicConfig();

  const venueName = config?.settings?.venue_name || "Bendungan Kateng";
  const tagline =
    config?.settings?.venue_tagline ||
    "Nikmati pesona wisata alam Bendungan Kateng di Desa Kateng, Lombok Tengah dengan pemesanan tiket digital yang cepat dan praktis.";
  const operatingHours = config?.settings?.operating_hours || "";
  const contactInfo = config?.settings?.contact_info || "";
  const poolPhotoUrl = resolvePoolPhotoUrl(config?.settings?.pool_photo_url);
  const ticketLabel = config?.ticket_label || "Tiket Masuk Bendungan Kateng";
  const prices =
    config?.ticket_prices ??
    resolveTicketPricesFromSettings(config?.settings || {});

  return (
    <>
      <VisitorHeader />

      <main className="flex-1 bg-[#F7F5F0]">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#0F4C3A] hover:text-[#0B3B2D] min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </Link>

            <Link
              href="/beli-tiket"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[#0F4C3A] hover:bg-[#0B3B2D] text-white text-sm font-medium transition-colors"
            >
              <Ticket className="w-4 h-4" aria-hidden="true" />
              <span>Beli Tiket Masuk</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E6EFEA] border border-[#B4C7BC] text-xs font-medium text-[#0F4C3A]">
                <Info className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Informasi Kunjungan Resmi</span>
              </div>
              <ScrollWordReveal
                as="h1"
                immediate
                text={`Informasi ${venueName}`}
                className="font-display font-semibold text-3xl sm:text-4xl text-[#182420]"
              />
              <p className="text-base text-[#4A5D55] leading-relaxed max-w-2xl">{tagline}</p>
              <div className="inline-flex items-center gap-2 text-sm text-[#0F4C3A] font-medium pt-1">
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Desa Kateng, Kabupaten Lombok Tengah, Nusa Tenggara Barat</span>
              </div>
            </div>

            {poolPhotoUrl ? (
              <div className="lg:col-span-5">
                <div className="rounded-[20px] overflow-hidden border border-[#D4DFD8] bg-white p-2.5 shadow-serenity">
                  <div className="aspect-[16/10] rounded-[14px] overflow-hidden bg-[#E6EFEA]">
                    <img
                      src={poolPhotoUrl}
                      alt={`Suasana ${venueName}`}
                      width={640}
                      height={400}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {error && (
            <div className="bg-[#FEF2F2] border border-[#FECACA] text-[#BA1A1A] rounded-[20px] p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => void refreshConfig()}
                className="min-h-[40px] px-4 rounded-full bg-[#0F4C3A] text-white text-xs font-medium inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Muat Ulang</span>
              </button>
            </div>
          )}

          {/* Tarif Resmi Tiket Masuk */}
          <div className="bg-white border border-[#D4DFD8] rounded-[20px] p-6 shadow-serenity space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E6EFEA] text-[#0F4C3A] inline-flex items-center justify-center">
                  <Ticket className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display font-semibold text-lg text-[#182420]">{ticketLabel}</h2>
                  <p className="text-xs text-[#4A5D55]">
                    Tarif resmi per orang (1 hingga 100 pengunjung per transaksi).
                  </p>
                </div>
              </div>
            </div>

            {loading ? (
              <p className="text-sm font-semibold text-[#4A5D55]">Memuat tarif...</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-[#F7F5F0] border border-[#D4DFD8] p-3.5 flex items-center justify-between text-[#182420]">
                  <div>
                    <p className="font-semibold text-[#186B52] uppercase tracking-wider">1. Tamu Lokal</p>
                    <p className="text-[11px] text-[#4A5D55]">Warga setempat / lokal</p>
                  </div>
                  <span className="font-bold text-base text-[#0F4C3A] tabular-nums">
                    {formatRupiah(prices.local_adult)}
                  </span>
                </div>
                <div className="rounded-xl bg-[#F7F5F0] border border-[#D4DFD8] p-3.5 flex items-center justify-between text-[#182420]">
                  <div>
                    <p className="font-semibold text-[#186B52] uppercase tracking-wider">2. Pengunjung Umum</p>
                    <p className="text-[11px] text-[#4A5D55]">Wisatawan umum</p>
                  </div>
                  <span className="font-bold text-base text-[#0F4C3A] tabular-nums">
                    {formatRupiah(prices.general_adult)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>

        <LocationMapSection venueName={venueName} />

        <HowToVisitSection />

        {/* Metode Pembayaran & Ketentuan Tiket */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <MotionCard delay={0} className="bg-white border border-[#D4DFD8] rounded-[20px] p-6 sm:p-7 shadow-serenity space-y-4">
              <ScrollWordReveal
                as="h2"
                text="Metode Pembayaran yang Didukung"
                className="font-display font-semibold text-2xl text-[#182420]"
              />
              <div className="space-y-4">
                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#F7F5F0] border border-[#D4DFD8]">
                  <Banknote className="w-5 h-5 text-[#0F4C3A] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <h3 className="font-semibold text-sm text-[#182420]">Pembayaran Tunai di Loket</h3>
                    <p className="text-xs text-[#4A5D55] leading-relaxed">
                      Nominal yang harus dibayarkan dan kode transaksi langsung tertera untuk pembayaran tunai di loket masuk Bendungan Kateng.
                    </p>
                  </div>
                </div>
              </div>
            </MotionCard>

            <MotionCard delay={0.1} className="bg-white border border-[#D4DFD8] rounded-[20px] p-6 sm:p-7 shadow-serenity space-y-4">
              <ScrollWordReveal
                as="h2"
                text="Ketentuan Tiket & Privasi"
                className="font-display font-semibold text-2xl text-[#182420]"
              />
              <ul className="space-y-3 text-sm text-[#4A5D55]">
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#0F4C3A] shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    <strong className="text-[#182420]">Cukup nama pengunjung:</strong> Pemesanan tiket tidak memerlukan pembuatan akun, cukup sertakan nama pengunjung untuk keterangan transaksi.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Ticket className="w-4 h-4 text-[#0F4C3A] shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    <strong className="text-[#182420]">Satu QR per pengunjung:</strong> Tiket QR Code langsung terbit setelah tagihan dibuat tanpa menunggu konfirmasi admin dan berlaku untuk 1 kali masuk di pintu masuk.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#0F4C3A] shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    <strong className="text-[#182420]">Cek status kapan saja:</strong> Simpan kode transaksi (`BTG-...`) untuk memantau status atau mengunduh ulang QR tiket lewat menu{" "}
                    <Link href="/cek-transaksi" className="text-[#0F4C3A] underline font-medium">
                      Status Transaksi
                    </Link>
                    .
                  </span>
                </li>
              </ul>

              <div className="pt-2">
                <Link
                  href="/beli-tiket"
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-full bg-[#0F4C3A] hover:bg-[#0B3B2D] text-white text-sm font-medium transition-colors"
                >
                  <span>Lanjut ke Menu Pembelian Tiket</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </MotionCard>
          </div>
        </section>
      </main>

      <VisitorFooter />
    </>
  );
}
