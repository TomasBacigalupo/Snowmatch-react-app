import PropTypes from 'prop-types';
import { useTheme } from '@mui/material/styles';
import { Box, Card, Skeleton, Stack, Tooltip, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import Iconify from '../../../../components/Iconify';
import { formatHours, getLessonHoursSeriesColors } from './memberLessonHoursUtils';

const KPI_CARDS = [
  {
    key: 'total',
    titleKey: 'generalApp.memberLessonHours.kpi.total',
    tooltipKey: 'generalApp.memberLessonHours.kpi.totalTooltip',
    icon: 'eva:clock-fill',
    format: 'hours',
  },
  {
    key: 'assigned',
    titleKey: 'generalApp.memberLessonHours.kpi.assigned',
    tooltipKey: 'generalApp.memberLessonHours.kpi.assignedTooltip',
    icon: 'eva:checkmark-circle-2-fill',
    format: 'hours',
  },
  {
    key: 'required',
    titleKey: 'generalApp.memberLessonHours.kpi.required',
    tooltipKey: 'generalApp.memberLessonHours.kpi.requiredTooltip',
    icon: 'eva:people-fill',
    format: 'hours',
  },
  {
    key: 'teachers',
    titleKey: 'generalApp.memberLessonHours.kpi.teachers',
    tooltipKey: 'generalApp.memberLessonHours.kpi.teachersTooltip',
    icon: 'eva:person-fill',
    format: 'count',
  },
];

MemberLessonHoursKPICards.propTypes = {
  totals: PropTypes.shape({
    total: PropTypes.number,
    assigned: PropTypes.number,
    required: PropTypes.number,
    teachers: PropTypes.number,
  }).isRequired,
  period: PropTypes.string,
  loading: PropTypes.bool,
};

export default function MemberLessonHoursKPICards({ totals, period = '', loading = false }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const seriesColors = getLessonHoursSeriesColors(theme);

  const colorByKey = {
    total: theme.palette.primary.main,
    assigned: seriesColors.assigned,
    required: seriesColors.required,
    teachers: theme.palette.primary.main,
  };

  return (
    <Stack
      direction="row"
      spacing={1.5}
      sx={{
        overflowX: 'auto',
        pb: 0.5,
        mx: { xs: -1, sm: 0 },
        px: { xs: 1, sm: 0 },
      }}
    >
      {KPI_CARDS.map((card) => {
        const color = colorByKey[card.key];
        const value =
          card.format === 'hours' ? `${formatHours(totals[card.key])}h` : String(totals[card.key] ?? 0);
        const tooltip =
          card.key === 'total'
            ? t(card.tooltipKey, { period })
            : t(card.tooltipKey);

        return (
          <Tooltip key={card.key} title={tooltip} arrow>
            <Card
              sx={{
                p: 1.75,
                minHeight: 72,
                flex: '1 1 0',
                minWidth: 140,
                boxSizing: 'border-box',
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
              }}
            >
              <Stack direction="row" spacing={1.25} alignItems="center" sx={{ height: '100%' }}>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: 1.5,
                    flexShrink: 0,
                    bgcolor: `${color}18`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Iconify icon={card.icon} sx={{ width: 18, height: 18, color }} />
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
                    {t(card.titleKey)}
                  </Typography>
                  <Typography
                    variant="h5"
                    sx={{ color, fontWeight: 700, lineHeight: 1.2, whiteSpace: 'nowrap' }}
                  >
                    {loading ? <Skeleton width={36} /> : value}
                  </Typography>
                </Box>
              </Stack>
            </Card>
          </Tooltip>
        );
      })}
    </Stack>
  );
}
