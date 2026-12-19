import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Button,
  Card,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  InputAdornment,
  MenuItem,
  Skeleton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import Page from '../../components/Page';
import Iconify from '../../components/Iconify';
import Hidden from '../../components/LegacyHidden';
import { TableHeadCustom, TableNoData } from '../../components/table';
import { PATH_DASHBOARD } from '../../routes/paths';
import {
  fetchGroupLessonResortConfigs,
  deleteGroupLessonResortConfig,
  clearError,
} from '../../redux/slices/groupLessonResortConfig';
import { GROUP_LESSON_RESORT_OPTIONS } from '../../utils/groupLessonResortOptions';
import {
  filterGroupLessonResortConfigs,
  sortGroupLessonResortConfigs,
} from '../../utils/adminGroupLessonResortList';
import useAuth from '../../hooks/useAuth';
import AdminGroupLessonResortTableRow from '../../sections/@dashboard/admin/list/AdminGroupLessonResortTableRow';
import AdminGroupLessonResortTableCard from '../../sections/@dashboard/admin/list/AdminGroupLessonResortTableCard';

const fieldSx = {
  minWidth: { xs: '100%', sm: 160 },
  maxWidth: { sm: 240 },
  flex: { sm: '1 1 160px' },
};

export default function AdminGroupLessonResorts() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { isResortAdmin, user } = useAuth();
  const lockedResort = isResortAdmin ? user?.managedResort : null;
  const { items, isLoading, error } = useSelector((state) => state.groupLessonResortConfig);
  const [filterName, setFilterName] = useState('');
  const [filterResort, setFilterResort] = useState('');
  const displayItems = useMemo(
    () =>
      sortGroupLessonResortConfigs(
        filterGroupLessonResortConfigs(items, { lockedResort, filterResort, filterName })
      ),
    [items, lockedResort, filterResort, filterName]
  );
  const resortOptions = useMemo(
    () =>
      lockedResort
        ? GROUP_LESSON_RESORT_OPTIONS.filter((opt) => opt.value === lockedResort)
        : GROUP_LESSON_RESORT_OPTIONS,
    [lockedResort]
  );

  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchGroupLessonResortConfigs());
  }, [dispatch]);

  const openProduct = (row) => {
    if (row?.id == null) return;
    navigate(PATH_DASHBOARD.admin.groupLessonResort(row.id));
  };

  const TABLE_HEAD = [
    { id: 'offer', label: t('adminGroupLessonProduct.list.offer') },
    { id: 'price', label: t('adminGroupLessonProduct.list.price'), width: 140 },
    { id: 'conditions', label: t('adminGroupLessonProduct.list.conditions') },
    { id: 'actions', label: '', align: 'right', width: 64 },
  ];

  const showTableSkeleton = isLoading && items.length === 0;
  const hasFilters = Boolean(filterName.trim() || (!lockedResort && filterResort));
  const emptyTitle =
    items.length > 0 && hasFilters
      ? t('adminGroupLessonProduct.list.emptyFiltered')
      : t('adminGroupLessonProduct.list.empty');

  const renderTableSkeleton = () =>
    Array.from({ length: 8 }).map((_, index) => (
      <TableRow key={`skeleton-${index}`}>
        {TABLE_HEAD.map((headCell) => (
          <TableCell key={headCell.id} align={headCell.align}>
            <Skeleton animation="wave" width="80%" height={24} />
          </TableCell>
        ))}
      </TableRow>
    ));

  const confirmDelete = async () => {
    if (deleteTarget == null) return;
    setSaving(true);
    try {
      const action = await dispatch(
        deleteGroupLessonResortConfig({ id: deleteTarget.id, useResortAdmin: isResortAdmin })
      );
      if (deleteGroupLessonResortConfig.fulfilled.match(action)) {
        setSnackbar({
          open: true,
          message: t('adminGroupLessonProduct.list.deleted'),
          severity: 'success',
        });
        setDeleteTarget(null);
        dispatch(fetchGroupLessonResortConfigs());
      } else {
        const msg =
          typeof action.payload === 'string'
            ? action.payload
            : action.payload?.message || t('adminGroupLessonProduct.list.deleteError');
        setSnackbar({ open: true, message: msg, severity: 'error' });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Page title={t('adminGroupLessonProduct.list.pageTitle')}>
      <Container maxWidth={false} sx={{ width: '100%', maxWidth: '100%' }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          justifyContent="space-between"
          spacing={1.5}
          sx={{ mb: 1.5 }}
        >
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography component="h1" variant="h5" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
              {t('adminGroupLessonProduct.list.heading')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {t('adminGroupLessonProduct.list.description')}
            </Typography>
          </Box>
          <Button
            variant="contained"
            size="small"
            startIcon={<Iconify icon="eva:plus-fill" />}
            onClick={() => navigate(PATH_DASHBOARD.admin.groupLessonResortNew)}
            sx={{ flexShrink: 0 }}
          >
            {t('adminGroupLessonProduct.list.create')}
          </Button>
        </Stack>

        <Card
          sx={{
            width: '100%',
            maxWidth: '100%',
            border: (theme) => `1px solid ${theme.palette.divider}`,
            boxShadow: 'none',
            overflow: 'hidden',
          }}
        >
          <Box sx={{ px: { xs: 2, sm: 2.5 }, pt: 2, pb: 1.5 }}>
            <Stack
              spacing={1.25}
              direction="row"
              useFlexGap
              flexWrap="wrap"
              sx={{ alignItems: 'center' }}
            >
              <TextField
                fullWidth
                size="small"
                value={filterName}
                onChange={(event) => setFilterName(event.target.value)}
                placeholder={t('adminGroupLessonProduct.list.searchPlaceholder')}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled', width: 20, height: 20 }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ ...fieldSx, maxWidth: { sm: 360 }, flex: { sm: '1 1 240px' } }}
              />
              <TextField
                fullWidth
                select
                size="small"
                label={t('adminGroupLessonProduct.list.resort')}
                value={lockedResort || filterResort || ''}
                onChange={(event) => setFilterResort(event.target.value)}
                disabled={Boolean(lockedResort)}
                InputLabelProps={{ shrink: true }}
                SelectProps={{
                  displayEmpty: true,
                  MenuProps: { sx: { '& .MuiPaper-root': { maxHeight: 260 } } },
                }}
                sx={fieldSx}
              >
                {!lockedResort && (
                  <MenuItem value="" sx={{ color: 'text.secondary' }}>
                    {t('adminGroupLessonProduct.list.allResorts')}
                  </MenuItem>
                )}
                {resortOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
          </Box>

          <Divider />

          <Hidden smDown sx={{ width: '100%', maxWidth: '100%' }}>
            <TableContainer
              sx={{
                position: 'relative',
                width: '100%',
                maxWidth: '100%',
                overflowX: 'hidden',
              }}
            >
              <Table
                sx={{
                  width: '100%',
                  maxWidth: '100%',
                  tableLayout: 'fixed',
                  '& .MuiTableCell-root': {
                    overflow: 'hidden',
                  },
                  '& .MuiTableCell-alignRight': {
                    overflow: 'visible',
                  },
                }}
              >
                <TableHeadCustom
                  headLabel={TABLE_HEAD}
                  appendTrailingActionsLabel={false}
                  sx={{
                    bgcolor: 'background.neutral',
                    '& .MuiTableCell-head': {
                      bgcolor: 'background.neutral',
                      verticalAlign: 'middle',
                    },
                    '& .MuiTableCell-head:not(.MuiTableCell-paddingCheckbox)': {
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    },
                  }}
                />
                <TableBody>
                  {showTableSkeleton
                    ? renderTableSkeleton()
                    : displayItems.map((row) => (
                        <AdminGroupLessonResortTableRow
                          key={row.id}
                          row={row}
                          onEditRow={openProduct}
                          onDeleteRow={setDeleteTarget}
                        />
                      ))}
                  <TableNoData
                    colSpan={TABLE_HEAD.length}
                    isNotFound={!showTableSkeleton && displayItems.length === 0}
                    title={emptyTitle}
                    hideImage
                  />
                </TableBody>
              </Table>
            </TableContainer>
          </Hidden>

          <Hidden smUp sx={{ width: '100%', maxWidth: '100%', px: 1, py: 1 }}>
            {showTableSkeleton
              ? Array.from({ length: 5 }).map((_, index) => (
                  <Card key={`card-skeleton-${index}`} sx={{ width: '100%', my: 0.5, p: 2 }}>
                    <Skeleton animation="wave" variant="text" width="60%" height={28} />
                    <Skeleton animation="wave" variant="text" width="40%" />
                    <Skeleton animation="wave" variant="text" width="50%" />
                  </Card>
                ))
              : displayItems.map((row) => (
                  <AdminGroupLessonResortTableCard
                    key={row.id}
                    row={row}
                    onEditRow={openProduct}
                    onDeleteRow={setDeleteTarget}
                  />
                ))}
            {!showTableSkeleton && displayItems.length === 0 && (
              <Typography color="text.secondary" variant="body2" align="center" sx={{ py: 4 }}>
                {emptyTitle}
              </Typography>
            )}
          </Hidden>
        </Card>

        <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
          <DialogTitle>{t('adminGroupLessonProduct.list.deleteTitle')}</DialogTitle>
          <DialogContent>
            <Typography variant="body2">
              {t('adminGroupLessonProduct.list.deleteConfirm', {
                id: deleteTarget?.id,
                resort: deleteTarget?.resortDisplayName || deleteTarget?.resort,
              })}
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteTarget(null)}>{t('adminGroupLessonProduct.cancel')}</Button>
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
