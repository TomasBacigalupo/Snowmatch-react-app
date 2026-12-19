/** Query params for GET /api/admin/teachers/summary. */
export function buildTeacherReviewSummaryParams({ resort } = {}) {
  const value = String(resort || '').trim();
  return value ? { resort: value } : {};
}
