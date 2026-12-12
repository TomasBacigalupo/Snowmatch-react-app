import { m } from 'framer-motion';
import { Box, Container, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import PendingActionsOutlinedIcon from '@mui/icons-material/PendingActionsOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import { MotionViewport, varFade } from '../../components/animate';
import useLocales from '../../hooks/useLocales';
import TeacherAppMock from './TeacherAppMock';
import { SCHOOL_PLATFORM_COLORS as C } from './constants';

const FEATURE_ICONS = {
  home: HomeOutlinedIcon,
  pending: PendingActionsOutlinedIcon,
  calendar: CalendarMonthOutlinedIcon,
  offers: CampaignOutlinedIcon,
};

const FEATURE_KEYS = ['home', 'pending', 'calendar', 'offers'];

export default function SchoolPlatformTeachersApp() {
  const { translate } = useLocales();

  return (
    <Box
      id="app-instructores"
      component="section"
      sx={{
        bgcolor: C.black,
        color: C.background,
        py: { xs: 8, md: 12 },
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: `
            radial-gradient(ellipse 55% 45% at 85% 20%, ${alpha(C.lesson, 0.2)}, transparent 55%),
            radial-gradient(ellipse 40% 35% at 10% 80%, ${alpha(C.pending, 0.12)}, transparent 50%)
          `,
          pointerEvents: 'none',
        }}
      />

      <Container maxWidth="lg" sx={{ position: 'relative' }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={{ xs: 6, md: 8 }}
          alignItems="center"
        >
          <Box sx={{ flex: 1, width: '100%', maxWidth: { xs: 300, md: 320 }, order: { xs: 2, md: 1 } }}>
            <MotionViewport disableAnimatedMobile={false}>
              <Box component={m.div} variants={varFade().inUp}>
                <TeacherAppMock floating />
              </Box>
            </MotionViewport>
          </Box>

          <Box sx={{ flex: 1, maxWidth: 520, order: { xs: 1, md: 2 } }}>
            <MotionViewport disableAnimatedMobile={false}>
              <Stack spacing={2.5}>
                <Box component={m.div} variants={varFade().inUp}>
                  <Typography
                    variant="overline"
                    sx={{ color: alpha(C.background, 0.55), letterSpacing: 1.4, fontWeight: 700 }}
                  >
                    {translate('schoolPlatform.teachersApp.eyebrow')}
                  </Typography>
                </Box>
                <Box component={m.div} variants={varFade().inUp}>
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 800,
                      letterSpacing: -0.8,
                      lineHeight: 1.15,
                      fontSize: { xs: '1.85rem', md: '2.5rem' },
                    }}
                  >
                    {translate('schoolPlatform.teachersApp.title')}
                  </Typography>
                </Box>
                <Box component={m.div} variants={varFade().inUp}>
                  <Typography
                    variant="body1"
                    sx={{
                      color: alpha(C.background, 0.78),
                      lineHeight: 1.65,
                      fontSize: { xs: 16, md: 17 },
                      maxWidth: 460,
                    }}
                  >
                    {translate('schoolPlatform.teachersApp.subtitle')}
                  </Typography>
                </Box>

                <Stack spacing={2} sx={{ pt: 1 }}>
                  {FEATURE_KEYS.map((key) => {
                    const Icon = FEATURE_ICONS[key];
                    return (
                      <Box component={m.div} variants={varFade().inUp} key={key}>
                        <Stack direction="row" spacing={1.75} alignItems="flex-start">
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: 1.5,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              bgcolor: alpha(C.background, 0.08),
                              color: C.background,
                              flexShrink: 0,
                            }}
                          >
                            <Icon sx={{ fontSize: 20 }} />
                          </Box>
                          <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 800, letterSpacing: -0.2 }}>
                              {translate(`schoolPlatform.teachersApp.features.${key}.title`)}
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{
                                color: alpha(C.background, 0.72),
                                mt: 0.35,
                                lineHeight: 1.55,
                                fontSize: 14.5,
                              }}
                            >
                              {translate(`schoolPlatform.teachersApp.features.${key}.body`)}
                            </Typography>
                          </Box>
                        </Stack>
                      </Box>
                    );
                  })}
                </Stack>
              </Stack>
            </MotionViewport>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}
