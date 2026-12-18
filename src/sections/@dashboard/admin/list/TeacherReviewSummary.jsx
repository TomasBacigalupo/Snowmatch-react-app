import PropTypes from 'prop-types';
import { useMemo } from 'react';
import merge from 'lodash/merge';
import ReactApexChart from 'react-apexcharts';
import { useTranslation } from 'react-i18next';
// @mui
import { Box, Card, Skeleton, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
// components
import { BaseOptionChart } from '../../../../components/chart';
import { fNumber } from '../../../../utils/formatNumber';
import { formatAdminBookingResortLabel } from '../../../../utils/adminBookingResortOptions';

// ----------------------------------------------------------------------

function MetricCell({ title, value, hint }) {
  return (
    <Stack spacing={0.15} sx={{ minWidth: 0, flex: 1, py: 0.25 }}>
      <Typography
        variant="caption"
        sx={{ color: 'text.secondary', fontWeight: 600, lineHeight: 1.2 }}
        noWrap
      >
        {title}
      </Typography>
      <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }} noWrap>
        {value}
      </Typography>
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
  hint: PropTypes.string,
};

function formatCountList(items, formatItem, max = 3) {
  if (!items?.length) return '';
  return items
    .slice(0, max)
    .map((item) => `${formatItem(item)} (${fNumber(item.count)})`)
    .join(' · ');
}

TeacherReviewSummary.propTypes = {
  summary: PropTypes.object,
  loading: PropTypes.bool,
};

export default function TeacherReviewSummary({ summary, loading = false }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const baseChart = BaseOptionChart();

  const primaryKpis = useMemo(() => {
    const data = summary || {};
    return [
      {
        key: 'total',
        title: t('adminReview.summary.total'),
        value: fNumber(data.total || 0),
      },
      {
        key: 'newLast30Days',
        title: t('adminReview.summary.newLast30Days'),
        value: fNumber(data.newLast30Days || 0),
      },
      {
        key: 'pending',
        title: t('adminReview.summary.pending'),
        value: fNumber(data.pending || 0),
      },
      {
        key: 'authorized',
        title: t('adminReview.summary.authorized'),
        value: fNumber(data.authorized || 0),
      },
      {
        key: 'withLessons',
        title: t('adminReview.summary.withLessons'),
        value: fNumber(data.withLessons || 0),
      },
    ];
  }, [summary, t]);

  const topResortsHint = useMemo(() => {
    const resorts = (summary?.byResort || []).filter((r) => r.key !== 'none' && r.count > 0);
    if (!resorts.length) return undefined;
    return t('adminReview.summary.topResorts', {
      list: formatCountList(resorts, (item) =>
        formatAdminBookingResortLabel(item.key, t)
      ),
    });
  }, [summary, t]);

  const byLevelHint = useMemo(() => {
    const levels = (summary?.byLevel || []).filter((r) => r.count > 0);
    if (!levels.length) return undefined;
    return t('adminReview.summary.byLevel', {
      list: formatCountList(levels, (item) =>
        item.key === 'unknown'
          ? t('adminReview.summary.levelUnknown')
          : t('adminReview.summary.level', { level: item.key })
      ),
    });
  }, [summary, t]);

  const declinedHint = useMemo(() => {
    if (!summary) return undefined;
    return t('adminReview.summary.declinedHint', { count: fNumber(summary.declined || 0) });
  }, [summary, t]);

  const availableHint = useMemo(() => {
    if (!summary) return undefined;
    return t('adminReview.summary.availableHint', { count: fNumber(summary.available || 0) });
  }, [summary, t]);

  const monthBuckets = useMemo(
    () => summary?.firstLessonsByMonth || [],
    [summary]
  );

  const chartOptions = useMemo(
    () =>
      merge(baseChart, {
        colors: [theme.palette.primary.main],
        chart: { sparkline: { enabled: false } },
        xaxis: {
          categories: monthBuckets.map((item) =>
            t(`adminReview.months.${item.month}`, { defaultValue: String(item.month) })
          ),
          labels: {
            style: { colors: theme.palette.text.secondary, fontSize: '11px' },
          },
        },
        yaxis: {
          labels: {
            formatter: (value) => fNumber(value),
            style: { colors: theme.palette.text.secondary, fontSize: '11px' },
          },
        },
        tooltip: {
          y: {
            formatter: (value) =>
              t('adminReview.summary.chartTooltip', { count: fNumber(value) }),
            title: { formatter: () => '' },
          },
        },
        plotOptions: {
          bar: {
            borderRadius: 3,
            columnWidth: '55%',
          },
        },
        grid: {
          borderColor: theme.palette.divider,
          padding: { left: 8, right: 8 },
        },
      }),
    [baseChart, monthBuckets, t, theme]
  );

  const chartSeries = [
    {
      name: t('adminReview.summary.chartSeries'),
      data: monthBuckets.map((item) => item.count || 0),
    },
  ];

  if (loading && !summary) {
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
          <Box
            sx={{
              display: 'grid',
              gap: 1.25,
              gridTemplateColumns: {
                xs: 'repeat(2, minmax(0, 1fr))',
                sm: 'repeat(5, minmax(0, 1fr))',
              },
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
        <Card
          sx={{
            p: 2,
            border: (th) => `1px solid ${th.palette.divider}`,
            boxShadow: 'none',
            borderRadius: 1.5,
          }}
        >
          <Skeleton width={220} height={20} sx={{ mb: 1.5 }} />
          <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 1 }} />
        </Card>
      </Stack>
    );
  }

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
                hint={
                  item.key === 'total'
                    ? topResortsHint
                    : item.key === 'newLast30Days'
                    ? byLevelHint
                    : item.key === 'pending'
                    ? declinedHint
                    : item.key === 'authorized'
                    ? availableHint
                    : undefined
                }
              />
            </Box>
          ))}
        </Box>
      </Card>

      <Card
        sx={{
          p: { xs: 1.5, sm: 2 },
          border: (th) => `1px solid ${th.palette.divider}`,
          boxShadow: 'none',
          borderRadius: 1.5,
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
          {t('adminReview.summary.chartTitle')}
        </Typography>
        <ReactApexChart type="bar" series={chartSeries} options={chartOptions} height={180} />
      </Card>
    </Stack>
  );
}
