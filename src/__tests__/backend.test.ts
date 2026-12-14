import { beforeEach, describe, expect, it } from "vitest";
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "../lib/crypto";
import {
  buildGasCacheKey,
  getOrFetchGasCached,
  invalidateGasCachePrefixes,
} from "../lib/gas-cache";
import { dispatchInMemoryGas, resetInMemoryStore } from "../lib/in-memory-store";
import { hasPermission } from "../lib/permissions";
import { buildReportPayloadFromLists } from "../lib/report-builder";
import type { TransactionView } from "../lib/types";

describe("Bendungan Kateng Ticket Backend & Security Logic", () => {
  beforeEach(() => {
    resetInMemoryStore();
  });

  it("hashes and verifies admin passwords with scrypt and validates HMAC session tokens", () => {
    const hash = hashPassword("KatengAman2026!");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(verifyPassword("KatengAman2026!", hash)).toBe(true);
    expect(verifyPassword("SalahPassword", hash)).toBe(false);

    const token = signSessionToken({
      admin_id: "ADM-1",
      username: "owner",
      role: "SUPER_ADMIN",
    });
    const decoded = verifySessionToken(token);
    expect(decoded?.admin_id).toBe("ADM-1");
    expect(decoded?.role).toBe("SUPER_ADMIN");
    expect(verifySessionToken(`${token}tampered`)).toBeNull();
  });

  it("calculates Local and Umum tariffs, rejects 0-priced tier, and preserves snapshots", async () => {
    // Default prices: Tamu Lokal 3000, Pengunjung Umum 5000
    const localTx = (await dispatchInMemoryGas("transactions.create", {
      visitor_name: "Budi Santoso",
      visitor_address: "Desa Kateng, Lombok Tengah",
      local_adult_count: 2,
      local_child_count: 1,
      general_adult_count: 0,
      general_child_count: 0,
      payment_method: "TUNAI",
    })) as TransactionView;

    expect(localTx.visitor_name).toBe("Budi Santoso");
    expect(localTx.visitor_address).toBe("Desa Kateng, Lombok Tengah");
    expect(localTx.visitor_category).toBe("LOCAL");
    expect(localTx.visitor_count).toBe(3);
    expect(localTx.total_amount).toBe(9000);
    expect(localTx.tickets).toHaveLength(3);
    expect(localTx.tickets[0].ticket_type_label).toBe("Tamu Lokal");
    expect(localTx.tickets[0].unit_price_snapshot).toBe(3000);
    expect(localTx.tickets[2].ticket_type_label).toBe("Tamu Lokal - Anak");
    expect(localTx.tickets[2].unit_price_snapshot).toBe(3000);

    const umumTx = (await dispatchInMemoryGas("transactions.create", {
      visitor_name: "Siti Aminah",
      visitor_address: "Praya, Lombok Tengah",
      local_adult_count: 0,
      local_child_count: 0,
      general_adult_count: 2,
      general_child_count: 3,
      payment_method: "TUNAI",
    })) as TransactionView;

    expect(umumTx.visitor_name).toBe("Siti Aminah");
    expect(umumTx.visitor_category).toBe("UMUM");
    expect(umumTx.visitor_count).toBe(5);
    expect(umumTx.total_amount).toBe(25000); // (2 * 5000) + (3 * 5000)
    expect(umumTx.ticket_items).toHaveLength(2);
    expect(umumTx.tickets[0].ticket_type_label).toBe("Pengunjung Umum");
    expect(umumTx.tickets[0].unit_price_snapshot).toBe(5000);
    expect(umumTx.tickets[2].ticket_type_label).toBe("Pengunjung Umum - Anak");
    expect(umumTx.tickets[2].unit_price_snapshot).toBe(5000);

    // Rejects when a selected tier price is set to 0
    await dispatchInMemoryGas("settings.update", {
      settings: [{ setting_name: "ticket_price_general_adult", setting_value: "0" }],
    });
    await expect(
      dispatchInMemoryGas("transactions.create", {
        visitor_name: "Andi",
        general_adult_count: 1,
        payment_method: "TUNAI",
      })
    ).rejects.toThrow(/belum ditetapkan/i);

    // Updating prices later preserves historical snapshot on existing transactions
    await dispatchInMemoryGas("settings.update", {
      settings: [{ setting_name: "ticket_price_general_adult", setting_value: "10000" }],
    });

    const fetched = (await dispatchInMemoryGas("transactions.getByCode", {
      transaction_code: umumTx.transaction_code,
    })) as TransactionView;
    expect(fetched.total_amount).toBe(25000);
    expect(fetched.ticket_items?.[0].unit_price).toBe(5000);
  });

  it("auto-validates tickets immediately on creation and blocks duplicate manual redemption", async () => {
    const tx = (await dispatchInMemoryGas("transactions.create", {
      visitor_name: "Pengunjung",
      visitor_address: "Desa Kateng",
      visitor_count: 2,
      payment_method: "TUNAI",
    })) as TransactionView;

    expect(tx.payment_status).toBe("LUNAS");
    expect(tx.transaction_status).toBe("SELESAI");
    expect(tx.tickets).toHaveLength(2);
    expect(tx.tickets[0].qr_token).toBeTruthy();
    expect(tx.tickets[0].ticket_status).toBe("SUDAH_DIGUNAKAN");
    expect(tx.tickets[0].used_at).toBeTruthy();

    const preCheck = (await dispatchInMemoryGas("tickets.check", {
      code_or_token: tx.tickets[0].ticket_code,
    })) as { scan_status: string; can_redeem: boolean };
    expect(preCheck.scan_status).toBe("SUDAH_DIGUNAKAN");
    expect(preCheck.can_redeem).toBe(false);

    const redeemAgain = (await dispatchInMemoryGas("tickets.redeem", {
      code_or_token: tx.tickets[0].qr_token!,
      actor_id: "ADM-PINTU",
    })) as { success: boolean; scan_status: string };
    expect(redeemAgain.success).toBe(false);
    expect(redeemAgain.scan_status).toBe("SUDAH_DIGUNAKAN");

    const unknown = (await dispatchInMemoryGas("tickets.check", {
      code_or_token: "QR_PALSU_12345",
    })) as { scan_status: string };
    expect(unknown.scan_status).toBe("TIDAK_VALID");
  });

  it("records TUNAI ticket purchases immediately in revenue reports and rejects QRIS", async () => {
    await expect(
      dispatchInMemoryGas("transactions.create", {
        visitor_name: "Ahmad",
        general_adult_count: 1,
        payment_method: "QRIS",
      })
    ).rejects.toThrow(/hanya TUNAI/i);

    const tx1 = (await dispatchInMemoryGas("transactions.create", {
      visitor_name: "Ahmad",
      visitor_address: "Mataram",
      general_adult_count: 2,
      general_child_count: 1,
      payment_method: "TUNAI",
    })) as TransactionView;
    expect(tx1.payment_status).toBe("LUNAS");
    expect(tx1.total_amount).toBe(15000);
    expect(tx1.tickets[0].qr_token).toBeTruthy();

    const cashTx = (await dispatchInMemoryGas("transactions.create", {
      visitor_name: "Rina",
      visitor_address: "Desa Kateng",
      local_adult_count: 2,
      local_child_count: 2,
      payment_method: "TUNAI",
    })) as TransactionView;
    expect(cashTx.payment_status).toBe("LUNAS");
    expect(cashTx.total_amount).toBe(12000);

    const report = (await dispatchInMemoryGas("reports.dashboard")) as {
      period_totals: { total_revenue: number; cash_revenue: number; tickets_sold: number };
    };
    expect(report.period_totals.total_revenue).toBe(27000);
    expect(report.period_totals.cash_revenue).toBe(27000);
    expect(report.period_totals.tickets_sold).toBe(7);
  });

  it("verifies RBAC matrix", () => {
    expect(hasPermission("SUPER_ADMIN", "settings:write")).toBe(true);
    expect(hasPermission("KASIR", "payments:confirm")).toBe(true);
    expect(hasPermission("KASIR", "settings:write")).toBe(false);
    expect(hasPermission("PETUGAS_PINTU", "tickets:redeem")).toBe(true);
    expect(hasPermission("PETUGAS_PINTU", "payments:confirm")).toBe(false);
  });

  it("normalizes Google Sheets Date-serialized transaction_date values in Makassar report builder", () => {
    const fixedNow = new Date("2026-12-09T05:30:00.000Z"); // 2026-12-09 13:30 WITA
    const report = buildReportPayloadFromLists(
      [
        {
          transaction_id: "TX-GS-1",
          transaction_code: "BTG-20261209-AAA111",
          transaction_date: "2026-12-08T16:00:00.000Z", // 2026-12-09 00:00 WITA serialized by Google Sheets
          ticket_label_snapshot: "Tiket Masuk Bendungan Kateng",
          visitor_count: 3,
          unit_price_snapshot: 15000,
          total_amount: 45000,
          payment_method: "QRIS",
          payment_status: "LUNAS",
          transaction_status: "BERJALAN",
          created_at: "2026-12-09T04:00:00.000Z",
        },
      ],
      [
        {
          payment_id: "PAY-GS-1",
          transaction_id: "TX-GS-1",
          payment_method: "QRIS",
          payment_reference: "BTG-20261209-AAA111",
          payment_amount: 45000,
          amount_received: 45000,
          change_amount: 0,
          payment_status: "LUNAS",
          paid_at: "2026-12-09T04:00:00.000Z",
        },
      ],
      [
        {
          ticket_id: "TIK-GS-1",
          transaction_id: "TX-GS-1",
          ticket_code: "TKT-11111111",
          ticket_status: "AKTIF",
        },
      ],
      { preset: "month" },
      fixedNow
    );

    expect(report.period_totals.total_revenue).toBe(45000);
    expect(report.period_totals.tickets_sold).toBe(3);
    expect(report.report_rows.ticket_sales).toHaveLength(1);
    expect(report.report_rows.ticket_sales[0].transaction_date).toBe("2026-12-09");
    expect(report.report_rows.qris_payments).toHaveLength(1);
    expect(report.report_rows.ticket_validations).toHaveLength(1);
    expect(report.summary_cards.today_revenue).toBe(45000);
  });

  it("coalesces concurrent GAS reads and clears cache prefixes on invalidation", async () => {
    const prevMode = process.env.USE_IN_MEMORY_STORE;
    process.env.USE_IN_MEMORY_STORE = "false";
    try {
      invalidateGasCachePrefixes();
      let calls = 0;
      const key = buildGasCacheKey("settings.get", {});
      const fetcher = async () => {
        calls += 1;
        await new Promise((r) => setTimeout(r, 15));
        return [{ setting_name: "ticket_price", setting_value: "15000" }];
      };

      const [a, b] = await Promise.all([
        getOrFetchGasCached(key, 10_000, fetcher),
        getOrFetchGasCached(key, 10_000, fetcher),
      ]);
      expect(calls).toBe(1);
      expect(a).toEqual(b);

      const c = await getOrFetchGasCached(key, 10_000, fetcher);
      expect(calls).toBe(1);
      expect(c).toEqual(a);

      invalidateGasCachePrefixes(["settings.get"]);
      await getOrFetchGasCached(key, 10_000, fetcher);
      expect(calls).toBe(2);
    } finally {
      invalidateGasCachePrefixes();
      process.env.USE_IN_MEMORY_STORE = prevMode;
    }
  });
});
