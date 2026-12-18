import PropTypes from 'prop-types';
import { useMemo } from 'react';
import merge from 'lodash/merge';
import ReactApexChart from 'react-apexcharts';
import { Box, Card, CardHeader, Skeleton, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import { BaseOptionChart } from '../../../../components/chart';
import {
  TOP_TEACHERS_CHART_LIMIT,
  formatHours,
  getLessonHoursSeriesColors,
  getRowHours,
  getTeacherDisplayName,
  sortTeachersByTotalDesc,
} from './memberLessonHoursUtils';

MemberLessonHoursTeachersChart.propTypes = {
  teachers: PropTypes.array,
  period: PropTypes.string,
  loading: PropTypes.bool,
};

export default function MemberLessonHoursTeachersChart({
  teachers = [],
  period = '',
  loading = false,
}) {
  const theme = useTheme();
  const { t } = useTranslation();

  const ranked = useMemo(
    () => sortTeachersByTotalDesc(teachers).slice(0, TOP_TEACHERS_CHART_LIMIT),
    [teachers]
  );

  const categories = ranked.map((row) => getTeacherDisplayName(row));
  const assignedData = ranked.map((row) => getRowHours(row).assigned);
  const requiredData = ranked.map((row) => getRowHours(row).required);

  const chartHeight = Math.max(280, ranked.length * 36 + 80);
  const seriesColors = getLessonHoursSeriesColors(theme);

  const chartOptions = merge(BaseOptionChart(), {
    chart: {
      stacked: true,
      toolbar: { show: false },
    },
    colors: [seriesColors.assigned, seriesColors.required],
    plotOptions: {
      bar: {
        horizontal: true,
        barHeight: '64%',
        borderRadius: 4,
      },
    },
    stroke: {
      show: true,
      width: 1,
      colors: ['transparent'],
    },
    xaxis: {
      categories,
      labels: {
        formatter: (value) => formatHours(value),
      },
    },
    yaxis: {
      labels: {
        maxWidth: 140,
      },
    },
    tooltip: {
      y: {
        formatter: (value) => `${formatHours(value)} h`,
      },
    },
    legend: {
      position: 'top',
      horizontalAlign: 'right',
    },
  });

  const series = [
    {
      name: t('generalApp.memberLessonHours.assigned'),
      data: assignedData,
    },
    {
      name: t('generalApp.memberLessonHours.required'),
      data: requiredData,
    },
  ];

  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader
        title={t('generalApp.memberLessonHours.chartTitle')}
        subheader={
          teachers.length > TOP_TEACHERS_CHART_LIMIT
            ? t('generalApp.memberLessonHours.chartSubtitleTop', { count: TOP_TEACHERS_CHART_LIMIT })
            : t('generalApp.memberLessonHours.chartSubtitle')
        }
      />
      <Box sx={{ px: 2, pb: 3 }} dir="ltr">
        {loading ? (
          <Stack spacing={1.5} sx={{ py: 2 }}>
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} variant="rounded" height={28} />
            ))}
          </Stack>
        ) : ranked.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 6, textAlign: 'center' }}>
            {t('generalApp.memberLessonHours.emptyTeachers', { period })}
          </Typography>
        ) : (
          <ReactApexChart type="bar" series={series} options={chartOptions} height={chartHeight} />
        )}
      </Box>
    </Card>
  );
}
