"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Banknote,
  Clock,
  MapPin,
  Minus,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Ticket,
  User,
  Users,
} from "lucide-react";
import { usePublicConfig } from "./PublicConfigProvider";
import { saveClientTxCache } from "@/lib/client-cache";
import { formatRupiah } from "@/lib/format";
import {
  PRIMARY_TICKET_TIERS,
  resolveTicketPricesFromSettings,
  TICKET_TIER_DEFINITIONS,
} from "@/lib/ticket-pricing";
import type {
  TicketCountsInput,
  TransactionView,
} from "@/lib/types";

interface TicketPurchaseFormProps {
  variant?: "bar" | "page";
}

const INITIAL_COUNTS: TicketCountsInput = {
  local_adult_count: 0,
  local_child_count: 0,
  general_adult_count: 0,
  general_child_count: 0,
};

export function TicketPurchaseForm({ variant = "page" }: TicketPurchaseFormProps) {
  const router = useRouter();
  const { config, loading, error, refreshConfig } = usePublicConfig();

  const [visitorName, setVisitorName] = useState("");
  const [visitorAddress, setVisitorAddress] = useState("");
  const [counts, setCounts] = useState<TicketCountsInput>(INITIAL_COUNTS);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const operatingHours = config?.settings?.operating_hours || "";
  const ticketLabel = config?.ticket_label || "Tiket Masuk Bendungan Kateng";
  const prices =
    config?.ticket_prices ??
    resolveTicketPricesFromSettings(config?.settings || {});

  const priceReady =
    prices.local_adult > 0 &&
    prices.general_adult > 0;

  const totalVisitors =
    counts.local_adult_count +
    counts.local_child_count +
    counts.general_adult_count +
    counts.general_child_count;

  const selectedItems = TICKET_TIER_DEFINITIONS.map((tier) => {
    const quantity = counts[tier.countField];
    const unitPrice = prices[tier.key];
    return {
      ...tier,
      quantity,
      unitPrice,
      subtotal: quantity * unitPrice,
    };
  }).filter((item) => item.quantity > 0);

  const totalAmount = selectedItems.reduce((sum, item) => sum + item.subtotal, 0);
  const localTotalCount = counts.local_adult_count + counts.local_child_count;
  const generalTotalCount = counts.general_adult_count + counts.general_child_count;

  function updateTierCount(field: keyof TicketCountsInput, rawNext: number) {
    const otherCount = totalVisitors - counts[field];
    const maxForTier = Math.max(0, 100 - otherCount);
    const cleaned = Number.isFinite(rawNext) ? Math.floor(rawNext) : 0;
    const safeNext = Math.max(0, Math.min(maxForTier, cleaned));
    setCounts((prev) => ({ ...prev, [field]: safeNext }));
    if (otherCount + safeNext > 0 && submitError) {
      setSubmitError(null);
    }
  }

  function resetCounts() {
    setCounts(INITIAL_COUNTS);
    setSubmitError(null);
  }

  async function handleBuyTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!priceReady || submitting) return;

    const cleanedName = visitorName.trim();
    if (cleanedName.length < 2) {
      setSubmitError("Masukkan nama pengunjung (minimal 2 karakter).");
      return;
    }

    const cleanedAddress = visitorAddress.trim();
    if (cleanedAddress.length < 3) {
      setSubmitError("Masukkan alamat pengunjung (minimal 3 karakter).");
      return;
    }

    if (totalVisitors < 1) {
      setSubmitError("Pilih minimal 1 tiket pengunjung pada kategori Tamu Lokal atau Pengunjung Umum.");
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/public/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitor_name: cleanedName,
          visitor_address: cleanedAddress,
          local_adult_count: counts.local_adult_count,
          local_child_count: counts.local_child_count,
          general_adult_count: counts.general_adult_count,
          general_child_count: counts.general_child_count,
          visitor_count: totalVisitors,
          payment_method: "TUNAI",
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: TransactionView;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "Gagal memproses pemesanan tiket.");
      }
      saveClientTxCache(json.data);
      router.push(`/pembayaran/${json.data.transaction_code}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Terjadi kesalahan.");
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div
        className={`bg-white rounded-[20px] border border-[#D4DFD8] shadow-serenity p-6 ${
          variant === "page" ? "h-80" : "h-44"
        } animate-pulse`}
      />
    );
  }

  if (error) {
    return (
      <div className="bg-[#FEF2F2] border border-[#FECACA] text-[#BA1A1A] rounded-[20px] p-5 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
        <button
          type="button"
          onClick={() => void refreshConfig()}
          className="min-h-[44px] px-4 rounded-full bg-[#0F4C3A] text-white text-xs font-medium inline-flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>Muat Ulang</span>
        </button>
      </div>
    );
  }

  if (!priceReady) {
    return (
      <div className="bg-[#F7F5F0] border border-[#C86D3B] text-[#182420] rounded-[20px] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="font-semibold text-base text-[#0F4C3A]">
            Tarif Tiket Belum Dikonfigurasi Lengkap
          </p>
          <p className="text-sm text-[#4A5D55]">
            Pengelola perlu memastikan seluruh harga tiket Local dan Umum bernilai lebih dari Rp 0 di Pengaturan Admin.
          </p>
        </div>
        <Link
          href="/admin/pengaturan"
          className="min-h-[44px] px-5 rounded-full bg-[#0F4C3A] text-white text-sm font-medium inline-flex items-center"
        >
          Atur Tarif di Admin
        </Link>
      </div>
    );
  }

  const localTiers = PRIMARY_TICKET_TIERS.filter((t) => t.category === "LOCAL");
  const generalTiers = PRIMARY_TICKET_TIERS.filter((t) => t.category === "UMUM");

  function renderTierRow(
    tier: (typeof TICKET_TIER_DEFINITIONS)[number],
    idPrefix: string
  ) {
    const qty = counts[tier.countField];
    const unitPrice = prices[tier.key];
    const inputId = `${idPrefix}-${tier.key}`;

    return (
      <div
        key={tier.key}
        className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
      >
            <div className="min-w-0">
              <label
                htmlFor={inputId}
                className="block text-sm font-semibold text-[#182420]"
              >
                {tier.categoryLabel}
              </label>
              <p className="text-xs font-semibold text-[#0F4C3A] tabular-nums">
                {formatRupiah(unitPrice)}{" "}
                <span className="font-normal text-[#4A5D55]">/ orang</span>
              </p>
            </div>

        <div
          role="group"
          aria-label={`Jumlah tiket ${tier.label}`}
          className="inline-flex items-center gap-1.5 bg-white border border-[#D4DFD8] rounded-full p-1 shrink-0"
        >
          <button
            type="button"
            onClick={() => updateTierCount(tier.countField, qty - 1)}
            disabled={qty <= 0}
            aria-label={`Kurangi tiket ${tier.label}`}
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#F7F5F0] text-[#182420] border border-[#D4DFD8] hover:bg-[#E6EFEA] disabled:opacity-40 transition-colors"
          >
            <Minus className="w-4 h-4" aria-hidden="true" />
          </button>
          <input
            id={inputId}
            type="number"
            min={0}
            max={100}
            value={qty}
            onChange={(e) =>
              updateTierCount(tier.countField, Number(e.target.value))
            }
            className="w-11 text-center bg-transparent border-0 p-0 font-bold text-base text-[#182420] tabular-nums"
          />
          <button
            type="button"
            onClick={() => updateTierCount(tier.countField, qty + 1)}
            disabled={totalVisitors >= 100}
            aria-label={`Tambah tiket ${tier.label}`}
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#0F4C3A] text-white hover:bg-[#0B3B2D] disabled:bg-[#B4C7BC] transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  if (variant === "bar") {
    return (
      <div className="bg-white rounded-[20px] border border-[#D4DFD8] shadow-serenity p-5 sm:p-6">
        <form onSubmit={handleBuyTicket} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#D4DFD8]">
            <div className="flex items-center gap-2">
              <Ticket className="w-5 h-5 text-[#0F4C3A] shrink-0" aria-hidden="true" />
              <span className="font-display font-semibold text-lg text-[#182420]">
                {ticketLabel}
              </span>
            </div>
            <p className="text-xs text-[#4A5D55]">
              Isi nama pengunjung dan pilih kategori tiket (Tamu Lokal atau Pengunjung Umum) tanpa perlu membuat akun
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 rounded-2xl border border-[#D4DFD8] bg-[#F7F5F0] p-3.5 sm:p-4">
            <div>
              <label
                htmlFor="bar-visitor-name"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#182420] mb-1.5"
              >
                <User className="w-3.5 h-3.5 text-[#0F4C3A]" aria-hidden="true" />
                <span>Nama Pengunjung</span>
                <span className="text-[#BA1A1A]">*</span>
              </label>
              <input
                id="bar-visitor-name"
                type="text"
                required
                maxLength={80}
                value={visitorName}
                onChange={(e) => {
                  setVisitorName(e.target.value);
                  if (submitError) setSubmitError(null);
                }}
                placeholder="Masukkan nama pengunjung atau perwakilan"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#B4C7BC] bg-white text-sm text-[#182420] placeholder:text-[#4A5D55]/70"
              />
            </div>

            <div>
              <label
                htmlFor="bar-visitor-address"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#182420] mb-1.5"
              >
                <MapPin className="w-3.5 h-3.5 text-[#0F4C3A]" aria-hidden="true" />
                <span>Alamat Pengunjung</span>
                <span className="text-[#BA1A1A]">*</span>
              </label>
              <input
                id="bar-visitor-address"
                type="text"
                required
                maxLength={200}
                value={visitorAddress}
                onChange={(e) => {
                  setVisitorAddress(e.target.value);
                  if (submitError) setSubmitError(null);
                }}
                placeholder="Contoh: Desa Kateng, Lombok Tengah"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#B4C7BC] bg-white text-sm text-[#182420] placeholder:text-[#4A5D55]/70"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* 1. Local */}
            <div
              className={`lg:col-span-4 rounded-2xl border p-4 flex flex-col justify-between transition-colors ${
                localTotalCount > 0
                  ? "border-[#0F4C3A] bg-[#E6EFEA]/55"
                  : "border-[#D4DFD8] bg-[#F7F5F0]"
              }`}
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#D4DFD8]">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#186B52]">
                    1. Tamu Lokal
                  </span>
                  <p className="text-xs text-[#4A5D55]">Tarif Warga Lokal</p>
                </div>
                {localTotalCount > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#0F4C3A] text-white text-xs font-semibold tabular-nums">
                    {localTotalCount} tiket
                  </span>
                )}
              </div>
              <div className="divide-y divide-[#D4DFD8]">
                {localTiers.map((tier) => renderTierRow(tier, "bar"))}
              </div>
            </div>

            {/* 2. Umum */}
            <div
              className={`lg:col-span-4 rounded-2xl border p-4 flex flex-col justify-between transition-colors ${
                generalTotalCount > 0
                  ? "border-[#0F4C3A] bg-[#E6EFEA]/55"
                  : "border-[#D4DFD8] bg-[#F7F5F0]"
              }`}
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#D4DFD8]">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#186B52]">
                    2. Pengunjung Umum
                  </span>
                  <p className="text-xs text-[#4A5D55]">Tarif Wisatawan Umum</p>
                </div>
                {generalTotalCount > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#0F4C3A] text-white text-xs font-semibold tabular-nums">
                    {generalTotalCount} tiket
                  </span>
                )}
              </div>
              <div className="divide-y divide-[#D4DFD8]">
                {generalTiers.map((tier) => renderTierRow(tier, "bar"))}
              </div>
            </div>

            {/* Payment Method & Checkout */}
            <div className="lg:col-span-4 rounded-2xl border border-[#D4DFD8] bg-white p-4 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#182420]">
                  Metode Pembayaran
                </span>
                <div className="min-h-[44px] px-3.5 rounded-xl border border-[#0F4C3A] bg-[#E6EFEA] text-[#0F4C3A] flex items-center gap-2 text-xs font-semibold">
                  <Banknote className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Tunai di Loket Masuk</span>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#D4DFD8]">
                <div className="flex items-center justify-between text-xs text-[#4A5D55]">
                  <span>Total Pengunjung</span>
                  <span className="font-semibold text-[#182420] tabular-nums">
                    {totalVisitors} orang
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#4A5D55]">Total Tagihan</span>
                  <span className="font-display font-bold text-xl text-[#0F4C3A] tabular-nums">
                    {formatRupiah(totalAmount)}
                  </span>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-full bg-[#0F4C3A] hover:bg-[#0B3B2D] disabled:bg-[#B4C7BC] text-white text-sm font-semibold transition-colors"
                >
                  <span>{submitting ? "Memproses..." : "Pesan & Lihat Tagihan"}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {submitError && (
            <div
              role="alert"
              className="bg-[#FEF2F2] border border-[#FECACA] text-[#BA1A1A] rounded-xl p-3 text-sm flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}
        </form>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleBuyTicket}
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
    >
      {/* Left Column: Ticket Categories & Payment Method */}
      <div className="lg:col-span-7 space-y-5">
        <section className="bg-white rounded-[20px] border border-[#D4DFD8] shadow-serenity p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#D4DFD8]">
            <div className="flex items-start gap-3">
              <span className="w-11 h-11 rounded-xl bg-[#E6EFEA] text-[#0F4C3A] inline-flex items-center justify-center shrink-0">
                <Ticket className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display font-semibold text-xl text-[#182420]">
                  1. Pilih Kategori &amp; Jumlah Tiket
                </h2>
                <p className="text-sm text-[#4A5D55]">
                  Isi nama pengunjung dan tentukan jumlah tiket kategori Tamu Lokal atau Pengunjung Umum (maks. 100 pengunjung per transaksi).
                </p>
              </div>
            </div>

            {totalVisitors > 0 && (
              <button
                type="button"
                onClick={resetCounts}
                className="min-h-[44px] px-4 rounded-full border border-[#D4DFD8] bg-[#F7F5F0] hover:bg-[#E6EFEA] text-xs font-semibold text-[#0F4C3A] inline-flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Pilihan</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-2xl border border-[#D4DFD8] bg-[#F7F5F0] p-4">
            <div>
              <label
                htmlFor="page-visitor-name"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#182420] mb-2"
              >
                <User className="w-4 h-4 text-[#0F4C3A]" aria-hidden="true" />
                <span>Nama Pengunjung</span>
                <span className="text-[#BA1A1A]">*</span>
              </label>
              <input
                id="page-visitor-name"
                type="text"
                required
                maxLength={80}
                value={visitorName}
                onChange={(e) => {
                  setVisitorName(e.target.value);
                  if (submitError) setSubmitError(null);
                }}
                placeholder="Masukkan nama pengunjung atau perwakilan"
                className="w-full min-h-[46px] px-4 rounded-xl border border-[#B4C7BC] bg-white text-sm text-[#182420] placeholder:text-[#4A5D55]/70"
              />
            </div>

            <div>
              <label
                htmlFor="page-visitor-address"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#182420] mb-2"
              >
                <MapPin className="w-4 h-4 text-[#0F4C3A]" aria-hidden="true" />
                <span>Alamat Pengunjung</span>
                <span className="text-[#BA1A1A]">*</span>
              </label>
              <input
                id="page-visitor-address"
                type="text"
                required
                maxLength={200}
                value={visitorAddress}
                onChange={(e) => {
                  setVisitorAddress(e.target.value);
                  if (submitError) setSubmitError(null);
                }}
                placeholder="Contoh: Desa Kateng, Lombok Tengah"
                className="w-full min-h-[46px] px-4 rounded-xl border border-[#B4C7BC] bg-white text-sm text-[#182420] placeholder:text-[#4A5D55]/70"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Card 1: Local */}
            <div
              className={`rounded-2xl border p-5 flex flex-col justify-between transition-colors ${
                localTotalCount > 0
                  ? "border-[#0F4C3A] bg-[#E6EFEA]/50"
                  : "border-[#D4DFD8] bg-[#F7F5F0]"
              }`}
            >
              <div className="flex items-start justify-between gap-2 pb-3 mb-3 border-b border-[#D4DFD8]">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#186B52]">
                    Kategori 1
                  </span>
                  <h3 className="font-display font-semibold text-lg text-[#182420]">
                    Tamu Lokal
                  </h3>
                  <p className="text-xs text-[#4A5D55]">Khusus pengunjung warga lokal</p>
                </div>
                {localTotalCount > 0 && (
                  <span className="px-3 py-1 rounded-full bg-[#0F4C3A] text-white text-xs font-semibold tabular-nums">
                    {localTotalCount} orang
                  </span>
                )}
              </div>

              <div className="divide-y divide-[#D4DFD8]">
                {localTiers.map((tier) => renderTierRow(tier, "page"))}
              </div>
            </div>

            {/* Card 2: Umum */}
            <div
              className={`rounded-2xl border p-5 flex flex-col justify-between transition-colors ${
                generalTotalCount > 0
                  ? "border-[#0F4C3A] bg-[#E6EFEA]/50"
                  : "border-[#D4DFD8] bg-[#F7F5F0]"
              }`}
            >
              <div className="flex items-start justify-between gap-2 pb-3 mb-3 border-b border-[#D4DFD8]">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#186B52]">
                    Kategori 2
                  </span>
                  <h3 className="font-display font-semibold text-lg text-[#182420]">
                    Pengunjung Umum
                  </h3>
                  <p className="text-xs text-[#4A5D55]">Wisatawan umum</p>
                </div>
                {generalTotalCount > 0 && (
                  <span className="px-3 py-1 rounded-full bg-[#0F4C3A] text-white text-xs font-semibold tabular-nums">
                    {generalTotalCount} orang
                  </span>
                )}
              </div>

              <div className="divide-y divide-[#D4DFD8]">
                {generalTiers.map((tier) => renderTierRow(tier, "page"))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#4A5D55] pt-1">
            <Users className="w-4 h-4 text-[#0F4C3A] shrink-0" aria-hidden="true" />
            <span>
              Setiap pengunjung menerima 1 kode QR tiket digital sesuai kategori yang dipilih.
            </span>
          </div>
        </section>

        <section className="bg-white rounded-[20px] border border-[#D4DFD8] shadow-serenity p-6 space-y-4">
          <h2 className="font-display font-semibold text-xl text-[#182420]">
            2. Metode Pembayaran
          </h2>

          <div className="rounded-2xl border border-[#0F4C3A] bg-[#E6EFEA] p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-semibold text-base text-[#0F4C3A]">
                <Banknote className="w-5 h-5" aria-hidden="true" />
                <span>Tunai di Loket</span>
              </span>
              <span className="w-4 h-4 rounded-full border-2 border-[#0F4C3A] bg-[#0F4C3A]" />
            </div>
            <p className="text-xs text-[#4A5D55] leading-relaxed">
              Dapatkan kode transaksi lalu bayar langsung secara tunai kepada kasir loket masuk.
            </p>
          </div>
        </section>
      </div>

      {/* Right Column: Live Order Summary */}
      <aside className="lg:col-span-5 bg-white rounded-[20px] border border-[#D4DFD8] shadow-serenity p-6 space-y-5 lg:sticky lg:top-28">
        <div className="space-y-1 pb-4 border-b border-[#D4DFD8]">
          <span className="text-xs font-medium uppercase tracking-wider text-[#186B52]">
            Ringkasan Pesanan
          </span>
          <h2 className="font-display font-semibold text-xl text-[#182420]">
            Rincian Tiket Masuk
          </h2>
        </div>

        {selectedItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#B4C7BC] bg-[#F7F5F0] p-4 text-xs text-[#4A5D55] leading-relaxed">
            Belum ada tiket yang dipilih. Tambahkan jumlah tiket pada kategori{" "}
            <strong className="text-[#182420]">Tamu Lokal</strong> atau{" "}
            <strong className="text-[#182420]">Pengunjung Umum</strong>.
          </div>
        ) : (
          <ul className="space-y-2.5 text-sm divide-y divide-[#D4DFD8]">
            {selectedItems.map((item) => (
              <li
                key={item.key}
                className="flex items-start justify-between gap-3 pt-2.5 first:pt-0"
              >
                <div>
                  <p className="font-semibold text-[#182420]">{item.label}</p>
                  <p className="text-xs text-[#4A5D55] tabular-nums">
                    {item.quantity} orang x {formatRupiah(item.unitPrice)}
                  </p>
                </div>
                <span className="font-semibold text-[#182420] tabular-nums shrink-0">
                  {formatRupiah(item.subtotal)}
                </span>
              </li>
            ))}
          </ul>
        )}

        <dl className="space-y-2.5 text-sm pt-3 border-t border-[#D4DFD8]">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#4A5D55]">Nama Pengunjung</dt>
            <dd className="font-semibold text-[#182420] text-right truncate max-w-[60%]">
              {visitorName.trim() || "Belum diisi"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#4A5D55]">Alamat</dt>
            <dd className="font-semibold text-[#182420] text-right truncate max-w-[60%]">
              {visitorAddress.trim() || "Belum diisi"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#4A5D55]">Total Pengunjung</dt>
            <dd className="font-semibold text-[#182420] tabular-nums">
              {totalVisitors} orang
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#4A5D55]">Metode Pembayaran</dt>
            <dd className="font-semibold text-[#0F4C3A]">
              Tunai di Loket
            </dd>
          </div>
        </dl>

        <div className="bg-[#E6EFEA] border border-[#B4C7BC] rounded-2xl p-4 flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-[#0F4C3A]">Total Tagihan</span>
          <span className="font-display font-bold text-2xl text-[#0F4C3A] tabular-nums">
            {formatRupiah(totalAmount)}
          </span>
        </div>

        {submitError && (
          <div
            role="alert"
            className="bg-[#FEF2F2] border border-[#FECACA] text-[#BA1A1A] rounded-xl p-3 text-sm flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3 rounded-full bg-[#0F4C3A] hover:bg-[#0B3B2D] disabled:bg-[#B4C7BC] text-white text-sm font-semibold transition-colors"
        >
          <span>{submitting ? "Menerbitkan Tagihan..." : "Pesan & Lihat Tagihan"}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="pt-2 space-y-2 text-xs text-[#4A5D55]">
          <p className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0F4C3A] shrink-0" aria-hidden="true" />
            <span>Pemesanan cepat tanpa perlu membuat akun.</span>
          </p>
          {operatingHours ? (
            <p className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#0F4C3A] shrink-0" aria-hidden="true" />
              <span>Jam operasional: {operatingHours}</span>
            </p>
          ) : null}
        </div>
      </aside>
    </form>
  );
}
