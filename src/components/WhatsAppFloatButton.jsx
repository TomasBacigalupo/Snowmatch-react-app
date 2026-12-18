import { useLocation } from 'react-router-dom';
import { Box, Button, Fab, Tooltip } from '@mui/material';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import Iconify from './Iconify';
import useAuth from '../hooks/useAuth';
import useLocales from '../hooks/useLocales';
import { PATH_EL_COLORADO_DECK } from '../routes/paths';
import { SNOWMATCH_BOOKING_WHATSAPP_PHONE } from '../utils/snowmatchWhatsApp';
import { shouldShowWhatsAppFloatButton } from '../utils/whatsAppFloatButton';

const WHATSAPP_URL = `https://wa.me/${SNOWMATCH_BOOKING_WHATSAPP_PHONE}`;
const SUPPORT_URL = 'https://blog.snowmatch.pro/soporte/';
const WHATSAPP_GREEN = '#25D366';
const WHATSAPP_GREEN_HOVER = '#1ebe57';

export default function WhatsAppFloatButton() {
  const { pathname } = useLocation();
  const { isResortAdmin, isAuthenticated } = useAuth();
  const { translate } = useLocales();

  if (pathname === PATH_EL_COLORADO_DECK) {
    return null;
  }

  const floatPositionSx = {
    position: 'fixed',
    right: { xs: 16, sm: 24 },
    bottom: { xs: 16, sm: 24 },
    zIndex: (theme) => theme.zIndex.modal - 50,
    pb: 'env(safe-area-inset-bottom)',
  };

  if (isAuthenticated && isResortAdmin) {
    return (
      <Box sx={floatPositionSx}>
        <Button
          component="a"
          href={SUPPORT_URL}
          target="_blank"
          rel="noopener noreferrer"
          variant="text"
          size="large"
          startIcon={<SupportAgentOutlinedIcon />}
          aria-label={translate('menu.contactSupport247')}
          sx={{
            borderRadius: 999,
            px: { xs: 2.5, sm: 3 },
            py: 1.25,
            textTransform: 'none',
            fontWeight: 600,
            fontSize: { xs: '0.875rem', sm: '0.9375rem' },
            bgcolor: 'common.white',
            color: 'text.primary',
            boxShadow: (theme) => theme.customShadows.z12,
            '&:hover': {
              bgcolor: 'common.white',
              boxShadow: (theme) => theme.customShadows.z20,
              transform: 'translateY(-1px)',
            },
            transition: (theme) =>
              theme.transitions.create(['box-shadow', 'transform'], {
                duration: theme.transitions.duration.shorter,
              }),
          }}
        >
          {translate('menu.contactSupport247')}
        </Button>
      </Box>
    );
  }

  if (!shouldShowWhatsAppFloatButton(pathname)) {
    return null;
  }

  return (
    <Box sx={floatPositionSx}>
      <Tooltip title="WhatsApp">
        <Fab
          component="a"
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contact us on WhatsApp"
          color="default"
          size="large"
          sx={{
            width: 56,
            height: 56,
            bgcolor: WHATSAPP_GREEN,
            color: '#fff',
            boxShadow: '0 8px 24px rgba(37, 211, 102, 0.45)',
            transition: 'transform 160ms ease, box-shadow 160ms ease, background-color 160ms ease',
            '&:hover': {
              bgcolor: WHATSAPP_GREEN_HOVER,
              boxShadow: '0 12px 28px rgba(37, 211, 102, 0.55)',
              transform: 'translateY(-2px)',
            },
            '&:active': {
              transform: 'translateY(0)',
              boxShadow: '0 6px 16px rgba(37, 211, 102, 0.4)',
            },
          }}
        >
          <Iconify icon="mdi:whatsapp" width={30} sx={{ color: '#fff' }} />
        </Fab>
      </Tooltip>
    </Box>
  );
}
