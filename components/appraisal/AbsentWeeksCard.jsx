"use client";

import { UserX } from "lucide-react";

// Weeks the employee was absent. An absent week's rating is left out of every
// weekly / daily / fortnightly rated criterion, so it can't pull the score
// down; a criterion absent all month drops out and the rest scale to 100.
const shortDate = (ymd) => new Date(`${ymd}T00:00:00Z`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", timeZone: "UTC" });

export default function AbsentWeeksCard({ appraisal, editable, saving, onSave }) {
  const weeks = appraisal.monthWeeks || [];
  const absent = new Set(appraisal.absentWeeks || []);
  if (!weeks.length) return null;

  const toggle = (startDate) => {
    const next = new Set(absent);
    if (next.has(startDate)) next.delete(startDate);
    else next.add(startDate);
    onSave([...next]);
  };

  return (
    <section className="rounded-card border border-border bg-surface p-5">
      <h2 className="flex items-center gap-2 text-sm font-semibold">
        <UserX size={15} aria-hidden /> Absent weeks
      </h2>
      <p className="mt-1 text-xs text-muted">Weeks marked absent are not counted in the weekly ratings, so they don&apos;t reduce the score out of 100.</p>
      <ul className="mt-3 space-y-1.5">
        {weeks.map((w) => {
          const isAbsent = absent.has(w.startDate);
          return (
            <li key={w.startDate} className="flex items-center justify-between gap-2 text-sm">
              <span>
                <span className="font-medium">{w.label?.split(" (")[0]}</span>
                <span className="ml-2 text-xs text-muted">
                  {shortDate(w.startDate)} – {shortDate(w.endDate)}
                </span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={isAbsent}
                aria-label={`${w.label?.split(" (")[0]} absent`}
                disabled={!editable || saving}
                onClick={() => toggle(w.startDate)}
                className={`rounded-btn border px-2.5 py-1 text-xs font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${
                  isAbsent ? "border-danger bg-danger/10 text-danger" : "border-border bg-surface text-muted hover:text-primary"
                }`}
              >
                {isAbsent ? "Absent" : "Present"}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
