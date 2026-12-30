"use client";

import { Download, Printer } from "lucide-react";

export type MonthlyCsvRow = {
  monthName: string;
  validCount: number;
  itemsSold: number;
  grossRevenue: number;
  discountTotal: number;
  netRevenue: number;
  codCount: number;
  expeditionCount: number;
  cancelledCount: number;
};

export type OrderCsvRow = {
  orderCode: string;
  dateWib: string;
  customerName: string;
  phone: string;
  method: string;
  status: string;
  itemsSummary: string;
  qtyTotal: number;
  subtotal: number;
  discountLabel: string;
  discountAmount: number;
  total: number;
};

function csvEscape(v: string | number) {
  const s = String(v ?? "");
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const lines = [headers.map(csvEscape).join(","), ...rows.map((r) => r.map(csvEscape).join(","))];
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportExportButtons({
  year,
  month,
  monthLabel,
  annualRows,
  monthlyOrders
}: {
  year: number;
  month: number;
  monthLabel: string;
  annualRows: MonthlyCsvRow[];
  monthlyOrders: OrderCsvRow[];
}) {
  function exportAnnual() {
    downloadCsv(
      `rekap-tahunan-beastclan-${year}.csv`,
      ["Bulan", "Transaksi Valid", "Item Terjual (pcs)", "Omzet Kotor (Rp)", "Total Diskon (Rp)", "Omzet Bersih (Rp)", "COD", "Ekspedisi", "Batal"],
      annualRows.map((r) => [
        r.monthName,
        r.validCount,
        r.itemsSold,
        r.grossRevenue,
        r.discountTotal,
        r.netRevenue,
        r.codCount,
        r.expeditionCount,
        r.cancelledCount
      ])
    );
  }

  function exportMonthly() {
    const mm = String(month).padStart(2, "0");
    downloadCsv(
      `pembukuan-beastclan-${year}-${mm}.csv`,
      ["Kode Transaksi", "Tanggal (WIB)", "Nama Pembeli", "No. WhatsApp", "Metode", "Status", "Detail Item", "Total Qty", "Subtotal (Rp)", "Voucher/Promo", "Diskon (Rp)", "Total Akhir (Rp)"],
      monthlyOrders.map((o) => [
        o.orderCode,
        o.dateWib,
        o.customerName,
        o.phone,
        o.method,
        o.status,
        o.itemsSummary,
        o.qtyTotal,
        o.subtotal,
        o.discountLabel,
        o.discountAmount,
        o.total
      ])
    );
  }

  return (
    <div className="report-actions no-print">
      <button type="button" className="admin-btn" onClick={exportMonthly} disabled={!monthlyOrders.length}>
        <Download size={14} /> CSV BULAN {monthLabel.toUpperCase()}
      </button>
      <button type="button" className="admin-btn admin-btn-ghost-dark" onClick={exportAnnual}>
        <Download size={14} /> CSV REKAP {year}
      </button>
      <button type="button" className="admin-btn admin-btn-ghost-dark" onClick={() => window.print()}>
        <Printer size={14} /> CETAK / PDF
      </button>
    </div>
  );
}

