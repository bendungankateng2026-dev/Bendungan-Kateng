"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Ticket } from "lucide-react";
import { ScrollWordReveal } from "@/components/motion/ScrollWordReveal";
import { TicketPurchaseForm } from "@/components/visitor/TicketPurchaseForm";
import { VisitorFooter } from "@/components/visitor/VisitorFooter";
import { VisitorHeader } from "@/components/visitor/VisitorHeader";
import { usePublicConfig } from "@/components/visitor/PublicConfigProvider";

export default function BeliTiketPage() {
  const { config } = usePublicConfig();
  const venueName = config?.settings?.venue_name || "Bendungan Kateng";

  return (
    <>
      <VisitorHeader />

      <main className="flex-1 bg-[#F7F5F0] py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#0F4C3A] hover:text-[#0B3B2D] min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </Link>

            <Link
              href="/cek-transaksi"
              className="text-sm font-medium text-[#4A5D55] hover:text-[#0F4C3A] min-h-[44px] inline-flex items-center"
            >
              Sudah punya kode transaksi? Cek Status
            </Link>
          </div>

          <section className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E6EFEA] border border-[#B4C7BC] text-xs font-medium text-[#0F4C3A]">
              <Ticket className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pembelian Tiket Masuk Resmi</span>
            </div>
            <ScrollWordReveal
              as="h1"
              immediate
              text={`Beli Tiket Masuk ${venueName}`}
              className="font-display font-semibold text-3xl sm:text-4xl text-[#182420]"
            />
            <p className="text-sm sm:text-base text-[#4A5D55] max-w-2xl">
              Masukkan nama pengunjung dan pilih jumlah tiket kategori Tamu Lokal atau Pengunjung Umum dengan pembayaran Tunai. Tagihan beserta rincian nominal dan kode QR tiket masuk langsung terbit.
            </p>
          </section>

          <TicketPurchaseForm variant="page" />
        </div>
      </main>

      <VisitorFooter />
    </>
  );
}
