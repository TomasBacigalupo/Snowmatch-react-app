import axios from './axios';

/**
 * Teacher check-in / check-out as seen by admins. The API sends every time as resort wall clock
 * (`YYYY-MM-DDTHH:mm:ss`, no offset), so times are sliced, never parsed into a browser time zone.
 */

const STATUS = {
  scheduled: { labelKey: 'lessonSession.scheduled', color: 'default' },
  in_progress: { labelKey: 'lessonSession.inClass', color: 'success' },
  ended: { labelKey: 'lessonSession.ended', color: 'info' },
  missed: { labelKey: 'lessonSession.missed', color: 'error' },
};

export const SESSION_FILTERS = ['inClass', 'pastEnd', 'missed'];

export function wallTime(value) {
  return value ? String(value).slice(11, 16) : '';
}

export function getSessionStatus(event) {
  return STATUS[event?.sessionStatus] || null;
}

function isPastEnd(event) {
  return event?.sessionStatus === 'in_progress' && !(event.session?.remainingMinutes > 0);
}

/** "Quedan 47 min", "Pasó el fin" or "09:10 → 11:05". Empty when there is nothing to add. */
export function getSessionDetail(event, t) {
  const session = event?.session;
  if (!session) return '';
  if (event.sessionStatus === 'ended') {
    return `${wallTime(session.startedAt)} → ${wallTime(session.endedAt)}`;
  }
  return isPastEnd(event)
    ? t('lessonSession.pastEnd')
    : t('lessonSession.remaining', { minutes: session.remainingMinutes });
}

/** Times the teacher entered after the fact. */
export function getForgotMarkers(event, t) {
  const session = event?.session;
  return [
    session?.startForgot && t('lessonSession.startLate'),
    session?.endForgot && t('lessonSession.endLate'),
  ].filter(Boolean);
}

/** Actual start / end with the moment each was submitted, for the booking drawer. */
export function getSessionTimeline(event, t) {
  const session = event?.session;
  if (!session) return [];
  const line = (key, time, recordedAt, forgot) =>
    forgot
      ? t(`lessonSession.${key}Recorded`, {
          time: wallTime(time),
          recorded: `${String(recordedAt).slice(8, 10)}/${String(recordedAt).slice(5, 7)} ${wallTime(recordedAt)}`,
        })
      : t(`lessonSession.${key}`, { time: wallTime(time) });
  return [
    line('startedAt', session.startedAt, session.startRecordedAt, session.startForgot),
    session.endedAt &&
      line('endedAt', session.endedAt, session.endRecordedAt, session.endForgot),
  ].filter(Boolean);
}

/** Events of an accepted booking on one day that carry session data. */
export function getSessionEventsForDay(booking, dayKey) {
  const state = String(booking?.state || '').toUpperCase();
  if (['PENDING', 'BROADCAST', 'DECLINED'].includes(state)) return [];
  return (booking?.eventList ?? [])
    .filter((event) => event?.sessionStatus && event.scheduledStart?.slice(0, 10) === dayKey)
    .sort((a, b) => a.scheduledStart.localeCompare(b.scheduledStart));
}

/** The one event worth a chip in the bookings list: in class, or else today's. */
export function pickListSessionEvent(booking, todayKey) {
  const open = (booking?.eventList ?? []).find((event) => event?.sessionStatus === 'in_progress');
  if (open) return open;
  const today = getSessionEventsForDay(booking, todayKey);
  return today.find((event) => event.sessionStatus !== 'ended') || today[today.length - 1] || null;
}

/** "09:00–11:00" for each lesson on the day. */
export function formatDayClock(booking, dayKey) {
  return (booking?.eventList ?? [])
    .filter((event) => event?.scheduledStart?.slice(0, 10) === dayKey)
    .map((event) => [event.scheduledStart, event.scheduledEnd].map(wallTime).filter(Boolean).join('–'))
    .sort()
    .join(', ');
}

const MATCHERS = {
  inClass: (event) => event.sessionStatus === 'in_progress',
  pastEnd: isPastEnd,
  missed: (event) => event.sessionStatus === 'missed',
};

export function filterBookingsBySession(bookings, filter, dayKey) {
  const matches = MATCHERS[filter];
  if (!matches) return bookings ?? [];
  return (bookings ?? []).filter((booking) => getSessionEventsForDay(booking, dayKey).some(matches));
}

export function countLessonSessions(bookings, dayKey) {
  const events = (bookings ?? []).flatMap((booking) => getSessionEventsForDay(booking, dayKey));
  return {
    inClassCount: events.filter(MATCHERS.inClass).length,
    pastEndCount: events.filter(MATCHERS.pastEnd).length,
    missedCount: events.filter(MATCHERS.missed).length,
  };
}

export async function fetchLessonSessions(dayKey, { isResortAdmin = false } = {}) {
  const base = isResortAdmin ? '/api/resort-admin' : '/api/admin';
  const response = await axios.get(`${base}/lesson-sessions?date=${encodeURIComponent(dayKey)}`);
  return Array.isArray(response.data) ? response.data : [];
}

/** Put fresh live-board rows onto the bookings already on screen. */
export function mergeLiveSessions(bookings, rows) {
  const byEvent = new Map((rows ?? []).map((row) => [String(row.eventId), row]));
  return (bookings ?? []).map((booking) => {
    if (!booking?.eventList?.some((event) => byEvent.has(String(event.id)))) return booking;
    return {
      ...booking,
      eventList: booking.eventList.map((event) => {
        const row = byEvent.get(String(event.id));
        if (!row) return event;
        return {
          ...event,
          scheduledStart: row.scheduledStart,
          scheduledEnd: row.scheduledEnd,
          sessionStatus: row.status,
          session: row.startedAt
            ? {
                ...event.session,
                status: row.status,
                startedAt: row.startedAt,
                startRecordedAt: row.startRecordedAt,
                startForgot: row.startForgot,
                endedAt: row.endedAt,
                endRecordedAt: row.endRecordedAt,
                endForgot: row.endForgot,
                remainingMinutes: row.remainingMinutes,
              }
            : null,
        };
      }),
    };
  });
}
