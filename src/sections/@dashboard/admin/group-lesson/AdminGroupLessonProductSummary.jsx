import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Box, Card, Skeleton, Stack, Typography } from '@mui/material';
import { fNumber } from '../../../../utils/formatNumber';
import {
  formatGroupLessonAverageStars,
  formatGroupLessonOverviewRevenue,
} from '../../../../utils/adminGroupLessonResortForm';

function MetricCell({ title, value }) {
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
    </Stack>
  );
}

MetricCell.propTypes = {
  title: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

AdminGroupLessonProductSummary.propTypes = {
  overview: PropTypes.object,
  loading: PropTypes.bool,
};

export default function AdminGroupLessonProductSummary({ overview, loading = false }) {
  const { t } = useTranslation();
  const items = [
    {
      key: 'bookingCount',
      title: t('adminGroupLessonProduct.stats.bookings'),
      value: fNumber(overview?.bookingCount || 0),
    },
    {
      key: 'revenue',
      title: t('adminGroupLessonProduct.stats.revenue'),
      value: formatGroupLessonOverviewRevenue(overview),
    },
    {
      key: 'averageStars',
      title: t('adminGroupLessonProduct.stats.averageStars'),
      value: formatGroupLessonAverageStars(overview?.averageStars),
    },
    {
      key: 'reviewCount',
      title: t('adminGroupLessonProduct.stats.reviews'),
      value: fNumber(overview?.reviewCount || 0),
    },
    {
      key: 'bookingsWithoutReview',
      title: t('adminGroupLessonProduct.stats.bookingsWithoutReview'),
      value: fNumber(overview?.bookingsWithoutReview || 0),
    },
  ];

  return (
    <Card
      sx={{
        px: { xs: 1.5, sm: 2 },
        py: 1.25,
        mb: 2,
        border: (th) => `1px solid ${th.palette.divider}`,
        boxShadow: 'none',
        borderRadius: 1.5,
      }}
    >
      {loading ? (
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 1.25, sm: 0 },
            gridTemplateColumns: {
              xs: 'repeat(2, minmax(0, 1fr))',
              md: 'repeat(5, minmax(0, 1fr))',
            },
          }}
        >
          {items.map((item) => (
            <Stack key={item.key} spacing={0.5} sx={{ px: { sm: 1 } }}>
              <Skeleton width="60%" height={14} />
              <Skeleton width="40%" height={24} />
            </Stack>
          ))}
        </Box>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 1.25, sm: 0 },
            gridTemplateColumns: {
              xs: 'repeat(2, minmax(0, 1fr))',
              md: 'repeat(5, minmax(0, 1fr))',
            },
          }}
        >
          {items.map((item, index) => (
            <Box
              key={item.key}
              sx={{
                display: 'flex',
                alignItems: 'center',
                minWidth: 0,
                px: { xs: 0, sm: index === 0 ? 0 : 2 },
                borderLeft: {
                  xs: 'none',
                  md: index === 0 ? 'none' : (th) => `1px solid ${th.palette.divider}`,
                },
              }}
            >
              <MetricCell title={item.title} value={item.value} />
            </Box>
          ))}
        </Box>
      )}
    </Card>
  );
}
