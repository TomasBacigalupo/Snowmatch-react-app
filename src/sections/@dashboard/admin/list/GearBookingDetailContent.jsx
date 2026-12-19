import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { useSnackbar } from 'notistack';
import { Box, Typography, Stack, Button, Card, CardContent } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Iconify from '../../../../components/Iconify';
import Label from '../../../../components/Label';
import BookingRentalFulfillmentSection from './BookingRentalFulfillmentSection';
import { formatAdminBookingResortLabel } from 'src/utils/adminBookingResortOptions';

const GEAR_DETAILS_LINK_BASE = 'https://snowmatch.pro/es/gear-details';

GearBookingDetailContent.propTypes = {
  booking: PropTypes.object,
  open: PropTypes.bool,
  linesRefreshKey: PropTypes.number,
  onEditLine: PropTypes.func,
  readOnly: PropTypes.bool,
};

export default function GearBookingDetailContent({
  booking,
  open = true,
  linesRefreshKey = 0,
  onEditLine,
  readOnly = false,
}) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const clientName =
    [booking?.student?.name, booking?.student?.lastname].filter(Boolean).join(' ').trim() ||
    [booking?.name, booking?.lastname].filter(Boolean).join(' ').trim() ||
    '';
  const countryCode = booking?.student?.countryCode ?? booking?.countryCode ?? '';
  const rawPhone = booking?.student?.cellphone ?? booking?.cellphone ?? '';
  const phoneDisplay = rawPhone ? `${countryCode ? `${countryCode} ` : ''}${rawPhone}`.trim() : '';

  const gearDetailsLink = booking?.id ? `${GEAR_DETAILS_LINK_BASE}/${booking.id}` : '';

  const openWhatsApp = () => {
    if (!rawPhone) return;
    const waNumber = `${countryCode}${rawPhone}`.replace(/\D/g, '');
    if (!waNumber) return;
    const message = `Hola ${clientName || 'cliente'}, te contacto desde SnowMatch sobre la reserva #${booking?.id}`;
    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const copyGearDetailsLink = async () => {
    if (!gearDetailsLink) return;
    try {
      await navigator.clipboard.writeText(gearDetailsLink);
      enqueueSnackbar(t('adminBookings.rental.copyGearDetailsLinkSuccess'), { variant: 'success' });
    } catch {
      enqueueSnackbar(t('adminBookings.rental.copyGearDetailsLinkError'), { variant: 'error' });
    }
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(price);

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        alignItems={{ xs: 'stretch', sm: 'center' }}
        justifyContent="space-between"
      >
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Label
            variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'}
            color={
              (booking?.state === 'DECLINED' && 'error') ||
              (booking?.state === 'PENDING' && 'warning') ||
              'success'
            }
            sx={{ px: 2, py: 1 }}
          >
            {booking?.state}
          </Label>
          <Label
            variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'}
            color={
              (booking?.paymentStatus === 'PENDING' && 'warning') ||
              (booking?.paymentStatus === 'PAID' && 'success') ||
              'error'
            }
            sx={{ px: 2, py: 1 }}
          >
            {booking?.paymentStatus || 'PENDING'}
          </Label>
        </Stack>
        <Button
          size="small"
          variant="outlined"
          startIcon={<Iconify icon="eva:copy-fill" />}
          onClick={copyGearDetailsLink}
          disabled={!booking?.id}
        >
          {t('adminBookings.rental.copyGearDetailsLink')}
        </Button>
      </Stack>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        alignItems={{ xs: 'flex-start', sm: 'stretch' }}
        useFlexGap
        sx={{ flexWrap: 'wrap' }}
      >
        <Card
          variant="outlined"
          sx={{
            borderRadius: 2,
            maxWidth: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignSelf: { xs: 'flex-start', sm: 'stretch' },
          }}
        >
          <CardContent
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              '&:last-child': { pb: 2 },
            }}
          >
            <Stack spacing={1.5} sx={{ flex: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                {clientName || '—'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {phoneDisplay || t('adminBookings.rental.noPhone')}
              </Typography>
              <Button
                fullWidth
                size="medium"
                variant="contained"
                color="success"
                startIcon={<Iconify icon="logos:whatsapp-icon" />}
                onClick={openWhatsApp}
                disabled={!rawPhone}
                sx={{ mt: 'auto' }}
              >
                WhatsApp
              </Button>
            </Stack>
          </CardContent>
        </Card>

        <Card
          variant="outlined"
          sx={{
            borderRadius: 2,
            maxWidth: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignSelf: { xs: 'flex-start', sm: 'stretch' },
          }}
        >
          <CardContent
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              '&:last-child': { pb: 2 },
            }}
          >
            <Stack spacing={1.5} sx={{ flex: 1 }}>
              <Box>
                <Typography variant="body1">
                  {formatAdminBookingResortLabel(booking?.resort)}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body1" color="primary.main" sx={{ fontWeight: 600 }}>
                  {formatPrice(booking?.price)}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>
                  {t('adminBookings.rental.paymentMethod')}
                </Typography>
                <Label
                  variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'}
                  color={
                    (booking?.bookingPaymentMethod === 'CASH' && 'default') ||
                    (booking?.bookingPaymentMethod === 'TRANSFER' && 'info') ||
                    (booking?.bookingPaymentMethod === 'WIRE_TRANSFER' && 'info') ||
                    (booking?.bookingPaymentMethod === 'DEBIT_CARD' && 'secondary') ||
                    (booking?.bookingPaymentMethod === 'CREDIT_CARD' && 'primary') ||
                    'default'
                  }
                  sx={{ px: 2, py: 0.75 }}
                >
                  {booking?.bookingPaymentMethod || t('adminBookings.rental.paymentPending')}
                </Label>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Stack>

      <BookingRentalFulfillmentSection
        booking={booking}
        open={open}
        fetchForGearAdmin
        linesRefreshKey={linesRefreshKey}
        onEditLine={readOnly ? undefined : onEditLine}
        reservationsBase={
          readOnly
            ? '/api/agency-admin/rental/reservations/booking'
            : '/api/rental/admin/reservations/booking'
        }
      />
    </Stack>
  );
}
