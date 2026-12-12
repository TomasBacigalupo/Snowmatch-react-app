import PropTypes from 'prop-types';
import { m, AnimatePresence } from 'framer-motion';
import { Box, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import useLocales from '../../hooks/useLocales';
import { SCHOOL_PLATFORM_COLORS as C } from './constants';

const FRAME_SX = {
  width: '100%',
  maxWidth: 520,
  mx: 'auto',
  borderRadius: 2.5,
  overflow: 'hidden',
  bgcolor: C.background,
  border: `1px solid ${C.border}`,
  boxShadow: `0 28px 80px ${alpha(C.black, 0.35)}`,
  color: C.text,
};

function Dot({ color }) {
  return (
    <Box
      sx={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        bgcolor: color,
        flexShrink: 0,
      }}
    />
  );
}

Dot.propTypes = { color: PropTypes.string.isRequired };

function Chip({ label, color }) {
  return (
    <Box
      sx={{
        px: 1,
        py: 0.35,
        borderRadius: 1,
        typography: 'caption',
        fontWeight: 700,
        fontSize: 11,
        lineHeight: 1.2,
        bgcolor: alpha(color, 0.12),
        color,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </Box>
  );
}

Chip.propTypes = {
  label: PropTypes.string.isRequired,
  color: PropTypes.string.isRequired,
};

function Row({ time, title, meta, accent, right }) {
  return (
    <Stack
      direction="row"
      spacing={1.5}
      alignItems="flex-start"
      sx={{
        py: 1.25,
        px: 1.5,
        borderBottom: `1px solid ${C.border}`,
        '&:last-of-type': { borderBottom: 0 },
      }}
    >
      <Box
        sx={{
          width: 3,
          alignSelf: 'stretch',
          borderRadius: 1,
          bgcolor: accent,
          flexShrink: 0,
          minHeight: 36,
        }}
      />
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography variant="caption" sx={{ color: C.muted, fontWeight: 600, display: 'block' }}>
          {time}
        </Typography>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
          {title}
        </Typography>
        {meta && (
          <Typography variant="caption" sx={{ color: C.muted, display: 'block', mt: 0.25 }}>
            {meta}
          </Typography>
        )}
      </Box>
      {right}
    </Stack>
  );
}

Row.propTypes = {
  time: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  meta: PropTypes.string,
  accent: PropTypes.string.isRequired,
  right: PropTypes.node,
};

function MockChrome({ title, subtitle }) {
  return (
    <Box
      sx={{
        px: 2,
        py: 1.5,
        borderBottom: `1px solid ${C.border}`,
        bgcolor: alpha(C.text, 0.02),
      }}
    >
      <Stack direction="row" spacing={0.75} sx={{ mb: 1.25 }}>
        <Dot color="#FF5F57" />
        <Dot color="#FEBC2E" />
        <Dot color="#28C840" />
      </Stack>
      <Typography variant="subtitle2" sx={{ fontWeight: 800, letterSpacing: -0.2 }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="caption" sx={{ color: C.muted }}>
          {subtitle}
        </Typography>
      )}
    </Box>
  );
}

MockChrome.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
};

function HoyScreen({ t }) {
  return (
    <>
      <MockChrome title={t('schoolPlatform.mock.hoy.title')} subtitle={t('schoolPlatform.mock.hoy.subtitle')} />
      <Stack direction="row" spacing={1} sx={{ px: 1.5, py: 1.25, flexWrap: 'wrap', gap: 0.75 }}>
        <Chip label={t('schoolPlatform.mock.hoy.chipConfirmed')} color={C.lesson} />
        <Chip label={t('schoolPlatform.mock.hoy.chipPending')} color={C.pending} />
        <Chip label={t('schoolPlatform.mock.hoy.chipOwn')} color={C.booking} />
      </Stack>
      <Row
        time="09:00"
        title={t('schoolPlatform.mock.hoy.row1Title')}
        meta={t('schoolPlatform.mock.hoy.row1Meta')}
        accent={C.lesson}
        right={<Chip label={t('schoolPlatform.mock.status.confirmed')} color={C.lesson} />}
      />
      <Row
        time="11:00"
        title={t('schoolPlatform.mock.hoy.row2Title')}
        meta={t('schoolPlatform.mock.hoy.row2Meta')}
        accent={C.pending}
        right={<Chip label={t('schoolPlatform.mock.status.pending')} color={C.pending} />}
      />
      <Row
        time="14:00"
        title={t('schoolPlatform.mock.hoy.row3Title')}
        meta={t('schoolPlatform.mock.hoy.row3Meta')}
        accent={C.booking}
        right={<Chip label={t('schoolPlatform.mock.status.own')} color={C.booking} />}
      />
    </>
  );
}

HoyScreen.propTypes = { t: PropTypes.func.isRequired };

function CalendarioScreen({ t }) {
  const hours = ['09', '10', '11', '12', '13', '14'];
  const blocks = [
    { top: 0, height: 72, color: C.lesson, label: t('schoolPlatform.mock.calendario.block1') },
    { top: 88, height: 56, color: C.pending, label: t('schoolPlatform.mock.calendario.block2') },
    { top: 168, height: 48, color: C.block, label: t('schoolPlatform.mock.calendario.block3') },
  ];

  return (
    <>
      <MockChrome
        title={t('schoolPlatform.mock.calendario.title')}
        subtitle={t('schoolPlatform.mock.calendario.subtitle')}
      />
      <Stack direction="row" sx={{ minHeight: 260 }}>
        <Stack
          spacing={0}
          sx={{
            width: 44,
            borderRight: `1px solid ${C.border}`,
            py: 1,
            px: 0.75,
          }}
        >
          {hours.map((h) => (
            <Typography
              key={h}
              variant="caption"
              sx={{ height: 40, color: C.muted, fontWeight: 600, fontSize: 10 }}
            >
              {h}:00
            </Typography>
          ))}
        </Stack>
        <Box sx={{ flexGrow: 1, position: 'relative', py: 1, px: 1.25 }}>
          {hours.map((h) => (
            <Box
              key={h}
              sx={{
                height: 40,
                borderBottom: `1px dashed ${alpha(C.border, 0.9)}`,
              }}
            />
          ))}
          {blocks.map((b) => (
            <Box
              key={b.label}
              sx={{
                position: 'absolute',
                left: 10,
                right: 10,
                top: 8 + b.top,
                height: b.height,
                borderRadius: 1.5,
                bgcolor: alpha(b.color, 0.14),
                border: `1px solid ${alpha(b.color, 0.45)}`,
                px: 1,
                py: 0.75,
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 700, color: b.color, fontSize: 11 }}>
                {b.label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Stack>
    </>
  );
}

CalendarioScreen.propTypes = { t: PropTypes.func.isRequired };

function ReservasScreen({ t }) {
  return (
    <>
      <MockChrome
        title={t('schoolPlatform.mock.reservas.title')}
        subtitle={t('schoolPlatform.mock.reservas.subtitle')}
      />
      <Row
        time={t('schoolPlatform.mock.reservas.channelWeb')}
        title={t('schoolPlatform.mock.reservas.row1Title')}
        meta={t('schoolPlatform.mock.reservas.row1Meta')}
        accent={C.lesson}
      />
      <Row
        time={t('schoolPlatform.mock.reservas.channelApp')}
        title={t('schoolPlatform.mock.reservas.row2Title')}
        meta={t('schoolPlatform.mock.reservas.row2Meta')}
        accent={C.booking}
      />
      <Row
        time={t('schoolPlatform.mock.reservas.channelWa')}
        title={t('schoolPlatform.mock.reservas.row3Title')}
        meta={t('schoolPlatform.mock.reservas.row3Meta')}
        accent={C.pending}
      />
      <Row
        time={t('schoolPlatform.mock.reservas.channelDesk')}
        title={t('schoolPlatform.mock.reservas.row4Title')}
        meta={t('schoolPlatform.mock.reservas.row4Meta')}
        accent={C.text}
      />
    </>
  );
}

ReservasScreen.propTypes = { t: PropTypes.func.isRequired };

function FinanzasScreen({ t }) {
  return (
    <>
      <MockChrome
        title={t('schoolPlatform.mock.finanzas.title')}
        subtitle={t('schoolPlatform.mock.finanzas.subtitle')}
      />
      <Stack direction="row" spacing={1.5} sx={{ p: 1.5 }}>
        {[
          { label: t('schoolPlatform.mock.finanzas.metric1Label'), value: t('schoolPlatform.mock.finanzas.metric1Value') },
          { label: t('schoolPlatform.mock.finanzas.metric2Label'), value: t('schoolPlatform.mock.finanzas.metric2Value') },
        ].map((mtr) => (
          <Box
            key={mtr.label}
            sx={{
              flex: 1,
              p: 1.5,
              borderRadius: 1.5,
              border: `1px solid ${C.border}`,
              bgcolor: alpha(C.text, 0.02),
            }}
          >
            <Typography variant="caption" sx={{ color: C.muted, fontWeight: 600 }}>
              {mtr.label}
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 800, mt: 0.5, letterSpacing: -0.4 }}>
              {mtr.value}
            </Typography>
          </Box>
        ))}
      </Stack>
      <Row
        time={t('schoolPlatform.mock.finanzas.row1Time')}
        title={t('schoolPlatform.mock.finanzas.row1Title')}
        meta={t('schoolPlatform.mock.finanzas.row1Meta')}
        accent={C.booking}
      />
      <Row
        time={t('schoolPlatform.mock.finanzas.row2Time')}
        title={t('schoolPlatform.mock.finanzas.row2Title')}
        meta={t('schoolPlatform.mock.finanzas.row2Meta')}
        accent={C.lesson}
      />
      <Row
        time={t('schoolPlatform.mock.finanzas.row3Time')}
        title={t('schoolPlatform.mock.finanzas.row3Title')}
        meta={t('schoolPlatform.mock.finanzas.row3Meta')}
        accent={C.pending}
      />
    </>
  );
}

FinanzasScreen.propTypes = { t: PropTypes.func.isRequired };

const SCREENS = {
  hoy: HoyScreen,
  calendario: CalendarioScreen,
  reservas: ReservasScreen,
  finanzas: FinanzasScreen,
};

export default function ProductMock({ beat, floating }) {
  const { translate } = useLocales();
  const Screen = SCREENS[beat] || HoyScreen;

  return (
    <Box
      component={m.div}
      animate={
        floating
          ? { y: [0, -10, 0] }
          : undefined
      }
      transition={
        floating
          ? { duration: 6, repeat: Infinity, ease: 'easeInOut' }
          : undefined
      }
      sx={FRAME_SX}
    >
      <AnimatePresence mode="wait">
        <Box
          component={m.div}
          key={beat}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <Screen t={translate} />
        </Box>
      </AnimatePresence>
    </Box>
  );
}

ProductMock.propTypes = {
  beat: PropTypes.oneOf(['hoy', 'calendario', 'reservas', 'finanzas']).isRequired,
  floating: PropTypes.bool,
};
