import PropTypes from 'prop-types';
import { useState } from 'react';
// @mui
import {
  Box,
  List,
  Badge,
  Avatar,
  Tooltip,
  Divider,
  Typography,
  ListItemText,
  ListSubheader,
  ListItemAvatar,
  ListItemButton,
  SwipeableDrawer,
  Stack,
} from '@mui/material';
// utils
import { fToNow } from '../../../utils/formatTime';
// components
import Iconify from '../../../components/Iconify';
import Scrollbar from '../../../components/Scrollbar';
import MenuPopover from '../../../components/MenuPopover';
import { IconButtonAnimate } from '../../../components/animate';
import { HEADER_NAV_ICON_BUTTON_SX, HEADER_NAV_ICON_SIZE } from '../../../components/headerNavIcon';
import MobileHeader from 'src/components/MobileHeader';
// redux
import { useDispatch, useSelector } from '../../../redux/store';
import { getNotifications, readNotifications } from 'src/redux/slices/notifications';
// hooks
import useAuth from '../../../hooks/useAuth';
import useResponsive from '../../../hooks/useResponsive';
import { useEffect } from 'react';
import Logo from 'src/components/Logo';
import useLocales from 'src/hooks/useLocales';

// ----------------------------------------------------------------------

export default function NotificationsPopover() {
  const isDesktop = useResponsive('up', 'lg');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [popoverAnchor, setPopoverAnchor] = useState(null);
  const { translate } = useLocales();
  const { user } = useAuth();
  const dispatch = useDispatch();
  const { notifications } = useSelector(state => state.notifications);
  const totalUnread = notifications.filter((item) => item.unread === true).length;
  const popoverOpen = Boolean(popoverAnchor);

  const handleOpen = (event) => {
    if (isDesktop) {
      setPopoverAnchor(event.currentTarget);
      return;
    }
    setDrawerOpen(true);
  };

  const handleClose = () => {
    setDrawerOpen(false);
    setPopoverAnchor(null);
  };

  const handleMarkAllAsRead = () => {
    dispatch(readNotifications());
  };

  useEffect(() => {
    dispatch(getNotifications(user?.email));
  }, [dispatch, user?.email]);

  useEffect(() => {
    setDrawerOpen(false);
    setPopoverAnchor(null);
  }, [isDesktop]);

  const renderMarkAllAsRead = () => (
    totalUnread > 0 && (
      <Tooltip title={translate('notifications.mark_all_read')}>
        <IconButtonAnimate color="primary" onClick={handleMarkAllAsRead}>
          <Iconify icon="eva:done-all-fill" width={20} height={20} />
        </IconButtonAnimate>
      </Tooltip>
    )
  );

  const renderEmptyState = () => (
    <Stack
      spacing={2}
      alignItems="center"
      justifyContent="center"
      sx={{
        height: isDesktop ? 'auto' : '100%',
        py: isDesktop ? 5 : 8,
        px: 2
      }}
    >
      <Iconify
        icon="mdi:snowflake"
        sx={{
          width: isDesktop ? 56 : 80,
          height: isDesktop ? 56 : 80,
          color: 'primary.main',
          opacity: 0.3
        }}
      />
      <Box sx={{ textAlign: 'center' }}>
        <Typography variant={isDesktop ? 'subtitle1' : 'h6'} gutterBottom>
          {translate('notifications.empty.title')}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {translate('notifications.empty.description')}
        </Typography>
      </Box>
    </Stack>
  );

  const renderNotificationList = () => (
    notifications.length > 0 ? (
      <Scrollbar sx={{ height: isDesktop ? 360 : { xs: '100%', sm: 'auto' }, maxHeight: isDesktop ? 360 : undefined }}>
        {totalUnread > 0 && (
          <List
            disablePadding
            subheader={
              <ListSubheader disableSticky sx={{ py: 1, px: 2.5, typography: 'overline' }}>
                {translate('notifications.new_title')}
              </ListSubheader>
            }
          >
            {notifications.filter(n => n.unread).map((notification) => (
              <NotificationItem key={notification.id} notification={notification} />
            ))}
          </List>
        )}

        {totalUnread < notifications.length && (
          <List
            disablePadding
            subheader={
              <ListSubheader disableSticky sx={{ py: 1, px: 2.5, typography: 'overline' }}>
                {translate('notifications.old_title')}
              </ListSubheader>
            }
          >
            {notifications.filter(n => !n.unread).map((notification) => (
              <NotificationItem key={notification.id} notification={notification} />
            ))}
          </List>
        )}
      </Scrollbar>
    ) : (
      renderEmptyState()
    )
  );

  return (
    <>
      <IconButtonAnimate
        onClick={handleOpen}
        aria-label={translate('notifications.title')}
        sx={{
          ...HEADER_NAV_ICON_BUTTON_SX,
          ...(popoverOpen && { bgcolor: 'action.selected' }),
        }}
      >
        <Badge badgeContent={totalUnread} color="error">
          <Iconify icon="hugeicons:notification-02" width={HEADER_NAV_ICON_SIZE} height={HEADER_NAV_ICON_SIZE} />
        </Badge>
      </IconButtonAnimate>

      {isDesktop ? (
        <MenuPopover
          open={popoverOpen}
          anchorEl={popoverAnchor}
          onClose={handleClose}
          sx={{ width: 360, p: 0, mt: 1.5, ml: 0.75 }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', py: 2, px: 2.5 }}>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="subtitle1">{translate('notifications.title')}</Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {totalUnread > 0
                  ? translate('notifications.new_notifications', { totalUnread })
                  : translate('notifications.no_new_title')}
              </Typography>
            </Box>
            {renderMarkAllAsRead()}
          </Box>

          <Divider sx={{ borderStyle: 'dashed' }} />

          {renderNotificationList()}
        </MenuPopover>
      ) : (
        <SwipeableDrawer
          anchor="right"
          open={drawerOpen}
          onClose={handleClose}
          onOpen={() => setDrawerOpen(true)}
          disableSwipeToOpen={false}
          ModalProps={{
            keepMounted: true,
          }}
          PaperProps={{
            sx: {
              height: '100%',
              maxHeight: '100%',
              paddingTop: 'env(safe-area-inset-bottom)',
              paddingBottom: 'env(safe-area-inset-bottom)',
              width: '100vw',
              maxWidth: '100%',
            },
          }}
        >
          <MobileHeader
            onBack={handleClose}
            title={translate('notifications.title')}
            action={renderMarkAllAsRead()}
          />

          <Box
            sx={{
              width: '100vw',
              maxWidth: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'auto',
            }}
          >
            {renderNotificationList()}
          </Box>
        </SwipeableDrawer>
      )}
    </>
  );
}

// ----------------------------------------------------------------------

NotificationItem.propTypes = {
  notification: PropTypes.shape({
    createdAt: PropTypes.instanceOf(Date),
    id: PropTypes.string,
    isUnread: PropTypes.bool,
    title: PropTypes.string,
    description: PropTypes.string,
    type: PropTypes.string,
    avatar: PropTypes.any,
  }),
};

function NotificationItem({ notification }) {
  const { translate } = useLocales()
  const { avatar, title, notifier } = renderContent(notification, translate);
  const { cellphone, countryCode } = notifier;

  const handleContactWhatsApp = () => {
    window.open(`https://api.whatsapp.com/send?phone=+${countryCode}${cellphone}`, '_blank');
  }

  return (
    <ListItemButton
      sx={{
        py: 1.5,
        px: 2.5,
        mt: '1px',
        ...(notification.isUnread && {
          bgcolor: 'action.selected',
        }),
      }}
      onClick={handleContactWhatsApp}
    >
      <ListItemAvatar>
        <Avatar sx={{ bgcolor: 'background.neutral' }}>{avatar}</Avatar>
      </ListItemAvatar>
      <ListItemText
        primary={title}
        secondary={
          <Typography
            variant="caption"
            sx={{
              mt: 0.5,
              display: 'flex',
              alignItems: 'center',
              color: 'text.disabled',
            }}
          >
            {notification.createdAt && <Iconify icon="eva:clock-outline" sx={{ mr: 0.5, width: 16, height: 16 }} />}
            {notification.createdAt && fToNow(notification.createdAt)}
          </Typography>
        }
      />
    </ListItemButton>
  );
}

// ----------------------------------------------------------------------

function renderContent(notification, translate) {
  const title = (
    <Typography variant="subtitle2">
      {`${notification.notifier.name} ${notification.notifier.lastname}`}
      <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>
        &nbsp; {translate("notifications.description.hired")}
      </Typography>
    </Typography>
  );

  if (notification.type === 'order_placed') {
    return {
      avatar: (
        <img
          alt={notification.title}
          src="https://minimal-assets-api.vercel.app/assets/icons/ic_notification_package.svg"
          width="32"
          height="32"
        />
      ),
      title,
    };
  }
  if (notification.type === 'order_shipped') {
    return {
      avatar: (
        <img
          alt={`${notification.notifier.name} ${notification.notifier.lastname}`}
          src="https://minimal-assets-api.vercel.app/assets/icons/ic_notification_shipping.svg"
          width="32"
          height="32"
        />
      ),
      title,
    };
  }
  if (notification.type === 'mail') {
    return {
      avatar: (
        <img
          alt={notification.title}
          src="https://minimal-assets-api.vercel.app/assets/icons/ic_notification_mail.svg"
          width="32"
          height="32"
        />
      ),
      title,
    };
  }
  if (notification.type === 'snowMatch') {
    return {
      avatar: (
        <Logo sx={{ height: '30px' }} />
      ),
      title,
    };
  }
  return {
    avatar: notification?.avatar ? <img alt={notification.title} src={notification?.notifier?.imageLink} width="32" height="32" /> : null,
    title,
    notifier: notification?.notifier
  };
}
