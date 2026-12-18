import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';
import { Box, Card, IconButton, Skeleton, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import Iconify from '../../../../components/Iconify';

const CARD_SX = {
  mb: 2,
  px: { xs: 1.5, sm: 2 },
  py: 1.25,
  border: (th) => `1px solid ${th.palette.divider}`,
  boxShadow: 'none',
  borderRadius: 1.5,
};

const GRID_SX = {
  display: 'grid',
  minWidth: 0,
  gap: { xs: 1.25, sm: 0 },
  gridTemplateColumns: {
    xs: 'repeat(2, minmax(0, 1fr))',
    sm: 'repeat(5, minmax(0, 1fr))',
  },
};

function formatCurrencyAmount(amount, currency = 'ARS') {
  try {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
    }).format(amount || 0);
  } catch {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
    }).format(amount || 0);
  }
}

function formatCurrencyLines(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return [formatCurrencyAmount(0, 'ARS')];
  }
  return rows.map((row) => formatCurrencyAmount(row.amount, row.currency || 'ARS'));
}

function MetricCell({ title, value, color, isMoney, showMoney, onToggleMoney }) {
  const moneyLines = Array.isArray(value) ? value : [value];
  return (
    <Stack spacing={0.15} sx={{ minWidth: 0, flex: 1, py: 0.25 }}>
      <Typography
        variant="caption"
        sx={{ color: 'text.secondary', fontWeight: 600, lineHeight: 1.2 }}
        noWrap
      >
        {title}
      </Typography>
      {isMoney ? (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.25, minWidth: 0 }}>
          {showMoney ? (
            <Stack spacing={0} sx={{ minWidth: 0 }}>
              {moneyLines.map((line) => (
                <Typography
                  key={line}
                  variant="subtitle1"
                  sx={{ fontWeight: 700, lineHeight: 1.2, color: 'text.primary' }}
                  noWrap
                >
                  {line}
                </Typography>
              ))}
            </Stack>
          ) : (
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 700, lineHeight: 1.2, color: 'text.primary' }}
              noWrap
            >
              ••••••••
            </Typography>
          )}
          <IconButton
            size="small"
            onClick={onToggleMoney}
            aria-label={showMoney ? 'Ocultar montos' : 'Mostrar montos'}
            sx={{
              p: 0.35,
              color,
              '&:hover': { bgcolor: alpha(color, 0.12) },
            }}
          >
            <Iconify
              icon={showMoney ? 'eva:eye-fill' : 'eva:eye-off-fill'}
              sx={{ width: 16, height: 16 }}
            />
          </IconButton>
        </Box>
      ) : (
        <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }} noWrap>
          {value}
        </Typography>
      )}
    </Stack>
  );
}

MetricCell.propTypes = {
  title: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number, PropTypes.array]),
  color: PropTypes.string,
  isMoney: PropTypes.bool,
  showMoney: PropTypes.bool,
  onToggleMoney: PropTypes.func,
};

AgencyBookingsSummary.propTypes = {
  summary: PropTypes.shape({
    bookingCount: PropTypes.number,
    acceptedCount: PropTypes.number,
    pendingCount: PropTypes.number,
    revenueByCurrency: PropTypes.array,
    unpaidByCurrency: PropTypes.array,
  }),
  loading: PropTypes.bool,
};

export default function AgencyBookingsSummary({ summary, loading = false }) {
  const theme = useTheme();
  const [showMoney, setShowMoney] = useState(false);

  const metrics = useMemo(() => {
    const data = summary || {
      bookingCount: 0,
      acceptedCount: 0,
      pendingCount: 0,
      revenueByCurrency: [],
      unpaidByCurrency: [],
    };
    return [
      {
        key: 'total',
        title: 'Reservas',
        value: data.bookingCount || 0,
        color: theme.palette.text.primary,
      },
      {
        key: 'accepted',
        title: 'Aceptadas',
        value: data.acceptedCount || 0,
        color: theme.palette.success.main,
      },
      {
        key: 'pending',
        title: 'Pendientes',
        value: data.pendingCount || 0,
        color: theme.palette.warning.main,
      },
      {
        key: 'revenue',
        title: 'Ingresos',
        value: formatCurrencyLines(data.revenueByCurrency),
        color: theme.palette.info.main,
        isMoney: true,
      },
      {
        key: 'debt',
        title: 'Deuda',
        value: formatCurrencyLines(data.unpaidByCurrency),
        color: theme.palette.error.main,
        isMoney: true,
      },
    ];
  }, [summary, theme]);

  if (loading && !summary) {
    return (
      <Card sx={CARD_SX}>
        <Box
          sx={{
            ...GRID_SX,
            gap: 1.25,
          }}
        >
          {Array.from({ length: 5 }).map((_, index) => (
            <Stack key={`kpi-skel-${index}`} spacing={0.5}>
              <Skeleton width="60%" height={14} />
              <Skeleton width="40%" height={24} />
            </Stack>
          ))}
        </Box>
      </Card>
    );
  }

  return (
    <Card sx={CARD_SX}>
      <Box sx={GRID_SX}>
        {metrics.map((metric, index) => (
          <Box
            key={metric.key}
            sx={{
              display: 'flex',
              alignItems: 'flex-start',
              minWidth: 0,
              px: { xs: 0, sm: index === 0 ? 0 : 2 },
              borderLeft: {
                xs: 'none',
                sm: index === 0 ? 'none' : (th) => `1px solid ${th.palette.divider}`,
              },
            }}
          >
            <MetricCell
              title={metric.title}
              value={metric.value}
              color={metric.color}
              isMoney={metric.isMoney}
              showMoney={showMoney}
              onToggleMoney={() => setShowMoney((prev) => !prev)}
            />
          </Box>
        ))}
      </Box>
    </Card>
  );
}
