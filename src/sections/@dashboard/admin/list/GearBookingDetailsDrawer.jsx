import PropTypes from 'prop-types';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Drawer, Box, Typography, Divider, Stack, IconButton } from '@mui/material';
import Iconify from '../../../../components/Iconify';
import GearBookingEditModal from './GearBookingEditModal';
import GearBookingDetailContent from './GearBookingDetailContent';

GearBookingDetailsDrawer.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  booking: PropTypes.object,
  refreshBookings: PropTypes.func,
  onBookingUpdated: PropTypes.func,
  readOnly: PropTypes.bool,
};

export default function GearBookingDetailsDrawer({
  open,
  onClose,
  booking,
  refreshBookings,
  onBookingUpdated,
  readOnly = false,
}) {
  const { t } = useTranslation();
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [linesRefreshKey, setLinesRefreshKey] = useState(0);
  const isLessonWithGear = booking?.type && booking.type !== 'GEAR_ONLY';

  const handleEditSave = (updatedBooking) => {
    setEditModalOpen(false);
    setLinesRefreshKey((k) => k + 1);
    if (onBookingUpdated && updatedBooking) {
      onBookingUpdated({ ...booking, ...updatedBooking });
    }
    if (refreshBookings) {
      refreshBookings();
    }
  };

  return (
    <>
      <Drawer
        open={open}
        onClose={onClose}
        anchor="right"
        PaperProps={{
          sx: {
            paddingTop: 'env(safe-area-inset-top)',
            width: { xs: '100%', sm: 600, md: 800 },
            '& .MuiDrawer-paper': {
              width: { xs: '100%', sm: 600, md: 800 },
              boxSizing: 'border-box',
            },
          },
        }}
        BackdropProps={{
          onClick: onClose,
          sx: { backgroundColor: 'rgba(0, 0, 0, 0.5)' },
        }}
      >
        <Box sx={{ p: 3, height: '100%', overflow: 'auto' }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Box>
              <Typography variant="h5">
                {isLessonWithGear
                  ? t('adminBookings.rental.drawerLessonWithGearTitle', { id: booking?.id })
                  : t('adminBookings.rental.drawerGearTitle', { id: booking?.id })}
              </Typography>
              {isLessonWithGear && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {t('adminBookings.rental.lessonBookingCaption', { id: booking?.id })}
                </Typography>
              )}
            </Box>
            <Stack direction="row" spacing={1}>
              {!readOnly && (
                <IconButton onClick={() => setEditModalOpen(true)}>
                  <Iconify icon="eva:edit-fill" />
                </IconButton>
              )}
              <IconButton onClick={onClose}>
                <Iconify icon="eva:close-fill" />
              </IconButton>
            </Stack>
          </Stack>

          <Divider sx={{ my: 2 }} />

          <GearBookingDetailContent
            booking={booking}
            open={open}
            linesRefreshKey={linesRefreshKey}
            onEditLine={() => setEditModalOpen(true)}
            readOnly={readOnly}
          />
        </Box>
      </Drawer>

      {!readOnly && (
        <GearBookingEditModal
          open={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          booking={booking}
          onSave={handleEditSave}
        />
      )}
    </>
  );
}
