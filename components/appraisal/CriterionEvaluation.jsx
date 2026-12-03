"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { Button, Input, Textarea } from "@/components/ui/Field";

// HR controls under a criterion: pick exactly one rating (manual), or
// adjust the system percentage with a mandatory reason (hybrid). Optional
// comment/evidence either way. Saves go to the backend, which rescored.
const shortDate = (ymd) =>
  new Date(`${ymd}T00:00:00Z`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", timeZone: "UTC" });

export default function CriterionEvaluation({ entry, meta, onSave, saving }) {
  const [comment, setComment] = useState(null); // null = untouched
  const [periodComments, setPeriodComments] = useState({}); // { [startDate]: string }
  const [feedbackDrafts, setFeedbackDrafts] = useState(null); // null = synced from entry.feedbacks
  const [override, setOverride] = useState(null);
  const [reason, setReason] = useState(null);
  const commentValue = comment ?? entry.comment ?? "";

  // Daily / weekly / biweekly: one rating + remark per period of the month.
  if (entry.type === "manual" && entry.periods?.length) {
    const clearPeriodDraft = (startDate) =>
      setPeriodComments((prev) => {
        const next = { ...prev };
        delete next[startDate];
        return next;
      });

    return (
      <div className="mt-3 space-y-2">
        <div className="divide-y divide-border/60 rounded-btn border border-border">
          {entry.periods.map((p) => {
            const draft = periodComments[p.startDate];
            const remarkValue = draft ?? p.comment ?? "";
            const remarkDirty = draft !== undefined && draft !== (p.comment || "");

            return (
              <div key={p.startDate} className="space-y-2 px-3 py-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm">
                    <span className="font-medium">{p.label?.split(" (")[0] || p.startDate}</span>
                    <span className="ml-2 text-xs text-muted">
                      {shortDate(p.startDate)}
                      {p.endDate !== p.startDate && ` – ${shortDate(p.endDate)}`}
                    </span>
                    {p.pct !== null && p.pct !== undefined && (
                      <span className="ml-2 text-xs font-medium tabular-nums text-info">
                        {Number(p.pct).toFixed(2)}%
                      </span>
                    )}
                  </div>
                  <div role="radiogroup" aria-label={`${entry.name} rating for ${p.label}`} className="flex flex-wrap gap-1.5">
                    {(meta?.ratingOptions || []).map((o) => {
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
                            onSave(payload).then(() => {
                              if (draft !== undefined) clearPeriodDraft(p.startDate);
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
                  </div>
                </div>
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <Input
                      aria-label={`Remark for ${p.label?.split(" (")[0] || p.startDate}`}
                      placeholder={`Remark for ${p.label?.split(" (")[0] || p.startDate} (optional)`}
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
                        onSave({ periodStart: p.startDate, comment: draft }).then(() => clearPeriodDraft(p.startDate))
                      }
                    >
                      Save remark
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-muted">
          Score = average of the rated {entry.frequency === "biweekly" ? "fortnights" : entry.frequency === "daily" ? "days" : "weeks"}. Click a selected rating again to clear it.
        </p>
        {entry.comment && <p className="text-xs text-muted">Legacy note: {entry.comment}</p>}
      </div>
    );
  }

  if (entry.type === "manual") {
    const savedFeedbacks = entry.feedbacks || [];
    const isMultiMode =
      feedbackDrafts !== null || savedFeedbacks.length > 1 || savedFeedbacks.some((f) => Boolean(f.label));

    const toDraftList = (list) =>
      list.map((f) => ({
        label: f.label || "",
        ratingKey: f.ratingKey || null,
        comment: f.comment || "",
      }));

    const isNonEmptyFeedback = (f) => Boolean(f.ratingKey || f.label?.trim() || f.comment?.trim());

    const persistFeedbacks = (nextList) => {
      const payloadList = nextList.filter(isNonEmptyFeedback);
      const emptyTrailing = nextList.filter((f) => !isNonEmptyFeedback(f));
      return onSave({ feedbacks: payloadList }).then((fresh) => {
        if (!fresh) return;
        if (emptyTrailing.length > 0 && payloadList.length > 0) {
          const updatedEntry = (fresh?.entries || []).find((e) => e.criterionKey === entry.criterionKey);
          const freshList = toDraftList(updatedEntry?.feedbacks || payloadList);
          setFeedbackDrafts([...freshList, ...emptyTrailing]);
        } else {
          setFeedbackDrafts(null);
        }
      });
    };

    const enterMultiMode = () => {
      const first =
        savedFeedbacks.length > 0
          ? toDraftList(savedFeedbacks)
          : [{ label: "", ratingKey: entry.ratingKey || null, comment: commentValue || "" }];
      setFeedbackDrafts([...first, { label: "", ratingKey: null, comment: "" }]);
    };

    if (isMultiMode) {
      const rows = feedbackDrafts ?? toDraftList(savedFeedbacks);
      const hasDirtyText = rows.some((r, idx) => {
        const s = savedFeedbacks[idx];
        if (!s) return Boolean(r.label?.trim() || r.comment?.trim());
        return r.label !== (s.label || "") || r.comment !== (s.comment || "");
      });

      const updateRow = (idx, patch) => {
        const next = rows.map((r, i) => (i === idx ? { ...r, ...patch } : r));
        setFeedbackDrafts(next);
        return next;
      };

      return (
        <div className="mt-3 space-y-2">
          <div className="divide-y divide-border/60 rounded-btn border border-border">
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
                      {pct !== null && pct !== undefined && (
                        <span className="text-xs font-medium tabular-nums text-info">
                          {Number(pct).toFixed(2)}%
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <div role="radiogroup" aria-label={`${entry.name} feedback ${idx + 1} rating`} className="flex flex-wrap gap-1.5">
                        {(meta?.ratingOptions || []).map((o) => {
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
                                persistFeedbacks(next);
                              }}
                              className={`rounded-btn border px-2.5 py-1 text-xs font-medium transition-colors duration-150 disabled:opacity-50 ${
                                selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface text-muted hover:text-primary"
                              }`}
                            >
                              {o.label} <span className="opacity-70">({Number(o.pct).toFixed(2)}%)</span>
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        disabled={saving}
                        aria-label={`Remove feedback ${idx + 1}`}
                        title="Remove this feedback"
                        onClick={() => {
                          const next = rows.filter((_, i) => i !== idx);
                          if (next.length === 0) {
                            persistFeedbacks([]);
                          } else if (next.some(isNonEmptyFeedback) || savedFeedbacks.length > 0) {
                            setFeedbackDrafts(next);
                            persistFeedbacks(next);
                          } else {
                            setFeedbackDrafts(null);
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
                onClick={() => setFeedbackDrafts([...rows, { label: "", ratingKey: null, comment: "" }])}
              >
                <Plus size={14} /> Add another feedback
              </Button>
              {hasDirtyText && (
                <Button type="button" size="sm" disabled={saving} onClick={() => persistFeedbacks(rows)}>
                  Save details
                </Button>
              )}
            </div>
            <p className="text-xs text-muted">Final score = average of all rated feedbacks.</p>
          </div>
        </div>
      );
    }

    return (
      <div className="mt-3 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <div role="radiogroup" aria-label={`${entry.name} rating`} className="flex flex-wrap gap-2">
            {(meta?.ratingOptions || []).map((o) => {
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
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={enterMultiMode}
            title="Add another feedback for this criterion (score becomes average of all feedbacks)"
            aria-label={`Add another feedback for ${entry.name}`}
            className="inline-flex items-center gap-1 rounded-btn border border-dashed border-border px-2.5 py-1.5 text-xs font-medium text-muted transition-colors duration-150 hover:border-primary hover:text-primary disabled:opacity-50"
          >
            <Plus size={14} /> Add feedback
          </button>
        </div>
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <Textarea rows={2} placeholder="Comment / evidence (optional)" value={commentValue} onChange={(e) => setComment(e.target.value)} />
          </div>
          {comment !== null && comment !== (entry.comment || "") && (
            <Button variant="secondary" disabled={saving} onClick={() => onSave({ comment }).then(() => setComment(null))}>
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
