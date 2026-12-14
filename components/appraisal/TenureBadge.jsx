import { CalendarClock } from "lucide-react";

import { fmtDateOnly, fmtTenure } from "@/lib/appraisal";

// How long the employee has been with the company, counted live from the
// "Joined on" date set in Team (months and days, as of today).
export default function TenureBadge({ joinedAt, size = "md" }) {
  const tenure = fmtTenure(joinedAt);
  if (!tenure) return null;
  const small = size === "sm";
  return (
    <span
      title={`Joined on ${fmtDateOnly(joinedAt)}`}
      className={`inline-flex items-center gap-1.5 rounded-full border border-info/30 bg-info/10 font-medium text-info ${
        small ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm"
      }`}
    >
      <CalendarClock size={small ? 12 : 14} aria-hidden />
      <span className="tabular-nums">{tenure}</span>
      {!small && <span className="font-normal opacity-80">with the company</span>}
    </span>
  );
}
