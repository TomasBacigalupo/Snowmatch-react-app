import PropTypes from 'prop-types';
import {
  Box,
  Button,
  Card,
  Chip,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Iconify from '../../../../components/Iconify';
import {
  groupLessonsByTeacherForDesk,
  splitDeskGroupsBySlot,
} from '../../../../utils/adminTodayBookings';
import TodayDeskBookingRow from './TodayDeskBookingRow';

TodayScheduleBoard.propTypes = {
  loading: PropTypes.bool,
  bookings: PropTypes.array,
  selectedDate: PropTypes.instanceOf(Date),
  dayLabel: PropTypes.string,
  emptyMessage: PropTypes.string,
  onOpenDetails: PropTypes.func,
  onBookingUpdated: PropTypes.func,
  showInvoice: PropTypes.bool,
  onCreateBooking: PropTypes.func,
  createButtonLabel: PropTypes.string,
  t: PropTypes.func.isRequired,
};

function TeacherBlock({
  group,
  selectedDate,
  onOpenDetails,
  onBookingUpdated,
  showInvoice,
  t,
}) {
  const theme = useTheme();
  const bookings = group.slotBookings || group.bookings || [];

  return (
    <Box
      sx={{
        mb: 2,
        p: 1.5,
        borderRadius: 1.5,
        bgcolor: theme.palette.mode === 'light' ? 'grey.100' : 'grey.800',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        flexWrap="wrap"
        useFlexGap
        sx={{ mb: 1.25 }}
      >
        <Typography variant="subtitle2">{group.teacherName}</Typography>
        <Chip
          size="small"
          label={t('adminToday.teacherBookingsCount', { count: bookings.length })}
        />
        {group.showGapBadge && group.halfDayGap === 'AFTERNOON' && (
          <Chip
            size="small"
            color="warning"
            variant="outlined"
            label={t('adminToday.desk.afternoonFree')}
          />
        )}
        {group.showGapBadge && group.halfDayGap === 'MORNING' && (
          <Chip
            size="small"
            color="warning"
            variant="outlined"
            label={t('adminToday.desk.morningFree')}
          />
        )}
      </Stack>

      <Stack spacing={1}>
        {bookings.map((booking) => (
          <TodayDeskBookingRow
            key={booking.id}
            booking={booking}
            selectedDate={selectedDate}
            showSlot={false}
            showInvoice={showInvoice}
            onOpenDetails={onOpenDetails}
            onBookingUpdated={onBookingUpdated}
            t={t}
          />
        ))}
      </Stack>
    </Box>
  );
}

TeacherBlock.propTypes = {
  group: PropTypes.object.isRequired,
  selectedDate: PropTypes.instanceOf(Date),
  onOpenDetails: PropTypes.func,
  onBookingUpdated: PropTypes.func,
  showInvoice: PropTypes.bool,
  t: PropTypes.func.isRequired,
};

function SlotColumn({ title, groups, loading, selectedDate, onOpenDetails, onBookingUpdated, showInvoice, emptyLabel, t }) {
  return (
    <Box sx={{ minWidth: 0, flex: 1 }}>
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ display: 'block', mb: 1.5, letterSpacing: 0.8 }}
      >
        {title}
      </Typography>

      {loading ? (
        <Stack spacing={1.5}>
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={`slot-skel-${index}`} variant="rounded" height={110} />
          ))}
        </Stack>
      ) : groups.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {emptyLabel}
        </Typography>
      ) : (
        groups.map((group) => (
          <TeacherBlock
            key={`${title}-${group.teacherKey}`}
            group={group}
            selectedDate={selectedDate}
            onOpenDetails={onOpenDetails}
            onBookingUpdated={onBookingUpdated}
            showInvoice={showInvoice}
            t={t}
          />
        ))
      )}
    </Box>
  );
}

SlotColumn.propTypes = {
  title: PropTypes.string.isRequired,
  groups: PropTypes.array.isRequired,
  loading: PropTypes.bool,
  selectedDate: PropTypes.instanceOf(Date),
  onOpenDetails: PropTypes.func,
  onBookingUpdated: PropTypes.func,
  showInvoice: PropTypes.bool,
  emptyLabel: PropTypes.string,
  t: PropTypes.func.isRequired,
};

export default function TodayScheduleBoard({
  loading,
  bookings,
  selectedDate,
  dayLabel,
  emptyMessage,
  onOpenDetails,
  onBookingUpdated,
  onCreateBooking,
  createButtonLabel,
  showInvoice = true,
  t,
}) {
  const teacherGroups = groupLessonsByTeacherForDesk(
    bookings,
    selectedDate,
    t('adminBookings.intent.unassigned')
  );
  const { morning, afternoon } = splitDeskGroupsBySlot(teacherGroups);
  const isEmpty = !loading && (bookings?.length || 0) === 0;

  return (
    <Card sx={{ p: 2.5, height: '100%' }}>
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
          {t('adminToday.lessonsSection', { day: dayLabel })}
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

      {isEmpty ? (
        <Typography variant="body2" color="text.secondary">
          {emptyMessage}
        </Typography>
      ) : (
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={3}
          alignItems="flex-start"
        >
          <SlotColumn
            title={t('adminToday.desk.morning')}
            groups={morning}
            loading={loading}
            selectedDate={selectedDate}
            onOpenDetails={onOpenDetails}
            onBookingUpdated={onBookingUpdated}
            showInvoice={showInvoice}
            emptyLabel={t('adminToday.desk.morningEmpty')}
            t={t}
          />
          <SlotColumn
            title={t('adminToday.desk.afternoon')}
            groups={afternoon}
            loading={loading}
            selectedDate={selectedDate}
            onOpenDetails={onOpenDetails}
            onBookingUpdated={onBookingUpdated}
            showInvoice={showInvoice}
            emptyLabel={t('adminToday.desk.afternoonEmpty')}
            t={t}
          />
        </Stack>
      )}
    </Card>
  );
}
