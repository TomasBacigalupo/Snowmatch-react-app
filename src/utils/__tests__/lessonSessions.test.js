import axios from '../axios';
import { fetchAdminBookingsForToday } from '../adminTodayBookings';
import {
  countLessonSessions,
  fetchLessonSessions,
  filterBookingsBySession,
  formatDayClock,
  getForgotMarkers,
  getSessionDetail,
  getSessionEventsForDay,
  getSessionStatus,
  getSessionTimeline,
  mergeLiveSessions,
  pickListSessionEvent,
} from '../lessonSessions';

jest.mock('../axios', () => ({ __esModule: true, default: { get: jest.fn() } }));

const DAY = '2026-07-12';
const t = (key, params) => (params ? `${key} ${Object.values(params).join(' ')}` : key);

const event = (id, sessionStatus, session = null, day = DAY) => ({
  id,
  start: `${day}T09:00:00`,
  end: `${day}T11:00:00`,
  scheduledStart: `${day}T09:00:00`,
  scheduledEnd: `${day}T11:00:00`,
  sessionStatus,
  session,
});

const started = (overrides = {}) => ({
  startedAt: `${DAY}T09:00:00`,
  startRecordedAt: `${DAY}T09:10:00`,
  startForgot: true,
  endedAt: null,
  endRecordedAt: null,
  endForgot: false,
  remainingMinutes: 47,
  ...overrides,
});

const booking = (id, eventList, rest = {}) => ({ id, state: 'ACCEPTED', eventList, ...rest });

beforeEach(() => axios.get.mockReset());

describe('session labels', () => {
  it('maps each status to a chip and ignores events without session data', () => {
    expect(getSessionStatus(event(1, 'scheduled')).labelKey).toBe('lessonSession.scheduled');
    expect(getSessionStatus(event(1, 'in_progress')).color).toBe('success');
    expect(getSessionStatus(event(1, 'ended')).labelKey).toBe('lessonSession.ended');
    expect(getSessionStatus(event(1, 'missed')).color).toBe('error');
    expect(getSessionStatus({ id: 1 })).toBeNull();
  });

  it('shows remaining time, past end, or actual times', () => {
    expect(getSessionDetail(event(1, 'in_progress', started()), t)).toBe('lessonSession.remaining 47');
    expect(getSessionDetail(event(1, 'in_progress', started({ remainingMinutes: 0 })), t)).toBe(
      'lessonSession.pastEnd'
    );
    expect(
      getSessionDetail(event(1, 'ended', started({ endedAt: `${DAY}T11:05:00`, remainingMinutes: 0 })), t)
    ).toBe('09:00 → 11:05');
    expect(getSessionDetail(event(1, 'missed'), t)).toBe('');
  });

  it('marks forgotten times and shows when they were submitted', () => {
    const ended = event(
      1,
      'ended',
      started({ endedAt: `${DAY}T11:00:00`, endRecordedAt: '2026-07-13T08:00:00', endForgot: true })
    );
    expect(getForgotMarkers(ended, t)).toEqual(['lessonSession.startLate', 'lessonSession.endLate']);
    expect(getForgotMarkers(event(1, 'scheduled'), t)).toEqual([]);
    expect(getSessionTimeline(ended, t)).toEqual([
      'lessonSession.startedAtRecorded 09:00 12/07 09:10',
      'lessonSession.endedAtRecorded 11:00 13/07 08:00',
    ]);
    expect(getSessionTimeline(event(1, 'in_progress', started({ startForgot: false })), t)).toEqual([
      'lessonSession.startedAt 09:00',
    ]);
  });
});

describe('picking events', () => {
  it('uses only the selected day and accepted bookings', () => {
    const events = [event(2, 'scheduled', null, '2026-07-13'), event(1, 'missed')];
    expect(getSessionEventsForDay(booking(1, events), DAY).map((e) => e.id)).toEqual([1]);
    expect(getSessionEventsForDay(booking(1, events, { state: 'PENDING' }), DAY)).toEqual([]);
    expect(formatDayClock(booking(1, events), DAY)).toBe('09:00–11:00');
  });

  it('shows a list chip for a lesson in class or today, not for old lessons', () => {
    const old = event(1, 'missed', null, '2026-07-01');
    expect(pickListSessionEvent(booking(1, [old]), DAY)).toBeNull();
    expect(pickListSessionEvent(booking(1, [old, event(2, 'scheduled')]), DAY).id).toBe(2);
    const open = event(3, 'in_progress', started(), '2026-07-11');
    expect(pickListSessionEvent(booking(1, [event(2, 'scheduled'), open]), DAY).id).toBe(3);
  });
});

describe('Today desk', () => {
  const bookings = [
    booking(1, [event(1, 'in_progress', started())]),
    booking(2, [event(2, 'in_progress', started({ remainingMinutes: 0 }))]),
    booking(3, [event(3, 'missed')]),
    booking(4, [event(4, 'scheduled')]),
  ];

  it('counts and filters by live status', () => {
    expect(countLessonSessions(bookings, DAY)).toEqual({
      inClassCount: 2,
      pastEndCount: 1,
      missedCount: 1,
    });
    const ids = (filter) => filterBookingsBySession(bookings, filter, DAY).map((b) => b.id);
    expect(ids('inClass')).toEqual([1, 2]);
    expect(ids('pastEnd')).toEqual([2]);
    expect(ids('missed')).toEqual([3]);
    expect(ids('all')).toHaveLength(4);
  });

  it('merges polled rows by event and leaves the rest untouched', () => {
    const rows = [
      {
        eventId: 4,
        status: 'in_progress',
        scheduledStart: `${DAY}T09:00:00`,
        scheduledEnd: `${DAY}T12:00:00`,
        ...started(),
      },
    ];
    const merged = mergeLiveSessions(bookings, rows);
    expect(merged[0]).toBe(bookings[0]);
    expect(merged[3].eventList[0]).toMatchObject({
      sessionStatus: 'in_progress',
      scheduledEnd: `${DAY}T12:00:00`,
      session: { remainingMinutes: 47, startForgot: true },
    });
  });

  it('uses the endpoint for each role', async () => {
    axios.get.mockResolvedValue({ data: [] });
    await fetchLessonSessions(DAY);
    await fetchLessonSessions(DAY, { isResortAdmin: true });
    expect(axios.get.mock.calls.map(([url]) => url)).toEqual([
      `/api/admin/lesson-sessions?date=${DAY}`,
      `/api/resort-admin/lesson-sessions?date=${DAY}`,
    ]);
  });

  it('keeps resort admins inside their managed resort', async () => {
    axios.get.mockResolvedValue({
      data: [
        booking(1, [event(1, 'scheduled')], { resort: 'CERRO_BAYO' }),
        booking(2, [event(2, 'scheduled')], { resort: 'CERRO_CATEDRAL' }),
      ],
    });
    const date = new Date(2026, 6, 12);
    const own = await fetchAdminBookingsForToday('lesson', date, { managedResort: 'CERRO_BAYO' });
    expect(own.map((b) => b.id)).toEqual([1]);
    expect(axios.get.mock.calls[0][0]).toMatch(/^\/api\/resort-admin\/bookings\/filter\?.*resort=CERRO_BAYO/);

    const desk = await fetchAdminBookingsForToday('lesson', date);
    expect(desk.map((b) => b.id)).toEqual([2]);
    expect(axios.get.mock.calls[1][0]).toMatch(/^\/api\/admin\/bookings\/filter/);
  });
});
