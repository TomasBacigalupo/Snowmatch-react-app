import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';
import { Box, Card, IconButton, Skeleton, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import Iconify from '../../../../components/Iconify';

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

function formatCurrencyList(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return formatCurrencyAmount(0, 'ARS');
  }
  return rows.map((row) => formatCurrencyAmount(row.amount, row.currency || 'ARS')).join(' · ');
}

function MetricCell({ title, value, color, isMoney, showMoney, onToggleMoney }) {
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, minWidth: 0 }}>
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 700, lineHeight: 1.2, color: 'text.primary' }}
            noWrap
          >
            {showMoney ? value : '••••••••'}
          </Typography>
          <IconButton
            size="small"
            onClick={onToggleMoney}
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
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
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
        value: formatCurrencyList(data.revenueByCurrency),
        color: theme.palette.info.main,
        isMoney: true,
      },
      {
        key: 'debt',
        title: 'Deuda',
        value: formatCurrencyList(data.unpaidByCurrency),
        color: theme.palette.error.main,
        isMoney: true,
      },
    ];
  }, [summary, theme]);

  return (
    <Card
      sx={{
        mb: 2,
        px: { xs: 2, sm: 2.5 },
        py: 1.5,
        border: (t) => `1px solid ${t.palette.divider}`,
        boxShadow: 'none',
      }}
    >
      {loading && !summary ? (
        <Stack direction="row" spacing={2}>
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={`kpi-skel-${index}`} variant="text" width="18%" height={40} />
          ))}
        </Stack>
      ) : (
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={{ xs: 1.25, sm: 2 }}
          divider={
            <Box
              sx={{
                display: { xs: 'none', sm: 'block' },
                width: 1,
                alignSelf: 'stretch',
                bgcolor: 'divider',
              }}
            />
          }
        >
          {metrics.map((metric) => (
            <MetricCell
              key={metric.key}
              title={metric.title}
              value={metric.value}
              color={metric.color}
              isMoney={metric.isMoney}
              showMoney={showMoney}
              onToggleMoney={() => setShowMoney((prev) => !prev)}
            />
          ))}
        </Stack>
      )}
    </Card>
  );
}
