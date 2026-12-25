import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { differenceInCalendarDays, startOfDay } from 'date-fns';
import {
  Alert,
  Box,
  Button,
  Container,
  IconButton,
  Stack,
  Tooltip,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import Page from '../../components/Page';
import LoadingScreen from '../../components/LoadingScreen';
import HeaderBreadcrumbs from '../../components/HeaderBreadcrumbs';
import Iconify from '../../components/Iconify';
import useSettings from '../../hooks/useSettings';
import useAuth from '../../hooks/useAuth';
import { PATH_DASHBOARD } from '../../routes/paths';
import { useDispatch, useSelector } from '../../redux/store';
import { getAdminBusinessMembers } from '../../redux/slices/business';
import BookingDetailsDrawer from '../../sections/@dashboard/admin/list/BookingDetailsDrawer';
import GearBookingDetailsDrawer from '../../sections/@dashboard/admin/list/GearBookingDetailsDrawer';
import GearBookingModal from '../../sections/@dashboard/admin/GearBookingModal';
import {
  TodayAttentionStrip,
  TodayAvailableTeachersPanel,
  TodayDeskFilters,
  TodayGananciasSection,
  TodayGearSection,
  TodayIntentsSection,
  TodayScheduleBoard,
} from '../../sections/@dashboard/admin/today';
import {
  buildTodayAttentionStats,
  calcAdminTodayGanancias,
  calcAdminTodayGananciasByTeacher,
  DEFAULT_USD_TO_ARS_RATE,
  fetchAdminBookingsForToday,
  fetchAdminBookingIntentsForToday,
  fetchTeachersAvailableOnDay,
  filterAvailableSchoolMembers,
  filterBookingsForDesk,
  formatDateQueryParam,
  getDayOffsetFromToday,
  mergeAvailableTeachers,
  parseDateQueryParam,
} from '../../utils/adminTodayBookings';

import {
  countLessonSessions,
  fetchLessonSessions,
  filterBookingsBySession,
  mergeLiveSessions,
  SESSION_FILTERS,
} from '../../utils/lessonSessions';
import { getEffectiveManagedResort } from '../../utils/resortAdminBranding';

const SCHOOL_BUSINESS_ID = 13;
const LIVE_POLL_MS = 30_000;

/** Resort admins get the lessons desk. Intents, availability, gear and invoices are platform-only APIs. */
const RESORT_ADMIN_CARDS = ['teaching', 'pendingPayment', 'lessons'];
const PLATFORM_CARDS = [
  'unassigned',
  'teaching',
  'available',
  'pendingPayment',
  'missingInvoice',
  'lessons',
  'gear',
];
const RESORT_ADMIN_FILTERS = ['all', 'pendingPayment'];

export default function AdminToday() {
  const { themeStretch } = useSettings();
  const { isAdmin, isResortAdmin, isInitialized, user } = useAuth();
  const managedResort = isResortAdmin ? getEffectiveManagedResort(user) : null;
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const schoolMembersRaw = useSelector((state) => state.business.members);
  const schoolMembers = useMemo(() => schoolMembersRaw || [], [schoolMembersRaw]);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const detailsId = searchParams.get('details');
  const showGanancias = searchParams.get('ganancias') === 'true';
  const dateParam = searchParams.get('date');

  const [loading, setLoading] = useState(true);
  const [membersLoading, setMembersLoading] = useState(true);
  const [dayAvailableLoading, setDayAvailableLoading] = useState(true);
  const [dayAvailableError, setDayAvailableError] = useState(null);
  const [dayAvailableTeachers, setDayAvailableTeachers] = useState([]);
  const [error, setError] = useState(null);
  const [lessonBookings, setLessonBookings] = useState([]);
  const [gearBookings, setGearBookings] = useState([]);
  const [bookingIntents, setBookingIntents] = useState([]);
  const [dayOffset, setDayOffset] = useState(() => {
    const parsed = parseDateQueryParam(dateParam);
    return parsed ? getDayOffsetFromToday(parsed) : 0;
  });
  const [deskFilter, setDeskFilter] = useState('all');
  const [usdToArsRate, setUsdToArsRate] = useState(String(DEFAULT_USD_TO_ARS_RATE));
  const [isGearCreateOpen, setIsGearCreateOpen] = useState(false);

  const selectedDate = useMemo(() => {
    const date = startOfDay(new Date());
    date.setDate(date.getDate() + dayOffset);
    return date;
  }, [dayOffset]);

  const dayKey = formatDateQueryParam(selectedDate);
  const isToday = dayOffset === 0;

  const handleCreateLessonBooking = useCallback(() => {
    navigate(PATH_DASHBOARD.admin.bookingNew, {
      state: {
        returnTo: `${location.pathname}${location.search}`,
        date: formatDateQueryParam(selectedDate),
      },
    });
  }, [navigate, location.pathname, location.search, selectedDate]);

  // Keep ?date= in sync with selected day (omit for today).
  useEffect(() => {
    const nextDate = dayOffset === 0 ? null : formatDateQueryParam(selectedDate);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        const current = next.get('date');
        if (nextDate) {
          if (current === nextDate) return prev;
          next.set('date', nextDate);
        } else if (current) {
          next.delete('date');
        } else {
          return prev;
        }
        return next;
      },
      { replace: true }
    );
  }, [dayOffset, selectedDate, setSearchParams]);

  // Honor external ?date= changes (shared links / browser back).
  useEffect(() => {
    if (!dateParam) {
      if (dayOffset !== 0) {
        // Allow clearing via nav to today without fighting URL sync.
      }
      return;
    }
    const parsed = parseDateQueryParam(dateParam);
    if (!parsed) return;
    const nextOffset = getDayOffsetFromToday(parsed);
    setDayOffset((prev) => (prev === nextOffset ? prev : nextOffset));
  }, [dateParam]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSelectedDateChange = useCallback((newValue) => {
    if (!newValue || Number.isNaN(newValue.getTime())) return;
    setDayOffset(differenceInCalendarDays(startOfDay(newValue), startOfDay(new Date())));
    setDeskFilter('all');
  }, []);

  const setDayOffsetAndResetFilter = useCallback((updater) => {
    setDayOffset(updater);
    setDeskFilter('all');
  }, []);

  const formattedDate = useMemo(
    () =>
      selectedDate.toLocaleDateString(i18n.language || 'es-AR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        ...(Math.abs(dayOffset) >= 2 ? {} : { year: 'numeric' }),
      }),
    [selectedDate, i18n.language, dayOffset]
  );

  const dayLabel = useMemo(() => {
    if (dayOffset === 0) return t('adminToday.dayToday');
    if (dayOffset === 1) return t('adminToday.dayTomorrow');
    if (dayOffset === -1) return t('adminToday.dayYesterday');
    return selectedDate.toLocaleDateString(i18n.language || 'es-AR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  }, [dayOffset, selectedDate, i18n.language, t]);

  const pageHeading = useMemo(() => {
    if (dayOffset === 0) return t('adminToday.heading');
    if (dayOffset === 1) return t('adminToday.headingTomorrow');
    if (dayOffset === -1) return t('adminToday.headingYesterday');
    return formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);
  }, [dayOffset, formattedDate, t]);

  const tableHeadIntent = useMemo(
    () => [
      { id: 'id', label: t('adminBookings.table.id'), align: 'left' },
      { id: 'student', label: t('adminBookings.table.student'), align: 'left' },
      { id: 'teacher', label: t('adminBookings.table.teacher'), align: 'left' },
      { id: 'events', label: t('adminBookings.table.classes'), align: 'left' },
      { id: 'hours', label: t('adminBookings.table.hours'), align: 'left' },
      { id: 'dates', label: t('adminBookings.table.dates'), align: 'left' },
      { id: 'resort', label: t('adminBookings.table.resort'), align: 'left' },
      { id: 'capacity', label: t('adminBookings.table.capacity'), align: 'left' },
      { id: 'price', label: t('adminBookings.table.price'), align: 'left' },
      { id: 'internalComment', label: t('adminBookings.table.internalComment'), align: 'left' },
      { id: 'includes', label: t('adminBookings.table.includes'), align: 'left' },
      { id: 'paymentStatus', label: t('adminBookings.table.paymentStatus'), align: 'left' },
      { id: 'actions', label: t('adminBookings.table.actions'), align: 'right' },
    ],
    [t]
  );

  const selectedBooking = useMemo(() => {
    if (!detailsId) return null;
    return (
      [...lessonBookings, ...gearBookings].find(
        (booking) => String(booking.id) === String(detailsId)
      ) || null
    );
  }, [detailsId, lessonBookings, gearBookings]);

  const selectedBookingIsGear = useMemo(() => {
    if (!selectedBooking) return false;
    return gearBookings.some((booking) => String(booking.id) === String(detailsId));
  }, [selectedBooking, gearBookings, detailsId]);

  const handleOpenDetails = useCallback(
    (bookingId) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('details', String(bookingId));
          return next;
        },
        { replace: false }
      );
    },
    [setSearchParams]
  );

  const handleCloseDetails = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('details');
        return next;
      },
      { replace: true }
    );
  }, [setSearchParams]);

  const handleBookingUpdated = useCallback((updatedBooking) => {
    if (!updatedBooking?.id) return;
    const bookingId = String(updatedBooking.id);
    setLessonBookings((prev) =>
      prev.map((booking) =>
        String(booking.id) === bookingId ? { ...booking, ...updatedBooking } : booking
      )
    );
    setGearBookings((prev) =>
      prev.map((booking) =>
        String(booking.id) === bookingId ? { ...booking, ...updatedBooking } : booking
      )
    );
  }, []);

  useEffect(() => {
    if (detailsId && !loading && !selectedBooking) {
      handleCloseDetails();
    }
  }, [detailsId, loading, selectedBooking, handleCloseDetails]);

  const loadResortData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setMembersLoading(false);
    setDayAvailableLoading(false);
    try {
      if (!managedResort) throw new Error(t('adminToday.noManagedResort'));
      setLessonBookings(await fetchAdminBookingsForToday('lesson', selectedDate, { managedResort }));
    } catch (reason) {
      setLessonBookings([]);
      setError(typeof reason === 'string' ? reason : reason?.message || t('adminToday.loadError'));
    }
    setLoading(false);
  }, [managedResort, selectedDate, t]);

  const loadPlatformData = useCallback(async () => {
    setLoading(true);
    setMembersLoading(true);
    setDayAvailableLoading(true);
    setDayAvailableError(null);
    setError(null);

    const membersPromise = Promise.resolve(
      dispatch(getAdminBusinessMembers(SCHOOL_BUSINESS_ID))
    ).finally(() => {
      setMembersLoading(false);
    });

    const dayAvailablePromise = fetchTeachersAvailableOnDay(selectedDate)
      .then((teachers) => {
        setDayAvailableTeachers(teachers);
      })
      .catch((reason) => {
        setDayAvailableTeachers([]);
        setDayAvailableError(
          typeof reason === 'string'
            ? reason
            : reason?.message || t('adminToday.availableTeachersLoadError')
        );
      })
      .finally(() => {
        setDayAvailableLoading(false);
      });

    const [lessonsResult, gearResult, intentsResult] = await Promise.allSettled([
      fetchAdminBookingsForToday('lesson', selectedDate),
      fetchAdminBookingsForToday('gear', selectedDate),
      fetchAdminBookingIntentsForToday(selectedDate),
      membersPromise,
      dayAvailablePromise,
    ]);

    setLessonBookings(lessonsResult.status === 'fulfilled' ? lessonsResult.value : []);
    setGearBookings(gearResult.status === 'fulfilled' ? gearResult.value : []);
    setBookingIntents(intentsResult.status === 'fulfilled' ? intentsResult.value : []);

    const failures = [lessonsResult, gearResult, intentsResult].filter(
      (result) => result.status === 'rejected'
    );
    if (failures.length) {
      const reason = failures[0].reason;
      setError(typeof reason === 'string' ? reason : reason?.message || t('adminToday.loadError'));
    }

    setLoading(false);
  }, [dispatch, selectedDate, t]);

  const loadData = isResortAdmin ? loadResortData : loadPlatformData;

  useEffect(() => {
    if (isAdmin || isResortAdmin) {
      loadData();
    }
  }, [isAdmin, isResortAdmin, loadData]);

  // Live status and remaining time, while today's desk is on screen.
  useEffect(() => {
    if (!isToday || loading || (!isAdmin && !isResortAdmin)) return undefined;
    let active = true;
    const poll = async () => {
      if (document.hidden) return;
      try {
        const rows = await fetchLessonSessions(dayKey, { isResortAdmin });
        if (active) setLessonBookings((prev) => mergeLiveSessions(prev, rows));
      } catch {
        // Keep the last known status; the next poll retries.
      }
    };
    const timer = setInterval(poll, LIVE_POLL_MS);
    document.addEventListener('visibilitychange', poll);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', poll);
    };
  }, [dayKey, isAdmin, isResortAdmin, isToday, loading]);

  const schoolAvailableMembers = useMemo(
    () => filterAvailableSchoolMembers(schoolMembers, lessonBookings),
    [schoolMembers, lessonBookings]
  );

  const availableTeachers = useMemo(
    () => mergeAvailableTeachers(schoolAvailableMembers, dayAvailableTeachers),
    [schoolAvailableMembers, dayAvailableTeachers]
  );

  const attentionStats = useMemo(
    () => ({
      ...buildTodayAttentionStats({
        lessonBookings,
        gearBookings,
        bookingIntents,
        availableTeachers,
      }),
      ...countLessonSessions(lessonBookings, dayKey),
    }),
    [lessonBookings, gearBookings, bookingIntents, availableTeachers, dayKey]
  );

  const isSessionFilter = SESSION_FILTERS.includes(deskFilter);

  const filteredLessons = useMemo(() => {
    if (deskFilter === 'unassigned') return [];
    if (isSessionFilter) return filterBookingsBySession(lessonBookings, deskFilter, dayKey);
    return filterBookingsForDesk(lessonBookings, deskFilter);
  }, [lessonBookings, deskFilter, isSessionFilter, dayKey]);

  const filteredGear = useMemo(() => {
    if (deskFilter === 'unassigned') return [];
    return filterBookingsForDesk(gearBookings, deskFilter);
  }, [gearBookings, deskFilter]);

  const showIntents =
    isAdmin &&
    (deskFilter === 'unassigned' ||
      ((loading || bookingIntents.length > 0) && deskFilter === 'all'));

  const filterEmptyMessage = useMemo(() => {
    if (deskFilter === 'pendingPayment') return t('adminToday.filters.emptyPendingPayment');
    if (deskFilter === 'missingInvoice') return t('adminToday.filters.emptyMissingInvoice');
    if (deskFilter === 'unassigned') return t('adminToday.filters.emptyUnassigned');
    if (isSessionFilter) return t('adminToday.filters.emptySession');
    return null;
  }, [deskFilter, isSessionFilter, t]);

  const ganancias = useMemo(
    () => (showGanancias ? calcAdminTodayGanancias(lessonBookings, gearBookings) : null),
    [showGanancias, lessonBookings, gearBookings]
  );

  const teacherGanancias = useMemo(
    () =>
      showGanancias
        ? calcAdminTodayGananciasByTeacher(lessonBookings, gearBookings, {
            unassignedLabel: t('adminBookings.intent.unassigned'),
          })
        : null,
    [showGanancias, lessonBookings, gearBookings, t]
  );

  if (!isInitialized) {
    return <LoadingScreen isDashboard />;
  }

  if (!isAdmin && !isResortAdmin) {
    return <Navigate to="/access-denied" replace />;
  }

  return (
    <Page title={pageHeading}>
      <Container maxWidth={themeStretch ? false : 'xl'}>
        <HeaderBreadcrumbs
          heading={pageHeading}
          links={[
            { name: t('adminToday.breadcrumbDashboard'), href: PATH_DASHBOARD.root },
            { name: t('adminToday.breadcrumbAdmin'), href: PATH_DASHBOARD.admin.root },
            { name: pageHeading },
          ]}
          action={
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
              <Tooltip title={t('adminToday.prevDay')}>
                <IconButton
                  onClick={() => setDayOffsetAndResetFilter((offset) => offset - 1)}
                  disabled={loading}
                  aria-label={t('adminToday.prevDay')}
                >
                  <Iconify icon="eva:arrow-back-fill" />
                </IconButton>
              </Tooltip>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label={t('adminToday.selectDate')}
                  value={selectedDate}
                  onChange={handleSelectedDateChange}
                  disabled={loading}
                  slotProps={{
                    textField: {
                      size: 'small',
                      sx: { width: { xs: 160, sm: 180 } },
                    },
                  }}
                />
              </LocalizationProvider>
              <Tooltip title={t('adminToday.nextDay')}>
                <IconButton
                  onClick={() => setDayOffsetAndResetFilter((offset) => offset + 1)}
                  disabled={loading}
                  aria-label={t('adminToday.nextDay')}
                >
                  <Iconify icon="eva:arrow-forward-fill" />
                </IconButton>
              </Tooltip>
              {dayOffset !== 0 && (
                <Button
                  variant="outlined"
                  onClick={() => setDayOffsetAndResetFilter(0)}
                  disabled={loading}
                >
                  {t('adminToday.viewToday')}
                </Button>
              )}
              <Button
                variant="outlined"
                startIcon={<Iconify icon="eva:refresh-fill" />}
                onClick={loadData}
                disabled={loading}
              >
                {t('adminToday.refresh')}
              </Button>
            </Stack>
          }
        />

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <TodayAttentionStrip
          loading={loading || membersLoading || dayAvailableLoading}
          stats={attentionStats}
          activeFilter={deskFilter}
          onFilterChange={setDeskFilter}
          visibleKeys={[
            ...(isToday ? SESSION_FILTERS : []),
            ...(isAdmin ? PLATFORM_CARDS : RESORT_ADMIN_CARDS),
          ]}
          t={t}
        />

        <TodayDeskFilters
          value={deskFilter}
          onChange={setDeskFilter}
          visibleValues={isAdmin ? undefined : RESORT_ADMIN_FILTERS}
          t={t}
        />

        {showIntents && (
          <TodayIntentsSection
            title={t('adminToday.intentsSection', { day: dayLabel })}
            emptyMessage={
              deskFilter === 'unassigned' && bookingIntents.length === 0
                ? filterEmptyMessage
                : t('adminToday.intentsEmpty', { day: dayLabel })
            }
            loading={loading}
            intents={bookingIntents}
            tableHead={tableHeadIntent}
            onRefreshIntents={loadData}
          />
        )}

        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={3}
          alignItems="stretch"
          sx={{ mb: 0 }}
        >
          {deskFilter !== 'unassigned' && (
            <Box sx={{ flex: '1 1 0%', minWidth: 0 }}>
              <TodayScheduleBoard
                loading={loading}
                bookings={filteredLessons}
                selectedDate={selectedDate}
                dayLabel={dayLabel}
                emptyMessage={
                  filterEmptyMessage && lessonBookings.length > 0
                    ? filterEmptyMessage
                    : t('adminToday.lessonsEmpty', { day: dayLabel })
                }
                onOpenDetails={handleOpenDetails}
                onBookingUpdated={handleBookingUpdated}
                showInvoice={isAdmin}
                createButtonLabel={isAdmin ? t('adminBookings.newBooking') : undefined}
                onCreateBooking={handleCreateLessonBooking}
                t={t}
              />
            </Box>
          )}

          {isAdmin && (
          <Box
            sx={{
              flex: {
                xs: '1 1 auto',
                md: deskFilter === 'unassigned' ? '1 1 0%' : '0 0 360px',
              },
              width: {
                xs: '100%',
                md: deskFilter === 'unassigned' ? '100%' : 360,
              },
              maxWidth: { md: deskFilter === 'unassigned' ? 480 : 360 },
            }}
          >
            <TodayAvailableTeachersPanel
              loading={loading || membersLoading || dayAvailableLoading}
              members={schoolMembers}
              availableTeachers={availableTeachers}
              dayAvailableError={dayAvailableError}
              dayLabel={dayLabel}
              selectedDate={selectedDate}
              t={t}
            />
          </Box>
          )}
        </Stack>

        {isAdmin && deskFilter !== 'unassigned' && !isSessionFilter && (
          <TodayGearSection
            loading={loading}
            bookings={filteredGear}
            dayLabel={dayLabel}
            emptyMessage={
              filterEmptyMessage && gearBookings.length > 0
                ? filterEmptyMessage
                : t('adminToday.gearEmpty', { day: dayLabel })
            }
            onOpenDetails={handleOpenDetails}
            onBookingUpdated={handleBookingUpdated}
            createButtonLabel={t('adminBookings.newGearBooking')}
            onCreateBooking={() => setIsGearCreateOpen(true)}
            t={t}
          />
        )}

        {isAdmin && showGanancias && (
          <TodayGananciasSection
            loading={loading}
            gananciasByCurrency={ganancias?.byCurrency}
            teacherGanancias={teacherGanancias}
            usdToArsRate={usdToArsRate}
            onUsdToArsRateChange={setUsdToArsRate}
            dayLabel={dayLabel}
            t={t}
          />
        )}

        <GearBookingModal
          isOpen={isGearCreateOpen}
          onClose={() => setIsGearCreateOpen(false)}
          refreshBookings={loadData}
        />

        {selectedBooking &&
          (selectedBookingIsGear ? (
            <GearBookingDetailsDrawer
              open
              onClose={handleCloseDetails}
              booking={selectedBooking}
              refreshBookings={loadData}
              onBookingUpdated={handleBookingUpdated}
            />
          ) : (
            <BookingDetailsDrawer
              open
              onClose={handleCloseDetails}
              booking={selectedBooking}
              refreshBookings={loadData}
              onBookingUpdated={handleBookingUpdated}
              selectedDate={selectedDate}
            />
          ))}
      </Container>
    </Page>
  );
}

