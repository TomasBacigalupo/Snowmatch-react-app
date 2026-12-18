import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Box, Card, Skeleton, Stack, Typography } from '@mui/material';

function MetricCell({ title, value }) {
  return (
    <Stack spacing={0.15} sx={{ minWidth: 0, flex: 1, py: 0.25 }}>
      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, lineHeight: 1.2 }} noWrap>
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

SchoolMembersSummary.propTypes = {
  kpis: PropTypes.shape({
    total: PropTypes.number,
    pending: PropTypes.number,
    authorized: PropTypes.number,
    unauthorized: PropTypes.number,
  }),
  loading: PropTypes.bool,
};

export default function SchoolMembersSummary({ kpis, loading = false }) {
  const { t } = useTranslation();
  const items = [
    { key: 'total', title: t('adminSchoolMembers.summary.total'), value: kpis?.total ?? 0 },
    { key: 'pending', title: t('adminSchoolMembers.summary.pending'), value: kpis?.pending ?? 0 },
    { key: 'authorized', title: t('adminSchoolMembers.summary.authorized'), value: kpis?.authorized ?? 0 },
    { key: 'unauthorized', title: t('adminSchoolMembers.summary.unauthorized'), value: kpis?.unauthorized ?? 0 },
  ];

  return (
    <Card
      sx={{
        px: { xs: 1.5, sm: 2 },
        py: 1.25,
        mb: 2,
        border: (theme) => `1px solid ${theme.palette.divider}`,
        boxShadow: 'none',
        borderRadius: 1.5,
      }}
    >
      {loading ? (
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 1.25, sm: 0 },
            gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))' },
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
            gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))' },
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
                  sm: index === 0 ? 'none' : (theme) => `1px solid ${theme.palette.divider}`,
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
