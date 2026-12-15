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
// { years, months, days, totalMonths } — e.g. joined 10 Jan, today 15 Mar → 2 months and 5 days;
// 13 months 14 days → 1 year, 1 month and 14 days. null when unknown or in the future.
const istYmd = (d) => new Date(new Date(d).getTime() + 5.5 * 3600 * 1000).toISOString().slice(0, 10).split("-").map(Number);
const monthsOnFor = (y1, m1, d1) => (k) =>
  Date.UTC(y1, m1 - 1 + k, Math.min(d1, new Date(Date.UTC(y1, m1 + k, 0)).getUTCDate()));

export const tenureOf = (joinedAt, asOf = new Date()) => {
  if (!joinedAt || Number.isNaN(new Date(joinedAt).getTime())) return null;
  const [y1, m1, d1] = istYmd(joinedAt);
  const [y2, m2, d2] = istYmd(asOf);
  const today = Date.UTC(y2, m2 - 1, d2);
  // The joining day `k` months on, clamped to short months (31 Jan + 1 → 28 Feb).
  const monthsOn = monthsOnFor(y1, m1, d1);
  let totalMonths = (y2 - y1) * 12 + (m2 - m1);
  if (monthsOn(totalMonths) > today) totalMonths -= 1;
  if (totalMonths < 0) return null;
  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    days: Math.round((today - monthsOn(totalMonths)) / 86400000),
    totalMonths,
  };
};
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
export const fmtTenure = (joinedAt, asOf) => {
  const t = tenureOf(joinedAt, asOf);
  if (!t) return null;
  if (t.years > 0) return `${plural(t.years, "year")}, ${plural(t.months, "month")} and ${plural(t.days, "day")}`;
  return `${plural(t.months, "month")} and ${plural(t.days, "day")}`;
};

export const anniversaryMilestoneOf = (joinedAt, asOf = new Date()) => {
  const t = tenureOf(joinedAt, asOf);
  if (!t) return null;
  const [y1, m1, d1] = istYmd(joinedAt);
  const [y2, m2, d2] = istYmd(asOf);
  const today = Date.UTC(y2, m2 - 1, d2);
  const monthsOn = monthsOnFor(y1, m1, d1);
  const isAnniversaryToday = t.years >= 1 && t.months === 0 && t.days === 0;
  const nextAnniversaryYears = t.years + 1;
  const nextAnnivUtc = monthsOn(nextAnniversaryYears * 12);
  const daysUntilNext = isAnniversaryToday ? 0 : Math.round((nextAnnivUtc - today) / 86400000);
  return {
    ...t,
    tenureText: fmtTenure(joinedAt, asOf),
    completedYears: t.years,
    isAnniversaryToday,
    nextAnniversaryYears,
    daysUntilNext,
    nextAnniversaryDate: new Date(nextAnnivUtc).toISOString().slice(0, 10),
  };
};

export const buildWorkAnniversaries = (users = [], asOf = new Date(), { upcomingWindowDays = 4 } = {}) => {
  const upcoming = [];
  const completed = [];
  const yearCounts = new Map();

  for (const u of users || []) {
    if (u?.isActive === false) continue;
    const joinedAt = u?.joinedAt || u?.createdAt;
    const m = anniversaryMilestoneOf(joinedAt, asOf);
    if (!m) continue;

    const base = {
      _id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      designation: u.designation || "",
      department: u.department ? { _id: u.department._id || u.department, name: u.department.name || "" } : null,
      team: u.team ? { _id: u.team._id || u.team, name: u.team.name || "" } : null,
      joinedAt,
      tenure: m.tenureText,
      years: m.years,
      months: m.months,
      days: m.days,
      completedYears: m.completedYears,
      isAnniversaryToday: m.isAnniversaryToday,
    };

    if (m.completedYears >= 1) {
      completed.push(base);
      yearCounts.set(m.completedYears, (yearCounts.get(m.completedYears) || 0) + 1);
    }

    if (m.daysUntilNext >= 1 && m.daysUntilNext <= upcomingWindowDays) {
      upcoming.push({
        ...base,
        upcomingYears: m.nextAnniversaryYears,
        daysRemaining: m.daysUntilNext,
        anniversaryDate: m.nextAnniversaryDate,
      });
    }
  }

  upcoming.sort((a, b) => a.daysRemaining - b.daysRemaining || (a.name || "").localeCompare(b.name || ""));
  completed.sort(
    (a, b) =>
      Number(b.isAnniversaryToday) - Number(a.isAnniversaryToday) ||
      b.completedYears - a.completedYears ||
      b.months - a.months ||
      b.days - a.days ||
      (a.name || "").localeCompare(b.name || "")
  );

  const byYears = [...yearCounts.entries()]
    .sort(([a], [b]) => b - a)
    .map(([years, count]) => ({ years, count }));

  return {
    upcoming,
    completed,
    upcomingCount: upcoming.length,
    completedCount: completed.length,
    todayCount: completed.filter((x) => x.isAnniversaryToday).length,
    byYears,
  };
};
export const fmtDateOnly = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : null);

export const apiError = (error) => error?.response?.data?.message || "Something went wrong";
