import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Stack,
  InputAdornment,
  TextField,
  MenuItem,
  Chip,
  Button,
  Autocomplete,
  CircularProgress,
  Typography,
  Box,
  Popover,
  Badge,
} from '@mui/material';
import {
  formatAdminBookingResortLabel,
  getNamedAdminBookingResortFilterOptions,
} from 'src/utils/adminBookingResortOptions';
import { TEACHER_QUICK_CHIPS } from 'src/utils/teacherQuickChips';
// components
import Iconify from '../../../../components/Iconify';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { DateRangePicker } from '@mui/x-date-pickers-pro/DateRangePicker';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

// ----------------------------------------------------------------------

const MONTH_OPTION_VALUES = ['06', '07', '08', '09', '10'];

const BOOKING_FILTER_YEAR_RANGE = 8;

const fieldSx = {
  minWidth: { xs: '100%', sm: 140 },
  maxWidth: { sm: 200 },
  flex: { sm: '1 1 140px' },
};

const menuItemSx = {
  mx: 1,
  my: 0.5,
  borderRadius: 0.75,
  typography: 'body2',
};

/** Display label for teacher Autocomplete options (name + optional ID). */
function getTeacherOptionLabel(option) {
  if (option == null) return '';
  if (typeof option === 'string') return option;
  const name = `${option?.name || ''} ${option?.lastname || ''}`.trim();
  if (name) return option?.id != null ? `${name} (ID: ${option.id})` : name;
  return option?.id != null ? String(option.id) : '';
}

AdminTableToolbar.propTypes = {
  filterName: PropTypes.string,
  filterRole: PropTypes.string,
  filterLevel: PropTypes.number,
  filterMonth: PropTypes.string,
  /** Season / calendar year for admin booking month filter (optional). */
  filterYear: PropTypes.number,
  filterTeacherId: PropTypes.string,
  filterStudentId: PropTypes.string,
  filterResort: PropTypes.string,
  filterContacted: PropTypes.string,
  filterHasBooking: PropTypes.string,
  filterSortBy: PropTypes.string,
  onFilterName: PropTypes.func,
  onFilterRole: PropTypes.func,
  onFilterLevel: PropTypes.func,
  onFilterMonth: PropTypes.func,
  onFilterYear: PropTypes.func,
  onFilterTeacherId: PropTypes.func,
  onFilterStudentId: PropTypes.func,
  onFilterResort: PropTypes.func,
  onFilterContacted: PropTypes.func,
  onFilterHasBooking: PropTypes.func,
  onFilterSortBy: PropTypes.func,
  onFilterDate: PropTypes.func,
  optionsRole: PropTypes.arrayOf(PropTypes.string),
  optionsSortBy: PropTypes.arrayOf(PropTypes.string),
  bookings: PropTypes.bool,
  /** When true, hide instructor ID field and quick teacher chips (e.g. gear-only bookings). */
  hideInstructorFilters: PropTypes.bool,
  /** When true, hide the collapsible "More filters" section (e.g. resort admin bookings). */
  hideMoreFilters: PropTypes.bool,
  /** When set, resort filter is fixed to this value and the selector is disabled. */
  lockResort: PropTypes.string,
  /** Teacher options for name search Autocomplete (bookings toolbar). */
  teacherOptions: PropTypes.array,
  selectedTeacher: PropTypes.oneOfType([PropTypes.object, PropTypes.string]),
  onTeacherSearch: PropTypes.func,
  onTeacherSelect: PropTypes.func,
  teachersLoading: PropTypes.bool,
  teachersSearchError: PropTypes.bool,
  teacherSearchInput: PropTypes.string,
  /** Gear bookings: show rental period DateRangePicker. */
  showRentalDateRange: PropTypes.bool,
  filterRentalDateRange: PropTypes.array,
  onFilterRentalDateRange: PropTypes.func,
  /** Clients list: contacted / booking selects. */
  showClientFilters: PropTypes.bool,
};

export default function AdminTableToolbar({
  filterName,
  filterRole,
  filterLevel,
  filterMonth,
  filterYear,
  filterTeacherId,
  filterStudentId,
  filterResort,
  filterContacted = '',
  filterHasBooking = '',
  filterSortBy,
  filterDate,
  onFilterName,
  onFilterRole,
  onFilterLevel,
  onFilterMonth,
  onFilterYear,
  onFilterTeacherId,
  onFilterStudentId,
  onFilterResort,
  onFilterContacted,
  onFilterHasBooking,
  onFilterSortBy,
  optionsRole,
  optionsSortBy,
  bookings = false,
  hideInstructorFilters = false,
  hideMoreFilters = false,
  showRole = true,
  showLevel = true,
  showMountain = true,
  showTeacher = true,
  showName = true,
  showMonth = true,
  showTeacherId = true,
  showStudentId = true,
  showSearchAdmin = true,
  showResort = true,
  showClientFilters = false,
  showSortBy = false,
  lockResort = null,
  onFilterDate = null,
  teacherOptions = [],
  selectedTeacher = null,
  onTeacherSearch = null,
  onTeacherSelect = null,
  teachersLoading = false,
  teachersSearchError = false,
  teacherSearchInput = '',
  showRentalDateRange = false,
  filterRentalDateRange = [null, null],
  onFilterRentalDateRange = null,
}) {
  const { t } = useTranslation();
  const [filtersAnchor, setFiltersAnchor] = useState(null);
  const bookingYearOptions = Array.from(
    { length: BOOKING_FILTER_YEAR_RANGE },
    (_, i) => new Date().getFullYear() - i
  );

  // Prefer Autocomplete name search on bookings; fall back to plain Teacher ID elsewhere.
  const showTeacherNameSearch =
    bookings && showTeacherId && !hideInstructorFilters && typeof onTeacherSelect === 'function';

  const teacherNoOptionsText = teachersSearchError
    ? t('adminBookings.filters.teachersLoadError')
    : teacherSearchInput?.trim()
      ? t('adminBookings.filters.noTeachersFound')
      : t('adminBookings.filters.typeToSearchTeachers');

  const extraFilterCount = useMemo(() => {
    if (!bookings) return 0;
    let count = 0;
    if (filterName?.trim()) count += 1;
    if (filterStudentId) count += 1;
    return count;
  }, [bookings, filterName, filterStudentId]);

  const activeChips = useMemo(() => {
    const chips = [];
    if (bookings) {
      if (filterName?.trim()) {
        chips.push({
          key: 'name',
          label: filterName.trim(),
          onDelete: () => onFilterName?.(''),
        });
      }
      if (filterStudentId) {
        chips.push({
          key: 'student',
          label: `${t('adminBookings.filters.studentId')}: ${filterStudentId}`,
          onDelete: () => onFilterStudentId?.({ target: { value: '' } }),
        });
      }
      if (filterTeacherId && !hideInstructorFilters) {
        const chip = TEACHER_QUICK_CHIPS.find((c) => String(c.value) === String(filterTeacherId));
        const teacherLabel = chip?.name || getTeacherOptionLabel(selectedTeacher) || filterTeacherId;
        chips.push({
          key: 'teacher',
          label: teacherLabel,
          onDelete: () => onFilterTeacherId?.(''),
        });
      }
    } else {
      if (showResort && filterResort && !lockResort) {
        chips.push({
          key: 'resort',
          label: t('adminClients.filters.resortChip', {
            resort: formatAdminBookingResortLabel(filterResort, t),
            defaultValue: formatAdminBookingResortLabel(filterResort, t),
          }),
          onDelete: () => onFilterResort?.({ target: { value: '' } }),
        });
      }
      if (showClientFilters && filterContacted) {
        chips.push({
          key: 'contacted',
          label:
            filterContacted === 'true'
              ? t('adminClients.filters.contacted')
              : t('adminClients.filters.notContacted'),
          onDelete: () => onFilterContacted?.({ target: { value: '' } }),
        });
      }
      if (showClientFilters && filterHasBooking) {
        chips.push({
          key: 'hasBooking',
          label:
            filterHasBooking === 'true'
              ? t('adminClients.filters.withBooking')
              : t('adminClients.filters.withoutBooking'),
          onDelete: () => onFilterHasBooking?.({ target: { value: '' } }),
        });
      }
    }
    return chips;
  }, [
    bookings,
    filterName,
    filterStudentId,
    filterTeacherId,
    filterResort,
    filterContacted,
    filterHasBooking,
    showResort,
    showClientFilters,
    lockResort,
    hideInstructorFilters,
    selectedTeacher,
    onFilterName,
    onFilterStudentId,
    onFilterTeacherId,
    onFilterResort,
    onFilterContacted,
    onFilterHasBooking,
    t,
  ]);

  const clearExtraFilters = () => {
    if (!bookings) {
      onFilterResort?.({ target: { value: '' } });
      onFilterContacted?.({ target: { value: '' } });
      onFilterHasBooking?.({ target: { value: '' } });
      return;
    }
    onFilterName?.('');
    onFilterStudentId?.({ target: { value: '' } });
  };

  const showClearFilters = bookings ? extraFilterCount > 0 : activeChips.length > 0;
  const clearFiltersLabel = bookings
    ? t('adminBookings.filters.clearExtraFilters')
    : t('adminClients.filters.clearResort');

  const filtersOpen = Boolean(filtersAnchor);

  const selectedTeacherChipSx = {
    color: 'primary.contrastText',
    '& .MuiChip-label': { color: 'primary.contrastText' },
    '& .MuiChip-deleteIcon': {
      color: 'common.white',
      opacity: 0.9,
      '&:hover': { color: 'common.white', opacity: 1 },
    },
    '&:hover': {
      backgroundColor: 'primary.dark',
      color: 'primary.contrastText',
      '& .MuiChip-label': { color: 'primary.contrastText' },
      '& .MuiChip-deleteIcon': { color: 'common.white', opacity: 1 },
    },
  };

  return (
    <Stack spacing={1.25}>
      <Stack
        spacing={1.25}
        direction="row"
        useFlexGap
        flexWrap="wrap"
        sx={{
          pt: bookings ? 0 : 2,
          pb: bookings ? 0 : 2,
          px: bookings ? 0 : 3,
          alignItems: 'center',
          width: bookings ? '100%' : undefined,
          maxWidth: bookings ? '100%' : undefined,
          justifyContent: bookings ? 'space-between' : undefined,
        }}
      >
        {onFilterDate && (
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <DatePicker
              label={bookings ? t('adminBookings.filters.date') : 'Date'}
              value={filterDate ?? null}
              onChange={onFilterDate}
              slotProps={{
                field: { clearable: true },
                textField: { fullWidth: true, size: 'small', sx: fieldSx },
              }}
            />
          </LocalizationProvider>
        )}

        {showRentalDateRange && onFilterRentalDateRange && (
          <Box sx={{ flex: { sm: '1 1 280px' }, minWidth: { sm: 240 }, maxWidth: { md: 360 } }}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DateRangePicker
                localeText={{
                  start: t('adminBookings.filters.rentalDateRangeStart'),
                  end: t('adminBookings.filters.rentalDateRangeEnd'),
                }}
                value={filterRentalDateRange ?? [null, null]}
                onChange={onFilterRentalDateRange}
                slotProps={{
                  textField: { fullWidth: true, size: 'small' },
                }}
              />
            </LocalizationProvider>
          </Box>
        )}

        {!bookings && showRole && (
          <>
            <TextField
              fullWidth
              select
              size="small"
              label="Role"
              value={filterRole}
              onChange={onFilterRole}
              SelectProps={{
                MenuProps: { sx: { '& .MuiPaper-root': { maxHeight: 260 } } },
              }}
              sx={{ ...fieldSx, textTransform: 'capitalize' }}
            >
              {optionsRole.map((option) => (
                <MenuItem key={option} value={option} sx={{ ...menuItemSx, textTransform: 'capitalize' }}>
                  {option}
                </MenuItem>
              ))}
            </TextField>

            {showLevel && (
              <TextField
                fullWidth
                select
                size="small"
                label="Level"
                value={filterLevel}
                onChange={onFilterLevel}
                SelectProps={{
                  MenuProps: { sx: { '& .MuiPaper-root': { maxHeight: 260 } } },
                }}
                sx={{ ...fieldSx, textTransform: 'capitalize' }}
              >
                {['0', '1', '2', '3', '4', '5'].map((option) => (
                  <MenuItem key={option} value={option} sx={menuItemSx}>
                    {option}
                  </MenuItem>
                ))}
              </TextField>
            )}
          </>
        )}

        {showSortBy && onFilterSortBy && (
          <TextField
            fullWidth
            select
            size="small"
            label={t('adminReview.filters.sortBy')}
            value={filterSortBy || 'priority'}
            onChange={onFilterSortBy}
            SelectProps={{
              MenuProps: { sx: { '& .MuiPaper-root': { maxHeight: 260 } } },
            }}
            sx={fieldSx}
          >
            {(optionsSortBy || ['priority', 'id']).map((option) => (
              <MenuItem key={option} value={option} sx={menuItemSx}>
                {t(`adminReview.filters.sortByOptions.${option}`)}
              </MenuItem>
            ))}
          </TextField>
        )}

        {showResort && (
          <TextField
            fullWidth
            select
            size="small"
            label={t('adminReview.filters.resort')}
            value={lockResort || filterResort || ''}
            onChange={onFilterResort}
            disabled={Boolean(lockResort)}
            InputLabelProps={{ shrink: true }}
            SelectProps={{
              displayEmpty: true,
              MenuProps: { sx: { '& .MuiPaper-root': { maxHeight: 260 } } },
            }}
            sx={{ ...fieldSx, textTransform: 'capitalize' }}
          >
            {!lockResort && (
              <MenuItem value="" sx={{ ...menuItemSx, color: 'text.secondary' }}>
                {t('adminReview.filters.allResorts')}
              </MenuItem>
            )}
            {getNamedAdminBookingResortFilterOptions(lockResort).map((option) => (
              <MenuItem
                key={option.value}
                value={option.value}
                sx={{ ...menuItemSx, textTransform: 'capitalize' }}
              >
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        )}

        {showClientFilters && (
          <>
            <TextField
              fullWidth
              select
              size="small"
              label={t('adminClients.filters.contact')}
              value={filterContacted || ''}
              onChange={onFilterContacted}
              InputLabelProps={{ shrink: true }}
              SelectProps={{
                displayEmpty: true,
                MenuProps: { sx: { '& .MuiPaper-root': { maxHeight: 260 } } },
              }}
              sx={fieldSx}
            >
              <MenuItem value="" sx={{ ...menuItemSx, color: 'text.secondary' }}>
                {t('adminClients.filters.allContact')}
              </MenuItem>
              <MenuItem value="true" sx={menuItemSx}>
                {t('adminClients.filters.contacted')}
              </MenuItem>
              <MenuItem value="false" sx={menuItemSx}>
                {t('adminClients.filters.notContacted')}
              </MenuItem>
            </TextField>

            <TextField
              fullWidth
              select
              size="small"
              label={t('adminClients.filters.bookings')}
              value={filterHasBooking || ''}
              onChange={onFilterHasBooking}
              InputLabelProps={{ shrink: true }}
              SelectProps={{
                displayEmpty: true,
                MenuProps: { sx: { '& .MuiPaper-root': { maxHeight: 260 } } },
              }}
              sx={fieldSx}
            >
              <MenuItem value="" sx={{ ...menuItemSx, color: 'text.secondary' }}>
                {t('adminClients.filters.allBookings')}
              </MenuItem>
              <MenuItem value="true" sx={menuItemSx}>
                {t('adminClients.filters.withBooking')}
              </MenuItem>
              <MenuItem value="false" sx={menuItemSx}>
                {t('adminClients.filters.withoutBooking')}
              </MenuItem>
            </TextField>
          </>
        )}

        {!bookings && showName && (
          <TextField
            fullWidth
            size="small"
            value={filterName}
            onChange={(event) => onFilterName(event.target.value)}
            placeholder={t('adminReview.searchByNamePlaceholder')}
            sx={{ flex: { sm: '1 1 200px' }, minWidth: { sm: 180 }, maxWidth: { md: 320 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled', width: 18, height: 18 }} />
                </InputAdornment>
              ),
            }}
          />
        )}

        {!bookings && showSearchAdmin && !showName && (
          <TextField
            fullWidth
            size="small"
            value={filterName}
            onChange={(event) => onFilterName(event.target.value)}
            placeholder={t('adminReview.searchByNamePlaceholder')}
            sx={{ flex: { sm: '1 1 200px' }, minWidth: { sm: 180 }, maxWidth: { md: 320 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled', width: 18, height: 18 }} />
                </InputAdornment>
              ),
            }}
          />
        )}

        {showMonth && typeof filterYear === 'number' && onFilterYear && (
          <TextField
            fullWidth
            select
            size="small"
            label={bookings ? t('adminBookings.filters.year') : 'Year'}
            value={filterYear}
            onChange={onFilterYear}
            SelectProps={{
              MenuProps: { sx: { '& .MuiPaper-root': { maxHeight: 260 } } },
            }}
            sx={{ ...fieldSx, maxWidth: { sm: 120 }, flex: { sm: '0 1 120px' } }}
          >
            {bookingYearOptions.map((y) => (
              <MenuItem key={y} value={y} sx={menuItemSx}>
                {y}
              </MenuItem>
            ))}
          </TextField>
        )}

        {showMonth && (
          <TextField
            fullWidth
            select
            size="small"
            label={bookings ? t('adminBookings.filters.month') : 'Month'}
            value={filterMonth ?? ''}
            onChange={onFilterMonth}
            SelectProps={{
              MenuProps: { sx: { '& .MuiPaper-root': { maxHeight: 260 } } },
            }}
            sx={{ ...fieldSx, textTransform: 'capitalize' }}
          >
            <MenuItem value="" sx={{ ...menuItemSx, color: 'text.secondary' }}>
              {bookings ? t('adminBookings.filters.allMonths') : 'All months'}
            </MenuItem>
            {MONTH_OPTION_VALUES.map((value) => (
              <MenuItem key={value} value={value} sx={{ ...menuItemSx, textTransform: 'capitalize' }}>
                {bookings ? t(`adminBookings.filters.months.${value}`) : value}
              </MenuItem>
            ))}
          </TextField>
        )}

        {showTeacherNameSearch && (
          <Autocomplete
            fullWidth
            freeSolo
            size="small"
            clearOnBlur={false}
            options={teacherOptions || []}
            value={selectedTeacher}
            inputValue={teacherSearchInput}
            loading={teachersLoading}
            onChange={onTeacherSelect}
            onInputChange={(_event, newInputValue, reason) => {
              if (reason === 'reset') return;
              onTeacherSearch?.(newInputValue);
            }}
            getOptionLabel={getTeacherOptionLabel}
            isOptionEqualToValue={(option, value) => {
              if (option == null || value == null) return false;
              if (typeof option === 'string' || typeof value === 'string') {
                return String(option) === String(value);
              }
              return String(option?.id) === String(value?.id);
            }}
            filterOptions={(x) => x}
            noOptionsText={teacherNoOptionsText}
            renderOption={(props, option) => (
              <li {...props} key={option?.id ?? getTeacherOptionLabel(option)}>
                <Stack spacing={0.25}>
                  <Typography variant="body2">
                    {`${option?.name || ''} ${option?.lastname || ''}`.trim() ||
                      getTeacherOptionLabel(option)}
                  </Typography>
                  {option?.id != null && (
                    <Typography variant="caption" color="text.secondary">
                      {`ID: ${option.id}`}
                    </Typography>
                  )}
                </Stack>
              </li>
            )}
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                label={t('adminBookings.filters.searchTeacherLabel')}
                placeholder={t('adminBookings.filters.searchTeacherPlaceholder')}
                error={Boolean(teachersSearchError)}
                helperText={teachersSearchError ? t('adminBookings.filters.teachersLoadError') : undefined}
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {teachersLoading ? <CircularProgress color="inherit" size={16} /> : null}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
            sx={{ flex: { sm: '1 1 200px' }, minWidth: { sm: 180 }, maxWidth: { sm: 260 } }}
          />
        )}

        {showTeacherId && !hideInstructorFilters && !showTeacherNameSearch && (
          <TextField
            fullWidth
            size="small"
            label={bookings ? t('adminBookings.filters.teacherId') : 'Teacher ID'}
            value={filterTeacherId}
            onChange={onFilterTeacherId}
            type="text"
            sx={fieldSx}
          />
        )}

        {/* Non-bookings: student id stays on the main row when shown */}
        {!bookings && showStudentId && (
          <TextField
            fullWidth
            size="small"
            label="Student ID"
            value={filterStudentId}
            onChange={onFilterStudentId}
            type="text"
            sx={fieldSx}
          />
        )}

        {bookings && onFilterName && !hideMoreFilters && (
          <Badge
            color="primary"
            badgeContent={extraFilterCount || null}
            sx={{ alignSelf: { xs: 'stretch', sm: 'center' } }}
          >
            <Button
              variant="outlined"
              color="inherit"
              size="small"
              onClick={(e) => setFiltersAnchor(e.currentTarget)}
              startIcon={<Iconify icon="eva:options-2-outline" width={18} height={18} />}
              sx={{
                height: 40,
                borderColor: 'divider',
                color: 'text.secondary',
                fontWeight: 600,
                px: 1.5,
                whiteSpace: 'nowrap',
              }}
            >
              {t('adminBookings.filters.moreFilters')}
            </Button>
          </Badge>
        )}
      </Stack>

      {activeChips.length > 0 && (
        <Stack
          direction="row"
          spacing={1}
          useFlexGap
          flexWrap="wrap"
          alignItems="center"
          sx={{
            px: bookings ? 0 : 3,
            pb: bookings ? 0 : 2,
          }}
        >
          {activeChips.map((chip) => (
            <Chip
              key={chip.key}
              size="small"
              label={chip.label}
              onDelete={chip.onDelete}
              sx={{ borderRadius: 1 }}
            />
          ))}
          {showClearFilters && (
            <Button
              size="small"
              color="inherit"
              onClick={clearExtraFilters}
              sx={{ typography: 'caption', fontWeight: 600, color: 'text.secondary' }}
            >
              {clearFiltersLabel}
            </Button>
          )}
        </Stack>
      )}

      <Popover
        open={filtersOpen}
        anchorEl={filtersAnchor}
        onClose={() => setFiltersAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        PaperProps={{
          sx: {
            p: 2,
            mt: 1,
            width: { xs: 'calc(100vw - 32px)', sm: 360 },
            maxWidth: 400,
            border: (theme) => `1px solid ${theme.palette.divider}`,
            boxShadow: (theme) => theme.customShadows?.dropdown || theme.shadows[8],
          },
        }}
      >
        <Stack spacing={2}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="subtitle2">{t('adminBookings.filters.moreFilters')}</Typography>
            {extraFilterCount > 0 && (
              <Typography variant="caption" color="text.secondary">
                {t('adminBookings.filters.activeFiltersCount', { count: extraFilterCount })}
              </Typography>
            )}
          </Stack>

          <TextField
            fullWidth
            size="small"
            value={filterName}
            onChange={(event) => onFilterName(event.target.value)}
            placeholder={t('adminBookings.filters.searchBookingPlaceholder')}
            label={t('adminBookings.filters.customerSearch')}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled', width: 18, height: 18 }} />
                </InputAdornment>
              ),
            }}
          />

          {showStudentId && (
            <TextField
              fullWidth
              size="small"
              label={t('adminBookings.filters.studentId')}
              value={filterStudentId}
              onChange={onFilterStudentId}
              type="text"
            />
          )}

          {!hideInstructorFilters && (
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, mb: 1, display: 'block' }}>
                {t('adminBookings.filters.teacherId')}
              </Typography>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                {TEACHER_QUICK_CHIPS.map((teacher) => {
                  const isSelected = String(filterTeacherId) === String(teacher.value);
                  return (
                    <Chip
                      key={teacher.value}
                      size="small"
                      label={teacher.name}
                      onClick={() => onFilterTeacherId(isSelected ? '' : teacher.value)}
                      onDelete={isSelected ? () => onFilterTeacherId('') : undefined}
                      color={isSelected ? 'primary' : 'default'}
                      sx={isSelected ? selectedTeacherChipSx : undefined}
                    />
                  );
                })}
              </Stack>
            </Box>
          )}
        </Stack>
      </Popover>
    </Stack>
  );
}
