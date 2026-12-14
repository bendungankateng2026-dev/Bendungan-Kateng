import React from "react";

const TONE_MAP: Record<string, string> = {
  LUNAS: "bg-[#E6EFEA] text-[#0F4C3A] border-[#B4C7BC]",
  VALID: "bg-[#E6EFEA] text-[#0F4C3A] border-[#B4C7BC]",
  AKTIF: "bg-[#E6EFEA] text-[#0F4C3A] border-[#B4C7BC]",
  SELESAI: "bg-[#E6EFEA] text-[#0F4C3A] border-[#B4C7BC]",
  MENUNGGU_PEMBAYARAN: "bg-[#F7F5F0] text-[#9A4B22] border-[#C86D3B]",
  SUDAH_DIGUNAKAN: "bg-[#E6EFEA] text-[#0F4C3A] border-[#B4C7BC]",
  KEDALUWARSA: "bg-[#FEF2F2] text-[#BA1A1A] border-[#FECACA]",
  GAGAL: "bg-[#FEF2F2] text-[#BA1A1A] border-[#FECACA]",
  DIBATALKAN: "bg-[#FEF2F2] text-[#BA1A1A] border-[#FECACA]",
};

export function StatusBadge({ status, label }: { status: string; label: string }) {
  const cls = TONE_MAP[status] || "bg-[#F7F5F0] text-[#4A5D55] border-[#B4C7BC]";
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${cls}`}
    >
      {label}
    </span>
  );
}
