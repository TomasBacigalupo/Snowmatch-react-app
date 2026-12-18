import {
  collectSchoolMemberLevels,
  collectSchoolMemberResorts,
  countSchoolMemberKpis,
  filterSchoolMembers,
  getSchoolMemberDisplayName,
  getSchoolMemberResorts,
  isSchoolMemberAuthorized,
} from '../schoolMembers';

const members = [
  {
    id: 1,
    name: 'Lucia',
    lastname: 'Gomez',
    email: 'lucia@example.com',
    level: 2,
    isAuthorized: true,
    resortsEnum: ['CERRO_CATEDRAL', 'CHAPELCO'],
  },
  {
    id: 2,
    name: 'Mateo',
    lastname: 'Ruiz',
    email: 'mateo@example.com',
    level: 1,
    isauthorized: false,
    resorts: [{ value: 'CERRO_BAYO' }],
  },
  {
    id: 3,
    name: 'Sofia',
    lastname: 'Diaz',
    email: 'sofia@example.com',
    level: 2,
    authorized: true,
    resortsEnum: [],
  },
];

describe('schoolMembers helpers', () => {
  it('builds a display name from first and last name', () => {
    expect(getSchoolMemberDisplayName(members[0])).toBe('Lucia Gomez');
    expect(getSchoolMemberDisplayName({ name: 'Lucia' })).toBe('Lucia');
  });

  it('normalizes resort values from enum strings or objects', () => {
    expect(getSchoolMemberResorts(members[0])).toEqual(['CERRO_CATEDRAL', 'CHAPELCO']);
    expect(getSchoolMemberResorts(members[1])).toEqual(['CERRO_BAYO']);
  });

  it('treats authorized, isAuthorized, and isauthorized as authorized', () => {
    expect(isSchoolMemberAuthorized(members[0])).toBe(true);
    expect(isSchoolMemberAuthorized(members[1])).toBe(false);
    expect(isSchoolMemberAuthorized(members[2])).toBe(true);
  });

  it('filters by name or email, resort, and level', () => {
    expect(filterSchoolMembers(members, { search: 'lucia' }).map((row) => row.id)).toEqual([1]);
    expect(filterSchoolMembers(members, { search: 'MATEO@' }).map((row) => row.id)).toEqual([2]);
    expect(filterSchoolMembers(members, { resort: 'CHAPELCO' }).map((row) => row.id)).toEqual([1]);
    expect(filterSchoolMembers(members, { level: 2 }).map((row) => row.id)).toEqual([1, 3]);
    expect(filterSchoolMembers(members, { search: 'o', resort: 'CERRO_BAYO', level: 1 }).map((row) => row.id)).toEqual([
      2,
    ]);
  });

  it('counts total, pending, authorized, and unauthorized members', () => {
    expect(countSchoolMemberKpis(members, [{ id: 9 }, { id: 10 }])).toEqual({
      total: 3,
      pending: 2,
      authorized: 2,
      unauthorized: 1,
    });
  });

  it('collects unique sorted levels and resorts from the loaded list', () => {
    expect(collectSchoolMemberLevels(members)).toEqual([1, 2]);
    expect(collectSchoolMemberResorts(members)).toEqual(['CERRO_BAYO', 'CERRO_CATEDRAL', 'CHAPELCO']);
  });
});
