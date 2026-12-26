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
import { agencyAdminErrorMessage, getAgencyAdminDisplayName } from '../../utils/agencyAdmins';
import { useDispatch, useSelector } from '../../redux/store';
import { getAgencies } from '../../redux/slices/agency';
import {
  assignAgencyAdmin,
  createAgencyAdmin,
  findUserByEmail,
  getAgencyAdmins,
  revokeAgencyAdmin,
  sendAgencyAdminPasswordReset,
} from '../../redux/slices/admin';

function agencyLabel(agencies, agencyId) {
  const match = (agencies || []).find((row) => Number(row.id) === Number(agencyId));
  return match?.name || (agencyId != null ? `#${agencyId}` : '—');
}

export default function AdminAgencyAdmins() {
  const { t } = useTranslation();
  const { themeStretch } = useSettings();
  const { isAdmin, isInitialized } = useAuth();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const { agencyAdmins, searchedUser, isLoading } = useSelector((state) => state.admin);
  const { agencies } = useSelector((state) => state.agency);

  const [hasLoaded, setHasLoaded] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    email: '',
    name: '',
    lastname: '',
    agencyId: '',
  });
  const [isCreating, setIsCreating] = useState(false);
  const [email, setEmail] = useState('');
  const [selectedAgencyId, setSelectedAgencyId] = useState('');
  const [searchError, setSearchError] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);
  const [confirmRevoke, setConfirmRevoke] = useState(null);
  const [assignAgencyRow, setAssignAgencyRow] = useState(null);
  const [assignAgencyValue, setAssignAgencyValue] = useState('');
  const [busyUserId, setBusyUserId] = useState(null);

  const agencyOptions = useMemo(() => agencies || [], [agencies]);
  const defaultAgencyId = agencyOptions[0]?.id != null ? String(agencyOptions[0].id) : '';

  useEffect(() => {
    if (!isInitialized || !isAdmin) return undefined;
    let cancelled = false;
    Promise.all([dispatch(getAgencyAdmins()), dispatch(getAgencies())])
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setHasLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [dispatch, isAdmin, isInitialized]);

  useEffect(() => {
    if (!selectedAgencyId && defaultAgencyId) setSelectedAgencyId(defaultAgencyId);
    if (!createForm.agencyId && defaultAgencyId) {
      setCreateForm((prev) => ({ ...prev, agencyId: defaultAgencyId }));
    }
  }, [createForm.agencyId, defaultAgencyId, selectedAgencyId]);

  const rows = useMemo(() => agencyAdmins || [], [agencyAdmins]);
  const showSkeleton = !hasLoaded || (isLoading && !rows.length);

  if (!isInitialized) {
    return <LoadingScreen isDashboard />;
  }

  if (!isAdmin) {
    return <Navigate to="/access-denied" replace />;
  }

  const refreshList = async () => {
    await dispatch(getAgencyAdmins());
  };

  const handleCreate = async () => {
    setIsCreating(true);
    try {
      await dispatch(
        createAgencyAdmin({
          email: createForm.email.trim().toLowerCase(),
          name: createForm.name.trim(),
          lastname: createForm.lastname.trim(),
          agencyId: Number(createForm.agencyId),
        })
      );
      enqueueSnackbar(t('adminAgencyAdmins.create.success'), { variant: 'success' });
      setCreateOpen(false);
      setCreateForm({ email: '', name: '', lastname: '', agencyId: defaultAgencyId });
      await refreshList();
    } catch (error) {
      enqueueSnackbar(agencyAdminErrorMessage(error) || t('adminAgencyAdmins.create.error'), {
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
      setSearchError(t('adminAgencyAdmins.assign.notFound'));
    }
  };

  const handleAssign = async () => {
    if (!searchedUser?.id || !selectedAgencyId) return;
    setIsAssigning(true);
    try {
      await dispatch(assignAgencyAdmin(searchedUser.id, Number(selectedAgencyId)));
      enqueueSnackbar(t('adminAgencyAdmins.assign.success'), { variant: 'success' });
      setEmail('');
      await refreshList();
    } catch (error) {
      enqueueSnackbar(agencyAdminErrorMessage(error) || t('adminAgencyAdmins.assign.error'), {
        variant: 'error',
      });
    } finally {
      setIsAssigning(false);
    }
  };

  const openAssignAgency = (row) => {
    setAssignAgencyRow(row);
    setAssignAgencyValue(row?.managedAgencyId != null ? String(row.managedAgencyId) : defaultAgencyId);
  };

  const handleAssignAgency = async () => {
    if (!assignAgencyRow?.id || !assignAgencyValue) return;
    setBusyUserId(assignAgencyRow.id);
    try {
      await dispatch(assignAgencyAdmin(assignAgencyRow.id, Number(assignAgencyValue)));
      enqueueSnackbar(t('adminAgencyAdmins.assignAgency.success'), { variant: 'success' });
      setAssignAgencyRow(null);
      await refreshList();
    } catch (error) {
      enqueueSnackbar(agencyAdminErrorMessage(error) || t('adminAgencyAdmins.assignAgency.error'), {
        variant: 'error',
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleReset = async (userId) => {
    setBusyUserId(userId);
    try {
      await dispatch(sendAgencyAdminPasswordReset(userId));
      enqueueSnackbar(t('adminAgencyAdmins.reset.success'), { variant: 'success' });
    } catch (error) {
      enqueueSnackbar(agencyAdminErrorMessage(error) || t('adminAgencyAdmins.reset.error'), {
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
      await dispatch(revokeAgencyAdmin(confirmRevoke.id));
      enqueueSnackbar(t('adminAgencyAdmins.revoke.success'), { variant: 'success' });
      setConfirmRevoke(null);
      await refreshList();
    } catch (error) {
      enqueueSnackbar(agencyAdminErrorMessage(error) || t('adminAgencyAdmins.revoke.error'), {
        variant: 'error',
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const agencySelect = (value, onChange, label) => (
    <FormControl sx={{ minWidth: 240 }} fullWidth>
      <InputLabel>{label}</InputLabel>
      <Select label={label} value={value} onChange={onChange}>
        {agencyOptions.map((option) => (
          <MenuItem key={option.id} value={String(option.id)}>
            {option.name}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );

  return (
    <Page title={t('adminAgencyAdmins.title')}>
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading={t('adminAgencyAdmins.heading')}
          action={
            <Button variant="contained" onClick={() => setCreateOpen(true)}>
              {t('adminAgencyAdmins.create.button')}
            </Button>
          }
        />

        <Stack spacing={3}>
          <Card sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              {t('adminAgencyAdmins.assign.title')}
            </Typography>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }}>
              <TextField
                label={t('adminAgencyAdmins.assign.email')}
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
                {t('adminAgencyAdmins.assign.search')}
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
                  {t('adminAgencyAdmins.assign.found', {
                    name: getAgencyAdminDisplayName(searchedUser),
                    email: searchedUser.email,
                    role: searchedUser.role,
                  })}
                </Typography>
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mt: 2 }} alignItems={{ md: 'center' }}>
                  {agencySelect(selectedAgencyId, (e) => setSelectedAgencyId(e.target.value), t('adminAgencyAdmins.agency'))}
                  <LoadingButton variant="contained" onClick={handleAssign} loading={isAssigning} disabled={!selectedAgencyId}>
                    {t('adminAgencyAdmins.assign.button')}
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
                    <TableCell>{t('adminAgencyAdmins.table.name')}</TableCell>
                    <TableCell>{t('adminAgencyAdmins.table.email')}</TableCell>
                    <TableCell>{t('adminAgencyAdmins.table.agency')}</TableCell>
                    <TableCell align="right">{t('adminAgencyAdmins.table.actions')}</TableCell>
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
                          <TableCell>{getAgencyAdminDisplayName(row)}</TableCell>
                          <TableCell>{row.email}</TableCell>
                          <TableCell>{agencyLabel(agencyOptions, row.managedAgencyId)}</TableCell>
                          <TableCell align="right">
                            <Stack direction="row" spacing={1} justifyContent="flex-end">
                              <Button size="small" onClick={() => openAssignAgency(row)}>
                                {t('adminAgencyAdmins.assignAgency.button')}
                              </Button>
                              <LoadingButton
                                size="small"
                                onClick={() => handleReset(row.id)}
                                loading={busyUserId === row.id}
                              >
                                {t('adminAgencyAdmins.reset.button')}
                              </LoadingButton>
                              <Button color="error" size="small" onClick={() => setConfirmRevoke(row)}>
                                {t('adminAgencyAdmins.revoke.button')}
                              </Button>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ))}
                  {!showSkeleton && !rows.length && (
                    <TableRow>
                      <TableCell colSpan={4}>
                        <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                          {t('adminAgencyAdmins.empty')}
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
        <DialogTitle>{t('adminAgencyAdmins.create.title')}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label={t('adminAgencyAdmins.create.email')}
              value={createForm.email}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, email: e.target.value }))}
              fullWidth
            />
            <TextField
              label={t('adminAgencyAdmins.create.name')}
              value={createForm.name}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, name: e.target.value }))}
              fullWidth
            />
            <TextField
              label={t('adminAgencyAdmins.create.lastname')}
              value={createForm.lastname}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, lastname: e.target.value }))}
              fullWidth
            />
            {agencySelect(
              createForm.agencyId,
              (e) => setCreateForm((prev) => ({ ...prev, agencyId: e.target.value })),
              t('adminAgencyAdmins.agency')
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)} disabled={isCreating}>
            {t('adminAgencyAdmins.create.cancel')}
          </Button>
          <LoadingButton
            variant="contained"
            onClick={handleCreate}
            loading={isCreating}
            disabled={!createForm.email || !createForm.name || !createForm.agencyId}
          >
            {t('adminAgencyAdmins.create.submit')}
          </LoadingButton>
        </DialogActions>
      </DialogAnimate>

      <DialogAnimate open={Boolean(assignAgencyRow)} onClose={() => !busyUserId && setAssignAgencyRow(null)}>
        <DialogTitle>{t('adminAgencyAdmins.assignAgency.title')}</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2 }}>
            {t('adminAgencyAdmins.assignAgency.message', {
              name: getAgencyAdminDisplayName(assignAgencyRow),
            })}
          </Typography>
          {agencySelect(assignAgencyValue, (e) => setAssignAgencyValue(e.target.value), t('adminAgencyAdmins.agency'))}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignAgencyRow(null)} disabled={Boolean(busyUserId)}>
            {t('adminAgencyAdmins.assignAgency.cancel')}
          </Button>
          <LoadingButton
            variant="contained"
            onClick={handleAssignAgency}
            loading={Boolean(busyUserId)}
            disabled={!assignAgencyValue}
          >
            {t('adminAgencyAdmins.assignAgency.confirm')}
          </LoadingButton>
        </DialogActions>
      </DialogAnimate>

      <DialogAnimate open={Boolean(confirmRevoke)} onClose={() => !busyUserId && setConfirmRevoke(null)}>
        <DialogTitle>{t('adminAgencyAdmins.revoke.title')}</DialogTitle>
        <DialogContent>
          <Typography>
            {t('adminAgencyAdmins.revoke.message', {
              name: getAgencyAdminDisplayName(confirmRevoke),
            })}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmRevoke(null)} disabled={Boolean(busyUserId)}>
            {t('adminAgencyAdmins.revoke.cancel')}
          </Button>
          <LoadingButton color="error" variant="contained" onClick={handleRevoke} loading={Boolean(busyUserId)}>
            {t('adminAgencyAdmins.revoke.confirm')}
          </LoadingButton>
        </DialogActions>
      </DialogAnimate>
    </Page>
  );
}
