"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ClipboardCheck, MessageSquare, Target } from "lucide-react";

import AppraisalHistoryTable from "@/components/appraisal/AppraisalHistoryTable";
<<<<<<< Updated upstream
import ClassificationBadge from "@/components/appraisal/ClassificationBadge";
import CriterionLine from "@/components/appraisal/CriterionLine";
import StatTile from "@/components/appraisal/StatTile";
=======
import TenureBadge from "@/components/appraisal/TenureBadge";
>>>>>>> Stashed changes
import TrendChart from "@/components/appraisal/TrendChart";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import { fetchMyAppraisals } from "@/services/appraisalsService";
<<<<<<< Updated upstream
import { STATUS_LABELS, STATUS_TONES, fmtPct, fmtScore, monthLabel } from "@/lib/appraisal";
=======
import { fmtDateOnly } from "@/lib/appraisal";
>>>>>>> Stashed changes

function RemarksList({ remarks, showMonth = false, emptyText }) {
  if (!remarks?.length) return <p className="text-sm text-muted">{emptyText}</p>;

  return (
    <ul className="divide-y divide-border/60">
      {remarks.map((r, idx) => (
        <li key={`${r.month}-${r.criterionKey}-${r.startDate || idx}`} className="py-3 first:pt-0 last:pb-0">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              {showMonth && <Badge value={monthLabel(r.month)} tone="muted" />}
              <span className="font-medium">{r.criterionName}</span>
              {r.periodLabel && <span className="text-xs text-muted">· {r.periodLabel}</span>}
            </div>
            {(r.ratingLabel || r.pct !== null) && (
              <span className="text-xs font-medium tabular-nums text-info">
                {r.ratingLabel || ""}
                {r.pct !== null && r.pct !== undefined ? `${r.ratingLabel ? " · " : ""}${fmtPct(r.pct)}` : ""}
              </span>
            )}
          </div>
          {r.comment ? (
            <p className="mt-1 text-xs text-muted">Remark: {r.comment}</p>
          ) : (
            <p className="mt-1 text-xs italic text-muted/70">No remark entered</p>
          )}
        </li>
      ))}
    </ul>
  );
}

// Employee view: live current-month score, weekly marks & remarks, pointers
// (current month + all-months average), and finalized monthly appraisals.
export default function MyAppraisals() {
  const { data, isLoading } = useQuery({ queryKey: ["my-appraisals"], queryFn: fetchMyAppraisals });
<<<<<<< Updated upstream
  const [tab, setTab] = useState("current");

  const history = data?.history || [];
  const summary = data?.summary;
  const current = summary?.current || null;
  const allMonths = summary?.allMonths || null;

  const hasAny = Boolean(current || history.length > 0);
  const effectiveTab = tab === "current" && !current && history.length > 0 ? "all" : tab;

  const currentScoreValue = current
    ? current.directorPending && current.status !== "finalized"
      ? `${fmtScore(current.criteriaScore)} / 100`
      : `${fmtScore(current.score)} / 100`
    : "—";

  const currentScoreHint = !current
    ? "No appraisal for this month yet"
    : current.directorPending && current.status !== "finalized"
      ? `Criteria score (${STATUS_LABELS[current.status] || current.status}) · Director's /20 pending`
      : `${STATUS_LABELS[current.status] || current.status}${current.classification?.label ? ` · ${current.classification.label}` : ""}`;

  const avgValue =
    allMonths?.averageScore !== null && allMonths?.averageScore !== undefined
      ? `${fmtScore(allMonths.averageScore)} / 100`
      : "—";

  const avgHint =
    allMonths?.basedOn === "finalized"
      ? `Across ${allMonths.monthsCount} finalized month${allMonths.monthsCount === 1 ? "" : "s"}`
      : allMonths?.basedOn === "current"
        ? "Based on current month (none finalized yet)"
        : "No scored months yet";

  const allRemarkEntries = (allMonths?.remarks || []).filter((r) => r.comment || r.periodLabel);
  const currentRemarkEntries = (current?.remarks || []).filter((r) => r.comment || r.periodLabel);
=======
  const history = data?.history || [];
  const joinedAt = data?.employee?.joinedAt;
>>>>>>> Stashed changes

  return (
    <div className="mx-auto max-w-[900px] space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">My appraisals</h1>
<<<<<<< Updated upstream
        <p className="mt-1 text-sm text-muted">
          Track your current month&apos;s score, weekly marks and remarks, improvement pointers, and your all-months average.
        </p>
=======
        <p className="mt-1 text-sm text-muted">Your monthly performance appraisals, available once HR finalizes each month.</p>
        {joinedAt && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
            <TenureBadge joinedAt={joinedAt} />
            <span>Joined on {fmtDateOnly(joinedAt)}</span>
          </div>
        )}
>>>>>>> Stashed changes
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-card" />
      ) : !hasAny ? (
        <EmptyState
          icon={ClipboardCheck}
          heading="No appraisals yet"
          description="Your appraisal scores, weekly remarks, and pointers will appear here."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile
              label={summary?.currentMonth ? `Current (${monthLabel(summary.currentMonth)})` : "Current month"}
              value={currentScoreValue}
              tone="info"
              hint={currentScoreHint}
            />
            <StatTile
              label="All months average"
              value={avgValue}
              tone="success"
              hint={avgHint}
            />
            <StatTile
              label="Current month pointers"
              value={current?.improvementAreas?.length ?? 0}
              tone={current?.improvementAreas?.length ? "warning" : "muted"}
              hint={`${currentRemarkEntries.filter((r) => r.comment).length} HR remark(s) this month`}
            />
            <StatTile
              label="All months pointers"
              value={allMonths?.improvementAreas?.length ?? 0}
              tone={allMonths?.improvementAreas?.length ? "warning" : "muted"}
              hint={`${allRemarkEntries.filter((r) => r.comment).length} HR remark(s) total`}
            />
          </div>

          <div className="flex gap-1 self-start rounded-btn border border-border bg-surface p-1">
            {[
              ["current", `Current month${summary?.currentMonth ? ` (${monthLabel(summary.currentMonth)})` : ""}`],
              ["all", "All months average & history"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`rounded-[8px] px-3 py-1.5 text-sm font-medium transition-colors duration-150 ${
                  effectiveTab === key ? "bg-primary text-primary-foreground" : "text-muted hover:text-primary"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {effectiveTab === "current" ? (
            !current ? (
              <EmptyState
                icon={ClipboardCheck}
                heading="No current-month appraisal yet"
                description="Your live scores and HR remarks for this month will appear once available."
              />
            ) : (
              <div className="space-y-6">
                <section className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface p-5">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold">{monthLabel(current.month)}</h2>
                      <Badge value={STATUS_LABELS[current.status] || current.status} tone={STATUS_TONES[current.status] || "muted"} />
                      <ClassificationBadge classification={current.classification} />
                    </div>
                    <p className="text-xs text-muted">
                      Criteria score: <span className="font-medium text-foreground">{fmtScore(current.criteriaScore)} / 100</span>
                      {current.directorPending
                        ? ` · Director's assessment pending (overall so far: ${fmtScore(current.score)} / 100)`
                        : ` · Final score: ${fmtScore(current.score)} / 100`}
                    </p>
                  </div>
                  {current._id && (
                    <Link href={`/appraisal/${current._id}`} className="text-sm font-medium text-info hover:underline">
                      View full finalized appraisal →
                    </Link>
                  )}
                </section>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <section className="rounded-card border border-border bg-surface p-5">
                    <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                      <Target size={15} className="text-warning" />
                      Current month pointers (improvement areas)
                    </h2>
                    {current.improvementAreas?.length ? (
                      <ul className="divide-y divide-border/60 text-sm">
                        {current.improvementAreas.map((area) => (
                          <li key={area.criterionKey} className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                            <span>{area.name}</span>
                            <span className="tabular-nums text-xs text-muted">
                              {fmtScore(area.score)} / {fmtScore(area.maxScore)} ({fmtPct(area.performancePct)})
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-muted">No criteria flagged for improvement this month.</p>
                    )}
                  </section>

                  <section className="rounded-card border border-border bg-surface p-5">
                    <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                      <MessageSquare size={15} className="text-info" />
                      Weekly scores &amp; HR remarks
                    </h2>
                    <RemarksList
                      remarks={currentRemarkEntries}
                      emptyText="No weekly marks or HR remarks recorded yet for this month."
                    />
                  </section>
                </div>

                {current.entries?.length > 0 && (
                  <section className="rounded-card border border-border bg-surface p-5">
                    <h2 className="mb-2 text-sm font-semibold">Current month criteria breakdown</h2>
                    <ul>
                      {current.entries.map((entry) => (
                        <CriterionLine key={entry.criterionKey} entry={entry} editable={false} />
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            )
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="rounded-card border border-border bg-surface p-5">
                  <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                    <Target size={15} className="text-warning" />
                    All-months pointers (improvement areas)
                  </h2>
                  {allMonths?.improvementAreas?.length ? (
                    <ul className="divide-y divide-border/60 text-sm">
                      {allMonths.improvementAreas.map((area) => (
                        <li key={area.criterionKey} className="py-2.5 first:pt-0 last:pb-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium">{area.name}</span>
                            <span className="text-xs tabular-nums text-muted">
                              {area.occurrences} month{area.occurrences === 1 ? "" : "s"} · avg {fmtPct(area.avgPerformancePct)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-muted">
                            {area.months.map(monthLabel).join(", ")}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted">No improvement pointers recorded across months.</p>
                  )}
                </section>

                <section className="rounded-card border border-border bg-surface p-5">
                  <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                    <MessageSquare size={15} className="text-info" />
                    All-months remarks &amp; weekly feedback
                  </h2>
                  <div className="max-h-80 overflow-y-auto pr-1">
                    <RemarksList
                      remarks={allRemarkEntries}
                      showMonth
                      emptyText="No weekly marks or HR remarks recorded yet."
                    />
                  </div>
                </section>
              </div>

              {allMonths?.criteriaAverages?.length > 0 && (
                <section className="overflow-x-auto rounded-card border border-border bg-surface">
                  <div className="border-b border-border px-4 py-3">
                    <h2 className="text-sm font-semibold">Average score by criterion (all months)</h2>
                  </div>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                        <th className="px-4 py-2.5 font-medium">Criterion</th>
                        <th className="px-4 py-2.5 text-right font-medium">Months</th>
                        <th className="px-4 py-2.5 text-right font-medium">Avg score</th>
                        <th className="px-4 py-2.5 text-right font-medium">Avg performance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allMonths.criteriaAverages.map((c) => (
                        <tr key={c.criterionKey} className="border-b border-border/60 last:border-0">
                          <td className={`px-4 py-2.5 ${c.parentKey ? "pl-8 text-muted" : "font-medium"}`}>
                            {c.parentKey ? `↳ ${c.name}` : c.name}
                          </td>
                          <td className="px-4 py-2.5 text-right tabular-nums text-muted">{c.monthsCount}</td>
                          <td className="px-4 py-2.5 text-right font-semibold tabular-nums">
                            {fmtScore(c.avgScore)} / {fmtScore(c.avgMaxScore)}
                          </td>
                          <td className="px-4 py-2.5 text-right tabular-nums text-muted">
                            {fmtPct(c.avgPerformancePct)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              )}

              {history.length > 0 && (
                <>
                  <div className="rounded-card border border-border bg-surface p-5">
                    <p className="mb-3 text-sm font-semibold">Score trend</p>
                    <TrendChart history={history} />
                  </div>
                  <AppraisalHistoryTable history={history} />
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
