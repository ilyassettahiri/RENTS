import { hasBookingTime } from "utils/booking-time";
// Spreadsheet export (CSV that opens directly in Excel / Google Sheets / Numbers).
// - UTF-8 with BOM so accents and Arabic names show correctly in Excel.
// - French Excel expects ";" between columns and "," for decimals; English Excel ",", ".".
//   We follow the dashboard language, which is what most sellers' Excel matches.
// - Cells that start with = + - @ get a leading ' so a customer name typed as a formula
//   cannot run in the seller's Excel (CSV injection).

const RISKY_START = /^[=+\-@\t\r]/;

export function csvCell(value, separator) {
  if (value === null || value === undefined) return "";
  // {raw}: a value we built ourselves (phone below), written as-is
  let s = typeof value === "object" && "raw" in value ? value.raw : String(value);
  if (typeof value === "string" && RISKY_START.test(s)) s = `'${s}`;
  if (s.includes(separator) || /["\r\n]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function exportFormat(language) {
  const fr = language === "fr";
  return {
    separator: fr ? ";" : ",",
    // numbers as plain text Excel reads as numbers in that locale (no thousands separator)
    number: (n) => {
      const v = Number(n);
      if (n === null || n === undefined || n === "" || Number.isNaN(v)) return "";
      const s = v.toFixed(2);
      return fr ? s.replace(".", ",") : s;
    },
    // Phones: Excel drops the leading 0 of "0612..." and the + of "+212...". Written as
    // ="0612345678" it keeps them as typed. Only for values made of digits/spaces/+-().
    phone: (v) => {
      const s = String(v ?? "").trim();
      return /^\+?[\d\s().-]{4,}$/.test(s) ? { raw: `="${s}"` } : s;
    },
    // dates in Morocco time, the way Excel reads them in that locale
    date: (iso, withTime = true) => {
      if (!iso) return "";
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return "";
      const p = Object.fromEntries(
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Africa/Casablanca",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
        })
          .formatToParts(d)
          .map((x) => [x.type, x.value])
      );
      const day = fr ? `${p.day}/${p.month}/${p.year}` : `${p.year}-${p.month}-${p.day}`;
      return withTime && hasBookingTime(iso) ? `${day} ${p.hour}:${p.minute}` : day;
    },
  };
}

// headers: array of strings; rows: array of arrays (same order as headers)
export function downloadCsv(filename, headers, rows, separator = ",") {
  const lines = [headers, ...rows].map((r) => r.map((v) => csvCell(v, separator)).join(separator));
  const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// "2026-11-17" in Morocco time, for file names
export const todayStamp = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Casablanca" }).format(new Date());
