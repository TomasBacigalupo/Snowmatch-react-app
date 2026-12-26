import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  Container,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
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
import { useSnackbar } from 'notistack';
import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Page from '../../components/Page';
import LoadingScreen from '../../components/LoadingScreen';
import HeaderBreadcrumbs from '../../components/HeaderBreadcrumbs';
import { DialogAnimate } from '../../components/animate';
import useSettings from '../../hooks/useSettings';
import useAuth from '../../hooks/useAuth';
import { ADMIN_BOOKING_RESORT_OPTIONS, formatAdminBookingResortLabel } from '../../utils/adminBookingResortOptions';
import {
  defaultResortAdminResort,
  getResortAdminDisplayName,
  resortAdminErrorMessage,
} from '../../utils/resortAdmins';
import { useDispatch, useSelector } from '../../redux/store';
import {
  assignResortAdmin,
  createResortAdmin,
  findUserByEmail,
  getResortAdmins,
  revokeResortAdmin,
  sendResortAdminPasswordReset,
} from '../../redux/slices/admin';

const RESORT_OPTIONS = ADMIN_BOOKING_RESORT_OPTIONS.filter((option) => option.value);

export default function AdminResortAdmins() {
  const { t } = useTranslation();
  const { themeStretch } = useSettings();
  const { isAdmin, isInitialized } = useAuth();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const { resortAdmins, searchedUser, isLoading } = useSelector((state) => state.admin);

  const [hasLoaded, setHasLoaded] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    email: '',
    name: '',
    lastname: '',
    resort: 'CERRO_BAYO',
  });
  const [isCreating, setIsCreating] = useState(false);
  const [email, setEmail] = useState('');
  const [selectedResort, setSelectedResort] = useState('CERRO_BAYO');
  const [searchError, setSearchError] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);
  const [confirmRevoke, setConfirmRevoke] = useState(null);
  const [assignResortRow, setAssignResortRow] = useState(null);
  const [assignResortValue, setAssignResortValue] = useState('CERRO_BAYO');
  const [busyUserId, setBusyUserId] = useState(null);

  useEffect(() => {
    if (!isInitialized || !isAdmin) return undefined;
    let cancelled = false;
    dispatch(getResortAdmins(1))
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setHasLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [dispatch, isAdmin, isInitialized]);

  const rows = useMemo(() => resortAdmins || [], [resortAdmins]);
  const showSkeleton = !hasLoaded || (isLoading && !rows.length);

  if (!isInitialized) {
    return <LoadingScreen isDashboard />;
  }

  if (!isAdmin) {
    return <Navigate to="/access-denied" replace />;
  }

  const refreshList = async () => {
    await dispatch(getResortAdmins(1));
  };

  const handleCreate = async () => {
    setIsCreating(true);
    try {
      await dispatch(
        createResortAdmin({
          email: createForm.email.trim().toLowerCase(),
          name: createForm.name.trim(),
          lastname: createForm.lastname.trim(),
          resort: createForm.resort,
        })
      );
      enqueueSnackbar(t('adminResortAdmins.create.success'), { variant: 'success' });
      setCreateOpen(false);
      setCreateForm({ email: '', name: '', lastname: '', resort: 'CERRO_BAYO' });
      await refreshList();
    } catch (error) {
      enqueueSnackbar(resortAdminErrorMessage(error) || t('adminResortAdmins.create.error'), {
        variant: 'error',
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleSearch = async () => {
    setSearchError('');
    try {
      await dispatch(findUserByEmail(email.trim().toLowerCase()));
    } catch (err) {
      setSearchError(t('adminResortAdmins.assign.notFound'));
    }
  };

  const handleAssign = async () => {
    if (!searchedUser?.id) return;
    setIsAssigning(true);
    try {
      await dispatch(assignResortAdmin(searchedUser.id, selectedResort));
      enqueueSnackbar(t('adminResortAdmins.assign.success'), { variant: 'success' });
      setEmail('');
      await refreshList();
    } catch (error) {
      enqueueSnackbar(resortAdminErrorMessage(error) || t('adminResortAdmins.assign.error'), {
        variant: 'error',
      });
    } finally {
      setIsAssigning(false);
    }
  };

  const openAssignResort = (row) => {
    setAssignResortRow(row);
    setAssignResortValue(defaultResortAdminResort(row));
  };

  const handleAssignResort = async () => {
    if (!assignResortRow?.id || !assignResortValue) return;
    setBusyUserId(assignResortRow.id);
    try {
      await dispatch(assignResortAdmin(assignResortRow.id, assignResortValue));
      enqueueSnackbar(t('adminResortAdmins.assignResort.success'), { variant: 'success' });
      setAssignResortRow(null);
      await refreshList();
    } catch (error) {
      enqueueSnackbar(resortAdminErrorMessage(error) || t('adminResortAdmins.assignResort.error'), {
        variant: 'error',
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleReset = async (userId) => {
    setBusyUserId(userId);
    try {
      await dispatch(sendResortAdminPasswordReset(userId));
      enqueueSnackbar(t('adminResortAdmins.reset.success'), { variant: 'success' });
    } catch (error) {
      enqueueSnackbar(resortAdminErrorMessage(error) || t('adminResortAdmins.reset.error'), {
        variant: 'error',
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleRevoke = async () => {
    if (!confirmRevoke?.id) return;
    setBusyUserId(confirmRevoke.id);
    try {
      await dispatch(revokeResortAdmin(confirmRevoke.id));
      enqueueSnackbar(t('adminResortAdmins.revoke.success'), { variant: 'success' });
      setConfirmRevoke(null);
      await refreshList();
    } catch (error) {
      enqueueSnackbar(resortAdminErrorMessage(error) || t('adminResortAdmins.revoke.error'), {
        variant: 'error',
      });
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <Page title={t('adminResortAdmins.title')}>
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading={t('adminResortAdmins.heading')}
          action={
            <Button variant="contained" onClick={() => setCreateOpen(true)}>
              {t('adminResortAdmins.create.button')}
            </Button>
          }
        />

        <Stack spacing={3}>
          <Card sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              {t('adminResortAdmins.assign.title')}
            </Typography>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }}>
              <TextField
                label={t('adminResortAdmins.assign.email')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                fullWidth
              />
              <LoadingButton
                variant="contained"
                onClick={handleSearch}
                disabled={!email}
                loading={isLoading && !isAssigning && !isCreating}
              >
                {t('adminResortAdmins.assign.search')}
              </LoadingButton>
            </Stack>

            {searchError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {searchError}
              </Alert>
            )}

            {searchedUser && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="body2" color="text.secondary">
                  {t('adminResortAdmins.assign.found', {
                    name: getResortAdminDisplayName(searchedUser),
                    email: searchedUser.email,
                    role: searchedUser.role,
                  })}
                </Typography>
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mt: 2 }} alignItems={{ md: 'center' }}>
                  <FormControl sx={{ minWidth: 240 }}>
                    <InputLabel>{t('adminResortAdmins.resort')}</InputLabel>
                    <Select
                      label={t('adminResortAdmins.resort')}
                      value={selectedResort}
                      onChange={(e) => setSelectedResort(e.target.value)}
                    >
                      {RESORT_OPTIONS.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <LoadingButton variant="contained" onClick={handleAssign} loading={isAssigning}>
                    {t('adminResortAdmins.assign.button')}
                  </LoadingButton>
                </Stack>
              </Box>
            )}
          </Card>

          <Card>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>{t('adminResortAdmins.table.name')}</TableCell>
                    <TableCell>{t('adminResortAdmins.table.email')}</TableCell>
                    <TableCell>{t('adminResortAdmins.table.resort')}</TableCell>
                    <TableCell align="right">{t('adminResortAdmins.table.actions')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {showSkeleton
                    ? Array.from({ length: 4 }).map((_, index) => (
                        <TableRow key={`skeleton-${index}`}>
                          <TableCell>
                            <Skeleton animation="wave" variant="text" width="70%" />
                          </TableCell>
                          <TableCell>
                            <Skeleton animation="wave" variant="text" width="80%" />
                          </TableCell>
                          <TableCell>
                            <Skeleton animation="wave" variant="text" width="50%" />
                          </TableCell>
                          <TableCell align="right">
                            <Skeleton animation="wave" variant="text" width={160} sx={{ ml: 'auto' }} />
                          </TableCell>
                        </TableRow>
                      ))
                    : rows.map((row) => (
                        <TableRow key={row.id}>
                          <TableCell>{getResortAdminDisplayName(row)}</TableCell>
                          <TableCell>{row.email}</TableCell>
                          <TableCell>{formatAdminBookingResortLabel(row.managedResort, t)}</TableCell>
                          <TableCell align="right">
                            <Stack direction="row" spacing={1} justifyContent="flex-end">
                              <Button size="small" onClick={() => openAssignResort(row)}>
                                {t('adminResortAdmins.assignResort.button')}
                              </Button>
                              <LoadingButton
                                size="small"
                                onClick={() => handleReset(row.id)}
                                loading={busyUserId === row.id}
                              >
                                {t('adminResortAdmins.reset.button')}
                              </LoadingButton>
                              <Button color="error" size="small" onClick={() => setConfirmRevoke(row)}>
                                {t('adminResortAdmins.revoke.button')}
                              </Button>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ))}
                  {!showSkeleton && !rows.length && (
                    <TableRow>
                      <TableCell colSpan={4}>
                        <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                          {t('adminResortAdmins.empty')}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Stack>
      </Container>

      <DialogAnimate open={createOpen} onClose={() => !isCreating && setCreateOpen(false)}>
        <DialogTitle>{t('adminResortAdmins.create.title')}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label={t('adminResortAdmins.create.email')}
              value={createForm.email}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, email: e.target.value }))}
              fullWidth
            />
            <TextField
              label={t('adminResortAdmins.create.name')}
              value={createForm.name}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, name: e.target.value }))}
              fullWidth
            />
            <TextField
              label={t('adminResortAdmins.create.lastname')}
              value={createForm.lastname}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, lastname: e.target.value }))}
              fullWidth
            />
            <FormControl fullWidth>
              <InputLabel>{t('adminResortAdmins.resort')}</InputLabel>
              <Select
                label={t('adminResortAdmins.resort')}
                value={createForm.resort}
                onChange={(e) => setCreateForm((prev) => ({ ...prev, resort: e.target.value }))}
              >
                {RESORT_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)} disabled={isCreating}>
            {t('adminResortAdmins.create.cancel')}
          </Button>
          <LoadingButton
            variant="contained"
            onClick={handleCreate}
            loading={isCreating}
            disabled={!createForm.email || !createForm.name || !createForm.resort}
          >
            {t('adminResortAdmins.create.submit')}
          </LoadingButton>
        </DialogActions>
      </DialogAnimate>

      <DialogAnimate open={Boolean(assignResortRow)} onClose={() => !busyUserId && setAssignResortRow(null)}>
        <DialogTitle>{t('adminResortAdmins.assignResort.title')}</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2 }}>
            {t('adminResortAdmins.assignResort.message', {
              name: getResortAdminDisplayName(assignResortRow),
            })}
          </Typography>
          <FormControl fullWidth>
            <InputLabel>{t('adminResortAdmins.resort')}</InputLabel>
            <Select
              label={t('adminResortAdmins.resort')}
              value={assignResortValue}
              onChange={(e) => setAssignResortValue(e.target.value)}
            >
              {RESORT_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
              {assignResortValue && !RESORT_OPTIONS.some((option) => option.value === assignResortValue) && (
                <MenuItem value={assignResortValue}>
                  {formatAdminBookingResortLabel(assignResortValue, t)}
                </MenuItem>
              )}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignResortRow(null)} disabled={Boolean(busyUserId)}>
            {t('adminResortAdmins.assignResort.cancel')}
          </Button>
          <LoadingButton
            variant="contained"
            onClick={handleAssignResort}
            loading={Boolean(busyUserId)}
            disabled={!assignResortValue}
          >
            {t('adminResortAdmins.assignResort.confirm')}
          </LoadingButton>
        </DialogActions>
      </DialogAnimate>

      <DialogAnimate open={Boolean(confirmRevoke)} onClose={() => !busyUserId && setConfirmRevoke(null)}>
        <DialogTitle>{t('adminResortAdmins.revoke.title')}</DialogTitle>
        <DialogContent>
          <Typography>
            {t('adminResortAdmins.revoke.message', {
              name: getResortAdminDisplayName(confirmRevoke),
            })}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmRevoke(null)} disabled={Boolean(busyUserId)}>
            {t('adminResortAdmins.revoke.cancel')}
          </Button>
          <LoadingButton color="error" variant="contained" onClick={handleRevoke} loading={Boolean(busyUserId)}>
            {t('adminResortAdmins.revoke.confirm')}
          </LoadingButton>
        </DialogActions>
      </DialogAnimate>
    </Page>
  );
}
