import PropTypes from 'prop-types';
import {
  Button,
  Card,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import Iconify from '../../../../components/Iconify';
import TodayDeskBookingRow from './TodayDeskBookingRow';

TodayGearSection.propTypes = {
  loading: PropTypes.bool,
  bookings: PropTypes.array,
  dayLabel: PropTypes.string,
  emptyMessage: PropTypes.string,
  onOpenDetails: PropTypes.func,
  onBookingUpdated: PropTypes.func,
  onCreateBooking: PropTypes.func,
  createButtonLabel: PropTypes.string,
  t: PropTypes.func.isRequired,
};

export default function TodayGearSection({
  loading,
  bookings,
  dayLabel,
  emptyMessage,
  onOpenDetails,
  onBookingUpdated,
  onCreateBooking,
  createButtonLabel,
  t,
}) {
  return (
    <Card sx={{ mt: 3, p: 2.5 }}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
        flexWrap="wrap"
        useFlexGap
        sx={{ mb: 2 }}
      >
        <Typography variant="h6">
          {t('adminToday.gearSection', { day: dayLabel })}
        </Typography>
        {createButtonLabel && onCreateBooking && (
          <Button
            variant="contained"
            size="small"
            startIcon={<Iconify icon="eva:plus-fill" />}
            onClick={onCreateBooking}
          >
            {createButtonLabel}
          </Button>
        )}
      </Stack>

      {loading ? (
        <Stack spacing={1}>
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={`gear-skel-${index}`} variant="rounded" height={64} />
          ))}
        </Stack>
      ) : (bookings?.length || 0) === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {emptyMessage}
        </Typography>
      ) : (
        <Stack spacing={1}>
          {bookings.map((booking) => (
            <TodayDeskBookingRow
              key={booking.id}
              booking={booking}
              isGear
              showSlot={false}
              onOpenDetails={onOpenDetails}
              onBookingUpdated={onBookingUpdated}
              t={t}
            />
          ))}
        </Stack>
      )}
    </Card>
  );
}
