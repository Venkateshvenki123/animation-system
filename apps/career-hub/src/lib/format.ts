const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Deterministic date text (no locale/timezone), so server and browser render the same. */
export function fmtDate(iso: string, withYear = false) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '');
  if (!m) return '';
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]}${withYear ? ` ${m[1]}` : ''}`;
}

export const formatNum = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export const FILE_TAG: Record<string, string> = {
  'Resume Template': 'DOCX', 'Interview Prep': 'PDF', 'Technical Notes': 'PDF', 'E-book': 'PDF', Excel: 'XLSX', 'Programming Guide': 'PDF',
};
