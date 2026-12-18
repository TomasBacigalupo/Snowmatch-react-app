import { useCallback, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import {
  Avatar,
  Box,
  Card,
  Divider,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { useSelector } from '../../../redux/store';
import useAuth from '../../../hooks/useAuth';
import Scrollbar from '../../../components/Scrollbar';
import Label from '../../../components/Label';
import AdminBookingTableCard from './list/AdminBookingTableCard';
import BookingDetailsDrawer from './list/BookingDetailsDrawer';
import GearBookingDetailsDrawer from './list/GearBookingDetailsDrawer';
import AdminUserChatTeacherDetails from './AdminUserChatTeacherDetails';
import {
  fetchBookingsBetweenParticipants,
  resolveTeacherStudentParticipants,
} from '../../../utils/adminUserChatBookings';
import {
  participantAvatarSrc,
  participantDisplayName,
  participantRoleKey,
} from '../../../utils/adminUserChats';

// ----------------------------------------------------------------------

AdminUserChatBookingsPanel.propTypes = {
  conversationId: PropTypes.string,
  embedded: PropTypes.bool,
  teacherDetailsOpen: PropTypes.bool,
  onOpenTeacherDetails: PropTypes.func,
};

function ParticipantRow({ participant, fallbackRole }) {
  const { t } = useTranslation();
  const roleKey = participantRoleKey(participant?.role || fallbackRole);
  return (
    <Stack direction="row" spacing={1.25} alignItems="center">
      <Avatar
        alt={participantDisplayName(participant)}
        src={participantAvatarSrc(participant)}
        sx={{ width: 36, height: 36 }}
      />
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="subtitle2" noWrap>
          {participantDisplayName(participant)}
        </Typography>
        <Label
          color={roleKey === 'instructor' ? 'info' : roleKey === 'student' ? 'success' : 'default'}
          sx={{ height: 18, fontSize: 10, mt: 0.25 }}
        >
          {t(`adminUserChats.roles.${roleKey}`)}
        </Label>
      </Box>
    </Stack>
  );
}

ParticipantRow.propTypes = {
  participant: PropTypes.object,
  fallbackRole: PropTypes.string,
};

export default function AdminUserChatBookingsPanel({
  conversationId,
  embedded = false,
  teacherDetailsOpen = false,
  onOpenTeacherDetails,
}) {
  const { t } = useTranslation();
  const { isResortAdmin } = useAuth();
  const participants = useSelector((state) => state.chat.participants);
  const chatLoading = useSelector((state) => state.chat.isLoading);

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const { teacher, student } = resolveTeacherStudentParticipants(participants);
  const participantIds = useMemo(
    () => participants.map((p) => p.id).filter(Boolean),
    [participants]
  );

  const loadBookings = useCallback(async () => {
    if (participantIds.length < 2) {
      setBookings([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const rows = await fetchBookingsBetweenParticipants(participantIds, {
        resortAdmin: isResortAdmin,
        participants,
      });
      setBookings(rows);
    } catch (error) {
      console.error(error);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, [isResortAdmin, participantIds, participants]);

  useEffect(() => {
    loadBookings();
  }, [conversationId, loadBookings]);

  const handleBookingClick = (booking) => {
    setSelectedBooking(booking);
    setDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
    setSelectedBooking(null);
  };

  const isGearBooking = selectedBooking?.type === 'GEAR_ONLY';
  const Wrapper = embedded ? Box : Card;

  return (
    <>
      <Wrapper sx={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <Box sx={{ px: 2.5, py: 2 }}>
          <Typography variant="subtitle1">{t('adminUserChats.bookings.title')}</Typography>
        </Box>

        <Divider />

        <Box sx={{ flexGrow: 1, minHeight: 0 }}>
          <Scrollbar sx={{ height: '100%', maxHeight: embedded ? '100%' : { xs: 280, md: 'calc(100dvh - 280px)' } }}>
            <Box sx={{ p: 2 }}>
              {participantIds.length >= 2 && (
                <Stack spacing={1.5} sx={{ mb: 2 }}>
                  <AdminUserChatTeacherDetails
                    teacher={teacher}
                    selected={teacherDetailsOpen}
                    onOpenDetails={onOpenTeacherDetails}
                  />
                  <ParticipantRow participant={student} fallbackRole="STUDENT" />
                </Stack>
              )}

              {loading && (
                <Stack spacing={1.5} data-testid="admin-chat-bookings-skeleton">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <Skeleton key={index} variant="rounded" height={120} />
                  ))}
                </Stack>
              )}

              {!loading && participantIds.length < 2 && chatLoading && (
                <Stack spacing={1.5}>
                  {Array.from({ length: 3 }).map((_, index) => (
                    <Skeleton key={index} variant="rounded" height={120} />
                  ))}
                </Stack>
              )}

              {!loading && participantIds.length < 2 && !chatLoading && (
                <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
                  {t('adminUserChats.bookings.participantsLoading')}
                </Typography>
              )}

              {!loading && participantIds.length >= 2 && bookings.length === 0 && (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ py: 2, textAlign: 'center' }}
                  data-testid="admin-chat-bookings-empty"
                >
                  {t('adminUserChats.bookings.empty')}
                </Typography>
              )}

              {!loading &&
                bookings.map((booking) => (
                  <Box
                    key={booking.id}
                    data-testid="admin-chat-booking-card"
                    onClick={() => handleBookingClick(booking)}
                    sx={{ cursor: 'pointer', '&:hover': { opacity: 0.92 } }}
                  >
                    <AdminBookingTableCard row={booking} compact />
                  </Box>
                ))}
            </Box>
          </Scrollbar>
        </Box>
      </Wrapper>

      {selectedBooking &&
        (isGearBooking ? (
          <GearBookingDetailsDrawer
            open={drawerOpen}
            onClose={handleDrawerClose}
            booking={selectedBooking}
            refreshBookings={loadBookings}
          />
        ) : (
          <BookingDetailsDrawer
            open={drawerOpen}
            onClose={handleDrawerClose}
            booking={selectedBooking}
            refreshBookings={loadBookings}
          />
        ))}
    </>
  );
}
