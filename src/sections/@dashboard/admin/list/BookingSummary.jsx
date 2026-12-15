import PropTypes from 'prop-types';
import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
// @mui
import {
  Box,
  Card,
  Grid,
  Typography,
  Stack,
  IconButton,
  Divider,
  Button,
  Collapse,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
// components
import Iconify from '../../../../components/Iconify';
import TeacherLevelHourRatesBar from '../financial/TeacherLevelHourRatesBar';
import { calcTeacherPayTotalWithLevelPrices } from '../../../../utils/teacherPayoutAmount';
import { buildDefaultLevelHourPrices } from '../../../../utils/teacherHourPricePresets';
import { getUniqueHoursFromBookings } from '../../../../utils/calendarEventStats';

// ----------------------------------------------------------------------

function sumRevenueByCurrency(bookings) {
  const totals = {};
  (bookings || []).forEach((booking) => {
    const currency = booking?.currency || 'ARS';
    totals[currency] = (totals[currency] || 0) + (Number(booking?.price) || 0);
  });
  return Object.entries(totals).sort(([a], [b]) => {
    if (a === 'ARS') return -1;
    if (b === 'ARS') return 1;
    return a.localeCompare(b);
  });
}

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

function formatHours(hours) {
  return `${Math.round(hours)}h`;
}

function MetricCell({ title, value, color, isRevenue, showRevenue, onToggleRevenue, hint }) {
  return (
    <Stack spacing={0.15} sx={{ minWidth: 0, flex: 1, py: 0.25 }}>
      <Typography
        variant="caption"
        sx={{ color: 'text.secondary', fontWeight: 600, lineHeight: 1.2 }}
        noWrap
      >
        {title}
      </Typography>
      {isRevenue ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, minWidth: 0 }}>
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 700, lineHeight: 1.2, color: 'text.primary' }}
            noWrap
          >
            {showRevenue ? value : '••••••••'}
          </Typography>
          <IconButton
            size="small"
            onClick={onToggleRevenue}
            sx={{
              p: 0.35,
              color,
              '&:hover': { bgcolor: alpha(color, 0.12) },
            }}
          >
            <Iconify
              icon={showRevenue ? 'eva:eye-fill' : 'eva:eye-off-fill'}
              sx={{ width: 16, height: 16 }}
            />
          </IconButton>
        </Box>
      ) : (
        <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }} noWrap>
          {value}
        </Typography>
      )}
      {hint ? (
        <Typography variant="caption" sx={{ color: 'text.disabled', lineHeight: 1.2 }} noWrap>
          {hint}
        </Typography>
      ) : null}
    </Stack>
  );
}

MetricCell.propTypes = {
  title: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  color: PropTypes.string,
  isRevenue: PropTypes.bool,
  showRevenue: PropTypes.bool,
  onToggleRevenue: PropTypes.func,
  hint: PropTypes.string,
};

BookingSummary.propTypes = {
  bookings: PropTypes.array,
  /** When true (admin /bookings/equipos), hide class-hour and capacity stats that do not apply to gear-only bookings. */
  isGearBookings: PropTypes.bool,
  /** When true, note that KPI count is the currently loaded page (server pagination). */
  isPartialPage: PropTypes.bool,
};

export default function BookingSummary({
  bookings,
  isGearBookings = false,
  isPartialPage = false,
}) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [showRevenue, setShowRevenue] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [levelPrices, setLevelPrices] = useState(() => buildDefaultLevelHourPrices());

  const handleLevelPriceChange = (levelKey, field, value) => {
    setLevelPrices((prev) => ({
      ...prev,
      [levelKey]: {
        ...prev[levelKey],
        [field]: value,
      },
    }));
  };

  const revenueByCurrency = useMemo(() => {
    const totals = sumRevenueByCurrency(bookings);
    return totals.length ? totals : [['ARS', 0]];
  }, [bookings]);

  const stats = useMemo(() => {
    const formatPrice = (price) =>
      new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency: 'ARS',
      }).format(price);

    return {
      total: bookings?.length || 0,
      assignedHours: getUniqueHoursFromBookings(bookings, {
        bookingType: 'ASSIGNED',
        eventType: 'CLASS',
      }),
      requiredHours: getUniqueHoursFromBookings(bookings, {
        bookingType: 'REFERRED',
        eventType: 'REFERRED',
      }),
      totalHours: getUniqueHoursFromBookings(bookings),
      totalAdults: bookings?.reduce((sum, booking) => sum + (booking.adults || 0), 0) || 0,
      totalChildren: bookings?.reduce((sum, booking) => sum + (booking.children || 0), 0) || 0,
      totalTeacherPayments: formatPrice(calcTeacherPayTotalWithLevelPrices(bookings, levelPrices)),
      revenueLabel: revenueByCurrency
        .map(([currency, amount]) => formatCurrencyAmount(amount, currency))
        .join(' · '),
      primaryRevenue: formatCurrencyAmount(
        revenueByCurrency[0]?.[1] || 0,
        revenueByCurrency[0]?.[0] || 'ARS'
      ),
    };
  }, [bookings, levelPrices, revenueByCurrency]);

  const primaryKpis = useMemo(() => {
    const items = [
      {
        key: 'totalBookings',
        title: t('adminBookings.summary.totalBookings'),
        value: stats.total,
        color: theme.palette.text.primary,
        hint: isPartialPage ? t('adminBookings.summary.loadedPageHint') : undefined,
      },
    ];

    if (!isGearBookings) {
      items.push({
        key: 'totalHours',
        title: t('adminBookings.summary.totalHours'),
        value: formatHours(stats.totalHours),
        color: theme.palette.warning.main,
      });
    }

    items.push({
      key: 'totalRevenue',
      title: t('adminBookings.summary.totalRevenue'),
      value: stats.primaryRevenue,
      color: theme.palette.info.main,
      isRevenue: true,
    });

    if (!isGearBookings) {
      items.push({
        key: 'totalPayments',
        title: t('adminBookings.summary.totalPayments'),
        value: stats.totalTeacherPayments,
        color: theme.palette.error.main,
        isRevenue: true,
      });
    }

    return items;
  }, [t, theme, stats, isGearBookings, isPartialPage]);

  const detailItems = useMemo(() => {
    if (isGearBookings) {
      return revenueByCurrency.slice(1).map(([currency, amount]) => ({
        key: `totalRevenue-${currency}`,
        title: `${t('adminBookings.summary.totalRevenue')} ${currency}`,
        value: formatCurrencyAmount(amount, currency),
        icon: 'eva:trending-up-fill',
        color: theme.palette.info.main,
        isRevenue: true,
      }));
    }

    return [
      {
        key: 'assignedHours',
        title: t('adminBookings.summary.assignedHours'),
        value: formatHours(stats.assignedHours),
        icon: 'eva:clock-fill',
        color: theme.palette.warning.main,
      },
      {
        key: 'requiredHours',
        title: t('adminBookings.summary.requiredHours'),
        value: formatHours(stats.requiredHours),
        icon: 'eva:calendar-fill',
        color: theme.palette.success.main,
      },
      {
        key: 'totalAdults',
        title: t('adminBookings.summary.totalAdults'),
        value: stats.totalAdults,
        icon: 'eva:people-fill',
        color: theme.palette.success.dark,
      },
      {
        key: 'totalChildren',
        title: t('adminBookings.summary.totalChildren'),
        value: stats.totalChildren,
        icon: 'eva:person-fill',
        color: theme.palette.warning.dark,
      },
      ...revenueByCurrency.slice(1).map(([currency, amount]) => ({
        key: `totalRevenue-${currency}`,
        title: `${t('adminBookings.summary.totalRevenue')} ${currency}`,
        value: formatCurrencyAmount(amount, currency),
        icon: 'eva:trending-up-fill',
        color: theme.palette.info.main,
        isRevenue: true,
      })),
    ];
  }, [t, theme, stats, isGearBookings, revenueByCurrency]);

  const showDetailSection = !isGearBookings || detailItems.length > 0;

  return (
    <Stack spacing={1} sx={{ mb: 2 }}>
      <Card
        sx={{
          px: { xs: 1.5, sm: 2 },
          py: 1.25,
          border: (th) => `1px solid ${th.palette.divider}`,
          boxShadow: 'none',
          borderRadius: 1.5,
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems={{ xs: 'stretch', md: 'center' }}
          spacing={{ xs: 1.25, md: 0 }}
        >
          <Box
            sx={{
              display: 'grid',
              flex: 1,
              minWidth: 0,
              gap: { xs: 1.25, sm: 0 },
              gridTemplateColumns: {
                xs: 'repeat(2, minmax(0, 1fr))',
                sm: `repeat(${primaryKpis.length}, minmax(0, 1fr))`,
              },
            }}
          >
            {primaryKpis.map((item, index) => (
              <Box
                key={item.key}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  minWidth: 0,
                  px: { xs: 0, sm: index === 0 ? 0 : 2 },
                  borderLeft: {
                    xs: 'none',
                    sm: index === 0 ? 'none' : (th) => `1px solid ${th.palette.divider}`,
                  },
                }}
              >
                <MetricCell
                  title={item.title}
                  value={item.value}
                  color={item.color}
                  isRevenue={item.isRevenue}
                  showRevenue={showRevenue}
                  onToggleRevenue={() => setShowRevenue((v) => !v)}
                  hint={item.hint}
                />
              </Box>
            ))}
          </Box>

          {showDetailSection && (
            <Box
              sx={{
                flexShrink: 0,
                pl: { md: 2 },
                ml: { md: 1 },
                borderLeft: { md: (th) => `1px solid ${th.palette.divider}` },
                alignSelf: { xs: 'flex-start', md: 'center' },
              }}
            >
              <Button
                color="inherit"
                size="small"
                onClick={() => setDetailOpen((o) => !o)}
                endIcon={
                  <Iconify
                    icon={detailOpen ? 'eva:chevron-up-fill' : 'eva:chevron-down-fill'}
                    sx={{ width: 16, height: 16 }}
                  />
                }
                sx={{
                  px: 0.5,
                  typography: 'caption',
                  fontWeight: 600,
                  color: 'text.secondary',
                  whiteSpace: 'nowrap',
                }}
              >
                {t('adminBookings.summary.viewDetail')}
              </Button>
            </Box>
          )}
        </Stack>
      </Card>

      {showDetailSection && (
        <Collapse in={detailOpen}>
          <Card
            sx={{
              p: 2.5,
              border: (th) => `1px solid ${th.palette.divider}`,
              boxShadow: 'none',
            }}
          >
            <Stack spacing={2.5}>
              {!isGearBookings && (
                <>
                  <TeacherLevelHourRatesBar
                    levelPrices={levelPrices}
                    onLevelPriceChange={handleLevelPriceChange}
                  />
                  <Divider />
                </>
              )}

              <Grid container spacing={2}>
                {detailItems.map((item) => (
                  <Grid item xs={12} sm={6} md={3} key={item.key}>
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={1.5}
                      sx={{
                        p: 1.5,
                        borderRadius: 1,
                        bgcolor: alpha(item.color, 0.06),
                      }}
                    >
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: alpha(item.color, 0.14),
                        }}
                      >
                        <Iconify
                          icon={item.icon}
                          sx={{ width: 20, height: 20, color: item.color }}
                        />
                      </Box>
                      <Stack spacing={0.25} sx={{ minWidth: 0 }}>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          {item.title}
                        </Typography>
                        {item.isRevenue ? (
                          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                            {showRevenue ? item.value : '••••••••'}
                          </Typography>
                        ) : (
                          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                            {item.value}
                          </Typography>
                        )}
                      </Stack>
                    </Stack>
                  </Grid>
                ))}
              </Grid>
            </Stack>
          </Card>
        </Collapse>
      )}
    </Stack>
  );
}
