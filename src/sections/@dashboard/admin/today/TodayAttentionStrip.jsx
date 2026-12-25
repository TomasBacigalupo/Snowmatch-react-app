import PropTypes from 'prop-types';
import {
  Box,
  Card,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Iconify from '../../../../components/Iconify';
import { fNumber } from '../../../../utils/formatNumber';
import { formatPendingTotalsLabel } from './todayDeskUtils';

TodayAttentionStrip.propTypes = {
  loading: PropTypes.bool,
  stats: PropTypes.object,
  activeFilter: PropTypes.string,
  onFilterChange: PropTypes.func,
  /** Card keys to show. All of them by default. */
  visibleKeys: PropTypes.arrayOf(PropTypes.string),
  t: PropTypes.func.isRequired,
};

export default function TodayAttentionStrip({
  loading,
  stats,
  activeFilter,
  onFilterChange,
  visibleKeys,
  t,
}) {
  const theme = useTheme();

  const pendingCount = stats?.pendingPaymentCount ?? 0;
  const pendingAmounts = formatPendingTotalsLabel(stats?.pendingPaymentTotals);
  const pendingValue =
    pendingAmounts != null
      ? `${fNumber(pendingCount)} - ${pendingAmounts}`
      : fNumber(pendingCount);

  const allCards = [
    {
      key: 'inClass',
      filter: 'inClass',
      label: t('adminToday.attention.inClass'),
      value: stats?.inClassCount ?? 0,
      icon: 'eva:play-circle-fill',
      color: theme.palette.success.main,
    },
    {
      key: 'pastEnd',
      filter: 'pastEnd',
      label: t('adminToday.attention.pastEnd'),
      value: stats?.pastEndCount ?? 0,
      icon: 'eva:clock-fill',
      color: theme.palette.warning.main,
    },
    {
      key: 'missed',
      filter: 'missed',
      label: t('adminToday.attention.missed'),
      value: stats?.missedCount ?? 0,
      icon: 'eva:close-circle-fill',
      color: theme.palette.error.main,
    },
    {
      key: 'unassigned',
      filter: 'unassigned',
      label: t('adminToday.attention.unassigned'),
      value: stats?.unassignedCount ?? 0,
      icon: 'eva:alert-circle-fill',
      color: theme.palette.error.main,
    },
    {
      key: 'teaching',
      filter: null,
      label: t('adminToday.attention.teaching'),
      value: stats?.teachingCount ?? 0,
      icon: 'eva:person-fill',
      color: theme.palette.primary.main,
    },
    {
      key: 'available',
      filter: null,
      label: t('adminToday.attention.available'),
      value: stats?.availableCount ?? 0,
      icon: 'eva:checkmark-circle-2-fill',
      color: theme.palette.success.main,
    },
    {
      key: 'pendingPayment',
      filter: 'pendingPayment',
      label: t('adminToday.attention.pendingPayment'),
      valueLabel: pendingValue,
      icon: 'eva:credit-card-fill',
      color: theme.palette.warning.main,
    },
    {
      key: 'missingInvoice',
      filter: 'missingInvoice',
      label: t('adminToday.attention.missingInvoice'),
      value: stats?.missingInvoiceCount ?? 0,
      icon: 'eva:file-text-fill',
      color: theme.palette.info.main,
    },
    {
      key: 'lessons',
      filter: null,
      label: t('adminToday.attention.lessons'),
      value: stats?.lessonCount ?? 0,
      icon: 'eva:book-open-fill',
      color: theme.palette.grey[600],
      muted: true,
    },
    {
      key: 'gear',
      filter: null,
      label: t('adminToday.attention.gear'),
      value: stats?.gearCount ?? 0,
      icon: 'eva:shopping-bag-fill',
      color: theme.palette.grey[600],
      muted: true,
    },
  ];
  const cards = visibleKeys ? allCards.filter((card) => visibleKeys.includes(card.key)) : allCards;

  return (
    <Stack
      direction="row"
      spacing={1.5}
      sx={{
        mb: 2,
        overflowX: 'auto',
        pb: 0.5,
        mx: { xs: -1, sm: 0 },
        px: { xs: 1, sm: 0 },
      }}
    >
      {cards.map((card) => {
        const isActive = Boolean(card.filter) && activeFilter === card.filter;
        const clickable = Boolean(card.filter);

        return (
          <Card
            key={card.key}
            component={clickable ? 'button' : 'div'}
            onClick={
              clickable
                ? () =>
                    onFilterChange?.(
                      activeFilter === card.filter ? 'all' : card.filter
                    )
                : undefined
            }
            sx={{
              p: 1.75,
              minHeight: 72,
              flex: '0 0 auto',
              width: 'fit-content',
              boxSizing: 'border-box',
              border: '1px solid',
              borderColor: isActive ? card.color : 'divider',
              bgcolor: isActive ? `${card.color}12` : 'background.paper',
              cursor: clickable ? 'pointer' : 'default',
              textAlign: 'left',
              appearance: 'none',
              font: 'inherit',
              transition: 'border-color 0.15s, background-color 0.15s',
              '&:hover': clickable
                ? { borderColor: card.color, bgcolor: `${card.color}08` }
                : undefined,
            }}
          >
            <Stack direction="row" spacing={1.25} alignItems="center" sx={{ height: '100%' }}>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 1.5,
                  flexShrink: 0,
                  bgcolor: `${card.color}18`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Iconify icon={card.icon} sx={{ width: 18, height: 18, color: card.color }} />
              </Box>
              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    display: 'block',
                    lineHeight: 1.2,
                    mb: 0.25,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {card.label}
                </Typography>
                <Typography
                  variant={card.muted ? 'h6' : 'h5'}
                  sx={{ color: card.color, fontWeight: 700, lineHeight: 1.2, whiteSpace: 'nowrap' }}
                >
                  {loading ? (
                    <Skeleton width={36} />
                  ) : (
                    card.valueLabel ?? fNumber(card.value)
                  )}
                </Typography>
              </Box>
            </Stack>
          </Card>
        );
      })}
    </Stack>
  );
}
