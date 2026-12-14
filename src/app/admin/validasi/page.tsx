"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, RefreshCw, Search, ShieldAlert, XCircle } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { CameraQrScanner } from "@/components/admin/CameraQrScanner";
import { StatusBadge } from "@/components/visitor/StatusBadge";
import { formatDateTimeMakassar, ticketStatusLabel } from "@/lib/format";
import { hasPermission } from "@/lib/permissions";

interface TicketCheckResult {
  scan_status: "VALID" | "SUDAH_DIGUNAKAN" | "BELUM_LUNAS" | "TIDAK_VALID" | "DIBATALKAN";
  message: string;
  can_redeem: boolean;
  ticket: {
    ticket_id: string;
    ticket_code: string;
    ticket_status: string;
    ticket_type_label?: string;
    used_at: string | null;
  } | null;
  transaction: {
    transaction_code: string;
    payment_status: string;
  } | null;
}

interface TicketListItem {
  ticket_id: string;
  transaction_code: string;
  payment_status: string;
  ticket_code: string;
  ticket_type_label?: string;
  ticket_status: string;
  used_at: string | null;
  validated_by: string | null;
  created_at: string;
}

export default function AdminValidasiTiketPage() {
  const [codeInput, setCodeInput] = useState("");
  const [checking, setChecking] = useState(false);
  const [redeeming, setRedeeming] = useState(false);
  const [scanResult, setScanResult] = useState<TicketCheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [redeemFeedback, setRedeemFeedback] = useState<string | null>(null);

  const [tickets, setTickets] = useState<TicketListItem[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");

  const loadTickets = useCallback(async () => {
    setListLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter) qs.set("ticket_status", statusFilter);
      const res = await fetch(`/api/admin/tickets?${qs.toString()}`, { cache: "no-store" });
      const json = (await res.json()) as { ok: boolean; data?: TicketListItem[] };
      if (res.ok && json.ok && json.data) {
        setTickets(json.data);
      }
    } finally {
      setListLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const checkTicket = useCallback(async (rawCode: string) => {
    const cleaned = rawCode.trim();
    if (!cleaned) return;
    setCodeInput(cleaned);
    setChecking(true);
    setError(null);
    setRedeemFeedback(null);

    try {
      const res = await fetch("/api/admin/tickets/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code_or_token: cleaned }),
      });
      const json = (await res.json()) as { ok: boolean; data?: TicketCheckResult; error?: string };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "Gagal memeriksa tiket.");
      }
      setScanResult(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setChecking(false);
    }
  }, []);

  async function handleRedeem() {
    if (!scanResult?.can_redeem || !codeInput || redeeming) return;
    setRedeeming(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/tickets/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code_or_token: codeInput }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: { success: boolean; scan_status: string; message: string };
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "Gagal memvalidasi tiket.");
      }
      if (!json.data.success) {
        setError(json.data.message);
      } else {
        setRedeemFeedback(json.data.message);
      }
      await checkTicket(codeInput);
      await loadTickets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memvalidasi tiket.");
    } finally {
      setRedeeming(false);
    }
  }

  return (
    <AdminShell
      title="Validasi Tiket Masuk"
      subtitle="Pindai QR Code kamera atau masukkan kode tiket manual untuk verifikasi 1 kali pakai"
    >
      {(admin) => {
        const canRedeemPerm = hasPermission(admin.role, "tickets:redeem");
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Scanner & Input */}
              <section className="lg:col-span-6 bg-white border border-[#D4DFD8] rounded-[20px] p-6 space-y-5 shadow-serenity">
                <h2 className="font-display font-semibold text-lg text-[#182420]">
                  Pemindai &amp; Pencarian Tiket
                </h2>

                <CameraQrScanner
                  onDetected={(decoded) => {
                    if (!checking && decoded !== codeInput) {
                      void checkTicket(decoded);
                    }
                  }}
                />

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void checkTicket(codeInput);
                  }}
                  className="space-y-3 pt-4 border-t border-[#D4DFD8]"
                >
                  <label htmlFor="manual-ticket-code" className="block text-sm font-semibold text-[#182420]">
                    Input Kode Tiket / Token QR Manual
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="manual-ticket-code"
                      type="text"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value)}
                      placeholder="TKT-XXXXXXXX atau QR_..."
                      className="flex-1 min-h-[46px] px-4 rounded-xl border border-[#D4DFD8] bg-[#F7F5F0] font-mono-code text-sm text-[#182420]"
                    />
                    <button
                      type="submit"
                      disabled={checking}
                      className="min-h-[46px] px-5 rounded-full bg-[#0F4C3A] hover:bg-[#0B3B2D] text-white text-sm font-semibold inline-flex items-center gap-2 shrink-0 transition-colors"
                    >
                      <Search className="w-4 h-4" aria-hidden="true" />
                      <span>{checking ? "Cek..." : "Periksa"}</span>
                    </button>
                  </div>
                </form>
              </section>

              {/* Hasil Pemindaian */}
              <section className="lg:col-span-6 bg-white border border-[#D4DFD8] rounded-[20px] p-6 space-y-4 shadow-serenity">
                <h2 className="font-display font-semibold text-lg text-[#182420]">Hasil Verifikasi Tiket</h2>

                {error && (
                  <div
                    role="alert"
                    className="bg-[#FEF2F2] border border-[#FECACA] text-[#BA1A1A] rounded-2xl p-3.5 text-sm flex items-start gap-2"
                  >
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                {redeemFeedback && (
                  <div className="bg-[#E6EFEA] border border-[#B4C7BC] text-[#0F4C3A] rounded-2xl p-3.5 text-sm font-semibold flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{redeemFeedback}</span>
                  </div>
                )}

                {!scanResult ? (
                  <div className="border border-dashed border-[#B4C7BC] bg-[#F7F5F0]/60 rounded-2xl p-8 text-center text-sm text-[#4A5D55]">
                    Arahkan kamera ke QR Code pengunjung atau masukkan kode tiket untuk melihat status.
                  </div>
                ) : (
                  <div
                    className={`rounded-2xl border p-5 space-y-4 ${
                      scanResult.scan_status === "VALID"
                        ? "bg-[#E6EFEA] border-[#B4C7BC]"
                        : scanResult.scan_status === "BELUM_LUNAS"
                          ? "bg-[#F7F5F0] border-[#C86D3B]"
                          : "bg-[#FEF2F2] border-[#FECACA]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        {scanResult.scan_status === "VALID" ? (
                          <CheckCircle2 className="w-7 h-7 text-[#0F4C3A]" aria-hidden="true" />
                        ) : scanResult.scan_status === "BELUM_LUNAS" ? (
                          <ShieldAlert className="w-7 h-7 text-[#8F733F]" aria-hidden="true" />
                        ) : (
                          <XCircle className="w-7 h-7 text-[#BA1A1A]" aria-hidden="true" />
                        )}
                        <div>
                          <p className="font-display text-lg font-semibold text-[#182420]">
                            {scanResult.scan_status.replace(/_/g, " ")}
                          </p>
                          <p className="text-sm text-[#4A5D55]">{scanResult.message}</p>
                        </div>
                      </div>
                    </div>

                    {scanResult.ticket && (
                      <div className="bg-white/95 rounded-xl border border-[#D4DFD8] p-3.5 text-xs space-y-1.5 text-[#182420]">
                        <p>
                          Kode Tiket:{" "}
                          <strong className="font-mono-code text-[#0F4C3A]">
                            {scanResult.ticket.ticket_code}
                          </strong>
                        </p>
                        {scanResult.ticket.ticket_type_label ? (
                          <p>
                            Jenis Tiket: <strong>{scanResult.ticket.ticket_type_label}</strong>
                          </p>
                        ) : null}
                        <p>
                          Kode Transaksi:{" "}
                          <strong className="font-mono-code">
                            {scanResult.transaction?.transaction_code || "-"}
                          </strong>
                        </p>
                        <p>
                          Status Tiket: <strong>{ticketStatusLabel(scanResult.ticket.ticket_status)}</strong>
                        </p>
                        {scanResult.ticket.used_at ? (
                          <p>Waktu Digunakan: {formatDateTimeMakassar(scanResult.ticket.used_at)}</p>
                        ) : null}
                      </div>
                    )}

                    {scanResult.can_redeem && canRedeemPerm && (
                      <button
                        type="button"
                        disabled={redeeming}
                        onClick={() => void handleRedeem()}
                        className="w-full min-h-[48px] rounded-full bg-[#0F4C3A] hover:bg-[#0B3B2D] disabled:bg-[#B4C7BC] text-white font-semibold text-sm transition-colors"
                      >
                        {redeeming ? "Memvalidasi..." : "Konfirmasi Tiket Digunakan (Masuk Wisata)"}
                      </button>
                    )}
                  </div>
                )}
              </section>
            </div>

            {/* Riwayat Tiket */}
            <section className="bg-white border border-[#D4DFD8] rounded-[20px] overflow-hidden shadow-serenity">
              <div className="px-6 py-4 border-b border-[#D4DFD8] flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display font-semibold text-lg text-[#182420]">Riwayat &amp; Daftar Tiket</h2>
                <div className="flex items-center gap-2">
                  <select
                    aria-label="Filter status tiket"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="min-h-[40px] px-4 rounded-full border border-[#D4DFD8] text-xs font-semibold bg-[#F7F5F0] text-[#182420]"
                  >
                    <option value="">Semua Status</option>
                    <option value="SUDAH_DIGUNAKAN">Tervalidasi</option>
                    <option value="AKTIF">Aktif (Belum Tervalidasi)</option>
                    <option value="MENUNGGU_PEMBAYARAN">Belum Lunas</option>
                    <option value="DIBATALKAN">Dibatalkan</option>
                    <option value="KEDALUWARSA">Kedaluwarsa</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => void loadTickets()}
                    aria-label="Muat ulang daftar tiket"
                    className="min-h-[40px] min-w-[40px] rounded-full border border-[#D4DFD8] inline-flex items-center justify-center hover:bg-[#E6EFEA] transition-colors"
                  >
                    <RefreshCw className="w-4 h-4 text-[#0F4C3A]" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F7F5F0] border-b border-[#D4DFD8] text-xs text-[#4A5D55]">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Kode Tiket</th>
                      <th className="py-3 px-4 font-semibold">Jenis Tiket</th>
                      <th className="py-3 px-4 font-semibold">Kode Transaksi</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold">Waktu Digunakan</th>
                      <th className="py-3 px-4 font-semibold">Petugas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D4DFD8]">
                    {listLoading ? (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-xs text-[#4A5D55]">
                          Memuat daftar tiket...
                        </td>
                      </tr>
                    ) : tickets.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-xs text-[#4A5D55]">
                          Belum ada data tiket.
                        </td>
                      </tr>
                    ) : (
                      tickets.map((t) => (
                        <tr key={t.ticket_id} className="hover:bg-[#F7F5F0]/60 transition-colors">
                          <td className="py-3 px-4 font-mono-code font-bold text-[#0F4C3A]">
                            {t.ticket_code}
                          </td>
                          <td className="py-3 px-4 text-xs font-semibold text-[#182420]">
                            {t.ticket_type_label || "-"}
                          </td>
                          <td className="py-3 px-4 font-mono-code text-xs text-[#182420]">{t.transaction_code}</td>
                          <td className="py-3 px-4">
                            <StatusBadge
                              status={t.ticket_status}
                              label={ticketStatusLabel(t.ticket_status)}
                            />
                          </td>
                          <td className="py-3 px-4 text-xs text-[#4A5D55]">
                            {formatDateTimeMakassar(t.used_at)}
                          </td>
                          <td className="py-3 px-4 text-xs text-[#4A5D55]">{t.validated_by || "-"}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        );
      }}
    </AdminShell>
  );
}
