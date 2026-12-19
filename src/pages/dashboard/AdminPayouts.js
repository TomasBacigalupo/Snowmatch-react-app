import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Card,
  Container,
  MenuItem,
  Skeleton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { DateRangePicker } from '@mui/x-date-pickers-pro/DateRangePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import Page from '../../components/Page';
import HeaderBreadcrumbs from '../../components/HeaderBreadcrumbs';
import useSettings from '../../hooks/useSettings';
import useAuth from '../../hooks/useAuth';
import { PATH_DASHBOARD } from '../../routes/paths';
import BookingDetailsDrawer from '../../sections/@dashboard/admin/list/BookingDetailsDrawer';
import TeacherPayoutDrawer from '../../sections/@dashboard/admin/payouts/TeacherPayoutDrawer';
import {
  fetchAdminBookingById,
  getAdminPayoutTeacherDetail,
  getAdminPayoutTeachers,
} from '../../redux/slices/admin';
import { ADMIN_BOOKING_RESORT_FILTER_OPTIONS } from '../../utils/adminBookingResortOptions';
import { formatTeacherName, teacherPayoutFullScreenPath } from '../../utils/adminPayoutBoard';
import {
  formatDateParam,
  getDefaultFortnightRange,
} from '../../utils/teacherHourPricePresets';
import { getEffectiveManagedResort } from '../../utils/resortAdminBranding';

const TABLE_COL_COUNT = 6;

function formatArs(amount) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
  }).format(amount || 0);
}

function TeachersTableSkeleton() {
  return Array.from({ length: 6 }).map((_, index) => (
    <TableRow key={`payout-skel-${index}`}>
      {Array.from({ length: TABLE_COL_COUNT }).map((__, cell) => (
        <TableCell key={`skel-${index}-${cell}`}>
          <Skeleton animation="wave" height={20} />
        </TableCell>
      ))}
    </TableRow>
  ));
}

export default function AdminPayouts() {
  const { themeStretch } = useSettings();
  const { isResortAdmin, user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const lockedResort = isResortAdmin ? getEffectiveManagedResort(user) : null;

  const [dateRange, setDateRange] = useState(() => getDefaultFortnightRange());
  const [resort, setResort] = useState(lockedResort || '');
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedTeacherId, setSelectedTeacherId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);
  const [bookingDrawerOpen, setBookingDrawerOpen] = useState(false);
  const [drawerBooking, setDrawerBooking] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const rangeParams = useMemo(() => {
    const [from, to] = dateRange || [];
    return {
      from: formatDateParam(from),
      to: formatDateParam(to),
      resort: resort || undefined,
    };
  }, [dateRange, resort]);

  const loadTeachers = useCallback(async () => {
    if (!rangeParams.from || !rangeParams.to) return;
    setLoading(true);
    setError(null);
    try {
      const data = await dispatch(getAdminPayoutTeachers(rangeParams));
      setTeachers(Array.isArray(data?.teachers) ? data.teachers : []);
    } catch (err) {
      setTeachers([]);
      setError(err?.message || t('adminPayouts.loadError'));
    } finally {
      setLoading(false);
    }
  }, [dispatch, rangeParams, t]);

  const loadDetail = useCallback(
    async (teacherId) => {
      if (!teacherId || !rangeParams.from || !rangeParams.to) return;
      setDetailLoading(true);
      setDetailError(null);
      try {
        const data = await dispatch(getAdminPayoutTeacherDetail(teacherId, rangeParams));
        setDetail(data);
      } catch (err) {
        setDetail(null);
        setDetailError(err?.message || t('adminPayouts.teacherLoadError'));
      } finally {
        setDetailLoading(false);
      }
    },
    [dispatch, rangeParams, t]
  );

  useEffect(() => {
    loadTeachers();
  }, [loadTeachers]);

  useEffect(() => {
    if (drawerOpen && selectedTeacherId) {
      loadDetail(selectedTeacherId);
    }
  }, [drawerOpen, selectedTeacherId, loadDetail]);

  const handleOpenTeacher = (teacher) => {
    setSelectedTeacherId(teacher.teacherId);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setSelectedTeacherId(null);
    setDetail(null);
    setDetailError(null);
  };

  const handleRefresh = async () => {
    await loadTeachers();
    if (selectedTeacherId) {
      await loadDetail(selectedTeacherId);
    }
  };

  const handleOpenBooking = async (booking) => {
    try {
      const fullBooking = await dispatch(fetchAdminBookingById(booking.id));
      setDrawerBooking(fullBooking);
      setBookingDrawerOpen(true);
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.message || t('adminPayouts.bookingLoadError'),
        severity: 'error',
      });
    }
  };

  const handleOpenFullScreen = () => {
    if (!selectedTeacherId) return;
    navigate(teacherPayoutFullScreenPath(selectedTeacherId, rangeParams));
  };

  return (
    <Page title={t('adminPayouts.title')}>
      <Container maxWidth={themeStretch ? false : 'xl'}>
        <HeaderBreadcrumbs
          heading={t('adminPayouts.title')}
          links={[
            { name: t('adminPayouts.dashboard'), href: PATH_DASHBOARD.root },
            { name: t('adminPayouts.title') },
          ]}
        />

        <Stack spacing={3}>
          <Card sx={{ p: 3 }}>
            <Stack
              spacing={2}
              direction={{ xs: 'column', md: 'row' }}
              alignItems={{ md: 'flex-start' }}
            >
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DateRangePicker
                  localeText={{
                    start: t('adminPayouts.startDate'),
                    end: t('adminPayouts.endDate'),
                  }}
                  value={dateRange}
                  onChange={(newValue) => setDateRange(newValue)}
                  slotProps={{ textField: { size: 'small' } }}
                  sx={{ flex: 1, minWidth: 280 }}
                />
              </LocalizationProvider>
              <TextField
                select
                size="small"
                label={t('adminPayouts.colResort')}
                value={resort}
                onChange={(e) => setResort(e.target.value)}
                disabled={Boolean(lockedResort)}
                sx={{ minWidth: 220 }}
              >
                {ADMIN_BOOKING_RESORT_FILTER_OPTIONS.map((option) => (
                  <MenuItem key={option.value || 'all'} value={option.value}>
                    {option.labelKey ? t(option.labelKey) : option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
          </Card>

          <Card>
            {error ? (
              <Alert severity="error" sx={{ m: 2 }}>
                {error}
              </Alert>
            ) : null}
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>{t('adminPayouts.teacherLabel')}</TableCell>
                    <TableCell align="right">{t('adminPayouts.colUnpaid')}</TableCell>
                    <TableCell align="right">{t('adminPayouts.colPaid')}</TableCell>
                    <TableCell align="right">{t('adminPayouts.colBilled')}</TableCell>
                    <TableCell align="right">{t('adminPayouts.colPendingBill')}</TableCell>
                    <TableCell align="right">{t('adminPayouts.colBookings')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TeachersTableSkeleton />
                  ) : teachers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={TABLE_COL_COUNT}>
                        <Typography variant="body2" color="text.secondary">
                          {t('adminPayouts.noTeachers')}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    teachers.map((teacher) => (
                      <TableRow
                        key={teacher.teacherId}
                        hover
                        sx={{ cursor: 'pointer' }}
                        onClick={() => handleOpenTeacher(teacher)}
                      >
                        <TableCell>
                          <Typography variant="subtitle2">{formatTeacherName(teacher)}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {teacher.email || '—'}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">{formatArs(teacher.unpaidAmount)}</TableCell>
                        <TableCell align="right">{formatArs(teacher.paidAmount)}</TableCell>
                        <TableCell align="right">{formatArs(teacher.billedAmount)}</TableCell>
                        <TableCell align="right">{formatArs(teacher.pendingBillAmount)}</TableCell>
                        <TableCell align="right">{teacher.bookingCount || 0}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Stack>

        <TeacherPayoutDrawer
          open={drawerOpen}
          onClose={handleCloseDrawer}
          detail={detail}
          loading={detailLoading}
          error={detailError}
          onRefresh={handleRefresh}
          onOpenBooking={handleOpenBooking}
          onOpenFullScreen={handleOpenFullScreen}
        />

        {bookingDrawerOpen && drawerBooking ? (
          <BookingDetailsDrawer
            open={bookingDrawerOpen}
            onClose={() => {
              setBookingDrawerOpen(false);
              setDrawerBooking(null);
            }}
            booking={drawerBooking}
            refreshBookings={handleRefresh}
            onBookingUpdated={setDrawerBooking}
          />
        ) : null}

        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        >
          <Alert
            severity={snackbar.severity}
            onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </Page>
  );
}
