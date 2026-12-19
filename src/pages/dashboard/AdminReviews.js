import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Card,
  Container,
  Divider,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Rating,
  Select,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import Hidden from 'src/components/LegacyHidden';
import { DateRangePicker } from '@mui/x-date-pickers-pro/DateRangePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import axios from '../../utils/axios';
import { PATH_DASHBOARD } from '../../routes/paths';
import Page from '../../components/Page';
import Iconify from '../../components/Iconify';
import Scrollbar from '../../components/Scrollbar';
import { TableHeadCustom, TableNoData } from '../../components/table';
import useAuth from '../../hooks/useAuth';
import useTable from '../../hooks/useTable';
import LoadingScreen from '../../components/LoadingScreen';
import { fDateTime } from '../../utils/formatTime';
import { formatDateParam } from '../../utils/teacherHourPricePresets';
import {
  formatAdminBookingResortLabel,
  getNamedAdminBookingResortFilterOptions,
} from '../../utils/adminBookingResortOptions';
import {
  buildAdminRatesParams,
  buildAdminRatesSummaryParams,
  formatReviewBookingId,
  parseAdminRatesResponse,
  parseAdminRatesSummaryResponse,
  getDefaultReviewRange,
  reviewPersonName,
} from '../../utils/adminReviews';
import LessonReviewDetailsDrawer from '../../sections/@dashboard/admin/list/LessonReviewDetailsDrawer';
import LessonReviewsSummary from '../../sections/@dashboard/admin/list/LessonReviewsSummary';

const STARS_OPTIONS = ['1', '2', '3', '4', '5'];

export default function AdminReviews() {
  const { t } = useTranslation();
  const { isAdmin, isInitialized } = useAuth();
  const { dense, page, rowsPerPage, setPage, onChangeRowsPerPage } = useTable({
    defaultRowsPerPage: 25,
  });

  const [filterNameInput, setFilterNameInput] = useState('');
  const [filterName, setFilterName] = useState('');
  const [filterStars, setFilterStars] = useState('');
  const [filterResort, setFilterResort] = useState('');
  const [dateRange, setDateRange] = useState(() => getDefaultReviewRange());
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [summary, setSummary] = useState({ totalReviews: 0, bookingsWithoutReview: 0 });
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [selectedReview, setSelectedReview] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const debounceRef = useRef(null);
  const fetchSeq = useRef(0);
  const summarySeq = useRef(0);
  const rangeFrom = formatDateParam(dateRange?.[0]);
  const rangeTo = formatDateParam(dateRange?.[1]);
  const hasCompleteRange = Boolean(rangeFrom && rangeTo);

  const resortOptions = useMemo(() => getNamedAdminBookingResortFilterOptions(), []);

  const tableHead = useMemo(
    () => [
      { id: 'rateDate', label: t('adminReviews.table.date'), align: 'left' },
      { id: 'stars', label: t('adminReviews.table.stars'), align: 'left' },
      { id: 'comment', label: t('adminReviews.table.comment'), align: 'left' },
      { id: 'rater', label: t('adminReviews.table.student'), align: 'left' },
      { id: 'instructor', label: t('adminReviews.table.instructor'), align: 'left' },
      { id: 'bookingId', label: t('adminReviews.table.booking'), align: 'left' },
      { id: 'resort', label: t('adminReviews.table.resort'), align: 'left' },
    ],
    [t],
  );

  const loadPage = useCallback(
    async (pageToLoad, size) => {
      const seq = fetchSeq.current + 1;
      fetchSeq.current = seq;
      setLoading(true);
      setError(false);
      try {
        const res = await axios.get('/api/admin/rates', {
          params: buildAdminRatesParams({
            page: pageToLoad,
            size,
            q: filterName,
            stars: filterStars,
            resort: filterResort,
            from: rangeFrom,
            to: rangeTo,
          }),
        });
        if (seq !== fetchSeq.current) return;
        const parsed = parseAdminRatesResponse(res.data, res.headers);
        setRows(parsed.reviews);
        setTotal(parsed.totalCount);
        setPage(pageToLoad);
      } catch (e) {
        console.error(e);
        if (seq !== fetchSeq.current) return;
        setError(true);
        setRows([]);
        setTotal(0);
      } finally {
        if (seq === fetchSeq.current) {
          setLoading(false);
          setHasLoaded(true);
        }
      }
    },
    [filterName, filterResort, filterStars, rangeFrom, rangeTo, setPage],
  );

  const loadSummary = useCallback(async () => {
    if (!hasCompleteRange) return;
    const seq = summarySeq.current + 1;
    summarySeq.current = seq;
    setSummaryLoading(true);
    try {
      const res = await axios.get('/api/admin/rates/summary', {
        params: buildAdminRatesSummaryParams({
          from: rangeFrom,
          to: rangeTo,
          resort: filterResort,
        }),
      });
      if (seq !== summarySeq.current) return;
      setSummary(parseAdminRatesSummaryResponse(res.data));
    } catch (e) {
      console.error(e);
      if (seq !== summarySeq.current) return;
      setSummary({ totalReviews: 0, bookingsWithoutReview: 0 });
    } finally {
      if (seq === summarySeq.current) {
        setSummaryLoading(false);
      }
    }
  }, [filterResort, hasCompleteRange, rangeFrom, rangeTo]);

  useEffect(() => {
    if (!isInitialized || !isAdmin) return undefined;
    loadPage(0, rowsPerPage);
    return undefined;
  }, [filterName, filterResort, filterStars, isAdmin, isInitialized, loadPage, rangeFrom, rangeTo, rowsPerPage]);

  useEffect(() => {
    if (!isInitialized || !isAdmin) return undefined;
    loadSummary();
    return undefined;
  }, [isAdmin, isInitialized, loadSummary]);

  useEffect(
    () => () => {
      clearTimeout(debounceRef.current);
    },
    [],
  );

  const openReviewDrawer = (row) => {
    setSelectedReview(row);
    setDrawerOpen(true);
  };

  const closeReviewDrawer = () => {
    setDrawerOpen(false);
    setSelectedReview(null);
  };

  const handleFilterName = (value) => {
    setFilterNameInput(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setFilterName(value);
      setPage(0);
    }, 400);
  };

  const handleDateRangeChange = (value) => {
    const next = value ?? [null, null];
    if (next[0] && next[1]) {
      setDateRange(next);
      setPage(0);
    }
  };

  const showTableSkeleton = loading || !hasLoaded;
  const isNotFound = !rows.length;
  const emptyTitle = error
    ? t('adminReviews.loadError')
    : filterName || filterStars || filterResort
      ? t('adminReviews.searchEmpty')
      : t('adminReviews.empty');

  const renderTableSkeleton = () =>
    Array.from({ length: Math.min(rowsPerPage, 10) }).map((_, index) => (
      <TableRow key={`skeleton-${index}`}>
        {tableHead.map((headCell) => (
          <TableCell key={headCell.id} align={headCell.align}>
            <Skeleton animation="wave" width="80%" height={dense ? 20 : 24} />
          </TableCell>
        ))}
      </TableRow>
    ));

  if (!isInitialized) {
    return <LoadingScreen isDashboard />;
  }
  if (!isAdmin) {
    return <Navigate to={PATH_DASHBOARD.root} replace />;
  }

  return (
    <Page title={t('adminReviews.pageTitle')}>
      <Container maxWidth={false}>
        <Stack spacing={0.5} sx={{ mb: 2 }}>
          <Typography component="h1" variant="h5" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
            {t('adminReviews.heading')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('adminReviews.description')}
          </Typography>
        </Stack>

        <LessonReviewsSummary summary={summary} loading={summaryLoading} />

        <Card
          sx={{
            border: (theme) => `1px solid ${theme.palette.divider}`,
            boxShadow: 'none',
            overflow: 'hidden',
          }}
        >
          <Box sx={{ px: { xs: 2, sm: 2.5 }, pt: 2, pb: 1.5 }}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
              <Box sx={{ flex: { md: '1 1 280px' }, minWidth: { md: 240 }, maxWidth: { md: 360 } }}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DateRangePicker
                    localeText={{
                      start: t('adminReviews.filters.rangeStart'),
                      end: t('adminReviews.filters.rangeEnd'),
                    }}
                    value={dateRange}
                    onChange={handleDateRangeChange}
                    slotProps={{
                      textField: { fullWidth: true, size: 'small' },
                    }}
                  />
                </LocalizationProvider>
              </Box>
              <TextField
                value={filterNameInput}
                onChange={(event) => handleFilterName(event.target.value)}
                placeholder={t('adminReviews.searchPlaceholder')}
                size="small"
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
                    </InputAdornment>
                  ),
                }}
              />
              <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 160 } }}>
                <InputLabel id="admin-reviews-stars">{t('adminReviews.filters.stars')}</InputLabel>
                <Select
                  labelId="admin-reviews-stars"
                  label={t('adminReviews.filters.stars')}
                  value={filterStars}
                  onChange={(event) => {
                    setFilterStars(event.target.value);
                    setPage(0);
                  }}
                >
                  <MenuItem value="">{t('adminReviews.filters.allStars')}</MenuItem>
                  {STARS_OPTIONS.map((value) => (
                    <MenuItem key={value} value={value}>
                      {t('adminReviews.filters.starsValue', { count: Number(value) })}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 200 } }}>
                <InputLabel id="admin-reviews-resort">{t('adminReviews.filters.resort')}</InputLabel>
                <Select
                  labelId="admin-reviews-resort"
                  label={t('adminReviews.filters.resort')}
                  value={filterResort}
                  onChange={(event) => {
                    setFilterResort(event.target.value);
                    setPage(0);
                  }}
                >
                  <MenuItem value="">{t('adminReviews.filters.allResorts')}</MenuItem>
                  {resortOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
          </Box>

          <Divider />

          <Scrollbar>
            <Hidden smDown>
              <TableContainer sx={{ minWidth: 960 }}>
                <Table size={dense ? 'small' : 'medium'}>
                  <TableHeadCustom
                    headLabel={tableHead}
                    rowCount={rows.length}
                    appendTrailingActionsLabel={false}
                    sx={{
                      bgcolor: 'background.neutral',
                      '& .MuiTableCell-head': {
                        bgcolor: 'background.neutral',
                        verticalAlign: 'middle',
                      },
                    }}
                  />
                  <TableBody>
                    {showTableSkeleton
                      ? renderTableSkeleton()
                      : rows.map((row) => (
                          <TableRow
                            key={row.id}
                            hover
                            onClick={() => openReviewDrawer(row)}
                            sx={{ cursor: 'pointer' }}
                          >
                            <TableCell>{row.rateDate ? fDateTime(row.rateDate) : '—'}</TableCell>
                            <TableCell>
                              <Rating value={Number(row.stars) || 0} readOnly size="small" />
                            </TableCell>
                            <TableCell sx={{ maxWidth: 280 }}>
                              <Typography variant="body2" noWrap title={row.comment || ''}>
                                {row.comment || '—'}
                              </Typography>
                            </TableCell>
                            <TableCell>{reviewPersonName(row.rater)}</TableCell>
                            <TableCell>{reviewPersonName(row.instructor)}</TableCell>
                            <TableCell>{formatReviewBookingId(row.bookingId)}</TableCell>
                            <TableCell>{formatAdminBookingResortLabel(row.resort, t)}</TableCell>
                          </TableRow>
                        ))}
                    <TableNoData
                      isNotFound={!showTableSkeleton && isNotFound}
                      title={emptyTitle}
                      hideImage
                      colSpan={tableHead.length}
                    />
                  </TableBody>
                </Table>
              </TableContainer>
            </Hidden>

            <Hidden smUp>
              {showTableSkeleton
                ? Array.from({ length: Math.min(rowsPerPage, 5) }).map((_, index) => (
                    <Card key={`card-skeleton-${index}`} sx={{ width: '100%', my: 0.5, p: 2 }}>
                      <Skeleton animation="wave" variant="text" width="60%" height={28} />
                      <Skeleton animation="wave" variant="text" width="40%" />
                      <Skeleton animation="wave" variant="text" width="50%" />
                    </Card>
                  ))
                : rows.map((row) => (
                    <Card
                      key={row.id}
                      onClick={() => openReviewDrawer(row)}
                      sx={{ width: '100%', my: 0.5, p: 2, cursor: 'pointer' }}
                    >
                      <Stack spacing={0.5}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                          <Typography variant="subtitle2">{reviewPersonName(row.instructor)}</Typography>
                          <Rating value={Number(row.stars) || 0} readOnly size="small" />
                        </Stack>
                        <Typography variant="body2" color="text.secondary">
                          {reviewPersonName(row.rater)} · {row.rateDate ? fDateTime(row.rateDate) : '—'}
                        </Typography>
                        <Typography variant="body2">{row.comment || '—'}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {t('adminReviews.table.booking')}: {formatReviewBookingId(row.bookingId)} ·{' '}
                          {formatAdminBookingResortLabel(row.resort, t)}
                        </Typography>
                      </Stack>
                    </Card>
                  ))}
              {!showTableSkeleton && isNotFound && (
                <Box sx={{ p: 3 }}>
                  <Typography variant="body2" color="text.secondary" align="center">
                    {emptyTitle}
                  </Typography>
                </Box>
              )}
            </Hidden>
          </Scrollbar>

          <TablePagination
            rowsPerPageOptions={[10, 25, 50]}
            component="div"
            count={total}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(_event, newPage) => {
              loadPage(newPage, rowsPerPage);
            }}
            onRowsPerPageChange={(event) => {
              onChangeRowsPerPage(event);
              setPage(0);
            }}
          />
        </Card>

        <LessonReviewDetailsDrawer
          open={drawerOpen}
          onClose={closeReviewDrawer}
          review={selectedReview}
        />
      </Container>
    </Page>
  );
}
