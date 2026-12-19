import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Card, Container, Snackbar, Stack } from '@mui/material';
import Page from '../../components/Page';
import HeaderBreadcrumbs from '../../components/HeaderBreadcrumbs';
import useSettings from '../../hooks/useSettings';
import { PATH_DASHBOARD } from '../../routes/paths';
import BookingDetailsDrawer from '../../sections/@dashboard/admin/list/BookingDetailsDrawer';
import TeacherPayoutPanel from '../../sections/@dashboard/admin/payouts/TeacherPayoutPanel';
import { fetchAdminBookingById, getAdminPayoutTeacherDetail } from '../../redux/slices/admin';
import { formatTeacherName } from '../../utils/adminPayoutBoard';
import { formatDateParam, getDefaultFortnightRange } from '../../utils/teacherHourPricePresets';

export default function AdminPayoutTeacher() {
  const { themeStretch } = useSettings();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { teacherId } = useParams();
  const [searchParams] = useSearchParams();
  const { t } = useTranslation();

  const defaultRange = useMemo(() => getDefaultFortnightRange(), []);
  const from = searchParams.get('from') || formatDateParam(defaultRange[0]);
  const to = searchParams.get('to') || formatDateParam(defaultRange[1]);
  const resort = searchParams.get('resort') || undefined;

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [bookingDrawerOpen, setBookingDrawerOpen] = useState(false);
  const [drawerBooking, setDrawerBooking] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await dispatch(getAdminPayoutTeacherDetail(teacherId, { from, to, resort }));
      setDetail(data);
    } catch (err) {
      setDetail(null);
      setError(err?.message || t('adminPayouts.teacherLoadError'));
    } finally {
      setLoading(false);
    }
  }, [dispatch, teacherId, from, to, resort, t]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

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

  const heading = detail?.teacher ? formatTeacherName(detail.teacher) : t('adminPayouts.teacherLabel');

  return (
    <Page title={heading}>
      <Container maxWidth={themeStretch ? false : 'xl'}>
        <HeaderBreadcrumbs
          heading={heading}
          links={[
            { name: t('adminPayouts.dashboard'), href: PATH_DASHBOARD.root },
            { name: t('adminPayouts.title'), href: PATH_DASHBOARD.admin.payouts },
            { name: heading },
          ]}
          action={
            <Button variant="outlined" onClick={() => navigate(PATH_DASHBOARD.admin.payouts)}>
              {t('adminPayouts.backToBoard')}
            </Button>
          }
        />

        <Card>
          {error && !loading ? (
            <Stack sx={{ p: 2 }}>
              <Alert severity="error">{error}</Alert>
            </Stack>
          ) : (
            <TeacherPayoutPanel
              detail={detail}
              loading={loading}
              error={error}
              onRefresh={loadDetail}
              onOpenBooking={handleOpenBooking}
              showFullScreenButton={false}
            />
          )}
        </Card>

        {bookingDrawerOpen && drawerBooking ? (
          <BookingDetailsDrawer
            open={bookingDrawerOpen}
            onClose={() => {
              setBookingDrawerOpen(false);
              setDrawerBooking(null);
            }}
            booking={drawerBooking}
            refreshBookings={loadDetail}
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
