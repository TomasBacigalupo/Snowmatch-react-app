import PropTypes from 'prop-types';
import { useMemo } from 'react';
import merge from 'lodash/merge';
import ReactApexChart from 'react-apexcharts';
import {
  Box,
  Card,
  CardHeader,
  Divider,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import { BaseOptionChart } from '../../../../components/chart';
import { computeHoursByLevel, formatHours, getLessonHoursSeriesColors } from './memberLessonHoursUtils';

MemberLessonHoursMixPanel.propTypes = {
  teachers: PropTypes.array,
  totals: PropTypes.shape({
    assigned: PropTypes.number,
    required: PropTypes.number,
    total: PropTypes.number,
  }).isRequired,
  period: PropTypes.string,
  loading: PropTypes.bool,
};

export default function MemberLessonHoursMixPanel({
  teachers = [],
  totals,
  period = '',
  loading = false,
}) {
  const theme = useTheme();
  const { t } = useTranslation();

  const hoursByLevel = useMemo(() => computeHoursByLevel(teachers), [teachers]);

  const assigned = Number(totals.assigned || 0);
  const required = Number(totals.required || 0);
  const hasMix = assigned + required > 0;
  const seriesColors = getLessonHoursSeriesColors(theme);

  const chartOptions = merge(BaseOptionChart(), {
    labels: [
      t('generalApp.memberLessonHours.assigned'),
      t('generalApp.memberLessonHours.required'),
    ],
    colors: [seriesColors.assigned, seriesColors.required],
    legend: {
      position: 'bottom',
      horizontalAlign: 'center',
    },
    stroke: { width: 0 },
    plotOptions: {
      pie: {
        donut: {
          size: '72%',
          labels: {
            show: true,
            total: {
              show: true,
              label: t('generalApp.memberLessonHours.total'),
              formatter: () => `${formatHours(totals.total)}h`,
            },
            value: {
              formatter: (value) => `${formatHours(value)}h`,
            },
          },
        },
      },
    },
    tooltip: {
      y: {
        formatter: (value) => `${formatHours(value)} h`,
      },
    },
  });

  const series = [assigned, required];

  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader
        title={t('generalApp.memberLessonHours.mixTitle')}
        subheader={t('generalApp.memberLessonHours.mixSubtitle', { period })}
      />
      <Box sx={{ px: 2, pb: 3 }}>
        {loading ? (
          <Stack alignItems="center" spacing={2} sx={{ py: 2 }}>
            <Skeleton variant="circular" width={160} height={160} />
            <Skeleton width="80%" />
            <Skeleton width="60%" />
          </Stack>
        ) : !hasMix ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 6, textAlign: 'center' }}>
            {t('generalApp.memberLessonHours.emptyTeachers', { period })}
          </Typography>
        ) : (
          <>
            <Box dir="ltr">
              <ReactApexChart type="donut" series={series} options={chartOptions} height={260} />
            </Box>

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
              {t('generalApp.memberLessonHours.byLevelTitle')}
            </Typography>

            <Stack spacing={1.25}>
              {hoursByLevel.map((row) => (
                <Stack
                  key={row.level == null ? 'none' : row.level}
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  spacing={1}
                >
                  <Typography variant="body2" color="text.secondary">
                    {row.level == null
                      ? t('generalApp.memberLessonHours.levelUnknown')
                      : t('generalApp.memberLessonHours.levelLabel', { level: row.level })}
                  </Typography>
                  <Typography variant="subtitle2">{formatHours(row.total)}h</Typography>
                </Stack>
              ))}
            </Stack>
          </>
        )}
      </Box>
    </Card>
  );
}
