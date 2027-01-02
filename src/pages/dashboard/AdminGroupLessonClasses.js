import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  MenuItem,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import Page from '../../components/Page';
import HeaderBreadcrumbs from '../../components/HeaderBreadcrumbs';
import Iconify from '../../components/Iconify';
import { PATH_DASHBOARD } from '../../routes/paths';
import useAuth from '../../hooks/useAuth';
import { GROUP_LESSON_RESORT_OPTIONS } from '../../utils/groupLessonResortOptions';
import {
  combineLocalDateAndTime,
  createGroupLessonClass,
  createGroupLessonEnrollment,
  deleteGroupLessonEnrollment,
  enrollmentCustomerLabel,
  fetchGroupLessonClass,
  fetchGroupLessonClasses,
  formatClassWhen,
  formatMoney,
  toDateInputValue,
  updateGroupLessonClass,
} from '../../utils/adminGroupLessonClasses';
import { fetchGroupLessonResortConfigs } from '../../redux/slices/groupLessonResortConfig';
import { useDispatch, useSelector } from 'react-redux';

const PAYMENT_STATUSES = ['PAID', 'UNPAID', 'PENDING'];

function seatsChipColor(row) {
  if (!row) return 'default';
  if (row.status === 'CANCELLED') return 'default';
  if (row.seatsAvailable <= 0) return 'error';
  if (row.seatsTaken > 0) return 'success';
  return 'info';
}

export default function AdminGroupLessonClasses() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAdmin, isResortAdmin, user } = useAuth();
  const useResortAdmin = Boolean(isResortAdmin && !isAdmin);
  const lockedResort = useResortAdmin ? user?.managedResort : null;

  const products = useSelector((state) => state.groupLessonResortConfig?.items || []);

  const [fromDate, setFromDate] = useState(() => toDateInputValue());
  const [toDate, setToDate] = useState(() => toDateInputValue());
  const [filterResort, setFilterResort] = useState(lockedResort || '');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createForm, setCreateForm] = useState({
    groupLessonConfigId: '',
    resort: lockedResort || 'CERRO_CATEDRAL',
    date: toDateInputValue(),
    startTime: '09:00',
    endTime: '12:00',
    maxSeats: '8',
    teacherUserId: '',
    notes: '',
  });

  const [enrollOpen, setEnrollOpen] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollForm, setEnrollForm] = useState({
    seats: '1',
    extraClassIds: '',
    clientName: '',
    clientLastname: '',
    clientPhone: '',
    price: '',
    paymentStatus: 'PAID',
    paymentMethod: 'TRANSFER',
    internalComment: '',
  });

  const [assignTeacherId, setAssignTeacherId] = useState('');
  const [savingTeacher, setSavingTeacher] = useState(false);

  const resortOptions = useMemo(
    () =>
      lockedResort
        ? GROUP_LESSON_RESORT_OPTIONS.filter((o) => o.value === lockedResort)
        : GROUP_LESSON_RESORT_OPTIONS,
    [lockedResort]
  );

  const productOptions = useMemo(() => {
    const resort = filterResort || lockedResort;
    if (!resort) return products;
    return products.filter((p) => p.resort === resort);
  }, [products, filterResort, lockedResort]);

  const loadList = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchGroupLessonClasses(
        {
          from: fromDate || undefined,
          to: toDate || undefined,
          resort: filterResort || lockedResort || undefined,
        },
        useResortAdmin
      );
      setItems(data);
    } catch (err) {
      setError(err?.message || t('adminGroupLessonClasses.loadError'));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate, filterResort, lockedResort, useResortAdmin, t]);

  const loadDetail = useCallback(
    async (id) => {
      if (!id) {
        setDetail(null);
        return;
      }
      setDetailLoading(true);
      try {
        const data = await fetchGroupLessonClass(id, useResortAdmin);
        setDetail(data);
        setAssignTeacherId(data?.teacherUserId != null ? String(data.teacherUserId) : '');
      } catch (err) {
        setError(err?.message || t('adminGroupLessonClasses.loadError'));
        setDetail(null);
      } finally {
        setDetailLoading(false);
      }
    },
    [useResortAdmin, t]
  );

  useEffect(() => {
    dispatch(fetchGroupLessonResortConfigs());
  }, [dispatch]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  useEffect(() => {
    if (selectedId) loadDetail(selectedId);
  }, [selectedId, loadDetail]);

  const handleCreate = async () => {
    const startsAt = combineLocalDateAndTime(createForm.date, createForm.startTime);
    const endsAt = combineLocalDateAndTime(createForm.date, createForm.endTime);
    if (!startsAt || !endsAt) {
      setError(t('adminGroupLessonClasses.invalidTimes'));
      return;
    }
    setCreating(true);
    setError('');
    try {
      const body = {
        resort: createForm.resort || lockedResort,
        startsAt,
        endsAt,
        maxSeats: Number(createForm.maxSeats) || 8,
        notes: createForm.notes || null,
        groupLessonConfigId: createForm.groupLessonConfigId
          ? Number(createForm.groupLessonConfigId)
          : null,
        teacherUserId: createForm.teacherUserId ? Number(createForm.teacherUserId) : null,
      };
      const created = await createGroupLessonClass(body, useResortAdmin);
      setCreateOpen(false);
      setSelectedId(created.id);
      await loadList();
      await loadDetail(created.id);
    } catch (err) {
      setError(err?.message || t('adminGroupLessonClasses.createError'));
    } finally {
      setCreating(false);
    }
  };

  const handleEnroll = async () => {
    if (!selectedId) return;
    if (!enrollForm.clientName.trim()) {
      setError(t('adminGroupLessonClasses.clientNameRequired'));
      return;
    }
    setEnrolling(true);
    setError('');
    try {
      const seats = Math.max(1, Number(enrollForm.seats) || 1);
      const priceRaw = enrollForm.price.trim();
      const extraIds = String(enrollForm.extraClassIds || '')
        .split(/[\s,]+/)
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isInteger(n) && n > 0 && n !== selectedId);
      const classIds = [selectedId, ...extraIds];
      await createGroupLessonEnrollment(
        {
          classIds,
          seats,
          client: {
            name: enrollForm.clientName.trim(),
            lastname: enrollForm.clientLastname.trim() || null,
            cellphone: enrollForm.clientPhone.trim() || null,
          },
          price: priceRaw === '' ? null : Number(priceRaw),
          paymentStatus: enrollForm.paymentStatus,
          paymentMethod: enrollForm.paymentMethod || null,
          internalComment: enrollForm.internalComment || null,
        },
        useResortAdmin
      );
      setEnrollOpen(false);
      setEnrollForm({
        seats: '1',
        extraClassIds: '',
        clientName: '',
        clientLastname: '',
        clientPhone: '',
        price: '',
        paymentStatus: 'PAID',
        paymentMethod: 'TRANSFER',
        internalComment: '',
      });
      await loadList();
      await loadDetail(selectedId);
    } catch (err) {
      setError(err?.message || t('adminGroupLessonClasses.enrollError'));
    } finally {
      setEnrolling(false);
    }
  };

  const handleRemoveEnrollment = async (enrollmentId) => {
    if (!window.confirm(t('adminGroupLessonClasses.confirmRemoveEnrollment'))) return;
    try {
      await deleteGroupLessonEnrollment(enrollmentId, useResortAdmin);
      await loadList();
      if (selectedId) await loadDetail(selectedId);
    } catch (err) {
      setError(err?.message || t('adminGroupLessonClasses.enrollError'));
    }
  };

  const handleAssignTeacher = async () => {
    if (!selectedId) return;
    setSavingTeacher(true);
    setError('');
    try {
      const tid = assignTeacherId.trim();
      const body =
        tid === ''
          ? { clearTeacher: true }
          : { teacherUserId: Number(tid), clearTeacher: false };
      const updated = await updateGroupLessonClass(selectedId, body, useResortAdmin);
      setDetail(updated);
      await loadList();
    } catch (err) {
      setError(err?.message || t('adminGroupLessonClasses.saveError'));
    } finally {
      setSavingTeacher(false);
    }
  };

  if (!isAdmin && !isResortAdmin) {
    return null;
  }

  return (
    <Page title={t('adminGroupLessonClasses.pageTitle')}>
      <Container maxWidth="xl">
        <HeaderBreadcrumbs
          heading={t('adminGroupLessonClasses.heading')}
          links={[
            { name: t('adminGroupLessonClasses.productsLink'), href: PATH_DASHBOARD.admin.groupLessonResorts },
            { name: t('adminGroupLessonClasses.heading') },
          ]}
          action={
            <Button
              variant="contained"
              startIcon={<Iconify icon="eva:plus-fill" />}
              onClick={() => setCreateOpen(true)}
            >
              {t('adminGroupLessonClasses.create')}
            </Button>
          }
        />

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {t('adminGroupLessonClasses.description')}
        </Typography>

        {error ? (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        ) : null}

        <Card sx={{ p: 2, mb: 2 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
            <TextField
              label={t('adminGroupLessonClasses.from')}
              type="date"
              size="small"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label={t('adminGroupLessonClasses.to')}
              type="date"
              size="small"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              select
              label={t('adminGroupLessonClasses.resort')}
              size="small"
              value={filterResort}
              onChange={(e) => setFilterResort(e.target.value)}
              disabled={Boolean(lockedResort)}
              sx={{ minWidth: 200 }}
            >
              {!lockedResort && <MenuItem value="">{t('adminGroupLessonClasses.allResorts')}</MenuItem>}
              {resortOptions.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
            <Button variant="outlined" onClick={loadList} startIcon={<Iconify icon="eva:refresh-fill" />}>
              {t('adminGroupLessonClasses.refresh')}
            </Button>
          </Stack>
        </Card>

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="stretch">
          <Card sx={{ flex: 1.2, minWidth: 0 }}>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t('adminGroupLessonClasses.when')}</TableCell>
                    <TableCell>{t('adminGroupLessonClasses.product')}</TableCell>
                    <TableCell>{t('adminGroupLessonClasses.teacher')}</TableCell>
                    <TableCell>{t('adminGroupLessonClasses.seats')}</TableCell>
                    <TableCell>{t('adminGroupLessonClasses.status')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading
                    ? Array.from({ length: 5 }).map((_, i) => (
                        <TableRow key={`sk-${i}`}>
                          <TableCell colSpan={5}>
                            <Skeleton height={28} />
                          </TableCell>
                        </TableRow>
                      ))
                    : null}
                  {!loading && items.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5}>
                        <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                          {t('adminGroupLessonClasses.empty')}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : null}
                  {!loading &&
                    items.map((row) => (
                      <TableRow
                        key={row.id}
                        hover
                        selected={selectedId === row.id}
                        onClick={() => setSelectedId(row.id)}
                        sx={{ cursor: 'pointer' }}
                      >
                        <TableCell>{formatClassWhen(row.startsAt, row.endsAt)}</TableCell>
                        <TableCell>
                          <Typography variant="body2">{row.productTitle || row.resortDisplayName || row.resort}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            #{row.id}
                          </Typography>
                        </TableCell>
                        <TableCell>{row.teacherName || t('adminGroupLessonClasses.unassigned')}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            color={seatsChipColor(row)}
                            label={`${row.seatsTaken}/${row.maxSeats}`}
                          />
                        </TableCell>
                        <TableCell>{row.status}</TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>

          <Card sx={{ flex: 1, p: 2, minWidth: 0 }}>
            {!selectedId ? (
              <Typography variant="body2" color="text.secondary">
                {t('adminGroupLessonClasses.selectHint')}
              </Typography>
            ) : detailLoading || !detail ? (
              <Stack spacing={1}>
                <Skeleton height={32} />
                <Skeleton height={24} />
                <Skeleton height={120} />
              </Stack>
            ) : (
              <Stack spacing={2}>
                <Box>
                  <Typography variant="h6">
                    {detail.productTitle || t('adminGroupLessonClasses.classFallback')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatClassWhen(detail.startsAt, detail.endsAt)} · {detail.resortDisplayName || detail.resort}
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    {t('adminGroupLessonClasses.seats')}: {detail.seatsTaken}/{detail.maxSeats} (
                    {detail.seatsAvailable} {t('adminGroupLessonClasses.available')})
                  </Typography>
                </Box>

                <Stack direction="row" spacing={1} flexWrap="wrap">
                  <TextField
                    size="small"
                    label={t('adminGroupLessonClasses.teacherUserId')}
                    value={assignTeacherId}
                    onChange={(e) => setAssignTeacherId(e.target.value)}
                    sx={{ width: 140 }}
                  />
                  <LoadingButton
                    loading={savingTeacher}
                    variant="outlined"
                    onClick={handleAssignTeacher}
                  >
                    {t('adminGroupLessonClasses.assignTeacher')}
                  </LoadingButton>
                  <Button
                    variant="contained"
                    onClick={() => {
                      const unit = detail.productPrice != null ? Number(detail.productPrice) : '';
                      setEnrollForm((prev) => ({
                        ...prev,
                        price: unit !== '' ? String(unit) : '',
                      }));
                      setEnrollOpen(true);
                    }}
                    disabled={detail.seatsAvailable <= 0 || detail.status === 'CANCELLED'}
                  >
                    {t('adminGroupLessonClasses.sellSeat')}
                  </Button>
                </Stack>

                <Divider />

                <Typography variant="subtitle2">{t('adminGroupLessonClasses.enrollments')}</Typography>
                {(detail.enrollments || []).length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    {t('adminGroupLessonClasses.noEnrollments')}
                  </Typography>
                ) : (
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>{t('adminGroupLessonClasses.customer')}</TableCell>
                        <TableCell>{t('adminGroupLessonClasses.seats')}</TableCell>
                        <TableCell>{t('adminGroupLessonClasses.payment')}</TableCell>
                        <TableCell />
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {detail.enrollments.map((en) => (
                        <TableRow key={en.id}>
                          <TableCell>
                            <Typography variant="body2">{enrollmentCustomerLabel(en)}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              Booking #{en.bookingId}
                            </Typography>
                            {en.internalComment ? (
                              <Typography variant="caption" display="block" color="text.secondary">
                                {en.internalComment}
                              </Typography>
                            ) : null}
                          </TableCell>
                          <TableCell>{en.seats}</TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {formatMoney(en.price, en.currency)} · {en.paymentStatus || '—'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {en.paymentMethod || '—'}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Button color="error" size="small" onClick={() => handleRemoveEnrollment(en.id)}>
                              {t('adminGroupLessonClasses.remove')}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}

                {detail.enrollments?.[0]?.bookingId ? (
                  <Button
                    size="small"
                    onClick={() => navigate(`${PATH_DASHBOARD.admin.bookings}?q=${detail.enrollments[0].bookingId}`)}
                  >
                    {t('adminGroupLessonClasses.openBookings')}
                  </Button>
                ) : null}
              </Stack>
            )}
          </Card>
        </Stack>
      </Container>

      <Dialog open={createOpen} onClose={() => !creating && setCreateOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{t('adminGroupLessonClasses.createTitle')}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              select
              label={t('adminGroupLessonClasses.resort')}
              value={createForm.resort}
              onChange={(e) => setCreateForm((f) => ({ ...f, resort: e.target.value }))}
              disabled={Boolean(lockedResort)}
              fullWidth
            >
              {resortOptions.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label={t('adminGroupLessonClasses.product')}
              value={createForm.groupLessonConfigId}
              onChange={(e) => {
                const id = e.target.value;
                const product = products.find((p) => String(p.id) === String(id));
                setCreateForm((f) => ({
                  ...f,
                  groupLessonConfigId: id,
                  resort: product?.resort || f.resort,
                  startTime: product?.startTime ? String(product.startTime).slice(0, 5) : f.startTime,
                  endTime: product?.endTime ? String(product.endTime).slice(0, 5) : f.endTime,
                }));
              }}
              fullWidth
            >
              <MenuItem value="">{t('adminGroupLessonClasses.noProduct')}</MenuItem>
              {productOptions.map((p) => (
                <MenuItem key={p.id} value={String(p.id)}>
                  {p.title || p.resortDisplayName || p.resort} (#{p.id})
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label={t('adminGroupLessonClasses.date')}
              type="date"
              value={createForm.date}
              onChange={(e) => setCreateForm((f) => ({ ...f, date: e.target.value }))}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
            <Stack direction="row" spacing={2}>
              <TextField
                label={t('adminGroupLessonClasses.startTime')}
                type="time"
                value={createForm.startTime}
                onChange={(e) => setCreateForm((f) => ({ ...f, startTime: e.target.value }))}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
              <TextField
                label={t('adminGroupLessonClasses.endTime')}
                type="time"
                value={createForm.endTime}
                onChange={(e) => setCreateForm((f) => ({ ...f, endTime: e.target.value }))}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            </Stack>
            <TextField
              label={t('adminGroupLessonClasses.maxSeats')}
              type="number"
              value={createForm.maxSeats}
              onChange={(e) => setCreateForm((f) => ({ ...f, maxSeats: e.target.value }))}
              inputProps={{ min: 1 }}
              fullWidth
            />
            <TextField
              label={t('adminGroupLessonClasses.teacherUserId')}
              value={createForm.teacherUserId}
              onChange={(e) => setCreateForm((f) => ({ ...f, teacherUserId: e.target.value }))}
              helperText={t('adminGroupLessonClasses.teacherOptional')}
              fullWidth
            />
            <TextField
              label={t('adminGroupLessonClasses.notes')}
              value={createForm.notes}
              onChange={(e) => setCreateForm((f) => ({ ...f, notes: e.target.value }))}
              multiline
              minRows={2}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)} disabled={creating}>
            {t('common.cancel', { defaultValue: 'Cancelar' })}
          </Button>
          <LoadingButton loading={creating} variant="contained" onClick={handleCreate}>
            {t('adminGroupLessonClasses.create')}
          </LoadingButton>
        </DialogActions>
      </Dialog>

      <Dialog open={enrollOpen} onClose={() => !enrolling && setEnrollOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{t('adminGroupLessonClasses.sellSeatTitle')}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label={t('adminGroupLessonClasses.seats')}
              type="number"
              value={enrollForm.seats}
              onChange={(e) => setEnrollForm((f) => ({ ...f, seats: e.target.value }))}
              inputProps={{ min: 1 }}
              fullWidth
            />
            <TextField
              label={t('adminGroupLessonClasses.extraClassIds')}
              value={enrollForm.extraClassIds}
              onChange={(e) => setEnrollForm((f) => ({ ...f, extraClassIds: e.target.value }))}
              helperText={t('adminGroupLessonClasses.extraClassIdsHelper')}
              fullWidth
            />
            <TextField
              label={t('adminGroupLessonClasses.clientName')}
              value={enrollForm.clientName}
              onChange={(e) => setEnrollForm((f) => ({ ...f, clientName: e.target.value }))}
              required
              fullWidth
            />
            <TextField
              label={t('adminGroupLessonClasses.clientLastname')}
              value={enrollForm.clientLastname}
              onChange={(e) => setEnrollForm((f) => ({ ...f, clientLastname: e.target.value }))}
              fullWidth
            />
            <TextField
              label={t('adminGroupLessonClasses.clientPhone')}
              value={enrollForm.clientPhone}
              onChange={(e) => setEnrollForm((f) => ({ ...f, clientPhone: e.target.value }))}
              fullWidth
            />
            <TextField
              label={t('adminGroupLessonClasses.price')}
              type="number"
              value={enrollForm.price}
              onChange={(e) => setEnrollForm((f) => ({ ...f, price: e.target.value }))}
              helperText={t('adminGroupLessonClasses.priceHelper')}
              fullWidth
            />
            <TextField
              select
              label={t('adminGroupLessonClasses.paymentStatus')}
              value={enrollForm.paymentStatus}
              onChange={(e) => setEnrollForm((f) => ({ ...f, paymentStatus: e.target.value }))}
              fullWidth
            >
              {PAYMENT_STATUSES.map((s) => (
                <MenuItem key={s} value={s}>
                  {s}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label={t('adminGroupLessonClasses.paymentMethod')}
              value={enrollForm.paymentMethod}
              onChange={(e) => setEnrollForm((f) => ({ ...f, paymentMethod: e.target.value }))}
              fullWidth
            />
            <TextField
              label={t('adminGroupLessonClasses.internalComment')}
              value={enrollForm.internalComment}
              onChange={(e) => setEnrollForm((f) => ({ ...f, internalComment: e.target.value }))}
              multiline
              minRows={2}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEnrollOpen(false)} disabled={enrolling}>
            {t('common.cancel', { defaultValue: 'Cancelar' })}
          </Button>
          <LoadingButton loading={enrolling} variant="contained" onClick={handleEnroll}>
            {t('adminGroupLessonClasses.sellSeat')}
          </LoadingButton>
        </DialogActions>
      </Dialog>
    </Page>
  );
}
