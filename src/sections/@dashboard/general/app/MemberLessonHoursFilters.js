import PropTypes from 'prop-types';
import { useMemo } from 'react';
import { FormControl, InputLabel, MenuItem, Select, Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  ADMIN_BOOKING_RESORT_FILTER_OPTIONS,
  formatAdminBookingResortLabel,
} from '../../../../utils/adminBookingResortOptions';
import { SEASON_MONTHS, formatMonthLabel } from './memberLessonHoursUtils';

MemberLessonHoursFilters.propTypes = {
  year: PropTypes.number.isRequired,
  month: PropTypes.oneOfType([PropTypes.number, PropTypes.oneOf([''])]),
  resort: PropTypes.string.isRequired,
  yearOptions: PropTypes.arrayOf(PropTypes.number).isRequired,
  onYearChange: PropTypes.func.isRequired,
  onMonthChange: PropTypes.func.isRequired,
  onResortChange: PropTypes.func.isRequired,
};

export default function MemberLessonHoursFilters({
  year,
  month = '',
  resort,
  yearOptions,
  onYearChange,
  onMonthChange,
  onResortChange,
}) {
  const { t, i18n } = useTranslation();
  const locale = (i18n.language || 'es').split('-')[0];

  const monthOptions = useMemo(
    () =>
      SEASON_MONTHS.map((m) => ({
        value: m,
        label: formatMonthLabel(m, locale),
      })),
    [locale]
  );

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      alignItems={{ sm: 'center' }}
    >
      <FormControl size="small" sx={{ minWidth: 120 }}>
        <InputLabel id="member-lesson-hours-year-label">
          {t('generalApp.memberLessonHours.year')}
        </InputLabel>
        <Select
          labelId="member-lesson-hours-year-label"
          label={t('generalApp.memberLessonHours.year')}
          value={year}
          onChange={(e) => onYearChange(Number(e.target.value))}
        >
          {yearOptions.map((y) => (
            <MenuItem key={y} value={y}>
              {y}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <FormControl size="small" sx={{ minWidth: 160 }}>
        <InputLabel id="member-lesson-hours-month-label">
          {t('generalApp.memberLessonHours.month')}
        </InputLabel>
        <Select
          labelId="member-lesson-hours-month-label"
          label={t('generalApp.memberLessonHours.month')}
          value={month === '' || month == null ? '' : month}
          onChange={(e) => {
            const value = e.target.value;
            onMonthChange(value === '' ? '' : Number(value));
          }}
        >
          <MenuItem value="">
            {t('generalApp.memberLessonHours.allSeason')}
          </MenuItem>
          {monthOptions.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <FormControl size="small" sx={{ minWidth: 200 }}>
        <InputLabel id="member-lesson-hours-resort-label">
          {t('generalApp.memberLessonHours.resort')}
        </InputLabel>
        <Select
          labelId="member-lesson-hours-resort-label"
          label={t('generalApp.memberLessonHours.resort')}
          value={resort}
          onChange={(e) => onResortChange(e.target.value)}
        >
          {ADMIN_BOOKING_RESORT_FILTER_OPTIONS.map((option) => (
            <MenuItem key={option.value || 'all'} value={option.value}>
              {option.labelKey
                ? t(option.labelKey)
                : formatAdminBookingResortLabel(option.value, t) || option.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Stack>
  );
}
