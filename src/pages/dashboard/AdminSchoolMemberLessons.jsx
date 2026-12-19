import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardHeader,
  Chip,
  Skeleton,
  Container,
  Divider,
  InputAdornment,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import Iconify from '../../components/Iconify';
import { DateRangePicker } from '@mui/x-date-pickers-pro/DateRangePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import merge from 'lodash/merge';
import ReactApexChart from 'react-apexcharts';
import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Page from '../../components/Page';
import HeaderBreadcrumbs from '../../components/HeaderBreadcrumbs';
import LoadingScreen from '../../components/LoadingScreen';
import { BaseOptionChart } from '../../components/chart';
import useSettings from '../../hooks/useSettings';
import useAuth from '../../hooks/useAuth';
import { PATH_DASHBOARD } from '../../routes/paths';
import { useDispatch, useSelector } from '../../redux/store';
import { getSchoolMemberLessonStats } from '../../redux/slices/admin';
import TeacherAgendaDrawer from '../../sections/@dashboard/admin/list/TeacherAgendaDrawer';
import {
  aggregateMemberLessonHoursByMonth,
  formatYearMonthShortLabel,
  getLessonHoursSeriesColors,
  listYearMonthsBetween,
} from '../../sections/@dashboard/general/app/memberLessonHoursUtils';

const SCHOOL_BUSINESS_ID = 13;
const SEASON_MONTHS = [5, 6, 7, 8, 9]; // Jun–Oct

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

function getDefaultSeasonRange() {
  const now = new Date();
  const year = now.getFullYear();
  const seasonStart = new Date(year, 5, 1);
  const seasonEnd = new Date(year, 9, 31);

  if (now < seasonStart) {
    return {
      start: new Date(year - 1, 5, 1),
      end: new Date(year - 1, 9, 31),
    };
  }

  return { start: seasonStart, end: seasonEnd };
}

function formatDateParam(date) {
  if (!date) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatHours(hours) {
  return Number(hours || 0).toFixed(1);
}

// Accent color per instructor level (used for chips, row accents and tints).
function getLevelColor(level, theme) {
  switch (Number(level)) {
    case 1:
      return theme.palette.info.light;
    case 2:
      return theme.palette.primary.main;
    case 3:
      return theme.palette.success.main;
    case 4:
      return theme.palette.warning.main;
    case 5:
      return theme.palette.error.main;
    default:
      return theme.palette.grey[500];
  }
}

function isSameDay(a, b) {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function getHalfMonthRange(year, month, half) {
  if (half === 'first') {
    return {
      start: new Date(year, month, 1),
      end: new Date(year, month, 15),
    };
  }
  const lastDay = new Date(year, month + 1, 0).getDate();
  return {
    start: new Date(year, month, 16),
    end: new Date(year, month, lastDay),
  };
}

function LessonTotalsChart({ categories, assigned, required, labels }) {
  const theme = useTheme();
  const seriesColors = getLessonHoursSeriesColors(theme);

  const chartOptions = merge(BaseOptionChart(), {
    chart: { toolbar: { show: false } },
    colors: [seriesColors.assigned, seriesColors.required],
    plotOptions: {
      bar: {
        columnWidth: categories.length > 1 ? '55%' : '45%',
        borderRadius: 4,
      },
    },
    stroke: {
      show: true,
      width: 2,
      colors: ['transparent'],
    },
    xaxis: {
      categories,
    },
    yaxis: {
      labels: {
        formatter: (value) => formatHours(value),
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
    { name: labels.assigned, data: assigned.map((value) => Number(value) || 0) },
    { name: labels.required, data: required.map((value) => Number(value) || 0) },
  ];

  return <ReactApexChart type="bar" series={series} options={chartOptions} height={280} />;
}

export default function AdminSchoolMemberLessons() {
  const { t } = useTranslation();
  const { themeStretch } = useSettings();
  const { isAdmin, isInitialized } = useAuth();
  const dispatch = useDispatch();
  const { memberLessonStats, isLoadingMemberLessonStats, error } = useSelector((state) => state.admin);

  const defaultRange = useMemo(() => getDefaultSeasonRange(), []);
  const seasonYear = defaultRange.start.getFullYear();
  const [dateRange, setDateRange] = useState([defaultRange.start, defaultRange.end]);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [levelFilter, setLevelFilter] = useState('');
  const [personSearch, setPersonSearch] = useState('');
  const theme = useTheme();

  const from = formatDateParam(dateRange[0]);
  const to = formatDateParam(dateRange[1]);

  const monthLabels = useMemo(
    () => [
      t('adminSchoolMemberLessons.months.jun'),
      t('adminSchoolMemberLessons.months.jul'),
      t('adminSchoolMemberLessons.months.aug'),
      t('adminSchoolMemberLessons.months.sep'),
      t('adminSchoolMemberLessons.months.oct'),
    ],
    [t]
  );

  const availableLevels = useMemo(() => {
    const levels = new Set();
    (memberLessonStats || []).forEach((row) => {
      if (row.level != null) levels.add(Number(row.level));
    });
    return [...levels].sort((a, b) => a - b);
  }, [memberLessonStats]);

  const filteredStats = useMemo(() => {
    const term = personSearch.trim().toLowerCase();
    return (memberLessonStats || []).filter((row) => {
      if (levelFilter !== '' && Number(row.level) !== Number(levelFilter)) return false;
      if (term) {
        const haystack = `${row.name || ''} ${row.lastName || ''} ${row.email || ''}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [memberLessonStats, levelFilter, personSearch]);

  const totals = useMemo(
    () =>
      filteredStats.reduce(
        (acc, row) => {
          const assigned = Number(row.assignedHours || 0);
          const required = Number(row.requiredHours || 0);
          return {
            assigned: acc.assigned + assigned,
            required: acc.required + required,
            total: acc.total + assigned + required,
          };
        },
        { assigned: 0, required: 0, total: 0 }
      ),
    [filteredStats]
  );

  const chartMonthKeys = useMemo(
    () => listYearMonthsBetween(dateRange[0], dateRange[1]),
    [dateRange]
  );

  const monthlyHours = useMemo(
    () => aggregateMemberLessonHoursByMonth(filteredStats, chartMonthKeys),
    [filteredStats, chartMonthKeys]
  );

  const chartCategories = useMemo(
    () => chartMonthKeys.map((month) => formatYearMonthShortLabel(month, t)),
    [chartMonthKeys, t]
  );

  useEffect(() => {
    if (!isInitialized || !isAdmin || !from || !to) return;
    dispatch(getSchoolMemberLessonStats(from, to, SCHOOL_BUSINESS_ID));
  }, [dispatch, from, isAdmin, isInitialized, to]);

  if (!isInitialized) {
    return <LoadingScreen isDashboard />;
  }

  if (!isAdmin) {
    return <Navigate to="/access-denied" replace />;
  }

  const handleRowClick = (row) => {
    setSelectedTeacher(row);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setSelectedTeacher(null);
  };

  const selectHalfMonth = (month, half) => {
    const { start, end } = getHalfMonthRange(seasonYear, month, half);
    setDateRange([start, end]);
  };

  const selectFullSeason = () => {
    setDateRange([defaultRange.start, defaultRange.end]);
  };

  const isHalfMonthSelected = (month, half) => {
    const { start, end } = getHalfMonthRange(seasonYear, month, half);
    return isSameDay(dateRange[0], start) && isSameDay(dateRange[1], end);
  };

  const isFullSeasonSelected =
    isSameDay(dateRange[0], defaultRange.start) && isSameDay(dateRange[1], defaultRange.end);

  return (
    <Page title={t('adminSchoolMemberLessons.title')}>
      <Container maxWidth={themeStretch ? false : 'xl'}>
        <HeaderBreadcrumbs
          heading={t('adminSchoolMemberLessons.heading')}
          links={[
            { name: t('adminSchoolMemberLessons.breadcrumbDashboard'), href: PATH_DASHBOARD.root },
            { name: t('adminSchoolMemberLessons.breadcrumbAdmin'), href: PATH_DASHBOARD.admin.root },
            { name: t('adminSchoolMemberLessons.breadcrumbPage') },
          ]}
        />

        <Stack spacing={3}>
          <Card>
            <CardHeader
              title={t('adminSchoolMemberLessons.chartTitle')}
              subheader={t('adminSchoolMemberLessons.chartSubtitle', {
                assigned: formatHours(totals.assigned),
                required: formatHours(totals.required),
              })}
            />
            <Box sx={{ px: 2, pb: 2 }} dir="ltr">
              {isLoadingMemberLessonStats ? (
                <Skeleton variant="rounded" height={280} />
              ) : (
                <LessonTotalsChart
                  categories={chartCategories}
                  assigned={monthlyHours.map((row) => row?.assigned || 0)}
                  required={monthlyHours.map((row) => row?.required || 0)}
                  labels={{
                    assigned: t('adminSchoolMemberLessons.columns.assignedHours'),
                    required: t('adminSchoolMemberLessons.columns.requiredHours'),
                  }}
                />
              )}
            </Box>
          </Card>

          <Card
            sx={{
              border: (th) => `1px solid ${th.palette.divider}`,
              boxShadow: 'none',
              overflow: 'hidden',
            }}
          >
            <Box sx={{ px: { xs: 2, sm: 2.5 }, pt: 2, pb: 1.5 }}>
              <Stack spacing={1.25}>
                <Stack
                  spacing={1.25}
                  direction="row"
                  useFlexGap
                  flexWrap="wrap"
                  sx={{ alignItems: 'center' }}
                >
                  <Box sx={{ flex: { sm: '1 1 280px' }, minWidth: { xs: '100%', sm: 240 }, maxWidth: { md: 360 } }}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <DateRangePicker
                        localeText={{
                          start: t('adminSchoolMemberLessons.startDate'),
                          end: t('adminSchoolMemberLessons.endDate'),
                        }}
                        value={dateRange}
                        onChange={(newValue) => setDateRange(newValue)}
                        slotProps={{
                          textField: { fullWidth: true, size: 'small' },
                        }}
                      />
                    </LocalizationProvider>
                  </Box>

                  <TextField
                    fullWidth
                    size="small"
                    value={personSearch}
                    onChange={(e) => setPersonSearch(e.target.value)}
                    placeholder={t('adminSchoolMemberLessons.filters.search')}
                    sx={{ flex: { sm: '1 1 200px' }, minWidth: { sm: 180 }, maxWidth: { md: 320 } }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled', width: 18, height: 18 }} />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <TextField
                    fullWidth
                    select
                    size="small"
                    label={t('adminSchoolMemberLessons.filters.level')}
                    value={levelFilter === '' ? '' : String(levelFilter)}
                    onChange={(e) => setLevelFilter(e.target.value)}
                    SelectProps={{
                      MenuProps: { sx: { '& .MuiPaper-root': { maxHeight: 260 } } },
                    }}
                    sx={fieldSx}
                  >
                    <MenuItem value="" sx={{ ...menuItemSx, color: 'text.secondary' }}>
                      {t('adminSchoolMemberLessons.filters.allLevels')}
                    </MenuItem>
                    {availableLevels.map((level) => (
                      <MenuItem key={`level-${level}`} value={String(level)} sx={menuItemSx}>
                        {level}
                      </MenuItem>
                    ))}
                  </TextField>
                </Stack>

                <Stack spacing={1}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                    {t('adminSchoolMemberLessons.quickFilters')}
                  </Typography>
                  <Stack
                    data-testid="school-member-lesson-quick-filters"
                    direction="row"
                    spacing={1}
                    useFlexGap
                    alignItems="center"
                    sx={{
                      flexWrap: { xs: 'wrap', md: 'nowrap' },
                      overflowX: { md: 'auto' },
                    }}
                  >
                    <Typography variant="caption" color="text.secondary" sx={{ mr: 0.5, flexShrink: 0 }}>
                      {t('adminSchoolMemberLessons.firstHalf')}
                    </Typography>
                    {SEASON_MONTHS.map((month, index) => {
                      const selected = isHalfMonthSelected(month, 'first');
                      return (
                        <Chip
                          key={`first-${month}`}
                          size="small"
                          label={monthLabels[index]}
                          aria-label={`${t('adminSchoolMemberLessons.firstHalf')} ${monthLabels[index]}`}
                          color={selected ? 'primary' : 'default'}
                          variant={selected ? 'filled' : 'outlined'}
                          onClick={() => selectHalfMonth(month, 'first')}
                          clickable
                          sx={{ flexShrink: 0 }}
                        />
                      );
                    })}
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ ml: 0.5, mr: 0.5, flexShrink: 0 }}
                    >
                      {t('adminSchoolMemberLessons.secondHalf')}
                    </Typography>
                    {SEASON_MONTHS.map((month, index) => {
                      const selected = isHalfMonthSelected(month, 'second');
                      return (
                        <Chip
                          key={`second-${month}`}
                          size="small"
                          label={monthLabels[index]}
                          aria-label={`${t('adminSchoolMemberLessons.secondHalf')} ${monthLabels[index]}`}
                          color={selected ? 'primary' : 'default'}
                          variant={selected ? 'filled' : 'outlined'}
                          onClick={() => selectHalfMonth(month, 'second')}
                          clickable
                          sx={{ flexShrink: 0 }}
                        />
                      );
                    })}
                    <Chip
                      size="small"
                      label={t('adminSchoolMemberLessons.fullSeason')}
                      color={isFullSeasonSelected ? 'primary' : 'default'}
                      variant={isFullSeasonSelected ? 'filled' : 'outlined'}
                      onClick={selectFullSeason}
                      clickable
                      sx={{ flexShrink: 0 }}
                    />
                  </Stack>
                </Stack>
              </Stack>
            </Box>

            <Divider />

            {isLoadingMemberLessonStats ? (
              <Stack spacing={1} sx={{ px: 2, py: 2 }}>
                {[...Array(6)].map((_, index) => (
                  <Skeleton key={index} variant="rounded" height={48} />
                ))}
              </Stack>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead
                    sx={{
                      '& .MuiTableCell-head': {
                        bgcolor: 'background.paper',
                        color: 'text.secondary',
                        borderBottom: (th) => `1px solid ${th.palette.divider}`,
                      },
                    }}
                  >
                    <TableRow>
                      <TableCell>{t('adminSchoolMemberLessons.columns.name')}</TableCell>
                      <TableCell>{t('adminSchoolMemberLessons.columns.email')}</TableCell>
                      <TableCell align="right">{t('adminSchoolMemberLessons.columns.level')}</TableCell>
                      <TableCell align="center">{t('adminSchoolMemberLessons.columns.assignedHours')}</TableCell>
                      <TableCell align="center">{t('adminSchoolMemberLessons.columns.requiredHours')}</TableCell>
                      <TableCell align="center">{t('adminSchoolMemberLessons.columns.total')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredStats.map((row) => {
                      const accent = getLevelColor(row.level, theme);
                      const rowTotal =
                        Number(row.assignedHours || 0) + Number(row.requiredHours || 0);
                      return (
                        <TableRow
                          key={row.id}
                          hover
                          onClick={() => handleRowClick(row)}
                          sx={{
                            cursor: 'pointer',
                            '& td:first-of-type': {
                              borderLeft: `3px solid ${accent}`,
                            },
                            bgcolor: alpha(accent, 0.06),
                          }}
                        >
                          <TableCell>
                            {[row.name, row.lastName].filter(Boolean).join(' ')}
                          </TableCell>
                          <TableCell>{row.email}</TableCell>
                          <TableCell align="right">
                            {row.level != null ? (
                              <Chip
                                label={row.level}
                                size="small"
                                sx={{
                                  bgcolor: accent,
                                  color: theme.palette.common.white,
                                  fontWeight: 600,
                                }}
                              />
                            ) : (
                              '—'
                            )}
                          </TableCell>
                          <TableCell align="center">{formatHours(row.assignedHours)}</TableCell>
                          <TableCell align="center">{formatHours(row.requiredHours)}</TableCell>
                          <TableCell align="center">
                            <Typography variant="subtitle2">{formatHours(rowTotal)}</Typography>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {!filteredStats.length && (
                      <TableRow>
                        <TableCell colSpan={6}>
                          <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                            {t('adminSchoolMemberLessons.empty')}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                  {filteredStats.length > 0 && (
                    <TableFooter>
                      <TableRow sx={{ '& td': { borderTop: (th) => `2px solid ${th.palette.divider}` } }}>
                        <TableCell>
                          <Typography variant="subtitle2">
                            {t('adminSchoolMemberLessons.totalRow')}
                          </Typography>
                        </TableCell>
                        <TableCell />
                        <TableCell />
                        <TableCell align="center">
                          <Typography variant="subtitle2">{formatHours(totals.assigned)}</Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="subtitle2">{formatHours(totals.required)}</Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="subtitle1">{formatHours(totals.total)}</Typography>
                        </TableCell>
                      </TableRow>
                    </TableFooter>
                  )}
                </Table>
              </TableContainer>
            )}
          </Card>

          {error && (
            <Alert severity="error">
              {String(error?.message || error)}
            </Alert>
          )}
        </Stack>

        <TeacherAgendaDrawer
          open={drawerOpen}
          onClose={handleCloseDrawer}
          teacher={selectedTeacher}
        />
      </Container>
    </Page>
  );
}
