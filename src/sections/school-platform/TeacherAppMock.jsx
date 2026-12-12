import PropTypes from 'prop-types';
import { m } from 'framer-motion';
import { Box, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import useLocales from '../../hooks/useLocales';
import { SCHOOL_PLATFORM_COLORS as C } from './constants';

const CARD_SHADOW = `0 2px 8px ${alpha(C.text, 0.06)}`;

function MiniBar({ assigned, referred }) {
  return (
    <Stack direction="row" spacing={0.5} alignItems="flex-end" sx={{ height: 28, mt: 1 }}>
      {[0, 1, 2, 3].map((i) => (
        <Stack key={i} spacing={0.25} alignItems="center" sx={{ flex: 1 }}>
          <Stack direction="row" spacing={0.15} alignItems="flex-end" sx={{ height: 22, width: '100%' }}>
            <Box
              sx={{
                flex: 1,
                height: `${assigned[i]}%`,
                minHeight: 4,
                borderRadius: 0.4,
                bgcolor: C.lesson,
              }}
            />
            <Box
              sx={{
                flex: 1,
                height: `${referred[i]}%`,
                minHeight: 3,
                borderRadius: 0.4,
                bgcolor: C.booking,
              }}
            />
          </Stack>
        </Stack>
      ))}
    </Stack>
  );
}

MiniBar.propTypes = {
  assigned: PropTypes.arrayOf(PropTypes.number).isRequired,
  referred: PropTypes.arrayOf(PropTypes.number).isRequired,
};

function TabItem({ label, Icon, active }) {
  return (
    <Stack alignItems="center" spacing={0.25} sx={{ minWidth: 44, flex: 1 }}>
      <Icon sx={{ fontSize: 16, color: active ? C.black : '#94a3b8' }} />
      <Typography
        variant="caption"
        sx={{
          fontSize: 8,
          fontWeight: active ? 800 : 600,
          color: active ? C.black : '#94a3b8',
          lineHeight: 1.1,
        }}
      >
        {label}
      </Typography>
    </Stack>
  );
}

TabItem.propTypes = {
  label: PropTypes.string.isRequired,
  Icon: PropTypes.elementType.isRequired,
  active: PropTypes.bool,
};

export default function TeacherAppMock({ floating }) {
  const { translate: t } = useLocales();

  return (
    <Box
      component={m.div}
      animate={floating ? { y: [0, -8, 0] } : undefined}
      transition={floating ? { duration: 5.5, repeat: Infinity, ease: 'easeInOut' } : undefined}
      sx={{
        width: '100%',
        maxWidth: 290,
        mx: 'auto',
        borderRadius: 5,
        border: `2px solid ${alpha(C.black, 0.92)}`,
        bgcolor: C.background,
        overflow: 'hidden',
        boxShadow: `0 28px 70px ${alpha(C.black, 0.35)}`,
        color: C.text,
      }}
    >
      {/* Status bar */}
      <Box sx={{ pt: 1.1, px: 2, pb: 0.5 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 11, color: C.text }}>
            9:41
          </Typography>
          <Box sx={{ width: 72, height: 18, borderRadius: 10, bgcolor: C.black }} />
          <Box sx={{ width: 14, height: 8, borderRadius: 0.5, border: `1px solid ${C.text}` }} />
        </Stack>
      </Box>

      <Box sx={{ px: 1.5, pb: 1.25, pt: 0.5 }}>
        {/* Greeting header */}
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1.25 }}>
          <Box sx={{ minWidth: 0, pr: 1 }}>
            <Typography
              sx={{ fontWeight: 800, fontSize: 17, letterSpacing: -0.4, color: C.text, lineHeight: 1.15 }}
            >
              {t('schoolPlatform.teachersApp.mock.greeting')}
            </Typography>
            <Typography sx={{ fontSize: 11, color: C.text, opacity: 0.55, mt: 0.25 }}>
              {t('schoolPlatform.teachersApp.mock.subGreeting')}
            </Typography>
          </Box>
          <Stack direction="row" spacing={0.75} alignItems="center">
            <Box sx={{ position: 'relative', width: 28, height: 28 }}>
              <CampaignOutlinedIcon sx={{ fontSize: 22, color: C.text, opacity: 0.85 }} />
              <Box
                sx={{
                  position: 'absolute',
                  top: -2,
                  right: -2,
                  minWidth: 14,
                  height: 14,
                  px: 0.35,
                  borderRadius: 10,
                  bgcolor: C.black,
                  color: C.background,
                  typography: 'caption',
                  fontSize: 8,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                2
              </Box>
            </Box>
            <Box
              sx={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                border: `1px solid ${C.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: alpha(C.text, 0.04),
              }}
            >
              <Typography sx={{ fontWeight: 800, fontSize: 12, color: C.text, opacity: 0.85 }}>
                A
              </Typography>
            </Box>
          </Stack>
        </Stack>

        {/* Availability */}
        <Box
          sx={{
            mb: 1.25,
            px: 1.25,
            py: 1,
            borderRadius: 2,
            border: `1px solid ${C.border}`,
            bgcolor: C.background,
            boxShadow: CARD_SHADOW,
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography sx={{ fontSize: 12, fontWeight: 700, color: C.text }}>
              {t('schoolPlatform.teachersApp.mock.available')}
            </Typography>
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                bgcolor: C.booking,
              }}
            />
          </Stack>
          <Typography sx={{ fontSize: 10, color: C.text, opacity: 0.55, mt: 0.25 }}>
            {t('schoolPlatform.teachersApp.mock.availableMeta')}
          </Typography>
        </Box>

        {/* Season stats */}
        <Stack direction="row" spacing={1} sx={{ mb: 1.5 }}>
          <Box
            sx={{
              flex: 1.4,
              p: 1.1,
              borderRadius: 2.2,
              border: `1px solid ${C.border}`,
              bgcolor: C.background,
              boxShadow: CARD_SHADOW,
            }}
          >
            <Typography sx={{ fontSize: 9, color: C.text, opacity: 0.55, fontWeight: 600, lineHeight: 1.2 }}>
              {t('schoolPlatform.teachersApp.mock.hoursTaught')}
            </Typography>
            <Typography sx={{ fontSize: 18, fontWeight: 800, color: C.text, letterSpacing: -0.5, mt: 0.25 }}>
              {t('schoolPlatform.teachersApp.mock.hoursTaughtValue')}
            </Typography>
            <MiniBar assigned={[70, 90, 55, 40]} referred={[35, 50, 45, 25]} />
          </Box>
          <Box
            sx={{
              flex: 1,
              p: 1.1,
              borderRadius: 2.2,
              border: `1px solid ${C.border}`,
              bgcolor: C.background,
              boxShadow: CARD_SHADOW,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <Typography sx={{ fontSize: 18, fontWeight: 800, color: C.text, letterSpacing: -0.5 }}>
              {t('schoolPlatform.teachersApp.mock.hoursUpcomingValue')}
            </Typography>
            <Typography sx={{ fontSize: 9, color: C.text, opacity: 0.55, fontWeight: 600, lineHeight: 1.25, mt: 0.35 }}>
              {t('schoolPlatform.teachersApp.mock.hoursUpcoming')}
            </Typography>
          </Box>
        </Stack>

        {/* Pending approval */}
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
          <Typography sx={{ fontSize: 13, fontWeight: 800, color: C.text }}>
            {t('schoolPlatform.teachersApp.mock.pendingApproval')}
          </Typography>
          <Typography sx={{ fontSize: 11, color: C.text, opacity: 0.65, fontWeight: 600 }}>
            {t('schoolPlatform.teachersApp.mock.calendarLink')}
          </Typography>
        </Stack>
        <Box
          sx={{
            mb: 1.5,
            p: 1.25,
            borderRadius: 2.2,
            border: `1px solid ${C.border}`,
            bgcolor: C.background,
            boxShadow: CARD_SHADOW,
          }}
        >
          <Typography sx={{ fontSize: 10, fontWeight: 800, color: C.black, mb: 0.35 }}>
            {t('schoolPlatform.teachersApp.mock.pendingApproval')}
          </Typography>
          <Typography sx={{ fontSize: 13, fontWeight: 800, color: C.text, lineHeight: 1.25 }}>
            {t('schoolPlatform.teachersApp.mock.pendingTitle')}
          </Typography>
          <Typography sx={{ fontSize: 11, color: C.text, opacity: 0.55, mt: 0.35, lineHeight: 1.3 }}>
            {t('schoolPlatform.teachersApp.mock.pendingMeta')}
          </Typography>
        </Box>

        {/* Up next */}
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
          <Typography sx={{ fontSize: 13, fontWeight: 800, color: C.text }}>
            {t('schoolPlatform.teachersApp.mock.upNext')}
          </Typography>
          <Typography sx={{ fontSize: 11, color: C.text, opacity: 0.65, fontWeight: 600 }}>
            {t('schoolPlatform.teachersApp.mock.calendarLink')}
          </Typography>
        </Stack>
        <Box
          sx={{
            borderRadius: 2.2,
            border: `1px solid ${C.border}`,
            bgcolor: C.background,
            boxShadow: CARD_SHADOW,
            overflow: 'hidden',
          }}
        >
          {[1, 2].map((n, index) => (
            <Box
              key={n}
              sx={{
                px: 1.25,
                py: 1,
                borderBottom: index === 0 ? `1px solid ${C.border}` : 0,
              }}
            >
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: C.text }} noWrap>
                {t(`schoolPlatform.teachersApp.mock.upNext${n}Title`)}
              </Typography>
              <Typography sx={{ fontSize: 10, color: C.text, opacity: 0.55, mt: 0.2 }} noWrap>
                {t(`schoolPlatform.teachersApp.mock.upNext${n}Meta`)}
              </Typography>
              <Typography sx={{ fontSize: 10, color: C.text, opacity: 0.7, mt: 0.15 }} noWrap>
                {t(`schoolPlatform.teachersApp.mock.upNext${n}Client`)}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Tab bar — real teacher tabs */}
      <Stack
        direction="row"
        justifyContent="space-around"
        sx={{
          borderTop: `1px solid ${C.border}`,
          pt: 0.85,
          pb: 1,
          px: 0.5,
          bgcolor: C.background,
        }}
      >
        <TabItem label={t('schoolPlatform.teachersApp.mock.tabHome')} Icon={HomeOutlinedIcon} active />
        <TabItem label={t('schoolPlatform.teachersApp.mock.tabCalendar')} Icon={CalendarMonthOutlinedIcon} />
        <TabItem label={t('schoolPlatform.teachersApp.mock.tabExplore')} Icon={SearchOutlinedIcon} />
        <TabItem label={t('schoolPlatform.teachersApp.mock.tabMessages')} Icon={ChatBubbleOutlineIcon} />
        <TabItem label={t('schoolPlatform.teachersApp.mock.tabProfile')} Icon={PersonOutlineIcon} />
      </Stack>
    </Box>
  );
}

TeacherAppMock.propTypes = {
  floating: PropTypes.bool,
};
