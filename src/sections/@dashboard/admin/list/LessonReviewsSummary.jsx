import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Box, Card, Skeleton, Stack, Typography } from '@mui/material';
import { fNumber } from '../../../../utils/formatNumber';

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

LessonReviewsSummary.propTypes = {
  summary: PropTypes.shape({
    totalReviews: PropTypes.number,
    bookingsWithoutReview: PropTypes.number,
  }),
  loading: PropTypes.bool,
};

export default function LessonReviewsSummary({ summary, loading = false }) {
  const { t } = useTranslation();
  const items = [
    {
      key: 'totalReviews',
      title: t('adminReviews.summary.totalReviews'),
      value: fNumber(summary?.totalReviews || 0),
    },
    {
      key: 'bookingsWithoutReview',
      title: t('adminReviews.summary.bookingsWithoutReview'),
      value: fNumber(summary?.bookingsWithoutReview || 0),
    },
  ];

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
        {loading ? (
          <Box
            sx={{
              display: 'grid',
              gap: { xs: 1.25, sm: 0 },
              gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(2, minmax(0, 1fr))' },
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
              flex: 1,
              minWidth: 0,
              gap: { xs: 1.25, sm: 0 },
              gridTemplateColumns: {
                xs: 'repeat(2, minmax(0, 1fr))',
                sm: 'repeat(2, minmax(0, 1fr))',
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
                    sm: index === 0 ? 'none' : (th) => `1px solid ${th.palette.divider}`,
                  },
                }}
              >
                <MetricCell title={item.title} value={item.value} />
              </Box>
            ))}
          </Box>
        )}
      </Card>
    </Stack>
  );
}
