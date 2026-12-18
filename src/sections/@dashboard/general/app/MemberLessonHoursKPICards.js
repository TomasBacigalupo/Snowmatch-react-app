import PropTypes from 'prop-types';
import { useTheme } from '@mui/material/styles';
import { Box, Card, Skeleton, Stack, Tooltip, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import Iconify from '../../../../components/Iconify';
import { formatHours } from './memberLessonHoursUtils';

const KPI_CARDS = [
  {
    key: 'total',
    titleKey: 'generalApp.memberLessonHours.kpi.total',
    tooltipKey: 'generalApp.memberLessonHours.kpi.totalTooltip',
    icon: 'eva:clock-fill',
    color: 'primary',
    format: 'hours',
  },
  {
    key: 'assigned',
    titleKey: 'generalApp.memberLessonHours.kpi.assigned',
    tooltipKey: 'generalApp.memberLessonHours.kpi.assignedTooltip',
    icon: 'eva:checkmark-circle-2-fill',
    color: 'primary',
    format: 'hours',
  },
  {
    key: 'required',
    titleKey: 'generalApp.memberLessonHours.kpi.required',
    tooltipKey: 'generalApp.memberLessonHours.kpi.requiredTooltip',
    icon: 'eva:people-fill',
    color: 'warning',
    format: 'hours',
  },
  {
    key: 'teachers',
    titleKey: 'generalApp.memberLessonHours.kpi.teachers',
    tooltipKey: 'generalApp.memberLessonHours.kpi.teachersTooltip',
    icon: 'eva:person-fill',
    color: 'info',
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

  const getCardColor = (color) => {
    const colorMap = {
      primary: theme.palette.primary.main,
      warning: theme.palette.warning.main,
      info: theme.palette.info.main,
    };
    return colorMap[color] || theme.palette.primary.main;
  };

  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} sx={{ flexWrap: 'wrap' }}>
      {KPI_CARDS.map((card) => {
        const color = getCardColor(card.color);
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
                p: 3,
                minWidth: { xs: '100%', sm: 180 },
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Box sx={{ flexGrow: 1 }}>
                <Typography
                  variant="subtitle2"
                  sx={{
                    color: 'text.secondary',
                    mb: 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Iconify icon={card.icon} sx={{ width: 20, height: 20, color }} />
                  {t(card.titleKey)}
                </Typography>

                <Typography variant="h4" sx={{ color, fontWeight: 'bold' }}>
                  {loading ? <Skeleton width={72} /> : value}
                </Typography>
              </Box>

              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  backgroundColor: `${color}15`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Iconify icon={card.icon} sx={{ width: 28, height: 28, color }} />
              </Box>
            </Card>
          </Tooltip>
        );
      })}
    </Stack>
  );
}
