import PropTypes from 'prop-types';
import { Stack, ToggleButton, ToggleButtonGroup } from '@mui/material';

TodayDeskFilters.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func,
  t: PropTypes.func.isRequired,
};

const FILTERS = [
  { value: 'all', labelKey: 'adminToday.filters.all' },
  { value: 'pendingPayment', labelKey: 'adminToday.filters.pendingPayment' },
  { value: 'missingInvoice', labelKey: 'adminToday.filters.missingInvoice' },
  { value: 'unassigned', labelKey: 'adminToday.filters.unassigned' },
];

export default function TodayDeskFilters({ value = 'all', onChange, t }) {
  return (
    <Stack direction="row" sx={{ mb: 2, overflowX: 'auto' }}>
      <ToggleButtonGroup
        exclusive
        size="small"
        value={value}
        onChange={(_event, next) => {
          if (next != null) onChange?.(next);
        }}
        sx={{
          flexWrap: 'nowrap',
          '& .MuiToggleButton-root': {
            px: 1.5,
            whiteSpace: 'nowrap',
            textTransform: 'none',
          },
        }}
      >
        {FILTERS.map((filter) => (
          <ToggleButton key={filter.value} value={filter.value}>
            {t(filter.labelKey)}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Stack>
  );
}
