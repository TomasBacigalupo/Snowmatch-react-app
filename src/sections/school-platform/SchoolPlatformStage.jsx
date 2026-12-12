import { useEffect, useMemo, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { Box, Container, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import useResponsive from '../../hooks/useResponsive';
import useLocales from '../../hooks/useLocales';
import { MotionViewport, varFade } from '../../components/animate';
import ProductMock from './ProductMock';
import { SCHOOL_PLATFORM_COLORS as C, STAGE_BEATS } from './constants';

export default function SchoolPlatformStage() {
  const { translate } = useLocales();
  const isDesktop = useResponsive('up', 'md');
  const [activeBeat, setActiveBeat] = useState(STAGE_BEATS[0]);
  const beatRefs = useRef({});

  const beats = useMemo(
    () =>
      STAGE_BEATS.map((id) => ({
        id,
        title: translate(`schoolPlatform.stage.${id}.title`),
        body: translate(`schoolPlatform.stage.${id}.body`),
        nav: translate(`schoolPlatform.nav.${id}`),
      })),
    [translate]
  );

  useEffect(() => {
    if (!isDesktop) return undefined;

    const observers = [];
    STAGE_BEATS.forEach((id) => {
      const node = beatRefs.current[id];
      if (!node) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveBeat(id);
        },
        { root: null, rootMargin: '-40% 0px -40% 0px', threshold: 0 }
      );
      observer.observe(node);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [isDesktop, beats]);

  if (!isDesktop) {
    return (
      <Box
        id="producto"
        component="section"
        sx={{ bgcolor: C.background, color: C.text, py: { xs: 8, md: 12 } }}
      >
        <Container maxWidth="lg">
          <MotionViewport>
            <Box component={m.div} variants={varFade().inUp} sx={{ mb: 5, maxWidth: 560 }}>
              <Typography
                variant="overline"
                sx={{ color: C.muted, letterSpacing: 1.4, fontWeight: 700 }}
              >
                {translate('schoolPlatform.stage.eyebrow')}
              </Typography>
              <Typography
                variant="h3"
                sx={{ fontWeight: 800, letterSpacing: -0.8, mt: 1, lineHeight: 1.15 }}
              >
                {translate('schoolPlatform.stage.title')}
              </Typography>
            </Box>
          </MotionViewport>

          <Stack spacing={8}>
            {beats.map((beat) => (
              <Box key={beat.id} id={beat.id} sx={{ scrollMarginTop: 88 }}>
                <MotionViewport>
                  <Stack spacing={3}>
                    <Box component={m.div} variants={varFade().inUp}>
                      <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: -0.5 }}>
                        {beat.title}
                      </Typography>
                      <Typography
                        variant="body1"
                        sx={{ color: C.muted, mt: 1.5, maxWidth: 480, lineHeight: 1.6 }}
                      >
                        {beat.body}
                      </Typography>
                    </Box>
                    <Box component={m.div} variants={varFade().inUp}>
                      <ProductMock beat={beat.id} />
                    </Box>
                  </Stack>
                </MotionViewport>
              </Box>
            ))}
          </Stack>
        </Container>
      </Box>
    );
  }

  return (
    <Box
      id="producto"
      component="section"
      sx={{ bgcolor: C.background, color: C.text, py: { md: 10 } }}
    >
      <Container maxWidth="lg">
        <MotionViewport>
          <Box component={m.div} variants={varFade().inUp} sx={{ mb: 6, maxWidth: 560 }}>
            <Typography
              variant="overline"
              sx={{ color: C.muted, letterSpacing: 1.4, fontWeight: 700 }}
            >
              {translate('schoolPlatform.stage.eyebrow')}
            </Typography>
            <Typography
              variant="h3"
              sx={{ fontWeight: 800, letterSpacing: -0.8, mt: 1, lineHeight: 1.15 }}
            >
              {translate('schoolPlatform.stage.title')}
            </Typography>
          </Box>
        </MotionViewport>

        <Stack direction="row" spacing={6} alignItems="flex-start">
          <Box sx={{ flex: 1, maxWidth: 440 }}>
            {beats.map((beat, index) => (
              <Box
                key={beat.id}
                id={beat.id}
                ref={(el) => {
                  beatRefs.current[beat.id] = el;
                }}
                sx={{
                  minHeight: '70vh',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  py: 6,
                  scrollMarginTop: 96,
                  borderTop: index === 0 ? 0 : `1px solid ${C.border}`,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    color: activeBeat === beat.id ? C.black : C.muted,
                    fontWeight: 800,
                    letterSpacing: 1.2,
                    textTransform: 'uppercase',
                    mb: 1.5,
                  }}
                >
                  {String(index + 1).padStart(2, '0')} · {beat.nav}
                </Typography>
                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 800,
                    letterSpacing: -0.6,
                    opacity: activeBeat === beat.id ? 1 : 0.35,
                    transition: 'opacity 0.35s ease',
                  }}
                >
                  {beat.title}
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    color: C.muted,
                    mt: 2,
                    lineHeight: 1.65,
                    maxWidth: 400,
                    opacity: activeBeat === beat.id ? 1 : 0.4,
                    transition: 'opacity 0.35s ease',
                  }}
                >
                  {beat.body}
                </Typography>
              </Box>
            ))}
          </Box>

          <Box
            sx={{
              flex: 1,
              position: 'sticky',
              top: 120,
              alignSelf: 'flex-start',
              py: 4,
            }}
          >
            <Stack direction="row" spacing={1} sx={{ mb: 2.5, justifyContent: 'center' }}>
              {beats.map((beat) => (
                <Box
                  key={beat.id}
                  component="button"
                  type="button"
                  onClick={() => {
                    const el = document.getElementById(beat.id);
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  sx={{
                    border: 0,
                    cursor: 'pointer',
                    px: 1.5,
                    py: 0.75,
                    borderRadius: 1,
                    typography: 'caption',
                    fontWeight: 700,
                    bgcolor: activeBeat === beat.id ? C.black : alpha(C.text, 0.04),
                    color: activeBeat === beat.id ? C.background : C.muted,
                    transition: 'all 0.25s ease',
                  }}
                >
                  {beat.nav}
                </Box>
              ))}
            </Stack>
            <ProductMock beat={activeBeat} />
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}
