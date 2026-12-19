import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Button,
  Card,
  Container,
  IconButton,
  Skeleton,
  Stack,
} from '@mui/material';
import Page from '../../components/Page';
import HeaderBreadcrumbs from '../../components/HeaderBreadcrumbs';
import Iconify from '../../components/Iconify';
import useSettings from '../../hooks/useSettings';
import { PATH_DASHBOARD } from '../../routes/paths';
import { fetchAdminBookingById } from '../../redux/slices/admin';
import GearBookingDetailContent from '../../sections/@dashboard/admin/list/GearBookingDetailContent';
import GearBookingEditModal from '../../sections/@dashboard/admin/list/GearBookingEditModal';
import { isGearRentalBooking } from '../../utils/adminGearRentalBooking';

function GearBookingDetailSkeleton() {
  return (
    <Card sx={{ p: 3 }}>
      <Stack spacing={3}>
        <Stack direction="row" spacing={1}>
          <Skeleton animation="wave" variant="rounded" width={96} height={32} />
          <Skeleton animation="wave" variant="rounded" width={96} height={32} />
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <Skeleton animation="wave" variant="rounded" height={148} sx={{ flex: 1 }} />
          <Skeleton animation="wave" variant="rounded" height={148} sx={{ flex: 1 }} />
        </Stack>
        <Skeleton animation="wave" variant="text" width="30%" height={28} />
        <Skeleton animation="wave" variant="rounded" height={36} />
        <Skeleton animation="wave" variant="rounded" height={36} />
        <Skeleton animation="wave" variant="rounded" height={36} />
      </Stack>
    </Card>
  );
}

export default function AdminGearBookingDetail() {
  const { themeStretch } = useSettings();
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [linesRefreshKey, setLinesRefreshKey] = useState(0);

  const loadBooking = useCallback(async () => {
    if (!id) {
      setBooking(null);
      setNotFound(true);
      setError(null);
      setLoadFailed(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    setLoadFailed(false);
    setNotFound(false);
    try {
      const data = await dispatch(fetchAdminBookingById(id));
      if (!isGearRentalBooking(data)) {
        setBooking(null);
        setNotFound(true);
        return;
      }
      setBooking(data);
    } catch (err) {
      setBooking(null);
      setLoadFailed(true);
      setError(typeof err === 'string' ? err : err?.message || null);
    } finally {
      setLoading(false);
    }
  }, [dispatch, id]);

  useEffect(() => {
    loadBooking();
  }, [loadBooking]);

  const heading = booking?.id
    ? t('adminBookings.gearDetail.heading', { id: booking.id })
    : t('adminBookings.gearDetail.headingFallback');

  const handleEditSave = (updatedBooking) => {
    setEditModalOpen(false);
    setLinesRefreshKey((k) => k + 1);
    if (updatedBooking) {
      setBooking((prev) => ({ ...prev, ...updatedBooking }));
    }
    loadBooking();
  };

  return (
    <Page title={t('adminBookings.gearDetail.pageTitle', { id: id || '' })}>
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading={heading}
          action={
            <Stack direction="row" spacing={1} alignItems="center">
              {booking ? (
                <IconButton onClick={() => setEditModalOpen(true)} aria-label={t('adminBookings.gearEdit.editLines')}>
                  <Iconify icon="eva:edit-fill" />
                </IconButton>
              ) : null}
              <Button
                variant="outlined"
                onClick={() => navigate(PATH_DASHBOARD.admin.bookingsEquipos)}
              >
                {t('adminBookings.gearDetail.backToList')}
              </Button>
            </Stack>
          }
        />

        {loading ? <GearBookingDetailSkeleton /> : null}

        {!loading && loadFailed ? (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={loadBooking}>
                {t('adminBookings.gearDetail.retry')}
              </Button>
            }
          >
            {error || t('adminBookings.gearDetail.loadError')}
          </Alert>
        ) : null}

        {!loading && !loadFailed && notFound ? (
          <Alert severity="warning">{t('adminBookings.gearDetail.notFound')}</Alert>
        ) : null}

        {!loading && !loadFailed && booking ? (
          <Card sx={{ p: 3 }}>
            <GearBookingDetailContent
              booking={booking}
              open
              linesRefreshKey={linesRefreshKey}
              onEditLine={() => setEditModalOpen(true)}
            />
          </Card>
        ) : null}

        {booking ? (
          <GearBookingEditModal
            open={editModalOpen}
            onClose={() => setEditModalOpen(false)}
            booking={booking}
            onSave={handleEditSave}
          />
        ) : null}

        <Box sx={{ height: 24 }} />
      </Container>
    </Page>
  );
}
