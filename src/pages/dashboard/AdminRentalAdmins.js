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
import {
  defaultRentalAdminProviderId,
  getRentalAdminDisplayName,
  rentalAdminErrorMessage,
  rentalAdminProviderLabel,
} from '../../utils/rentalAdmins';
import { useDispatch, useSelector } from '../../redux/store';
import { getRentalProviders } from '../../redux/slices/rental';
import {
  assignRentalAdmin,
  createRentalAdmin,
  findUserByEmail,
  getRentalAdmins,
  revokeRentalAdmin,
  sendRentalAdminPasswordReset,
} from '../../redux/slices/admin';

export default function AdminRentalAdmins() {
  const { t } = useTranslation();
  const { themeStretch } = useSettings();
  const { isAdmin, isInitialized } = useAuth();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const { rentalAdmins, searchedUser, isLoading } = useSelector((state) => state.admin);
  const { providers } = useSelector((state) => state.rental);

  const [hasLoaded, setHasLoaded] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    email: '',
    name: '',
    lastname: '',
    providerId: '',
  });
  const [isCreating, setIsCreating] = useState(false);
  const [email, setEmail] = useState('');
  const [selectedProviderId, setSelectedProviderId] = useState('');
  const [searchError, setSearchError] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);
  const [confirmRevoke, setConfirmRevoke] = useState(null);
  const [assignShopRow, setAssignShopRow] = useState(null);
  const [assignShopValue, setAssignShopValue] = useState('');
  const [busyUserId, setBusyUserId] = useState(null);

  const providerOptions = useMemo(() => providers || [], [providers]);
  const defaultProviderId = providerOptions[0]?.id != null ? String(providerOptions[0].id) : '';

  useEffect(() => {
    if (!isInitialized || !isAdmin) return undefined;
    let cancelled = false;
    Promise.all([dispatch(getRentalAdmins()), dispatch(getRentalProviders())])
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setHasLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [dispatch, isAdmin, isInitialized]);

  useEffect(() => {
    if (!selectedProviderId && defaultProviderId) setSelectedProviderId(defaultProviderId);
    if (!createForm.providerId && defaultProviderId) {
      setCreateForm((prev) => ({ ...prev, providerId: defaultProviderId }));
    }
  }, [createForm.providerId, defaultProviderId, selectedProviderId]);

  const rows = useMemo(() => rentalAdmins || [], [rentalAdmins]);
  const showSkeleton = !hasLoaded || (isLoading && !rows.length);

  if (!isInitialized) {
    return <LoadingScreen isDashboard />;
  }

  if (!isAdmin) {
    return <Navigate to="/access-denied" replace />;
  }

  const refreshList = async () => {
    await dispatch(getRentalAdmins());
  };

  const handleCreate = async () => {
    setIsCreating(true);
    try {
      await dispatch(
        createRentalAdmin({
          email: createForm.email.trim().toLowerCase(),
          name: createForm.name.trim(),
          lastname: createForm.lastname.trim(),
          providerId: createForm.providerId,
        })
      );
      enqueueSnackbar(t('adminRentalAdmins.create.success'), { variant: 'success' });
      setCreateOpen(false);
      setCreateForm({ email: '', name: '', lastname: '', providerId: defaultProviderId });
      await refreshList();
    } catch (error) {
      enqueueSnackbar(rentalAdminErrorMessage(error) || t('adminRentalAdmins.create.error'), {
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
      setSearchError(t('adminRentalAdmins.assign.notFound'));
    }
  };

  const handleAssign = async () => {
    if (!searchedUser?.id || !selectedProviderId) return;
    setIsAssigning(true);
    try {
      await dispatch(assignRentalAdmin(searchedUser.id, selectedProviderId));
      enqueueSnackbar(t('adminRentalAdmins.assign.success'), { variant: 'success' });
      setEmail('');
      await refreshList();
    } catch (error) {
      enqueueSnackbar(rentalAdminErrorMessage(error) || t('adminRentalAdmins.assign.error'), {
        variant: 'error',
      });
    } finally {
      setIsAssigning(false);
    }
  };

  const openAssignShop = (row) => {
    setAssignShopRow(row);
    setAssignShopValue(defaultRentalAdminProviderId(row, defaultProviderId));
  };

  const handleAssignShop = async () => {
    if (!assignShopRow?.id || !assignShopValue) return;
    setBusyUserId(assignShopRow.id);
    try {
      await dispatch(assignRentalAdmin(assignShopRow.id, assignShopValue));
      enqueueSnackbar(t('adminRentalAdmins.assignShop.success'), { variant: 'success' });
      setAssignShopRow(null);
      await refreshList();
    } catch (error) {
      enqueueSnackbar(rentalAdminErrorMessage(error) || t('adminRentalAdmins.assignShop.error'), {
        variant: 'error',
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleReset = async (userId) => {
    setBusyUserId(userId);
    try {
      await dispatch(sendRentalAdminPasswordReset(userId));
      enqueueSnackbar(t('adminRentalAdmins.reset.success'), { variant: 'success' });
    } catch (error) {
      enqueueSnackbar(rentalAdminErrorMessage(error) || t('adminRentalAdmins.reset.error'), {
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
      await dispatch(revokeRentalAdmin(confirmRevoke.id));
      enqueueSnackbar(t('adminRentalAdmins.revoke.success'), { variant: 'success' });
      setConfirmRevoke(null);
      await refreshList();
    } catch (error) {
      enqueueSnackbar(rentalAdminErrorMessage(error) || t('adminRentalAdmins.revoke.error'), {
        variant: 'error',
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const shopSelect = (value, onChange, label) => (
    <FormControl sx={{ minWidth: 240 }} fullWidth>
      <InputLabel>{label}</InputLabel>
      <Select label={label} value={value} onChange={onChange}>
        {providerOptions.map((option) => (
          <MenuItem key={option.id} value={String(option.id)}>
            {option.name}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );

  return (
    <Page title={t('adminRentalAdmins.title')}>
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading={t('adminRentalAdmins.heading')}
          action={
            <Button variant="contained" onClick={() => setCreateOpen(true)}>
              {t('adminRentalAdmins.create.button')}
            </Button>
          }
        />

        <Stack spacing={3}>
          <Card sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              {t('adminRentalAdmins.assign.title')}
            </Typography>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }}>
              <TextField
                label={t('adminRentalAdmins.assign.email')}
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
                {t('adminRentalAdmins.assign.search')}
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
                  {t('adminRentalAdmins.assign.found', {
                    name: getRentalAdminDisplayName(searchedUser),
                    email: searchedUser.email,
                    role: searchedUser.role,
                  })}
                </Typography>
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mt: 2 }} alignItems={{ md: 'center' }}>
                  {shopSelect(selectedProviderId, (e) => setSelectedProviderId(e.target.value), t('adminRentalAdmins.shop'))}
                  <LoadingButton variant="contained" onClick={handleAssign} loading={isAssigning} disabled={!selectedProviderId}>
                    {t('adminRentalAdmins.assign.button')}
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
                    <TableCell>{t('adminRentalAdmins.table.name')}</TableCell>
                    <TableCell>{t('adminRentalAdmins.table.email')}</TableCell>
                    <TableCell>{t('adminRentalAdmins.table.shop')}</TableCell>
                    <TableCell align="right">{t('adminRentalAdmins.table.actions')}</TableCell>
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
                          <TableCell>{getRentalAdminDisplayName(row)}</TableCell>
                          <TableCell>{row.email}</TableCell>
                          <TableCell>
                            {rentalAdminProviderLabel(providerOptions, row.managedRentalProviderId)}
                          </TableCell>
                          <TableCell align="right">
                            <Stack direction="row" spacing={1} justifyContent="flex-end">
                              <Button size="small" onClick={() => openAssignShop(row)}>
                                {t('adminRentalAdmins.assignShop.button')}
                              </Button>
                              <LoadingButton
                                size="small"
                                onClick={() => handleReset(row.id)}
                                loading={busyUserId === row.id}
                              >
                                {t('adminRentalAdmins.reset.button')}
                              </LoadingButton>
                              <Button color="error" size="small" onClick={() => setConfirmRevoke(row)}>
                                {t('adminRentalAdmins.revoke.button')}
                              </Button>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ))}
                  {!showSkeleton && !rows.length && (
                    <TableRow>
                      <TableCell colSpan={4}>
                        <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                          {t('adminRentalAdmins.empty')}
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
        <DialogTitle>{t('adminRentalAdmins.create.title')}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label={t('adminRentalAdmins.create.email')}
              value={createForm.email}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, email: e.target.value }))}
              fullWidth
            />
            <TextField
              label={t('adminRentalAdmins.create.name')}
              value={createForm.name}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, name: e.target.value }))}
              fullWidth
            />
            <TextField
              label={t('adminRentalAdmins.create.lastname')}
              value={createForm.lastname}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, lastname: e.target.value }))}
              fullWidth
            />
            {shopSelect(
              createForm.providerId,
              (e) => setCreateForm((prev) => ({ ...prev, providerId: e.target.value })),
              t('adminRentalAdmins.shop')
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)} disabled={isCreating}>
            {t('adminRentalAdmins.create.cancel')}
          </Button>
          <LoadingButton
            variant="contained"
            onClick={handleCreate}
            loading={isCreating}
            disabled={!createForm.email || !createForm.name || !createForm.providerId}
          >
            {t('adminRentalAdmins.create.submit')}
          </LoadingButton>
        </DialogActions>
      </DialogAnimate>

      <DialogAnimate open={Boolean(assignShopRow)} onClose={() => !busyUserId && setAssignShopRow(null)}>
        <DialogTitle>{t('adminRentalAdmins.assignShop.title')}</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2 }}>
            {t('adminRentalAdmins.assignShop.message', {
              name: getRentalAdminDisplayName(assignShopRow),
            })}
          </Typography>
          {shopSelect(assignShopValue, (e) => setAssignShopValue(e.target.value), t('adminRentalAdmins.shop'))}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignShopRow(null)} disabled={Boolean(busyUserId)}>
            {t('adminRentalAdmins.assignShop.cancel')}
          </Button>
          <LoadingButton
            variant="contained"
            onClick={handleAssignShop}
            loading={Boolean(busyUserId)}
            disabled={!assignShopValue}
          >
            {t('adminRentalAdmins.assignShop.confirm')}
          </LoadingButton>
        </DialogActions>
      </DialogAnimate>

      <DialogAnimate open={Boolean(confirmRevoke)} onClose={() => !busyUserId && setConfirmRevoke(null)}>
        <DialogTitle>{t('adminRentalAdmins.revoke.title')}</DialogTitle>
        <DialogContent>
          <Typography>
            {t('adminRentalAdmins.revoke.message', {
              name: getRentalAdminDisplayName(confirmRevoke),
            })}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmRevoke(null)} disabled={Boolean(busyUserId)}>
            {t('adminRentalAdmins.revoke.cancel')}
          </Button>
          <LoadingButton color="error" variant="contained" onClick={handleRevoke} loading={Boolean(busyUserId)}>
            {t('adminRentalAdmins.revoke.confirm')}
          </LoadingButton>
        </DialogActions>
      </DialogAnimate>
    </Page>
  );
}
