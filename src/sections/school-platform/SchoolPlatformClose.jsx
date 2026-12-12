import { m } from 'framer-motion';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Container, Link, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import LoginIcon from '@mui/icons-material/Login';
import Logo from '../../components/Logo';
import { MotionViewport, varFade } from '../../components/animate';
import useLocales from '../../hooks/useLocales';
import { PATH_AUTH } from '../../routes/paths';
import { SCHOOL_PLATFORM_COLORS as C } from './constants';

export default function SchoolPlatformClose() {
  const { translate } = useLocales();

  return (
    <Box component="section" sx={{ bgcolor: C.black, color: C.background }}>
      <Container maxWidth="md" sx={{ py: { xs: 10, md: 14 }, textAlign: 'center' }}>
        <MotionViewport>
          <Stack spacing={3} alignItems="center">
            <Box component={m.div} variants={varFade().inUp}>
              <Typography
                variant="h3"
                sx={{
                  fontWeight: 800,
                  letterSpacing: -0.8,
                  lineHeight: 1.15,
                  maxWidth: 520,
                  mx: 'auto',
                }}
              >
                {translate('schoolPlatform.close.title')}
              </Typography>
            </Box>
            <Box component={m.div} variants={varFade().inUp}>
              <Typography
                variant="body1"
                sx={{ color: alpha(C.background, 0.7), maxWidth: 440, mx: 'auto', lineHeight: 1.6 }}
              >
                {translate('schoolPlatform.close.subtitle')}
              </Typography>
            </Box>
            <Box component={m.div} variants={varFade().inUp}>
              <Button
                component={RouterLink}
                to={PATH_AUTH.login}
                variant="contained"
                size="large"
                startIcon={<LoginIcon />}
                sx={{
                  px: 3.5,
                  py: 1.5,
                  fontWeight: 700,
                  boxShadow: 'none',
                  bgcolor: C.background,
                  color: C.black,
                  '&:hover': { boxShadow: 'none', bgcolor: alpha(C.background, 0.9) },
                }}
              >
                {translate('schoolPlatform.close.cta')}
              </Button>
            </Box>
          </Stack>
        </MotionViewport>
      </Container>

      <Box
        sx={{
          borderTop: `1px solid ${alpha(C.background, 0.12)}`,
          py: 3,
        }}
      >
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            alignItems="center"
            justifyContent="space-between"
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Logo sx={{ width: 36, height: 36 }} />
              <Typography variant="caption" sx={{ color: alpha(C.background, 0.55) }}>
                Snowmatch
              </Typography>
            </Stack>
            <Stack direction="row" spacing={3} alignItems="center">
              <Link
                component={RouterLink}
                to="/legal/privacy"
                underline="hover"
                variant="caption"
                sx={{ color: alpha(C.background, 0.55) }}
              >
                {translate('schoolPlatform.close.privacy')}
              </Link>
              <Typography variant="caption" sx={{ color: alpha(C.background, 0.4) }}>
                {translate('schoolPlatform.close.copyright')}
              </Typography>
            </Stack>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
