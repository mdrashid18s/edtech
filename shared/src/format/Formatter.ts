/**
 * Display formatting shared by both apps (server and client safe).
 */
export class Formatter {
  static readonly locale = "en-IN";
  static readonly timeZone = "Asia/Kolkata";

  static money(amount: string | number | null | undefined, currency = "INR"): string {
    const value = Number(amount ?? 0);
    if (value === 0) return "Free";
    return new Intl.NumberFormat(this.locale, {
      style: "currency",
      currency,
      maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
    }).format(value);
  }

  /** Like money() but shows ₹0 instead of "Free" (for totals and revenue). */
  static amount(amount: string | number | null | undefined, currency = "INR"): string {
    return new Intl.NumberFormat(this.locale, { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(amount ?? 0));
  }

  static date(value: string | null | undefined, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }): string {
    if (!value) return "—";
    // Plain dates (YYYY-MM-DD) are calendar days: format them without a timezone shift.
    const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`) : new Date(value);
    return new Intl.DateTimeFormat(this.locale, { ...opts, timeZone: /^\d{4}-\d{2}-\d{2}$/.test(value) ? "UTC" : this.timeZone }).format(date);
  }

  static dateTime(value: string | null | undefined): string {
    return this.date(value, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
  }

  static month(value: string): string {
    return this.date(`${value}-01`, { month: "short", year: "2-digit" });
  }

  static time(value: string | null | undefined): string {
    if (!value) return "";
    const [h = 0, m = 0] = value.split(":").map(Number);
    const suffix = h >= 12 ? "PM" : "AM";
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`;
  }

  static label(value: string | null | undefined): string {
    if (!value) return "—";
    return value.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  }

  static initials(name: string): string {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]!.toUpperCase())
      .join("");
  }

  static percent(part: number, whole: number): number {
    return whole > 0 ? Math.round((part / whole) * 100) : 0;
  }

  static plural(count: number, word: string): string {
    return `${count} ${word}${count === 1 ? "" : "s"}`;
  }
}
