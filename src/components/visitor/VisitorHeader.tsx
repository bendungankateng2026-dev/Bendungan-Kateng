"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, Ticket, X } from "lucide-react";
import { usePublicConfig } from "./PublicConfigProvider";
import { resolveBrandLogoUrl } from "@/lib/brand";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/beli-tiket", label: "Beli Tiket" },
  { href: "/informasi", label: "Informasi" },
  { href: "/cek-transaksi", label: "Status Transaksi" },
];

export function VisitorHeader() {
  const pathname = usePathname();
  const { config } = usePublicConfig();
  const [menuOpen, setMenuOpen] = useState(false);

  const venueName = config?.settings?.venue_name || "Bendungan Kateng";
  const logoUrl = resolveBrandLogoUrl(config?.settings?.logo_url);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="no-print sticky top-0 z-40 bg-white border-b border-[#D4DFD8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 min-h-[44px] pr-2 text-[#0F4C3A] rounded-lg"
        >
          <img
            src={logoUrl}
            alt={`Logo ${venueName}`}
            width={48}
            height={48}
            className="w-12 h-12 object-contain bg-transparent shrink-0"
          />
          <div className="flex flex-col min-w-0">
            <span className="font-display font-semibold text-base text-[#0F4C3A] tracking-tight uppercase truncate">
              {venueName}
            </span>
            <span className="text-xs font-medium text-[#4A5D55] truncate">Desa Kateng, Lombok Tengah</span>
          </div>
        </Link>

        <nav aria-label="Navigasi Utama" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium py-2 transition-colors ${
                  active
                    ? "text-[#0F4C3A] border-b-2 border-[#0F4C3A]"
                    : "text-[#4A5D55] hover:text-[#0F4C3A]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/cek-transaksi"
            aria-label="Cek Status Transaksi"
            className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-[#D4DFD8] text-[#0F4C3A] hover:bg-[#E6EFEA]"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
          </Link>

          <Link
            href="/beli-tiket"
            className="hidden sm:inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[#0F4C3A] hover:bg-[#0B3B2D] text-white text-sm font-medium transition-colors"
          >
            <Ticket className="w-4 h-4" aria-hidden="true" />
            <span>Pesan Sekarang</span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-visitor-nav"
            aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-[#D4DFD8] text-[#182420] hover:bg-[#F7F5F0]"
          >
            {menuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-visitor-nav"
          aria-label="Menu Mobile"
          className="md:hidden border-t border-[#D4DFD8] bg-white px-4 py-3 space-y-1"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className={`block px-4 py-3 rounded-xl text-sm font-medium min-h-[44px] ${
                pathname === item.href
                  ? "bg-[#E6EFEA] text-[#0F4C3A]"
                  : "text-[#182420] hover:bg-[#E6EFEA] hover:text-[#0F4C3A]"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/beli-tiket"
            onClick={() => setMenuOpen(false)}
            className="block px-4 py-3 rounded-full text-sm font-medium min-h-[44px] bg-[#0F4C3A] text-white text-center mt-2"
          >
            Pesan Tiket Sekarang
          </Link>
        </nav>
      )}
    </header>
  );
}
