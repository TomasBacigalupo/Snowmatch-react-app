import { m } from 'framer-motion';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Container, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import LoginIcon from '@mui/icons-material/Login';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { MotionContainer, varFade } from '../../components/animate';
import useLocales from '../../hooks/useLocales';
import { PATH_AUTH } from '../../routes/paths';
import ProductMock from './ProductMock';
import { SCHOOL_PLATFORM_COLORS as C } from './constants';

export default function SchoolPlatformHero() {
  const { translate } = useLocales();

  const scrollToStage = () => {
    const el = document.getElementById('producto');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <Box
      component="section"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        bgcolor: C.black,
        color: C.background,
        pt: { xs: 14, md: 18 },
        pb: { xs: 8, md: 12 },
        minHeight: { md: '100vh' },
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: `
            radial-gradient(ellipse 70% 50% at 20% 10%, ${alpha(C.lesson, 0.22)}, transparent 55%),
            radial-gradient(ellipse 50% 40% at 90% 20%, ${alpha(C.booking, 0.12)}, transparent 50%),
            linear-gradient(180deg, ${C.black} 0%, #0a0a0a 55%, ${C.black} 100%)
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
          <MotionContainer sx={{ flex: 1, maxWidth: 560 }}>
            <Stack spacing={2.5}>
              <Box component={m.div} variants={varFade().inUp}>
                <Typography
                  variant="overline"
                  sx={{
                    color: alpha(C.background, 0.55),
                    letterSpacing: 1.6,
                    fontWeight: 700,
                  }}
                >
                  {translate('schoolPlatform.hero.eyebrow')}
                </Typography>
              </Box>

              <Box component={m.div} variants={varFade().inUp}>
                <Typography
                  variant="h2"
                  component="h1"
                  sx={{
                    fontWeight: 800,
                    letterSpacing: -1.2,
                    lineHeight: 1.05,
                    fontSize: { xs: '2.25rem', sm: '3rem', md: '3.5rem' },
                  }}
                >
                  {translate('schoolPlatform.hero.title')}
                </Typography>
              </Box>

              <Box component={m.div} variants={varFade().inUp}>
                <Typography
                  variant="h6"
                  sx={{
                    color: alpha(C.background, 0.72),
                    fontWeight: 400,
                    maxWidth: 480,
                    lineHeight: 1.55,
                  }}
                >
                  {translate('schoolPlatform.hero.subtitle')}
                </Typography>
              </Box>

              <Box component={m.div} variants={varFade().inUp}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ pt: 1 }}>
                  <Button
                    component={RouterLink}
                    to={PATH_AUTH.login}
                    variant="contained"
                    size="large"
                    startIcon={<LoginIcon />}
                    sx={{
                      px: 3,
                      py: 1.4,
                      fontWeight: 700,
                      boxShadow: 'none',
                      bgcolor: C.background,
                      color: C.black,
                      '&:hover': { boxShadow: 'none', bgcolor: alpha(C.background, 0.9) },
                    }}
                  >
                    {translate('schoolPlatform.hero.ctaPrimary')}
                  </Button>
                  <Button
                    onClick={scrollToStage}
                    variant="outlined"
                    size="large"
                    endIcon={<KeyboardArrowDownIcon />}
                    sx={{
                      px: 3,
                      py: 1.4,
                      fontWeight: 700,
                      borderColor: alpha(C.background, 0.35),
                      color: C.background,
                      '&:hover': {
                        borderColor: C.background,
                        bgcolor: alpha(C.background, 0.06),
                      },
                    }}
                  >
                    {translate('schoolPlatform.hero.ctaSecondary')}
                  </Button>
                </Stack>
              </Box>
            </Stack>
          </MotionContainer>

          <Box
            component={m.div}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            sx={{ flex: 1, width: '100%', maxWidth: { xs: 420, md: 520 } }}
          >
            <ProductMock beat="hoy" floating />
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}
