import Link from "next/link";
import { Award, CalendarClock, Clock } from "lucide-react";

import { fmtDateOnly, positionLabel } from "@/lib/appraisal";

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

const countdownLabel = (daysRemaining) => {
  if (daysRemaining <= 0) return "Today";
  if (daysRemaining === 1) return "Tomorrow (1 day left)";
  return `${daysRemaining} days left`;
};

export default function WorkAnniversariesCard({ workAnniversaries, className = "" }) {
  if (!workAnniversaries) return null;

  const {
    upcoming = [],
    completed = [],
    upcomingCount = upcoming.length,
    completedCount = completed.length,
    todayCount = 0,
    byYears = [],
  } = workAnniversaries;

  return (
    <section className={`rounded-card border border-border bg-surface p-6 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold tracking-tight">
            <Award size={18} className="text-info" aria-hidden />
            Work Anniversaries &amp; Tenure Milestones
          </h3>
          <p className="mt-0.5 text-xs text-muted">
            Team members who completed yearly milestones and those completing a year within the next 4 days.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tabular-nums ${
              upcomingCount > 0
                ? "border-warning/40 bg-warning/10 text-warning"
                : "border-border bg-background text-muted"
            }`}
          >
            <Clock size={12} aria-hidden />
            {upcomingCount} completing in ≤ 4 days
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-info/30 bg-info/10 px-3 py-1 text-xs font-semibold tabular-nums text-info">
            <CalendarClock size={12} aria-hidden />
            {completedCount} completed 1+ {completedCount === 1 ? "year" : "years"}
          </span>
          {todayCount > 0 && (
            <span className="inline-flex items-center rounded-full border border-success/40 bg-success/10 px-3 py-1 text-xs font-semibold tabular-nums text-success">
              {todayCount} anniversary today
            </span>
          )}
        </div>
      </div>

      {byYears.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-muted">Year counters:</span>
          {byYears.map((y) => (
            <span
              key={y.years}
              className="rounded-btn border border-border bg-background px-2 py-0.5 font-medium tabular-nums"
            >
              {plural(y.years, "year")}: {y.count}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Upcoming within 4 days */}
        <div className="rounded-btn border border-border bg-background/40 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">
              Completing in next 4 days
            </h4>
            <span className="rounded-full bg-warning/15 px-2 py-0.5 text-xs font-semibold tabular-nums text-warning">
              {upcomingCount}
            </span>
          </div>

          {upcoming.length === 0 ? (
            <p className="text-sm text-muted">No one is completing a yearly milestone in the next 4 days.</p>
          ) : (
            <ul className="max-h-64 divide-y divide-border/60 overflow-y-auto pr-1">
              {upcoming.map((u) => (
                <li key={u._id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <Link href={`/team/${u._id}`} className="truncate font-medium hover:text-info hover:underline">
                      {u.name}
                    </Link>
                    <p className="truncate text-xs text-muted">
                      {u.designation || positionLabel(u.role)}
                      {u.department?.name ? ` · ${u.department.name}` : ""}
                      {u.team?.name ? ` · ${u.team.name}` : ""}
                    </p>
                    <p className="mt-0.5 text-xs text-muted tabular-nums">
                      Current: {u.tenure} · Completes {plural(u.upcomingYears, "year")} on {fmtDateOnly(u.anniversaryDate)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-warning/40 bg-warning/10 px-2.5 py-1 text-xs font-semibold tabular-nums text-warning">
                    {countdownLabel(u.daysRemaining)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Completed 1+ years */}
        <div className="rounded-btn border border-border bg-background/40 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">
              Completed yearly milestones
            </h4>
            <span className="rounded-full bg-info/15 px-2 py-0.5 text-xs font-semibold tabular-nums text-info">
              {completedCount}
            </span>
          </div>

          {completed.length === 0 ? (
            <p className="text-sm text-muted">No team members have completed 1 year yet.</p>
          ) : (
            <ul className="max-h-64 divide-y divide-border/60 overflow-y-auto pr-1">
              {completed.map((u) => (
                <li key={u._id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/team/${u._id}`} className="truncate font-medium hover:text-info hover:underline">
                        {u.name}
                      </Link>
                      {u.isAnniversaryToday && (
                        <span className="rounded-full border border-success/40 bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
                          Anniversary Today
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-muted">
                      {u.designation || positionLabel(u.role)}
                      {u.department?.name ? ` · ${u.department.name}` : ""}
                      {u.team?.name ? ` · ${u.team.name}` : ""}
                    </p>
                    <p className="mt-0.5 text-xs text-muted tabular-nums">
                      {u.tenure} · Joined {fmtDateOnly(u.joinedAt)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-info/30 bg-info/10 px-2.5 py-1 text-xs font-semibold tabular-nums text-info">
                    {plural(u.completedYears, "year")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
