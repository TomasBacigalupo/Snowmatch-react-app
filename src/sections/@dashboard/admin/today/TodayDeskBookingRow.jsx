import PropTypes from 'prop-types';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useSnackbar } from 'notistack';
import {
  Box,
  Checkbox,
  FormControlLabel,
  Stack,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Label from '../../../../components/Label';
import { getBookingCustomerLabel } from '../../../../utils/adminBookingParticipants';
import {
  formatBookingSlotLabel,
  formatDateQueryParam,
  getBookingHoursForDay,
} from '../../../../utils/adminTodayBookings';
import { formatDayClock, getSessionEventsForDay } from '../../../../utils/lessonSessions';
import LessonSessionStatus from '../LessonSessionStatus';
import { setBookingInvoiceCreated } from '../../../../redux/slices/admin';
import { formatDeskMoney, getPaymentStatusColor } from './todayDeskUtils';

TodayDeskBookingRow.propTypes = {
  booking: PropTypes.object.isRequired,
  selectedDate: PropTypes.instanceOf(Date),
  isGear: PropTypes.bool,
  showSlot: PropTypes.bool,
  showInvoice: PropTypes.bool,
  onOpenDetails: PropTypes.func,
  onBookingUpdated: PropTypes.func,
  t: PropTypes.func.isRequired,
};

export default function TodayDeskBookingRow({
  booking,
  selectedDate,
  isGear = false,
  showSlot = true,
  showInvoice = true,
  onOpenDetails,
  onBookingUpdated,
  t,
}) {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const [invoiceBusy, setInvoiceBusy] = useState(false);

  const paymentStatus = booking?.paymentStatus || 'PENDING';
  const customerLabel = getBookingCustomerLabel(booking);
  const priceLabel = formatDeskMoney(booking?.price, booking?.currency || 'ARS');
  const hoursLabel = isGear
    ? null
    : getBookingHoursForDay(booking, selectedDate, t);
  const dayKey = formatDateQueryParam(selectedDate);
  const clockLabel = isGear ? '' : formatDayClock(booking, dayKey);
  const slotLabel =
    clockLabel || (!isGear && showSlot ? formatBookingSlotLabel(booking, selectedDate, t) : null);
  const sessionEvents = isGear ? [] : getSessionEventsForDay(booking, dayKey);
  const stateLabel = isGear ? booking?.state || '—' : null;

  const handleInvoiceChange = async (event) => {
    event.stopPropagation();
    const checked = event.target.checked;
    if (!booking?.id || invoiceBusy) return;
    setInvoiceBusy(true);
    try {
      await dispatch(setBookingInvoiceCreated(booking.id, checked));
      onBookingUpdated?.({ ...booking, invoiceCreated: checked });
      enqueueSnackbar(
        t(
          checked
            ? 'adminBookings.drawer.invoiceMarkedCreated'
            : 'adminBookings.drawer.invoiceMarkedPending'
        ),
        { variant: 'success' }
      );
    } catch {
      enqueueSnackbar(t('adminBookings.drawer.invoiceUpdateError'), { variant: 'error' });
    } finally {
      setInvoiceBusy(false);
    }
  };

  return (
    <Box
      onClick={() => onOpenDetails?.(booking.id)}
      sx={{
        px: 1.5,
        py: 1.25,
        borderRadius: 1,
        cursor: 'pointer',
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        '&:hover': {
          bgcolor: theme.palette.mode === 'light' ? 'grey.50' : 'action.hover',
          borderColor: 'primary.light',
        },
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        alignItems={{ xs: 'stretch', sm: 'center' }}
        justifyContent="space-between"
      >
        <Stack spacing={0.25} sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            {slotLabel && (
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                {slotLabel}
              </Typography>
            )}
            <Typography variant="subtitle2" noWrap>
              {customerLabel}
            </Typography>
            {stateLabel && (
              <Label
                variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'}
                color={
                  (stateLabel === 'DECLINED' && 'error') ||
                  (stateLabel === 'PENDING' && 'warning') ||
                  'success'
                }
              >
                {stateLabel}
              </Label>
            )}
          </Stack>
          <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
            {hoursLabel && (
              <Typography variant="caption" color="text.secondary">
                {hoursLabel}
              </Typography>
            )}
            <Typography variant="caption" color="primary.main" sx={{ fontWeight: 600 }}>
              {priceLabel}
            </Typography>
            {booking?.internalComment && (
              <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 180 }}>
                {booking.internalComment}
              </Typography>
            )}
          </Stack>
          {sessionEvents.map((event) => (
            <LessonSessionStatus key={event.id} event={event} sx={{ pt: 0.5 }} />
          ))}
        </Stack>

        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          justifyContent={{ xs: 'space-between', sm: 'flex-end' }}
          onClick={(event) => event.stopPropagation()}
          sx={{ flexShrink: 0 }}
        >
          <Label
            variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'}
            color={getPaymentStatusColor(paymentStatus)}
          >
            {t(`adminBookings.enums.paymentStatus.${paymentStatus}`, {
              defaultValue: paymentStatus,
            })}
          </Label>

          {showInvoice && (
            <FormControlLabel
              control={
                <Checkbox
                  size="small"
                  checked={!!booking?.invoiceCreated}
                  disabled={invoiceBusy}
                  onChange={handleInvoiceChange}
                />
              }
              label={
                <Typography variant="caption" color="text.secondary">
                  {t('adminToday.desk.invoice')}
                </Typography>
              }
              sx={{ m: 0, mr: 0 }}
            />
          )}
        </Stack>
      </Stack>
    </Box>
  );
}
