import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Rating,
  Skeleton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TablePagination,
  TableRow,
  Typography,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import LoadingScreen from '../../components/LoadingScreen';
import Page from '../../components/Page';
import HeaderBreadcrumbs from '../../components/HeaderBreadcrumbs';
import Iconify from '../../components/Iconify';
import Hidden from '../../components/LegacyHidden';
import Scrollbar from '../../components/Scrollbar';
import { TableHeadCustom, TableNoData } from '../../components/table';
import { PATH_DASHBOARD } from '../../routes/paths';
import useAuth from '../../hooks/useAuth';
import useTable from '../../hooks/useTable';
import axios from '../../utils/axios';
import { fDateTime } from '../../utils/formatTime';
import { formatDateParam } from '../../utils/teacherHourPricePresets';
import { formatAdminBookingResortLabel } from '../../utils/adminBookingResortOptions';
import {
  GROUP_LESSON_RESORT_OPTIONS,
} from '../../utils/groupLessonResortOptions';
import {
  EMPTY_GROUP_LESSON_FORM,
  groupLessonConfigApiBase,
  groupLessonRatesApiBase,
  mapGroupLessonRowToForm,
  parseGroupLessonProductOverview,
} from '../../utils/adminGroupLessonResortForm';
import { saveGroupLessonResortConfig } from '../../utils/adminGroupLessonResortSave';
import {
  formatGroupLessonPrice,
  getGroupLessonOfferMeta,
  getGroupLessonOfferTitle,
  getGroupLessonResortLabel,
} from '../../utils/adminGroupLessonResortList';
import {
  buildAdminRatesParams,
  formatReviewBookingId,
  getDefaultReviewRange,
  parseAdminRatesResponse,
  reviewPersonName,
} from '../../utils/adminReviews';
import {
  clearCurrent,
  clearError,
  deleteGroupLessonResortConfig,
  fetchGroupLessonResortConfigById,
} from '../../redux/slices/groupLessonResortConfig';
import AdminGroupLessonResortForm from '../../sections/@dashboard/admin/group-lesson/AdminGroupLessonResortForm';
import AdminGroupLessonProductSummary from '../../sections/@dashboard/admin/group-lesson/AdminGroupLessonProductSummary';
import LessonReviewDetailsDrawer from '../../sections/@dashboard/admin/list/LessonReviewDetailsDrawer';

const EMPTY_OVERVIEW = parseGroupLessonProductOverview({});

export default function AdminGroupLessonResortDetail() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { isAdmin, isResortAdmin, isInitialized, user } = useAuth();
  const lockedResort = isResortAdmin ? user?.managedResort : null;
  const { current, currentLoading, error } = useSelector((state) => state.groupLessonResortConfig);
  const { dense, page, rowsPerPage, setPage, onChangeRowsPerPage } = useTable({
    defaultRowsPerPage: 25,
  });

  const [form, setForm] = useState(() =>
    lockedResort ? { ...EMPTY_GROUP_LESSON_FORM, resort: lockedResort } : { ...EMPTY_GROUP_LESSON_FORM },
  );
  const [faqTab, setFaqTab] = useState(0);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [overview, setOverview] = useState(EMPTY_OVERVIEW);
  const [overviewLoading, setOverviewLoading] = useState(!isNew);
  const [reviews, setReviews] = useState([]);
  const [reviewTotal, setReviewTotal] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(!isNew);
  const [selectedReview, setSelectedReview] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dateRange] = useState(() => getDefaultReviewRange());

  const rangeFrom = formatDateParam(dateRange?.[0]);
  const rangeTo = formatDateParam(dateRange?.[1]);
  const resortOptions = useMemo(
    () =>
      lockedResort
        ? GROUP_LESSON_RESORT_OPTIONS.filter((opt) => opt.value === lockedResort)
        : GROUP_LESSON_RESORT_OPTIONS,
    [lockedResort],
  );

  const resetImagePick = useCallback(() => {
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImagePreviewUrl('');
    setImageFile(null);
  }, [imagePreviewUrl]);

  useEffect(() => {
    if (isNew) {
      dispatch(clearCurrent());
      setForm(lockedResort ? { ...EMPTY_GROUP_LESSON_FORM, resort: lockedResort } : { ...EMPTY_GROUP_LESSON_FORM });
      return undefined;
    }
    dispatch(fetchGroupLessonResortConfigById({ id, useResortAdmin: isResortAdmin }));
    return () => {
      dispatch(clearCurrent());
    };
  }, [dispatch, id, isNew, isResortAdmin, lockedResort]);

  useEffect(() => {
    if (isNew || !current) return;
    if (lockedResort && current.resort && current.resort !== lockedResort) return;
    setForm(mapGroupLessonRowToForm(current));
  }, [current, isNew, lockedResort]);

  const loadOverview = useCallback(async () => {
    if (isNew || !id) return;
    setOverviewLoading(true);
    try {
      const res = await axios.get(`${groupLessonConfigApiBase(isResortAdmin)}/${id}/overview`, {
        params: { from: rangeFrom, to: rangeTo },
      });
      setOverview(parseGroupLessonProductOverview(res.data));
    } catch {
      setOverview(EMPTY_OVERVIEW);
    } finally {
      setOverviewLoading(false);
    }
  }, [id, isNew, isResortAdmin, rangeFrom, rangeTo]);

  const loadReviews = useCallback(
    async (pageToLoad, size) => {
      if (isNew || !id) return;
      setReviewsLoading(true);
      try {
        const res = await axios.get(groupLessonRatesApiBase(isResortAdmin), {
          params: buildAdminRatesParams({
            page: pageToLoad,
            size,
            from: rangeFrom,
            to: rangeTo,
            groupLessonConfigId: id,
          }),
        });
        const parsed = parseAdminRatesResponse(res.data, res.headers);
        setReviews(parsed.reviews);
        setReviewTotal(parsed.totalCount);
        setPage(pageToLoad);
      } catch {
        setReviews([]);
        setReviewTotal(0);
      } finally {
        setReviewsLoading(false);
      }
    },
    [id, isNew, isResortAdmin, rangeFrom, rangeTo, setPage],
  );

  useEffect(() => {
    if (isNew) return undefined;
    loadOverview();
    loadReviews(0, rowsPerPage);
    return undefined;
  }, [isNew, loadOverview, loadReviews, rowsPerPage]);

  const handleImageFileChange = ({ target }) => {
    const file = target.files?.[0];
    target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setSnackbar({
        open: true,
        message: t('adminGroupLessonProduct.form.imageTypeError'),
        severity: 'error',
      });
      return;
    }
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
  };

  const handleClearImage = () => {
    resetImagePick();
    setForm((currentForm) => ({ ...currentForm, imageUrl: '' }));
  };

  const handleSave = async () => {
    if (!form.resort || form.price === '') {
      setSnackbar({
        open: true,
        message: t('adminGroupLessonProduct.form.required'),
        severity: 'error',
      });
      return;
    }
    setSaving(true);
    try {
      const saved = await saveGroupLessonResortConfig({
        dispatch,
        form,
        imageFile,
        useResortAdmin: isResortAdmin,
      });
      setSnackbar({
        open: true,
        message: t('adminGroupLessonProduct.saveSuccess'),
        severity: 'success',
      });
      resetImagePick();
      if (isNew && saved?.id != null) {
        navigate(PATH_DASHBOARD.admin.groupLessonResort(saved.id), { replace: true });
      } else if (saved?.id != null) {
        dispatch(fetchGroupLessonResortConfigById({ id: saved.id, useResortAdmin: isResortAdmin }));
        loadOverview();
      }
    } catch (err) {
      const msg =
        typeof err === 'string'
          ? err
          : err?.message || err?.error || t('adminGroupLessonProduct.saveError');
      setSnackbar({ open: true, message: msg, severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!current?.id) return;
    setSaving(true);
    try {
      const action = await dispatch(
        deleteGroupLessonResortConfig({ id: current.id, useResortAdmin: isResortAdmin }),
      );
      if (deleteGroupLessonResortConfig.fulfilled.match(action)) {
        navigate(PATH_DASHBOARD.admin.groupLessonResorts);
      } else {
        const msg =
          typeof action.payload === 'string'
            ? action.payload
            : action.payload?.message || t('adminGroupLessonProduct.list.deleteError');
        setSnackbar({ open: true, message: msg, severity: 'error' });
      }
    } finally {
      setSaving(false);
      setDeleteOpen(false);
    }
  };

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

  if (!isInitialized) {
    return <LoadingScreen isDashboard />;
  }
  if (!isAdmin && !isResortAdmin) {
    return <Navigate to={PATH_DASHBOARD.root} replace />;
  }
  if (!isNew && lockedResort && current?.resort && current.resort !== lockedResort) {
    return <Navigate to={PATH_DASHBOARD.admin.groupLessonResorts} replace />;
  }

  const product = isNew ? null : current;
  const title = isNew
    ? t('adminGroupLessonProduct.newTitle')
    : getGroupLessonOfferTitle(product || form);
  const showPageSkeleton = !isNew && currentLoading && !product;

  return (
    <Page title={title}>
      <Container maxWidth={false}>
        <HeaderBreadcrumbs
          heading={title}
          links={[
            { name: t('adminGroupLessonProduct.breadcrumbDashboard'), href: PATH_DASHBOARD.root },
            { name: t('adminGroupLessonProduct.list.heading'), href: PATH_DASHBOARD.admin.groupLessonResorts },
            { name: title },
          ]}
          action={
            <Stack direction="row" spacing={1}>
              <Button
                color="inherit"
                onClick={() => navigate(PATH_DASHBOARD.admin.groupLessonResorts)}
              >
                {t('adminGroupLessonProduct.back')}
              </Button>
              {!isNew && (
                <Button color="error" onClick={() => setDeleteOpen(true)} disabled={saving || showPageSkeleton}>
                  {t('adminGroupLessonProduct.delete')}
                </Button>
              )}
              <LoadingButton variant="contained" onClick={handleSave} loading={saving} disabled={showPageSkeleton}>
                {t('adminGroupLessonProduct.save')}
              </LoadingButton>
            </Stack>
          }
        />

        {showPageSkeleton ? (
          <Card sx={{ p: 2.5, mb: 2, border: (theme) => `1px solid ${theme.palette.divider}`, boxShadow: 'none' }}>
            <Stack direction="row" spacing={2}>
              <Skeleton variant="rounded" width={160} height={96} />
              <Stack spacing={1} sx={{ flex: 1 }}>
                <Skeleton width="40%" height={28} />
                <Skeleton width="30%" />
                <Skeleton width="20%" />
              </Stack>
            </Stack>
          </Card>
        ) : (
          <Card
            sx={{
              p: 2.5,
              mb: 2,
              border: (theme) => `1px solid ${theme.palette.divider}`,
              boxShadow: 'none',
            }}
          >
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
              <Avatar
                src={imagePreviewUrl || form.imageUrl || undefined}
                alt={title}
                variant="rounded"
                sx={{ width: 160, height: 96, bgcolor: 'background.neutral' }}
              >
                <Iconify icon="eva:image-outline" width={28} height={28} />
              </Avatar>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {getGroupLessonResortLabel(product || form)}
                  {!isNew ? ` · ${getGroupLessonOfferMeta(product || form)}` : ''}
                </Typography>
                <Typography variant="subtitle1" sx={{ mt: 0.5, fontWeight: 700 }}>
                  {formatGroupLessonPrice(product || form)}
                </Typography>
              </Box>
            </Stack>
          </Card>
        )}

        {!isNew && <AdminGroupLessonProductSummary overview={overview} loading={overviewLoading} />}

        <Card
          sx={{
            p: 2.5,
            mb: 2,
            border: (theme) => `1px solid ${theme.palette.divider}`,
            boxShadow: 'none',
          }}
        >
          <Typography variant="h6" sx={{ mb: 2 }}>
            {t('adminGroupLessonProduct.settings')}
          </Typography>
          {showPageSkeleton ? (
            <Stack spacing={1.5}>
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={`field-skeleton-${index}`} height={48} />
              ))}
            </Stack>
          ) : (
            <AdminGroupLessonResortForm
              form={form}
              onChange={setForm}
              resortOptions={resortOptions}
              resortLocked={!isNew || Boolean(lockedResort)}
              imagePreviewUrl={imagePreviewUrl}
              onImageFileChange={handleImageFileChange}
              onClearImage={handleClearImage}
              faqTab={faqTab}
              onFaqTabChange={setFaqTab}
            />
          )}
        </Card>

        {!isNew && (
          <Card
            sx={{
              border: (theme) => `1px solid ${theme.palette.divider}`,
              boxShadow: 'none',
              overflow: 'hidden',
            }}
          >
            <Box sx={{ px: { xs: 2, sm: 2.5 }, pt: 2, pb: 1.5 }}>
              <Typography variant="h6">{t('adminGroupLessonProduct.reviews')}</Typography>
              <Typography variant="body2" color="text.secondary">
                {t('adminGroupLessonProduct.reviewsDescription')}
              </Typography>
            </Box>
            <Divider />
            <Scrollbar>
              <Hidden smDown>
                <TableContainer sx={{ minWidth: 960 }}>
                  <Table size={dense ? 'small' : 'medium'}>
                    <TableHeadCustom
                      headLabel={tableHead}
                      rowCount={reviews.length}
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
                      {reviewsLoading
                        ? Array.from({ length: 6 }).map((_, index) => (
                            <TableRow key={`review-skeleton-${index}`}>
                              {tableHead.map((headCell) => (
                                <TableCell key={headCell.id}>
                                  <Skeleton animation="wave" width="80%" height={24} />
                                </TableCell>
                              ))}
                            </TableRow>
                          ))
                        : reviews.map((row) => (
                            <TableRow
                              key={row.id}
                              hover
                              onClick={() => {
                                setSelectedReview(row);
                                setDrawerOpen(true);
                              }}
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
                        isNotFound={!reviewsLoading && reviews.length === 0}
                        title={t('adminGroupLessonProduct.reviewsEmpty')}
                        hideImage
                        colSpan={tableHead.length}
                      />
                    </TableBody>
                  </Table>
                </TableContainer>
              </Hidden>
              <Hidden smUp>
                {reviewsLoading
                  ? Array.from({ length: 4 }).map((_, index) => (
                      <Card key={`review-card-skeleton-${index}`} sx={{ width: '100%', my: 0.5, p: 2 }}>
                        <Skeleton animation="wave" variant="text" width="60%" height={28} />
                        <Skeleton animation="wave" variant="text" width="40%" />
                      </Card>
                    ))
                  : reviews.map((row) => (
                      <Card
                        key={row.id}
                        onClick={() => {
                          setSelectedReview(row);
                          setDrawerOpen(true);
                        }}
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
                        </Stack>
                      </Card>
                    ))}
                {!reviewsLoading && reviews.length === 0 && (
                  <Box sx={{ p: 3 }}>
                    <Typography variant="body2" color="text.secondary" align="center">
                      {t('adminGroupLessonProduct.reviewsEmpty')}
                    </Typography>
                  </Box>
                )}
              </Hidden>
            </Scrollbar>
            <TablePagination
              rowsPerPageOptions={[10, 25, 50]}
              component="div"
              count={reviewTotal}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(_event, newPage) => {
                loadReviews(newPage, rowsPerPage);
              }}
              onRowsPerPageChange={(event) => {
                onChangeRowsPerPage(event);
                setPage(0);
              }}
            />
          </Card>
        )}

        <LessonReviewDetailsDrawer
          open={drawerOpen}
          onClose={() => {
            setDrawerOpen(false);
            setSelectedReview(null);
          }}
          review={selectedReview}
        />

        <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} maxWidth="xs" fullWidth>
          <DialogTitle>{t('adminGroupLessonProduct.list.deleteTitle')}</DialogTitle>
          <DialogContent>
            <Typography variant="body2">
              {t('adminGroupLessonProduct.list.deleteConfirm', {
                id: current?.id,
                resort: current?.resortDisplayName || current?.resort,
              })}
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteOpen(false)}>{t('adminGroupLessonProduct.cancel')}</Button>
            <Button color="error" variant="contained" onClick={confirmDelete} disabled={saving}>
              {t('adminGroupLessonProduct.delete')}
            </Button>
          </DialogActions>
        </Dialog>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            severity={snackbar.severity}
            onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
            sx={{ width: '100%' }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>

        {error && (
          <Box sx={{ mt: 2 }}>
            <Alert severity="error" onClose={() => dispatch(clearError())}>
              {typeof error === 'string' ? error : t('adminGroupLessonProduct.loadError')}
            </Alert>
          </Box>
        )}
      </Container>
    </Page>
  );
}
