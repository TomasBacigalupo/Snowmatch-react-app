import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Drawer, IconButton, Stack, Typography } from '@mui/material';
import Iconify from '../../../../components/Iconify';
import TeacherPayoutPanel from './TeacherPayoutPanel';

TeacherPayoutDrawer.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  detail: PropTypes.object,
  loading: PropTypes.bool,
  error: PropTypes.string,
  onRefresh: PropTypes.func,
  onOpenBooking: PropTypes.func,
  onOpenFullScreen: PropTypes.func,
};

export default function TeacherPayoutDrawer({
  open,
  onClose,
  detail,
  loading,
  error,
  onRefresh,
  onOpenBooking,
  onOpenFullScreen,
}) {
  const { t } = useTranslation();
  return (
    <Drawer
      open={open}
      onClose={onClose}
      anchor="right"
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 720, md: 880 },
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        },
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 2, py: 1.5, borderBottom: (theme) => `1px solid ${theme.palette.divider}` }}
      >
        <Typography variant="subtitle1">{t('adminPayouts.drawerTitle')}</Typography>
        <IconButton onClick={onClose}>
          <Iconify icon="eva:close-fill" />
        </IconButton>
      </Stack>
      <TeacherPayoutPanel
        detail={detail}
        loading={loading}
        error={error}
        onRefresh={onRefresh}
        onOpenBooking={onOpenBooking}
        onOpenFullScreen={onOpenFullScreen}
      />
    </Drawer>
  );
}
