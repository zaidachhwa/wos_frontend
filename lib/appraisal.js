// Display helpers for the appraisal module. Formatting only — every number
// shown comes from the backend engine; nothing here computes a score.

// Keep in sync with the backend's appraisal.constants.js (APPRAISAL_MANAGE_ROLES,
// APPRAISAL_VIEW_ALL_ROLES, TEAM_LEAD_ROLES).
export const HR_ROLES = ["admin", "hr", "head_of_technical_operations"];
export const VIEW_ALL_ROLES = ["admin", "hr", "director", "head_of_technical_operations"];
export const TEAM_LEAD_ROLES = ["manager", "sublead", "subadmin"];
export const BUG_ROLES = ["admin", "hr", "director", "manager", "sublead", "subadmin", "qa", "head_of_technical_operations"];

const pad = (n) => String(n).padStart(2, "0");

// Current month in IST (Asia/Kolkata), regardless of the viewer's timezone —
// matches the backend's month boundaries.
export const currentIstMonth = () => {
  const ist = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  return `${ist.getUTCFullYear()}-${pad(ist.getUTCMonth() + 1)}`;
};

export const shiftMonth = (month, delta) => {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;
};

export const monthLabel = (month) => {
  if (!month) return "";
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
};

export const fmtScore = (n) => (n === null || n === undefined ? "—" : Number(n).toFixed(2));
export const fmtPct = (n) => (n === null || n === undefined ? "—" : `${Number(n).toFixed(2)}%`);
export const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

export const STATUS_LABELS = {
  draft: "Draft",
  in_progress: "In progress",
  pending_hr_input: "Pending HR input",
  ready_for_review: "Ready for review",
  submitted: "Submitted",
  finalized: "Finalized",
  reopened: "Reopened",
};

export const STATUS_TONES = {
  draft: "muted",
  in_progress: "info",
  pending_hr_input: "warning",
  ready_for_review: "info",
  submitted: "info",
  finalized: "success",
  reopened: "warning",
};

// Criteria target positions by base permission level (backend ROLES).
export const POSITION_LABELS = {
  member: "Member",
  manager: "Manager",
  sublead: "Sub Lead",
  subadmin: "Sub Admin",
  qa: "QA",
  hr: "HR",
  director: "Director",
  technical_coordinator: "Technical Coordinator",
  head_of_technical_operations: "Head of Technical Operations",
  admin: "Admin",
};
export const positionLabel = (p) => POSITION_LABELS[p] || p;

const idOf = (v) => String(v?._id || v || "");

// Whether a criterion targets this employee: department, team and position
// (base role, or designation for older criteria). Mirrors the backend's
// appliesToEmployee, so the pickers only offer criteria the server accepts.
export const criterionAppliesTo = (c, employee) => {
  if (!employee) return true;
  if (c.departments?.length && !c.departments.map(idOf).includes(idOf(employee.department))) return false;
  if (c.teams?.length && !c.teams.map(idOf).includes(idOf(employee.team))) return false;
  if (c.positions?.length) {
    const mine = [employee.role, employee.designation].filter(Boolean).map((p) => p.trim().toLowerCase());
    if (!c.positions.some((p) => mine.includes(String(p).trim().toLowerCase()))) return false;
  }
  return true;
};

export const TYPE_LABELS = { automatic: "Automatic", manual: "Manual", hybrid: "Hybrid" };

export const METHOD_LABELS = {
  ratio: "Ratio (metric is a %)",
  target: "Target (metric ÷ target)",
  deduction: "Deduction per unit",
  bands: "Score bands",
  rating: "HR rating",
};

export const EMAIL_TONES = { pending: "muted", processing: "info", sent: "success", failed: "danger", retrying: "warning" };

// Time with the company as of today, in IST calendar days:
// { months, days } — e.g. joined 10 Jan, today 15 Mar → 2 months 5 days.
// null when the joining date is unknown or still in the future.
const istYmd = (d) => new Date(new Date(d).getTime() + 5.5 * 3600 * 1000).toISOString().slice(0, 10).split("-").map(Number);
export const tenureOf = (joinedAt, asOf = new Date()) => {
  if (!joinedAt || Number.isNaN(new Date(joinedAt).getTime())) return null;
  const [y1, m1, d1] = istYmd(joinedAt);
  const [y2, m2, d2] = istYmd(asOf);
  const today = Date.UTC(y2, m2 - 1, d2);
  // The joining day `k` months on, clamped to short months (31 Jan + 1 → 28 Feb).
  const monthsOn = (k) => Date.UTC(y1, m1 - 1 + k, Math.min(d1, new Date(Date.UTC(y1, m1 + k, 0)).getUTCDate()));
  let months = (y2 - y1) * 12 + (m2 - m1);
  if (monthsOn(months) > today) months -= 1;
  if (months < 0) return null;
  return { months, days: Math.round((today - monthsOn(months)) / 86400000) };
};
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
export const fmtTenure = (joinedAt, asOf) => {
  const t = tenureOf(joinedAt, asOf);
  return t ? `${plural(t.months, "month")} ${plural(t.days, "day")}` : null;
};
export const fmtDateOnly = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : null);

export const apiError = (error) => error?.response?.data?.message || "Something went wrong";
