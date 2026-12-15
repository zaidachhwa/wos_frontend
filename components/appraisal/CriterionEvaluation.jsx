"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { Button, Input, Textarea } from "@/components/ui/Field";

const NOT_REQUIRED_KEY = "not_required";

// HR controls under a criterion: pick one or multiple ratings (manual,
// monthly or per-period), or adjust the system percentage with a mandatory
// reason (hybrid). Saves go to the backend, which rescores.
const shortDate = (ymd) =>
  new Date(`${ymd}T00:00:00Z`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", timeZone: "UTC" });

const toDraftList = (list) =>
  (list || []).map((f) => ({
    label: f.label || "",
    ratingKey: f.ratingKey || null,
    comment: f.comment || "",
  }));

const isNonEmptyFeedback = (f) => Boolean(f.ratingKey || f.label?.trim() || f.comment?.trim());

function MultiFeedbackEditor({
  ariaLabelPrefix,
  ratingOptions,
  savedFeedbacks,
  drafts,
  onDraftsChange,
  onPersist,
  extractSaved,
  saving,
  averageHint,
}) {
  const rows = drafts ?? toDraftList(savedFeedbacks);
  const hasDirtyText = rows.some((r, idx) => {
    const s = savedFeedbacks[idx];
    if (!s) return Boolean(r.label?.trim() || r.comment?.trim());
    return r.label !== (s.label || "") || r.comment !== (s.comment || "");
  });

  const updateRow = (idx, patch) => {
    const next = rows.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    onDraftsChange(next);
    return next;
  };

  const persist = (nextList) => {
    const payloadList = nextList.filter(isNonEmptyFeedback);
    const emptyTrailing = nextList.filter((f) => !isNonEmptyFeedback(f));
    return onPersist(payloadList).then((fresh) => {
      if (!fresh) return;
      if (emptyTrailing.length > 0 && payloadList.length > 0) {
        const freshList = toDraftList(extractSaved(fresh) || payloadList);
        onDraftsChange([...freshList, ...emptyTrailing]);
      } else {
        onDraftsChange(null);
      }
    });
  };

  return (
    <div className="mt-2 space-y-2">
      <div className="divide-y divide-border/60 rounded-btn border border-border bg-background/30">
        {rows.map((fb, idx) => {
          const saved = savedFeedbacks[idx];
          const pct = saved?.pct;
          return (
            <div key={saved?.id || idx} className="space-y-2 px-3 py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Feedback #{idx + 1}
                  </span>
                  {saved?.notRequired || fb.ratingKey === NOT_REQUIRED_KEY ? (
                    <span className="text-xs font-medium text-muted">Excluded from average</span>
                  ) : (
                    pct !== null &&
                    pct !== undefined && (
                      <span className="text-xs font-medium tabular-nums text-info">
                        {Number(pct).toFixed(2)}%
                      </span>
                    )
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <div role="radiogroup" aria-label={`${ariaLabelPrefix} feedback ${idx + 1} rating`} className="flex flex-wrap gap-1.5">
                    {ratingOptions.map((o) => {
                      const selected = fb.ratingKey === o.key;
                      return (
                        <button
                          key={o.key}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          disabled={saving}
                          onClick={() => {
                            const next = updateRow(idx, { ratingKey: selected ? null : o.key });
                            persist(next);
                          }}
                          className={`rounded-btn border px-2.5 py-1 text-xs font-medium transition-colors duration-150 disabled:opacity-50 ${
                            selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface text-muted hover:text-primary"
                          }`}
                        >
                          {o.label} <span className="opacity-70">({Number(o.pct).toFixed(2)}%)</span>
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      role="radio"
                      aria-checked={fb.ratingKey === NOT_REQUIRED_KEY}
                      disabled={saving}
                      onClick={() => {
                        const selected = fb.ratingKey === NOT_REQUIRED_KEY;
                        const next = updateRow(idx, { ratingKey: selected ? null : NOT_REQUIRED_KEY });
                        persist(next);
                      }}
                      className={`rounded-btn border px-2.5 py-1 text-xs font-medium transition-colors duration-150 disabled:opacity-50 ${
                        fb.ratingKey === NOT_REQUIRED_KEY
                          ? "border-info bg-info/15 text-info"
                          : "border-border bg-surface text-muted hover:text-primary"
                      }`}
                    >
                      Not Required
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={saving}
                    aria-label={`Remove feedback ${idx + 1}`}
                    title="Remove this feedback"
                    onClick={() => {
                      const next = rows.filter((_, i) => i !== idx);
                      if (next.length === 0) {
                        persist([]);
                      } else if (next.some(isNonEmptyFeedback) || savedFeedbacks.length > 0) {
                        onDraftsChange(next);
                        persist(next);
                      } else {
                        onDraftsChange(null);
                      }
                    }}
                    className="rounded-btn p-1.5 text-muted hover:bg-danger/10 hover:text-danger disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-[220px_1fr]">
                <Input
                  aria-label={`Feedback ${idx + 1} team member or source`}
                  placeholder="Team member / source (optional)"
                  value={fb.label}
                  onChange={(e) => updateRow(idx, { label: e.target.value })}
                />
                <Input
                  aria-label={`Feedback ${idx + 1} remark`}
                  placeholder="Remark / feedback note (optional)"
                  value={fb.comment}
                  onChange={(e) => updateRow(idx, { comment: e.target.value })}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={saving}
            onClick={() => onDraftsChange([...rows, { label: "", ratingKey: null, comment: "" }])}
          >
            <Plus size={14} /> Add another feedback
          </Button>
          {hasDirtyText && (
            <Button type="button" size="sm" disabled={saving} onClick={() => persist(rows)}>
              Save details
            </Button>
          )}
        </div>
        <p className="text-xs text-muted">{averageHint}</p>
      </div>
    </div>
  );
}

export default function CriterionEvaluation({ entry, meta, onSave, saving }) {
  const [comment, setComment] = useState(null); // null = untouched
  const [periodComments, setPeriodComments] = useState({}); // { [startDate]: string }
  const [periodFeedbackDrafts, setPeriodFeedbackDrafts] = useState({}); // { [startDate]: array | null }
  const [feedbackDrafts, setFeedbackDrafts] = useState(null); // null = synced from entry.feedbacks
  const [override, setOverride] = useState(null);
  const [reason, setReason] = useState(null);
  const commentValue = comment ?? entry.comment ?? "";
  const ratingOptions = meta?.ratingOptions || [];

  // Daily / weekly / biweekly: one rating + remark per period, or multiple feedbacks averaged per period.
  if (entry.type === "manual" && entry.periods?.length) {
    const clearPeriodDraft = (startDate) =>
      setPeriodComments((prev) => {
        const next = { ...prev };
        delete next[startDate];
        return next;
      });

    const setPeriodDrafts = (startDate, next) =>
      setPeriodFeedbackDrafts((prev) => {
        const updated = { ...prev };
        if (next === null) delete updated[startDate];
        else updated[startDate] = next;
        return updated;
      });

    return (
      <div className="mt-3 space-y-2">
        <div className="divide-y divide-border/60 rounded-btn border border-border">
          {entry.periods.map((p) => {
            const periodTitle = p.label?.split(" (")[0] || p.startDate;
            // Absent (set in the Absent weeks card): not rated, not counted.
            if (p.absent) {
              return (
                <div key={p.startDate} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                  <div className="text-sm">
                    <span className="font-medium">{periodTitle}</span>
                    <span className="ml-2 text-xs text-muted">
                      {shortDate(p.startDate)}
                      {p.endDate !== p.startDate && ` – ${shortDate(p.endDate)}`}
                    </span>
                  </div>
                  <span className="rounded-btn border border-danger/30 bg-danger/10 px-2.5 py-1 text-xs font-medium text-danger">Absent — not counted</span>
                </div>
              );
            }
            const draft = periodComments[p.startDate];
            const remarkValue = draft ?? p.comment ?? "";
            const remarkDirty = draft !== undefined && draft !== (p.comment || "");
            const savedFeedbacks = p.feedbacks || [];
            const localFeedbackDrafts = periodFeedbackDrafts[p.startDate] ?? null;
            const isMultiPeriod =
              localFeedbackDrafts !== null || savedFeedbacks.length > 1 || savedFeedbacks.some((f) => Boolean(f.label));

            const enterPeriodMultiMode = () => {
              const first =
                savedFeedbacks.length > 0
                  ? toDraftList(savedFeedbacks)
                  : [{ label: "", ratingKey: p.ratingKey || null, comment: remarkValue || "" }];
              setPeriodDrafts(p.startDate, [...first, { label: "", ratingKey: null, comment: "" }]);
            };

            return (
              <div key={p.startDate} className="space-y-2 px-3 py-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm">
                    <span className="font-medium">{periodTitle}</span>
                    <span className="ml-2 text-xs text-muted">
                      {shortDate(p.startDate)}
                      {p.endDate !== p.startDate && ` – ${shortDate(p.endDate)}`}
                    </span>
                    {p.notRequired ? (
                      <span className="ml-2 rounded-btn border border-info/30 bg-info/10 px-2 py-0.5 text-[11px] font-medium text-info">
                        Not Required · excluded
                      </span>
                    ) : (
                      p.pct !== null &&
                      p.pct !== undefined && (
                        <span className="ml-2 text-xs font-medium tabular-nums text-info">
                          {isMultiPeriod ? `Avg: ${Number(p.pct).toFixed(2)}%` : `${Number(p.pct).toFixed(2)}%`}
                        </span>
                      )
                    )}
                    {isMultiPeriod && !p.notRequired && p.ratingLabel && (
                      <span className="ml-2 text-xs text-muted">({p.ratingLabel})</span>
                    )}
                  </div>
                  {!isMultiPeriod && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <div role="radiogroup" aria-label={`${entry.name} rating for ${p.label}`} className="flex flex-wrap gap-1.5">
                        {ratingOptions.map((o) => {
                          const selected = p.ratingKey === o.key;
                          return (
                            <button
                              key={o.key}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              disabled={saving}
                              onClick={() => {
                                const payload = { periodStart: p.startDate, ratingKey: selected ? null : o.key };
                                if (draft !== undefined) payload.comment = draft;
                                onSave(payload).then((fresh) => {
                                  if (fresh && draft !== undefined) clearPeriodDraft(p.startDate);
                                });
                              }}
                              className={`rounded-btn border px-2.5 py-1 text-xs font-medium transition-colors duration-150 disabled:opacity-50 ${
                                selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface text-muted hover:text-primary"
                              }`}
                            >
                              {o.label} <span className="opacity-70">({Number(o.pct).toFixed(2)}%)</span>
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          role="radio"
                          aria-checked={p.ratingKey === NOT_REQUIRED_KEY}
                          disabled={saving}
                          onClick={() => {
                            const selected = p.ratingKey === NOT_REQUIRED_KEY;
                            const payload = { periodStart: p.startDate, ratingKey: selected ? null : NOT_REQUIRED_KEY };
                            if (draft !== undefined) payload.comment = draft;
                            onSave(payload).then((fresh) => {
                              if (fresh && draft !== undefined) clearPeriodDraft(p.startDate);
                            });
                          }}
                          className={`rounded-btn border px-2.5 py-1 text-xs font-medium transition-colors duration-150 disabled:opacity-50 ${
                            p.ratingKey === NOT_REQUIRED_KEY
                              ? "border-info bg-info/15 text-info"
                              : "border-border bg-surface text-muted hover:text-primary"
                          }`}
                        >
                          Not Required
                        </button>
                      </div>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={enterPeriodMultiMode}
                        title={`Add multiple feedbacks for ${periodTitle}`}
                        aria-label={`Add multiple feedbacks for ${periodTitle}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-btn border border-dashed border-border text-muted transition-colors duration-150 hover:border-primary hover:text-primary disabled:opacity-50"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {isMultiPeriod ? (
                  <MultiFeedbackEditor
                    ariaLabelPrefix={`${entry.name} ${periodTitle}`}
                    ratingOptions={ratingOptions}
                    savedFeedbacks={savedFeedbacks}
                    drafts={localFeedbackDrafts}
                    onDraftsChange={(next) => setPeriodDrafts(p.startDate, next)}
                    onPersist={(payloadList) =>
                      onSave({ periodStart: p.startDate, feedbacks: payloadList, comment: "" })
                    }
                    extractSaved={(fresh) => {
                      const updatedEntry = (fresh?.entries || []).find((e) => e.criterionKey === entry.criterionKey);
                      return (updatedEntry?.periods || []).find((pr) => pr.startDate === p.startDate)?.feedbacks;
                    }}
                    saving={saving}
                    averageHint={`${periodTitle} score = average of all rated feedbacks.`}
                  />
                ) : (
                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <Input
                        aria-label={`Remark for ${periodTitle}`}
                        placeholder={`Remark for ${periodTitle} (optional)`}
                        value={remarkValue}
                        onChange={(e) => setPeriodComments((prev) => ({ ...prev, [p.startDate]: e.target.value }))}
                      />
                    </div>
                    {remarkDirty && (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={saving}
                        onClick={() =>
                          onSave({ periodStart: p.startDate, comment: draft }).then((fresh) => {
                            if (fresh) clearPeriodDraft(p.startDate);
                          })
                        }
                      >
                        Save remark
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted">
            Score = average of the rated {entry.frequency === "biweekly" ? "fortnights" : entry.frequency === "daily" ? "days" : "weeks"}; absent and Not Required periods are excluded from the average. Click + on any row to add multiple team member feedbacks.
          </p>
          {entry.periods.some((p) => !p.absent && !p.notRequired) && (
            <button
              type="button"
              disabled={saving}
              onClick={() => onSave({ applyToAllPeriods: true, ratingKey: NOT_REQUIRED_KEY })}
              className="shrink-0 rounded-btn border border-border bg-surface px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:border-info/50 hover:text-info disabled:opacity-50"
            >
              Mark all Not Required
            </button>
          )}
        </div>
        {entry.comment && <p className="text-xs text-muted">Legacy note: {entry.comment}</p>}
      </div>
    );
  }

  if (entry.type === "manual") {
    const savedFeedbacks = entry.feedbacks || [];
    const isMultiMode =
      feedbackDrafts !== null || savedFeedbacks.length > 1 || savedFeedbacks.some((f) => Boolean(f.label));

    const enterMultiMode = () => {
      const first =
        savedFeedbacks.length > 0
          ? toDraftList(savedFeedbacks)
          : [{ label: "", ratingKey: entry.ratingKey || null, comment: commentValue || "" }];
      setFeedbackDrafts([...first, { label: "", ratingKey: null, comment: "" }]);
    };

    if (isMultiMode) {
      return (
        <MultiFeedbackEditor
          ariaLabelPrefix={entry.name}
          ratingOptions={ratingOptions}
          savedFeedbacks={savedFeedbacks}
          drafts={feedbackDrafts}
          onDraftsChange={setFeedbackDrafts}
          onPersist={(payloadList) => onSave({ feedbacks: payloadList })}
          extractSaved={(fresh) => (fresh?.entries || []).find((e) => e.criterionKey === entry.criterionKey)?.feedbacks}
          saving={saving}
          averageHint="Final score = average of all rated feedbacks."
        />
      );
    }

    return (
      <div className="mt-3 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <div role="radiogroup" aria-label={`${entry.name} rating`} className="flex flex-wrap gap-2">
            {ratingOptions.map((o) => {
              const selected = entry.ratingKey === o.key;
              return (
                <button
                  key={o.key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={saving}
                  onClick={() => onSave({ ratingKey: o.key })}
                  className={`rounded-btn border px-3 py-1.5 text-sm font-medium transition-colors duration-150 disabled:opacity-50 ${
                    selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface text-muted hover:text-primary"
                  }`}
                >
                  {o.label} <span className="text-xs opacity-70">({Number(o.pct).toFixed(2)}%)</span>
                </button>
              );
            })}
            <button
              type="button"
              role="radio"
              aria-checked={entry.ratingKey === NOT_REQUIRED_KEY}
              disabled={saving}
              onClick={() =>
                onSave({ ratingKey: entry.ratingKey === NOT_REQUIRED_KEY ? null : NOT_REQUIRED_KEY })
              }
              className={`rounded-btn border px-3 py-1.5 text-sm font-medium transition-colors duration-150 disabled:opacity-50 ${
                entry.ratingKey === NOT_REQUIRED_KEY
                  ? "border-info bg-info/15 text-info"
                  : "border-border bg-surface text-muted hover:text-primary"
              }`}
            >
              Not Required
            </button>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={enterMultiMode}
            title="Add another feedback for this criterion (score becomes average of all feedbacks)"
            aria-label={`Add another feedback for ${entry.name}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-dashed border-border text-muted transition-colors duration-150 hover:border-primary hover:text-primary disabled:opacity-50"
          >
            <Plus size={15} />
          </button>
        </div>
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <Textarea rows={2} placeholder="Comment / evidence (optional)" value={commentValue} onChange={(e) => setComment(e.target.value)} />
          </div>
          {comment !== null && comment !== (entry.comment || "") && (
            <Button variant="secondary" disabled={saving} onClick={() => onSave({ comment }).then((fresh) => { if (fresh) setComment(null); })}>
              Save note
            </Button>
          )}
        </div>
      </div>
    );
  }

  // hybrid
  const overrideValue = override ?? (entry.overridePct ?? "");
  const reasonValue = reason ?? entry.overrideReason ?? "";
  return (
    <div className="mt-3 grid grid-cols-1 gap-2 rounded-btn border border-border bg-background p-3 sm:grid-cols-[140px_1fr_auto]">
      <Input label="Adjusted %" type="number" min="0" max="100" step="0.01" value={overrideValue} onChange={(e) => setOverride(e.target.value)} />
      <Input label="Reason (required)" value={reasonValue} onChange={(e) => setReason(e.target.value)} />
      <div className="flex items-end gap-2">
        <Button
          variant="secondary"
          disabled={saving || overrideValue === ""}
          onClick={() => onSave({ overridePct: Number(overrideValue), overrideReason: reasonValue }).then(() => setOverride(null))}
        >
          Apply
        </Button>
        {entry.overridePct !== null && entry.overridePct !== undefined && (
          <Button variant="ghost" disabled={saving} onClick={() => onSave({ overridePct: null }).then(() => setOverride(null))}>
            Use system
          </Button>
        )}
      </div>
    </div>
  );
}
