import PropTypes from 'prop-types';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Skeleton,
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
import { LoadingButton } from '@mui/lab';
import Label from '../../../../components/Label';
import { createMultiBookingPayout } from '../../../../redux/slices/admin';
import { formatAdminBookingResortLabel } from '../../../../utils/adminBookingResortOptions';
import { fDate } from '../../../../utils/formatTime';
import {
  bookingPayoutAmount,
  buildTeacherPayoutItems,
  formatTeacherName,
  inferredHourPrices,
} from '../../../../utils/adminPayoutBoard';
import { hasHourPricesConfigured } from '../../../../utils/teacherPayoutAmount';
import { formatPayBandLabel } from '../../../../utils/teacherPayBands';

const ALLOWED_RECEIPT_TYPES = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
const BOOKING_TABLE_COL_COUNT = 10;

function formatArs(amount) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
  }).format(amount || 0);
}

function clientPaymentColor(paymentStatus) {
  if (paymentStatus === 'PENDING') return 'warning';
  if (paymentStatus === 'UNPAID') return 'error';
  if (paymentStatus === 'PAID') return 'success';
  if (typeof paymentStatus === 'string' && paymentStatus.startsWith('PAID_')) return 'info';
  return 'warning';
}

function bookingDateLabel(booking) {
  const start = booking?.eventList?.[0]?.start;
  return start ? fDate(start) : '—';
}

TeacherPayoutPanel.propTypes = {
  detail: PropTypes.object,
  loading: PropTypes.bool,
  error: PropTypes.string,
  onRefresh: PropTypes.func,
  onOpenBooking: PropTypes.func,
  onOpenFullScreen: PropTypes.func,
  showFullScreenButton: PropTypes.bool,
};

export default function TeacherPayoutPanel({
  detail,
  loading,
  error,
  onRefresh,
  onOpenBooking,
  onOpenFullScreen,
  showFullScreenButton = true,
}) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const [selectedBookingIds, setSelectedBookingIds] = useState([]);
  const [assignedHourPrice, setAssignedHourPrice] = useState('');
  const [referredHourPrice, setReferredHourPrice] = useState('');
  const [note, setNote] = useState('');
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  const bookings = useMemo(() => detail?.bookings || [], [detail]);
  const unpaidBookings = useMemo(
    () => bookings.filter((booking) => !booking.payoutDone),
    [bookings]
  );
  const hourPrices = useMemo(
    () => ({ assigned: assignedHourPrice, referred: referredHourPrice }),
    [assignedHourPrice, referredHourPrice]
  );
  const payoutsToCreate = useMemo(
    () => buildTeacherPayoutItems(bookings, selectedBookingIds, hourPrices),
    [bookings, selectedBookingIds, hourPrices]
  );

  useEffect(() => {
    const prices = inferredHourPrices(detail);
    setSelectedBookingIds([]);
    setAssignedHourPrice(prices.assigned);
    setReferredHourPrice(prices.referred);
    setNote('');
    setFile(null);
    setFormError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [detail]);

  const toggleBooking = (bookingId) => {
    setSelectedBookingIds((prev) =>
      prev.includes(bookingId) ? prev.filter((id) => id !== bookingId) : [...prev, bookingId]
    );
  };

  const toggleAllUnpaid = () => {
    if (selectedBookingIds.length === unpaidBookings.length) {
      setSelectedBookingIds([]);
      return;
    }
    setSelectedBookingIds(unpaidBookings.map((booking) => booking.id));
  };

  const handleFileChange = (event) => {
    const uploadFile = event.target.files?.[0];
    if (!uploadFile) {
      setFile(null);
      return;
    }
    if (!ALLOWED_RECEIPT_TYPES.includes(uploadFile.type)) {
      setFormError(t('adminPayouts.invalidFileType'));
      event.target.value = '';
      return;
    }
    setFile(uploadFile);
    setFormError(null);
  };

  const handleSubmit = async () => {
    if (!detail?.teacher?.id) return;
    if (!selectedBookingIds.length) {
      setFormError(t('adminPayouts.selectBookings'));
      return;
    }
    if (!payoutsToCreate.length) {
      setFormError(
        hasHourPricesConfigured(hourPrices)
          ? t('adminPayouts.noPayoutsToCreate')
          : t('adminPayouts.setHourPrices')
      );
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      await dispatch(
        createMultiBookingPayout({
          teacherId: detail.teacher.id,
          payouts: payoutsToCreate,
          note: note.trim() || null,
          file,
        })
      );
      setSelectedBookingIds([]);
      setNote('');
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      onRefresh?.();
    } catch (err) {
      setFormError(err?.message || t('adminPayouts.error'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Stack spacing={2} sx={{ p: 2.5 }}>
        <Skeleton variant="text" width="50%" height={32} />
        <Skeleton variant="rounded" height={88} />
        <Skeleton variant="rounded" height={240} />
      </Stack>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 2.5 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (!detail?.teacher) {
    return (
      <Box sx={{ p: 2.5 }}>
        <Typography variant="body2" color="text.secondary">
          {t('adminPayouts.selectTeacherFromList')}
        </Typography>
      </Box>
    );
  }

  const summary = detail.summary || {};

  return (
    <Stack spacing={2.5} sx={{ p: 2.5, overflow: 'auto', flex: 1 }}>
      <Stack direction="row" spacing={1} alignItems="flex-start" justifyContent="space-between">
        <Box>
          <Typography variant="h6">{formatTeacherName(detail.teacher)}</Typography>
          <Typography variant="body2" color="text.secondary">
            {detail.teacher.email || '—'}
          </Typography>
        </Box>
        {showFullScreenButton && onOpenFullScreen ? (
          <Button size="small" variant="outlined" onClick={onOpenFullScreen}>
            {t('adminPayouts.openFullScreen')}
          </Button>
        ) : null}
      </Stack>

      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        <Chip size="small" label={`${t('adminPayouts.colUnpaid')}: ${formatArs(summary.unpaidAmount)}`} />
        <Chip size="small" color="success" label={`${t('adminPayouts.colPaid')}: ${formatArs(summary.paidAmount)}`} />
        <Chip size="small" label={`${t('adminPayouts.colBilled')}: ${formatArs(summary.billedAmount)}`} />
        <Chip
          size="small"
          color="warning"
          label={`${t('adminPayouts.colPendingBill')}: ${formatArs(summary.pendingBillAmount)}`}
        />
      </Stack>

      <Box
        sx={{
          p: 2,
          borderRadius: 1,
          bgcolor: 'background.neutral',
          border: (theme) => `1px solid ${theme.palette.divider}`,
        }}
      >
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          {t('adminPayouts.payoutDetailsTitle')}
        </Typography>
        {(detail.payoutDetails || []).length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            {t('adminPayouts.payoutDetailsEmpty')}
          </Typography>
        ) : (
          <Stack spacing={1}>
            {detail.payoutDetails.map((item) => (
              <Stack key={item.id} spacing={0.25}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="body2" fontWeight={600}>
                    {item.bankName || t('adminPayouts.payoutDetailsBankAccount')}
                  </Typography>
                  {item.isDefault ? (
                    <Chip size="small" variant="outlined" label={t('adminPayouts.payoutDetailsDefault')} />
                  ) : null}
                </Stack>
                <Typography variant="body2" color="text.secondary">
                  {t('adminPayouts.payoutDetailsAlias')}: {item.alias || '—'}
                </Typography>
              </Stack>
            ))}
          </Stack>
        )}
      </Box>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
          label={t('adminPayouts.assignedHourPriceLabel')}
          type="number"
          size="small"
          value={assignedHourPrice}
          onChange={(e) => setAssignedHourPrice(e.target.value)}
          fullWidth
        />
        <TextField
          label={t('adminPayouts.referredHourPriceLabel')}
          type="number"
          size="small"
          value={referredHourPrice}
          onChange={(e) => setReferredHourPrice(e.target.value)}
          fullWidth
        />
      </Stack>
      <Typography variant="caption" color="text.secondary">
        {t('adminPayouts.hourPriceHelper')}
      </Typography>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        <Chip
          size="small"
          variant="outlined"
          label={t('adminPayouts.seasonHoursChip', { hours: detail.seasonHours ?? 0 })}
        />
        <Chip
          size="small"
          variant="outlined"
          label={t('adminPayouts.resortYearsChip', { years: detail.resortYears ?? 0 })}
        />
        <Chip
          size="small"
          variant="outlined"
          label={t('adminPayouts.hourBandChip', {
            band: formatPayBandLabel(detail.hourBand, t('adminTeacherPayRates.hoursUnit')),
          })}
        />
        <Chip
          size="small"
          variant="outlined"
          label={t('adminPayouts.yearBandChip', {
            band: formatPayBandLabel(detail.yearBand, t('adminTeacherPayRates.yearsUnit')),
          })}
        />
      </Stack>

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={
                    selectedBookingIds.length > 0 && selectedBookingIds.length < unpaidBookings.length
                  }
                  checked={unpaidBookings.length > 0 && selectedBookingIds.length === unpaidBookings.length}
                  onChange={toggleAllUnpaid}
                  disabled={!unpaidBookings.length}
                />
              </TableCell>
              <TableCell>{t('adminPayouts.colId')}</TableCell>
              <TableCell>{t('adminPayouts.colDate')}</TableCell>
              <TableCell>{t('adminPayouts.colResort')}</TableCell>
              <TableCell>{t('adminPayouts.colType')}</TableCell>
              <TableCell align="right">{t('adminPayouts.colHours')}</TableCell>
              <TableCell align="right">{t('adminPayouts.colOwed')}</TableCell>
              <TableCell>{t('adminPayouts.colPaymentStatus')}</TableCell>
              <TableCell>{t('adminPayouts.colStatus')}</TableCell>
              <TableCell>{t('adminPayouts.colInvoice')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {bookings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={BOOKING_TABLE_COL_COUNT}>
                  <Typography variant="body2" color="text.secondary">
                    {t('adminPayouts.noBookings')}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              bookings.map((booking) => {
                const owed = bookingPayoutAmount(booking, hourPrices) || booking.owedAmount;
                const paymentStatus = booking.paymentStatus || 'PENDING';
                return (
                  <TableRow
                    key={booking.id}
                    hover
                    sx={{
                      cursor: 'pointer',
                      ...(booking.payoutDone && { bgcolor: 'rgba(129, 199, 132, 0.18)' }),
                    }}
                    onClick={() => onOpenBooking?.(booking)}
                  >
                    <TableCell padding="checkbox" onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        checked={selectedBookingIds.includes(booking.id)}
                        disabled={Boolean(booking.payoutDone)}
                        onChange={() => toggleBooking(booking.id)}
                      />
                    </TableCell>
                    <TableCell>{booking.id}</TableCell>
                    <TableCell>{bookingDateLabel(booking)}</TableCell>
                    <TableCell>{formatAdminBookingResortLabel(booking.resort, t)}</TableCell>
                    <TableCell>{booking.type || '—'}</TableCell>
                    <TableCell align="right">
                      {booking.hours ? `${Math.round(booking.hours * 10) / 10}h` : '—'}
                    </TableCell>
                    <TableCell align="right">
                      {booking.payoutDone
                        ? formatArs(booking.payoutAmount)
                        : formatArs(owed)}
                    </TableCell>
                    <TableCell>
                      <Label color={clientPaymentColor(paymentStatus)}>
                        {t(`adminBookings.enums.paymentStatus.${paymentStatus}`, {
                          defaultValue: paymentStatus,
                        })}
                      </Label>
                    </TableCell>
                    <TableCell>
                      <Label color={booking.payoutDone ? 'success' : 'warning'}>
                        {booking.payoutDone ? t('adminPayouts.statusPaid') : t('adminPayouts.statusPending')}
                      </Label>
                    </TableCell>
                    <TableCell>
                      <Label color={booking.invoiceReady ? 'success' : 'warning'}>
                        {booking.invoiceReady
                          ? t('adminPayouts.invoiceReady')
                          : t('adminPayouts.invoicePending')}
                      </Label>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {formError ? <Alert severity="error">{formError}</Alert> : null}

      <TextField
        label={t('adminPayouts.noteLabel')}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        fullWidth
        multiline
        minRows={2}
      />

      <Stack direction="row" spacing={2} alignItems="center">
        <Button variant="outlined" component="label">
          {t('adminPayouts.uploadReceipt')}
          <input
            ref={fileInputRef}
            hidden
            type="file"
            accept=".jpg,.jpeg,.png,.pdf"
            onChange={handleFileChange}
          />
        </Button>
        <Typography variant="body2" color="text.secondary">
          {file ? file.name : t('adminPayouts.receiptOptional')}
        </Typography>
      </Stack>

      <LoadingButton
        variant="contained"
        loading={submitting}
        onClick={handleSubmit}
        disabled={!payoutsToCreate.length}
      >
        {t('adminPayouts.submit')}
      </LoadingButton>
    </Stack>
  );
}
