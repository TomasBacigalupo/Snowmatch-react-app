import PropTypes from 'prop-types';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Chip,
  Divider,
  Drawer,
  IconButton,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Iconify from 'src/components/Iconify';
import axios from 'src/utils/axios';
import { getBookingCustomerLabel } from 'src/utils/adminBookingParticipants';
import { formatAdminBookingResortLabel } from 'src/utils/adminBookingResortOptions';
import {
  formatCompactBookingDateRange,
  normalizeAdminBookingListResponse,
} from 'src/utils/adminTodayBookings';
import BookingDetailsDrawer from 'src/sections/@dashboard/admin/list/BookingDetailsDrawer';
import {
  SEASON_MONTHS,
  computeBookingsHoursTotals,
  filterBookingToLessonHoursRange,
  formatHours,
  getTeacherDisplayName,
  sortBookingsByLatestClassDesc,
} from './memberLessonHoursUtils';

MemberLessonHoursTeacherBookingsDrawer.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  teacher: PropTypes.object,
  year: PropTypes.number,
  month: PropTypes.oneOfType([PropTypes.number, PropTypes.oneOf([''])]),
  from: PropTypes.string,
  to: PropTypes.string,
  resort: PropTypes.string,
  periodLabel: PropTypes.string,
};

async function fetchTeacherSeasonBookings({ teacherId, year, month, resort }) {
  const months =
    month != null && month !== ''
      ? [Number(month)]
      : SEASON_MONTHS;

  const responses = await Promise.all(
    months.map((monthValue) => {
      const params = new URLSearchParams();
      params.set('page', '0');
      params.set('size', '500');
      params.set('teacherId', String(teacherId));
      params.set('year', String(year));
      params.set('month', String(monthValue));
      params.set('bookingKind', 'lesson');
      params.set('state', 'ACCEPTED');
      if (resort) params.set('resort', resort);
      return axios.get(`/api/admin/bookings/filter?${params.toString()}`);
    })
  );

  const byId = new Map();
  responses.forEach((response) => {
    normalizeAdminBookingListResponse(response.data).forEach((booking) => {
      if (booking?.id == null) return;
      byId.set(booking.id, booking);
    });
  });

  return [...byId.values()];
}

function BookingRowSkeleton() {
  return (
    <Box sx={{ py: 1.5 }}>
      <Stack spacing={1}>
        <Skeleton variant="text" width="55%" height={22} />
        <Skeleton variant="text" width="40%" height={18} />
        <Skeleton variant="rounded" width={96} height={22} />
      </Stack>
    </Box>
  );
}

export default function MemberLessonHoursTeacherBookingsDrawer({
  open,
  onClose,
  teacher,
  year,
  month = '',
  from,
  to,
  resort = '',
  periodLabel = '',
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const teacherName = teacher ? getTeacherDisplayName(teacher) : '';
  const resortLabel = resort
    ? formatAdminBookingResortLabel(resort, t)
    : t('generalApp.memberLessonHours.drawer.allResorts');
  const periodChipLabel = periodLabel
    ? `${year} · ${periodLabel}`
    : t('generalApp.memberLessonHours.drawer.season', { year });

  useEffect(() => {
    if (!open || teacher?.id == null || !year || !from || !to) {
      setBookings([]);
      setLoading(false);
      return undefined;
    }

    let cancelled = false;
    setLoading(true);
    setBookings([]);

    (async () => {
      try {
        const raw = await fetchTeacherSeasonBookings({
          teacherId: teacher.id,
          year,
          month,
          resort,
        });
        if (cancelled) return;

        const filtered = sortBookingsByLatestClassDesc(
          raw
            .map((booking) => filterBookingToLessonHoursRange(booking, from, to))
            .filter(Boolean)
        );
        setBookings(filtered);
      } catch {
        if (!cancelled) setBookings([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, teacher?.id, year, month, from, to, resort]);

  useEffect(() => {
    if (!open) {
      setSelectedBooking(null);
      setDetailsOpen(false);
    }
  }, [open]);

  const totals = useMemo(() => computeBookingsHoursTotals(bookings), [bookings]);

  const handleOpenBooking = (booking) => {
    setSelectedBooking(booking);
    setDetailsOpen(true);
  };

  const handleCloseDetails = () => {
    setDetailsOpen(false);
    setSelectedBooking(null);
  };

  if (!teacher) return null;

  return (
    <>
      <Drawer
        open={open}
        onClose={onClose}
        anchor="right"
        PaperProps={{
          sx: {
            paddingTop: 'env(safe-area-inset-top)',
            width: { xs: '100%', sm: 480, md: 640 },
          },
        }}
        BackdropProps={{
          onClick: onClose,
          sx: { backgroundColor: 'rgba(0, 0, 0, 0.5)' },
        }}
      >
        <Box sx={{ p: 2.5, height: '100%', display: 'flex', flexDirection: 'column' }}>
          <Stack direction="row" alignItems="flex-start" justifyContent="space-between" sx={{ mb: 2 }}>
            <Box>
              <Typography variant="overline" color="text.secondary">
                {t('generalApp.memberLessonHours.drawer.subtitle')}
              </Typography>
              <Typography variant="h6">{teacherName}</Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                {teacher.level != null && (
                  <Chip
                    size="small"
                    variant="outlined"
                    label={t('generalApp.memberLessonHours.drawer.level', { level: teacher.level })}
                  />
                )}
                <Chip size="small" variant="outlined" label={periodChipLabel} />
                <Chip size="small" variant="outlined" label={resortLabel} />
              </Stack>
            </Box>
            <IconButton onClick={onClose} edge="end">
              <Iconify icon="eva:close-fill" />
            </IconButton>
          </Stack>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {t('generalApp.memberLessonHours.drawer.summary', {
              total: formatHours(totals.total),
              assigned: formatHours(totals.assigned),
              required: formatHours(totals.required),
            })}
          </Typography>

          <Divider sx={{ mb: 1 }} />

          <Box sx={{ flexGrow: 1, minHeight: 0, overflow: 'auto' }}>
            {loading ? (
              <Stack spacing={0.5} divider={<Divider flexItem />}>
                {Array.from({ length: 5 }).map((_, index) => (
                  <BookingRowSkeleton key={index} />
                ))}
              </Stack>
            ) : bookings.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ py: 4 }}>
                {t('generalApp.memberLessonHours.drawer.empty')}
              </Typography>
            ) : (
              <Stack spacing={0} divider={<Divider flexItem />}>
                {bookings.map((booking) => {
                  const customer = getBookingCustomerLabel(
                    booking,
                    t('generalApp.memberLessonHours.drawer.unknownCustomer')
                  );
                  const dateLabel = formatCompactBookingDateRange(booking.eventList);
                  const isAssigned = String(booking.type || '').toUpperCase() === 'ASSIGNED';
                  const kindLabel = isAssigned
                    ? t('generalApp.memberLessonHours.drawer.assigned')
                    : t('generalApp.memberLessonHours.drawer.required');
                  const kindColor = isAssigned ? 'primary' : 'warning';

                  return (
                    <Box
                      key={booking.id}
                      onClick={() => handleOpenBooking(booking)}
                      sx={{
                        py: 1.75,
                        px: 0.5,
                        cursor: 'pointer',
                        borderRadius: 1,
                        transition: theme.transitions.create('background-color'),
                        '&:hover': {
                          bgcolor: 'action.hover',
                        },
                      }}
                    >
                      <Stack
                        direction="row"
                        alignItems="flex-start"
                        justifyContent="space-between"
                        spacing={2}
                      >
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="subtitle2" noWrap>
                            {customer}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {dateLabel}
                          </Typography>
                          <Stack direction="row" spacing={1} sx={{ mt: 1 }} alignItems="center">
                            <Chip size="small" color={kindColor} label={kindLabel} />
                            <Typography variant="caption" color="text.secondary">
                              {t('generalApp.memberLessonHours.drawer.hours', {
                                hours: formatHours(booking.totalHours),
                              })}
                            </Typography>
                          </Stack>
                        </Box>
                        <Iconify
                          icon="eva:chevron-right-fill"
                          sx={{ color: 'text.disabled', mt: 0.5, flexShrink: 0 }}
                        />
                      </Stack>
                    </Box>
                  );
                })}
              </Stack>
            )}
          </Box>
        </Box>
      </Drawer>

      <BookingDetailsDrawer
        open={detailsOpen}
        onClose={handleCloseDetails}
        booking={selectedBooking}
      />
    </>
  );
}
