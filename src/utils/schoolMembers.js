export function getSchoolMemberDisplayName(member) {
  return [member?.name, member?.lastname].filter(Boolean).join(' ').trim();
}

export function getSchoolMemberResorts(member) {
  const raw = member?.resortsEnum || member?.resorts || [];
  if (!Array.isArray(raw)) return [];
  return raw
    .map((resort) => resort?.value || resort?.name || resort)
    .filter(Boolean)
    .map((resort) => String(resort));
}

export function isSchoolMemberAuthorized(member) {
  return Boolean(member?.authorized || member?.isAuthorized || member?.isauthorized);
}

export function schoolMemberMatchesSearch(member, search) {
  const term = String(search || '')
    .trim()
    .toLowerCase();
  if (!term) return true;
  const haystack = `${member?.name || ''} ${member?.lastname || ''} ${member?.email || ''}`.toLowerCase();
  return haystack.includes(term);
}

export function schoolMemberMatchesResort(member, resort) {
  if (!resort) return true;
  return getSchoolMemberResorts(member).includes(String(resort));
}

export function schoolMemberMatchesLevel(member, level) {
  if (level == null || level === '' || Number(level) === 0) return true;
  return Number(member?.level) === Number(level);
}

export function filterSchoolMembers(members, { search = '', resort = '', level = '' } = {}) {
  return (members || []).filter(
    (member) =>
      schoolMemberMatchesSearch(member, search) &&
      schoolMemberMatchesResort(member, resort) &&
      schoolMemberMatchesLevel(member, level)
  );
}

export function countSchoolMemberKpis(members, pending) {
  const list = members || [];
  const authorized = list.filter(isSchoolMemberAuthorized).length;
  return {
    total: list.length,
    pending: (pending || []).length,
    authorized,
    unauthorized: list.length - authorized,
  };
}

export function collectSchoolMemberLevels(members) {
  const levels = new Set();
  (members || []).forEach((member) => {
    if (member?.level != null && member.level !== '') {
      levels.add(Number(member.level));
    }
  });
  return [...levels].filter((level) => Number.isFinite(level)).sort((a, b) => a - b);
}

export function collectSchoolMemberResorts(members) {
  const resorts = new Set();
  (members || []).forEach((member) => {
    getSchoolMemberResorts(member).forEach((resort) => resorts.add(resort));
  });
  return [...resorts].sort((a, b) => a.localeCompare(b));
}
