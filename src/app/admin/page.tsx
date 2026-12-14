"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatRupiah } from "@/lib/format";

interface DashboardResponse {
  range: { date_from: string; date_to: string };
  summary_cards: {
    today_transactions: number;
    today_revenue: number;
    today_visitors: number;
    period_tickets_sold: number;
    active_tickets_total: number;
    used_tickets_total: number;
    waiting_payment_count: number;
  };
  period_totals: {
    total_revenue: number;
    paid_transactions_count: number;
    all_transactions_count: number;
    cash_revenue: number;
    qris_revenue: number;
    tickets_sold: number;
  };
  charts: {
    daily_series: Array<{
      date: string;
      revenue: number;
      transactions: number;
      tickets_sold: number;
    }>;
  };
}

function SimpleBarPanel({
  title,
  items,
  valueFormatter,
  barColor,
}: {
  title: string;
  items: Array<{ label: string; value: number }>;
  valueFormatter: (n: number) => string;
  barColor: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <section className="bg-white border border-[#D4DFD8] rounded-[20px] p-6 space-y-4">
      <h3 className="font-display font-semibold text-lg text-[#182420]">{title}</h3>
      {items.length === 0 ? (
        <div className="bg-[#F7F5F0] border border-[#D4DFD8] rounded-xl py-8 px-4 text-center text-xs text-[#4A5D55]">
          Menunggu data transaksi lunas pada rentang tanggal ini.
        </div>
      ) : (
        <div className="space-y-3">
          {items.slice(-10).map((item) => {
            const pct = Math.max(4, Math.round((item.value / max) * 100));
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono-code text-[#4A5D55]">{item.label}</span>
                  <span className="font-semibold text-[#182420] tabular-nums">
                    {valueFormatter(item.value)}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#F7F5F0] overflow-hidden">
                  <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default function AdminDashboardPage() {
  const [preset, setPreset] = useState("today");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ preset });
      if (preset === "custom" && dateFrom && dateTo) {
        qs.set("date_from", dateFrom);
        qs.set("date_to", dateTo);
      }
      const res = await fetch(`/api/admin/reports?${qs.toString()}`, { cache: "no-store" });
      const json = (await res.json()) as { ok: boolean; data?: DashboardResponse; error?: string };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "Gagal memuat ringkasan dashboard.");
      }
      setData(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }, [preset, dateFrom, dateTo]);

  useEffect(() => {
    if (preset !== "custom" || (dateFrom && dateTo)) {
      void loadData();
    }
  }, [preset, dateFrom, dateTo, loadData]);

  return (
    <AdminShell
      title="Dashboard Operasional"
      subtitle="Ringkasan penjualan tiket masuk, pendapatan Tunai, dan validasi pintu"
    >
      {() => (
        <div className="space-y-6">
          <section className="bg-white border border-[#D4DFD8] rounded-[16px] p-4 flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-wrap gap-1.5 bg-[#F7F5F0] p-1 rounded-full border border-[#D4DFD8]">
              {[
                { id: "today", label: "Harian" },
                { id: "week", label: "Mingguan" },
                { id: "month", label: "Bulanan" },
                { id: "year", label: "Tahunan" },
                { id: "custom", label: "Khusus" },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPreset(p.id)}
                  className={`min-h-[40px] px-4 rounded-full text-xs font-medium transition-colors ${
                    preset === p.id
                      ? "bg-[#0F4C3A] text-white"
                      : "text-[#4A5D55] hover:text-[#0F4C3A]"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {preset === "custom" && (
              <div className="flex flex-wrap items-center gap-2">
                <div>
                  <label htmlFor="df" className="block text-[11px] font-medium text-[#4A5D55]">
                    Dari Tanggal
                  </label>
                  <input
                    id="df"
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="min-h-[40px] px-3 rounded-xl border border-[#B4C7BC] bg-[#F7F5F0] text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="dt" className="block text-[11px] font-medium text-[#4A5D55]">
                    Sampai Tanggal
                  </label>
                  <input
                    id="dt"
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="min-h-[40px] px-3 rounded-xl border border-[#B4C7BC] bg-[#F7F5F0] text-xs"
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => void loadData()}
              className="min-h-[42px] px-4 rounded-full border border-[#B4C7BC] text-xs font-medium text-[#0F4C3A] hover:bg-[#E6EFEA] inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Segarkan</span>
            </button>
          </section>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-28 bg-white border border-[#D4DFD8] rounded-[16px] animate-pulse" />
              ))}
            </div>
          ) : error || !data ? (
            <div className="bg-white border border-[#FECACA] rounded-[16px] p-5 flex items-start gap-3 text-[#BA1A1A] text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error || "Gagal memuat data."}</span>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white border border-[#D4DFD8] rounded-[16px] p-5 flex flex-col gap-1">
                  <span className="text-xs font-medium text-[#4A5D55]">Penjualan Hari Ini</span>
                  <span className="font-display font-semibold text-2xl text-[#0F4C3A] tabular-nums">
                    {formatRupiah(data.summary_cards.today_revenue)}
                  </span>
                  <span className="text-xs text-[#186B52] tabular-nums">
                    {data.summary_cards.today_transactions} transaksi | {data.summary_cards.today_visitors} pengunjung
                  </span>
                </div>

                <div className="bg-white border border-[#D4DFD8] rounded-[16px] p-5 flex flex-col gap-1">
                  <span className="text-xs font-medium text-[#4A5D55]">Tiket Terjual (Periode)</span>
                  <span className="font-display font-semibold text-2xl text-[#182420] tabular-nums">
                    {data.summary_cards.period_tickets_sold} tiket
                  </span>
                  <span className="text-xs text-[#4A5D55]">Total periode aktif</span>
                </div>

                <div className="bg-[#0F4C3A] text-white rounded-[16px] p-5 flex flex-col gap-1">
                  <span className="text-xs font-medium text-[#A8D5C2]">Total Pendapatan Lunas</span>
                  <span className="font-display font-semibold text-2xl text-white tabular-nums">
                    {formatRupiah(data.period_totals.total_revenue)}
                  </span>
                  <span className="text-xs text-white/80 tabular-nums">
                    Tunai: {formatRupiah(data.period_totals.cash_revenue)}
                  </span>
                </div>

                <div className="bg-white border border-[#D4DFD8] rounded-[16px] p-5 flex flex-col gap-1">
                  <span className="text-xs font-medium text-[#4A5D55]">Menunggu Pembayaran</span>
                  <span className="font-display font-semibold text-2xl text-[#8F733F] tabular-nums">
                    {data.summary_cards.waiting_payment_count}
                  </span>
                </div>

                <div className="bg-white border border-[#D4DFD8] rounded-[16px] p-5 flex flex-col gap-1">
                  <span className="text-xs font-medium text-[#4A5D55]">Tiket Belum Tervalidasi</span>
                  <span className="font-display font-semibold text-2xl text-[#186B52] tabular-nums">
                    {data.summary_cards.active_tickets_total}
                  </span>
                </div>

                <div className="bg-white border border-[#D4DFD8] rounded-[16px] p-5 flex flex-col gap-1">
                  <span className="text-xs font-medium text-[#4A5D55]">Tiket Tervalidasi</span>
                  <span className="font-display font-semibold text-2xl text-[#182420] tabular-nums">
                    {data.summary_cards.used_tickets_total}
                  </span>
                </div>
              </div>

              <section className="bg-white border border-[#D4DFD8] rounded-[16px] p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <p className="text-xs font-medium text-[#4A5D55]">
                    Periode aktif: {data.range.date_from} s.d. {data.range.date_to}
                  </p>
                  <p className="text-sm font-semibold text-[#182420]">Pintasan Operasional Petugas</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/admin/validasi"
                    className="min-h-[44px] px-5 rounded-full bg-[#0F4C3A] hover:bg-[#0B3B2D] text-white text-xs font-medium inline-flex items-center"
                  >
                    Scan Validasi Tiket
                  </Link>
                  <Link
                    href="/admin/transaksi"
                    className="min-h-[44px] px-5 rounded-full border border-[#B4C7BC] text-[#0F4C3A] text-xs font-medium inline-flex items-center hover:bg-[#E6EFEA]"
                  >
                    Konfirmasi Tunai
                  </Link>
                  <Link
                    href="/admin/pengaturan"
                    className="min-h-[44px] px-5 rounded-full border border-[#B4C7BC] text-[#0F4C3A] text-xs font-medium inline-flex items-center hover:bg-[#E6EFEA]"
                  >
                    Atur Harga &amp; Operasional
                  </Link>
                </div>
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <SimpleBarPanel
                  title="Grafik Pendapatan (Lunas)"
                  items={data.charts.daily_series.map((d) => ({ label: d.date, value: d.revenue }))}
                  valueFormatter={(n) => formatRupiah(n)}
                  barColor="bg-[#0F4C3A]"
                />
                <SimpleBarPanel
                  title="Grafik Jumlah Pengunjung"
                  items={data.charts.daily_series.map((d) => ({
                    label: d.date,
                    value: d.tickets_sold,
                  }))}
                  valueFormatter={(n) => `${n} orang`}
                  barColor="bg-[#186B52]"
                />
                <SimpleBarPanel
                  title="Grafik Jumlah Transaksi"
                  items={data.charts.daily_series.map((d) => ({
                    label: d.date,
                    value: d.transactions,
                  }))}
                  valueFormatter={(n) => `${n} trx`}
                  barColor="bg-[#C86D3B]"
                />
              </div>
            </>
          )}
        </div>
      )}
    </AdminShell>
  );
}
