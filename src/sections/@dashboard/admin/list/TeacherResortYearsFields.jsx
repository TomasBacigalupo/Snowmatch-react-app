import PropTypes from 'prop-types';
import { useState } from 'react';
import { Button, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { formatAdminBookingResortLabel } from 'src/utils/adminBookingResortOptions';
import { normalizeResortKey, TEACHER_PAY_RESORT_KEYS } from 'src/utils/teacherPayBands';

TeacherResortYearsFields.propTypes = {
  resorts: PropTypes.array,
  yearsByResort: PropTypes.object,
  knownResorts: PropTypes.array,
  onChange: PropTypes.func,
  readOnly: PropTypes.bool,
  t: PropTypes.func.isRequired,
};

function resortKey(resort) {
  return normalizeResortKey(resort);
}

export default function TeacherResortYearsFields({
  resorts = [],
  yearsByResort = {},
  knownResorts = TEACHER_PAY_RESORT_KEYS,
  onChange,
  readOnly = false,
  t,
}) {
  const [pendingResort, setPendingResort] = useState('');
  const keys = [
    ...new Set(
      [...(resorts || []).map(resortKey), ...Object.keys(yearsByResort || {}).map(resortKey)].filter(Boolean)
    ),
  ];
  const addable = (knownResorts || TEACHER_PAY_RESORT_KEYS)
    .map(resortKey)
    .filter((resort) => resort && !keys.includes(resort));

  const addResort = () => {
    if (!pendingResort) return;
    onChange?.(pendingResort, yearsByResort?.[pendingResort] ?? '0');
    setPendingResort('');
  };

  if (!keys.length && readOnly) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t('adminReview.drawer.resortYearsEmpty')}
      </Typography>
    );
  }

  return (
    <Stack spacing={1.5}>
      {!keys.length ? (
        <Typography variant="body2" color="text.secondary">
          {t('adminReview.drawer.resortYearsEmpty')}
        </Typography>
      ) : (
        keys.map((resort) => (
          <TextField
            key={resort}
            size="small"
            type="number"
            label={t('adminReview.drawer.resortYearsField', {
              resort: formatAdminBookingResortLabel(resort, t) || resort,
            })}
            value={yearsByResort?.[resort] ?? yearsByResort?.[Object.keys(yearsByResort || {}).find((key) => resortKey(key) === resort)] ?? ''}
            onChange={(e) => onChange?.(resort, e.target.value)}
            inputProps={{ min: 0, step: 1 }}
            InputProps={{ readOnly }}
            disabled={readOnly}
          />
        ))
      )}
      {!readOnly && addable.length ? (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ xs: 'stretch', sm: 'center' }}>
          <TextField
            select
            size="small"
            label={t('adminReview.drawer.resortYearsAdd')}
            value={pendingResort}
            onChange={(e) => setPendingResort(e.target.value)}
            sx={{ minWidth: 220 }}
          >
            {addable.map((resort) => (
              <MenuItem key={resort} value={resort}>
                {formatAdminBookingResortLabel(resort, t) || resort}
              </MenuItem>
            ))}
          </TextField>
          <Button variant="outlined" onClick={addResort} disabled={!pendingResort}>
            {t('adminReview.drawer.resortYearsAddButton')}
          </Button>
        </Stack>
      ) : null}
    </Stack>
  );
}
