import PropTypes from 'prop-types';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Typography,
  Stack,
  Alert,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Skeleton,
} from '@mui/material';
import axios from 'src/utils/axios';
import { isSkiRentalLine } from 'src/utils/rentalSkiPickupCalculations';
import RentalPickUpCard from './RentalPickUpCard';

/** Parse YYYY-MM-DD as local calendar date (avoids UTC off-by-one). */
function parseBookingYmd(value) {
  if (value == null || value === '') return null;
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  const s = String(value);
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) {
    const y = Number(m[1]);
    const mo = Number(m[2]) - 1;
    const d = Number(m[3]);
    const dt = new Date(y, mo, d);
    return Number.isNaN(dt.getTime()) ? null : dt;
  }
  const dt = new Date(s);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

/** e.g. 2026-05-05 + 2026-05-12 → "05 to 12 may" */
function formatRentalLineDateRange(startRaw, endRaw, emptyValue = '—') {
  const start = parseBookingYmd(startRaw);
  const end = parseBookingYmd(endRaw);
  if (!start && !end) return emptyValue;
  if (!start || !end) {
    const fallback = [startRaw, endRaw].filter(Boolean).join(' → ');
    return fallback || emptyValue;
  }
  const day = (d) => String(d.getDate()).padStart(2, '0');
  const mon = (d) => d.toLocaleDateString('en-GB', { month: 'short' }).toLowerCase();
  if (start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth()) {
    return `${day(start)} to ${day(end)} ${mon(start)}`;
  }
  if (start.getFullYear() === end.getFullYear()) {
    return `${day(start)} ${mon(start)} to ${day(end)} ${mon(end)}`;
  }
  return `${day(start)} ${mon(start)} ${start.getFullYear()} to ${day(end)} ${mon(end)} ${end.getFullYear()}`;
}

function getDeliveryLabel(fulfillment, t) {
  if (fulfillment === 'SHIP_TO_HOTEL_OR_HOME') {
    return t('adminBookings.rental.deliveryShipToHotel');
  }
  if (fulfillment === 'PICKUP_IN_SHOP') {
    return t('adminBookings.rental.deliveryPickupInShop');
  }
  return fulfillment;
}

function getDestinationLabel(destinationType, t) {
  if (destinationType === 'HOTEL_OR_CABIN') {
    return t('adminBookings.rental.destinationHotel');
  }
  if (destinationType === 'HOME_ADDRESS') {
    return t('adminBookings.rental.destinationHome');
  }
  return destinationType;
}

BookingRentalFulfillmentSection.propTypes = {
  booking: PropTypes.object,
  open: PropTypes.bool,
  /** When true (gear admin drawer), fetch rental lines for every open booking. */
  fetchForGearAdmin: PropTypes.bool,
  /** Opens gear rental edit modal (admin equipos). */
  onEditLine: PropTypes.func,
  /** Increment to re-fetch rental lines after an edit. */
  linesRefreshKey: PropTypes.number,
  reservationsBase: PropTypes.string,
};

export default function BookingRentalFulfillmentSection({
  booking,
  open,
  fetchForGearAdmin = false,
  onEditLine,
  linesRefreshKey = 0,
  reservationsBase = '/api/rental/admin/reservations/booking',
}) {
  const { t } = useTranslation();
  const emptyValue = t('adminBookings.drawer.emptyValue');
  const [rentalLines, setRentalLines] = useState([]);
  const [rentalLinesLoading, setRentalLinesLoading] = useState(false);
  const [rentalLinesError, setRentalLinesError] = useState(null);

  useEffect(() => {
    const shouldFetch =
      open &&
      booking?.id &&
      (fetchForGearAdmin || booking?.type === 'GEAR_ONLY' || booking?.includesEquipments);
    if (!shouldFetch) {
      setRentalLines([]);
      setRentalLinesError(null);
      return undefined;
    }
    let cancelled = false;
    setRentalLinesLoading(true);
    setRentalLinesError(null);
    axios
      .get(`${reservationsBase}/${booking.id}`)
      .then((res) => {
        if (!cancelled) {
          setRentalLines(Array.isArray(res.data) ? res.data : []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setRentalLinesError(typeof err === 'string' ? err : err?.message || 'Error');
          setRentalLines([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setRentalLinesLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [open, booking?.id, booking?.type, booking?.includesEquipments, fetchForGearAdmin, linesRefreshKey, reservationsBase]);

  const showSection =
    fetchForGearAdmin ||
    booking?.type === 'GEAR_ONLY' ||
    booking?.includesEquipments ||
    booking?.rentalFulfillment ||
    rentalLines.length > 0;

  if (!showSection) {
    return null;
  }

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
        <Typography variant="subtitle1">
          {t('adminBookings.rental.sectionTitle')}
        </Typography>
        {onEditLine && rentalLines.length > 0 && !rentalLinesLoading && (
          <Button size="small" onClick={onEditLine}>
            {t('adminBookings.gearEdit.editLines')}
          </Button>
        )}
      </Stack>
      {(booking?.rentalFulfillment || booking?.rentalDestinationDetail) && (
        <Stack spacing={1} sx={{ mb: 2 }}>
          {booking?.rentalFulfillment && (
            <Typography variant="body2" color="text.secondary">
              {t('adminBookings.rental.delivery')}{' '}
              <Typography component="span" variant="body2" color="text.primary">
                {getDeliveryLabel(booking.rentalFulfillment, t)}
              </Typography>
            </Typography>
          )}
          {booking?.rentalDestinationType && (
            <Typography variant="body2" color="text.secondary">
              {t('adminBookings.rental.destinationType')}{' '}
              <Typography component="span" variant="body2" color="text.primary">
                {getDestinationLabel(booking.rentalDestinationType, t)}
              </Typography>
            </Typography>
          )}
          {booking?.rentalDestinationDetail && (
            <Typography variant="body2" color="text.secondary">
              {t('adminBookings.rental.addressHotel')}{' '}
              <Typography component="span" variant="body2" color="text.primary">
                {booking.rentalDestinationDetail}
              </Typography>
            </Typography>
          )}
        </Stack>
      )}
      {rentalLinesLoading && (
        <Stack spacing={1} aria-label={t('adminBookings.rental.loadingLines')}>
          <Skeleton animation="wave" variant="text" width="40%" height={28} />
          <Skeleton animation="wave" variant="rounded" height={36} />
          <Skeleton animation="wave" variant="rounded" height={36} />
          <Skeleton animation="wave" variant="rounded" height={36} />
        </Stack>
      )}
      {rentalLinesError && (
        <Alert severity="warning" sx={{ mb: 1 }}>
          {rentalLinesError}
        </Alert>
      )}
      {!rentalLinesLoading && rentalLines.length > 0 && (
        <>
          {rentalLines.some(isSkiRentalLine) && (
            <Stack spacing={1.5} sx={{ mb: 2 }}>
              {rentalLines.filter(isSkiRentalLine).map((line) => (
                <RentalPickUpCard key={`pickup-${line.id}`} line={line} />
              ))}
            </Stack>
          )}
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t('adminBookings.rental.tableItem')}</TableCell>
                  <TableCell>{t('adminBookings.rental.tableDates')}</TableCell>
                  <TableCell>{t('adminBookings.rental.tableParticipant')}</TableCell>
                  <TableCell align="right">{t('adminBookings.rental.tableHeight')}</TableCell>
                  <TableCell align="right">{t('adminBookings.rental.tableWeight')}</TableCell>
                  <TableCell align="right">{t('adminBookings.rental.tableFoot')}</TableCell>
                  <TableCell>{t('adminBookings.rental.tableLevel')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rentalLines.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.itemName || emptyValue}</TableCell>
                    <TableCell>
                      {formatRentalLineDateRange(row.startDate, row.endDate, emptyValue)}
                    </TableCell>
                    <TableCell>
                      {[row.renterFirstName, row.renterLastName].filter(Boolean).join(' ') ||
                        t('adminBookings.rental.holderFallback')}
                    </TableCell>
                    <TableCell align="right">{row.renterHeightCm ?? emptyValue}</TableCell>
                    <TableCell align="right">{row.renterWeightKg ?? emptyValue}</TableCell>
                    <TableCell align="right">{row.renterFootLengthCm ?? emptyValue}</TableCell>
                    <TableCell>{row.renterSkiLevel || emptyValue}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
      {!rentalLinesLoading && !rentalLinesError && rentalLines.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          {t('adminBookings.rental.noLines')}
        </Typography>
      )}
    </Box>
  );
}
