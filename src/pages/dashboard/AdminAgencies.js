import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Autocomplete,
  Box,
  Button,
  Card,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Snackbar,
  Alert,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import Hidden from 'src/components/LegacyHidden';
import Page from '../../components/Page';
import Iconify from '../../components/Iconify';
import Scrollbar from '../../components/Scrollbar';
import { PATH_DASHBOARD } from '../../routes/paths';
import {
  getAgencies,
  createAgency,
  updateAgency,
  deleteAgency,
  clearAgenciesError,
  getAgencyBookingsSummary,
} from '../../redux/slices/agency';
import { ADMIN_BOOKING_RESORT_FILTER_OPTIONS } from '../../utils/adminBookingResortOptions';
import AgencyBookingsSummary from '../../sections/@dashboard/admin/agency/AgencyBookingsSummary';

const emptyForm = () => ({
  name: '',
  phone: '',
  email: '',
});

const MONTH_OPTIONS = [
  { value: '', label: 'Todos' },
  { value: 6, label: 'Junio' },
  { value: 7, label: 'Julio' },
  { value: 8, label: 'Agosto' },
  { value: 9, label: 'Septiembre' },
  { value: 10, label: 'Octubre' },
  { value: 1, label: 'Enero' },
  { value: 2, label: 'Febrero' },
  { value: 3, label: 'Marzo' },
  { value: 4, label: 'Abril' },
  { value: 5, label: 'Mayo' },
  { value: 11, label: 'Noviembre' },
  { value: 12, label: 'Diciembre' },
];

const YEAR_RANGE = 8;
const EMPTY_STATS = {
  bookingCount: 0,
  acceptedCount: 0,
  pendingCount: 0,
  revenueByCurrency: [],
  unpaidByCurrency: [],
};

function formatMoney(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
    }).format(0);
  }
  return rows
    .map((row) => {
      try {
        return new Intl.NumberFormat('es-AR', {
          style: 'currency',
          currency: row.currency || 'ARS',
          minimumFractionDigits: 0,
        }).format(row.amount || 0);
      } catch {
        return String(row.amount || 0);
      }
    })
    .join(' · ');
}

function AgenciesTableSkeleton() {
  return Array.from({ length: 6 }).map((_, index) => (
    <TableRow key={`agency-skel-${index}`}>
      {Array.from({ length: 8 }).map((__, cell) => (
        <TableCell key={`skel-${index}-${cell}`}>
          <Skeleton animation="wave" height={20} />
        </TableCell>
      ))}
    </TableRow>
  ));
}

export default function AdminAgencies() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { agencies, agenciesLoading, agenciesError, agencySummary, agencySummaryLoading } = useSelector(
    (s) => s.agency
  );

  const currentYear = new Date().getFullYear();
  const [filterYear, setFilterYear] = useState(currentYear);
  const [filterMonth, setFilterMonth] = useState('');
  const [filterResort, setFilterResort] = useState('');
  const [bookingKind, setBookingKind] = useState('lesson');
  const [selectedAgency, setSelectedAgency] = useState(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const directory = useMemo(
    () => (Array.isArray(agencies) ? agencies : []).slice().sort((a, b) => (a.name || '').localeCompare(b.name || '', 'es')),
    [agencies]
  );

  const statsById = useMemo(() => {
    const map = new Map();
    const rows = Array.isArray(agencySummary?.agencies) ? agencySummary.agencies : [];
    rows.forEach((row) => {
      if (row?.agencyId != null) map.set(Number(row.agencyId), row);
    });
    return map;
  }, [agencySummary]);

  const rows = useMemo(() => {
    const source = selectedAgency?.id
      ? directory.filter((agency) => agency.id === selectedAgency.id)
      : directory;
    return source.map((agency) => ({
      ...agency,
      stats: statsById.get(Number(agency.id)) || EMPTY_STATS,
    }));
  }, [directory, selectedAgency, statsById]);

  const visibleSummary = useMemo(() => {
    if (!selectedAgency?.id) return agencySummary;
    const stats = statsById.get(Number(selectedAgency.id));
    return stats || { ...EMPTY_STATS, agencies: [] };
  }, [agencySummary, selectedAgency, statsById]);

  const yearOptions = useMemo(() => {
    const years = [];
    for (let i = 0; i < YEAR_RANGE; i += 1) years.push(currentYear - i);
    return years;
  }, [currentYear]);

  const loadSummary = useCallback(() => {
    dispatch(
      getAgencyBookingsSummary({
        year: filterYear,
        month: filterMonth || undefined,
        resort: filterResort || undefined,
        bookingKind,
      })
    );
  }, [dispatch, filterYear, filterMonth, filterResort, bookingKind]);

  useEffect(() => {
    dispatch(getAgencies());
  }, [dispatch]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    if (agenciesError) {
      setSnackbar({ open: true, message: String(agenciesError), severity: 'error' });
      dispatch(clearAgenciesError());
    }
  }, [agenciesError, dispatch]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm());
    setDialogOpen(true);
  };

  const openEdit = (row, event) => {
    event?.stopPropagation?.();
    setEditingId(row.id);
    setForm({
      name: row.name || '',
      phone: row.phone || '',
      email: row.email || '',
    });
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingId(null);
    setForm(emptyForm());
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      setSnackbar({ open: true, message: 'El nombre es obligatorio', severity: 'warning' });
      return;
    }
    const body = {
      name: form.name.trim(),
      phone: form.phone.trim() || null,
      email: form.email.trim() || null,
    };
    try {
      if (editingId) {
        await dispatch(updateAgency({ id: editingId, ...body })).unwrap();
      } else {
        await dispatch(createAgency(body)).unwrap();
      }
      setSnackbar({ open: true, message: 'Guardado correctamente', severity: 'success' });
      closeDialog();
      dispatch(getAgencies());
      loadSummary();
    } catch (e) {
      setSnackbar({
        open: true,
        message: typeof e === 'string' ? e : e?.message || 'Error al guardar',
        severity: 'error',
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await dispatch(deleteAgency(deleteTarget.id)).unwrap();
      setSnackbar({ open: true, message: 'Agencia eliminada', severity: 'success' });
      if (selectedAgency?.id === deleteTarget.id) setSelectedAgency(null);
      setDeleteTarget(null);
      dispatch(getAgencies());
      loadSummary();
    } catch (e) {
      setSnackbar({
        open: true,
        message: typeof e === 'string' ? e : e?.message || 'No se pudo eliminar',
        severity: 'error',
      });
    }
  };

  const showSkeleton = (agenciesLoading || agencySummaryLoading) && rows.length === 0;

  return (
    <Page title="Agencias">
      <Container maxWidth={false}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          justifyContent="space-between"
          spacing={1.5}
          sx={{ mb: 1.5 }}
        >
          <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={1.5}>
            <Typography component="h1" variant="h5" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
              Agencias
            </Typography>
            <ToggleButtonGroup
              exclusive
              size="small"
              value={bookingKind}
              onChange={(e, value) => {
                if (value != null) setBookingKind(value);
              }}
              sx={{
                flexShrink: 0,
                bgcolor: 'background.neutral',
                borderRadius: 1,
                p: 0.25,
                '& .MuiToggleButton-root': {
                  px: 1.25,
                  py: 0.5,
                  border: 0,
                  borderRadius: '6px !important',
                  typography: 'body2',
                  fontWeight: 600,
                  color: 'text.secondary',
                  textTransform: 'none',
                  '&.Mui-selected': {
                    bgcolor: 'background.paper',
                    color: 'text.primary',
                    boxShadow: (theme) => theme.customShadows?.z1 || '0 1px 2px rgba(0,0,0,0.08)',
                    '&:hover': { bgcolor: 'background.paper' },
                  },
                },
              }}
            >
              <ToggleButton value="lesson">Clases</ToggleButton>
              <ToggleButton value="gear">Equipos</ToggleButton>
            </ToggleButtonGroup>
          </Stack>
          <Button variant="contained" size="small" startIcon={<Iconify icon="eva:plus-fill" />} onClick={openCreate}>
            Nueva agencia
          </Button>
        </Stack>

        <AgencyBookingsSummary summary={visibleSummary} loading={agencySummaryLoading && !agencySummary} />

        <Card
          sx={{
            border: (theme) => `1px solid ${theme.palette.divider}`,
            boxShadow: 'none',
            overflow: 'hidden',
          }}
        >
          <Box sx={{ px: { xs: 2, sm: 2.5 }, pt: 2, pb: 1.5 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} flexWrap="wrap" useFlexGap>
              <Autocomplete
                size="small"
                sx={{ minWidth: { xs: '100%', sm: 220 }, flex: { sm: '1 1 200px' } }}
                options={directory}
                loading={agenciesLoading}
                value={selectedAgency}
                onChange={(_, value) => setSelectedAgency(value)}
                getOptionLabel={(option) => option?.name || ''}
                isOptionEqualToValue={(a, b) => a?.id === b?.id}
                renderInput={(params) => <TextField {...params} label="Agencia" placeholder="Todas" />}
              />
              <FormControl size="small" sx={{ minWidth: 110 }}>
                <InputLabel>Año</InputLabel>
                <Select label="Año" value={filterYear} onChange={(e) => setFilterYear(Number(e.target.value))}>
                  {yearOptions.map((year) => (
                    <MenuItem key={year} value={year}>
                      {year}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel>Mes</InputLabel>
                <Select
                  label="Mes"
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(e.target.value === '' ? '' : Number(e.target.value))}
                >
                  {MONTH_OPTIONS.map((option) => (
                    <MenuItem key={String(option.value)} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 160 }}>
                <InputLabel>Centro</InputLabel>
                <Select label="Centro" value={filterResort} onChange={(e) => setFilterResort(e.target.value)}>
                  {ADMIN_BOOKING_RESORT_FILTER_OPTIONS.map((option) => (
                    <MenuItem key={option.value || 'all'} value={option.value}>
                      {option.label || 'Todos'}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
          </Box>
          <Divider />
          <Scrollbar>
            <Hidden smDown>
              <TableContainer>
                <Table size="medium">
                  <TableHead>
                    <TableRow>
                      <TableCell>Nombre</TableCell>
                      <TableCell>Teléfono</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell align="right">Reservas</TableCell>
                      <TableCell align="right">Aceptadas</TableCell>
                      <TableCell align="right">Pendientes</TableCell>
                      <TableCell align="right">Ingresos</TableCell>
                      <TableCell align="right">Deuda</TableCell>
                      <TableCell align="right">Acciones</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {showSkeleton ? (
                      <AgenciesTableSkeleton />
                    ) : rows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9}>
                          <Typography variant="body2" color="text.secondary">
                            No hay agencias registradas.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      rows.map((row) => (
                        <TableRow
                          key={row.id}
                          hover
                          sx={{ cursor: 'pointer' }}
                          onClick={() => navigate(PATH_DASHBOARD.admin.agency(row.id))}
                        >
                          <TableCell>
                            <Typography variant="subtitle2">{row.name}</Typography>
                          </TableCell>
                          <TableCell>{row.phone || '—'}</TableCell>
                          <TableCell>{row.email || '—'}</TableCell>
                          <TableCell align="right">{row.stats.bookingCount || 0}</TableCell>
                          <TableCell align="right">{row.stats.acceptedCount || 0}</TableCell>
                          <TableCell align="right">{row.stats.pendingCount || 0}</TableCell>
                          <TableCell align="right">{formatMoney(row.stats.revenueByCurrency)}</TableCell>
                          <TableCell align="right">{formatMoney(row.stats.unpaidByCurrency)}</TableCell>
                          <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                            <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                              <Tooltip title="Ver reservas">
                                <IconButton size="small" onClick={() => navigate(PATH_DASHBOARD.admin.agency(row.id))}>
                                  <Iconify icon="eva:eye-outline" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Editar">
                                <IconButton size="small" onClick={(e) => openEdit(row, e)}>
                                  <Iconify icon="eva:edit-fill" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Eliminar">
                                <IconButton size="small" color="error" onClick={() => setDeleteTarget(row)}>
                                  <Iconify icon="eva:trash-2-outline" />
                                </IconButton>
                              </Tooltip>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Hidden>
            <Hidden smUp>
              {showSkeleton
                ? Array.from({ length: 4 }).map((_, index) => (
                    <Card key={`agency-card-skel-${index}`} sx={{ m: 1, p: 2 }}>
                      <Skeleton animation="wave" width="50%" height={28} />
                      <Skeleton animation="wave" width="70%" />
                    </Card>
                  ))
                : rows.length === 0
                  ? (
                    <Box sx={{ p: 3 }}>
                      <Typography variant="body2" color="text.secondary">
                        No hay agencias registradas.
                      </Typography>
                    </Box>
                    )
                  : rows.map((row) => (
                    <Card
                      key={row.id}
                      sx={{ m: 1, p: 2, cursor: 'pointer' }}
                      onClick={() => navigate(PATH_DASHBOARD.admin.agency(row.id))}
                    >
                      <Typography variant="subtitle1">{row.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {row.phone || '—'} · {row.email || '—'}
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 1 }}>
                        {row.stats.bookingCount || 0} reservas · {row.stats.acceptedCount || 0} aceptadas ·{' '}
                        {row.stats.pendingCount || 0} pendientes
                      </Typography>
                      <Typography variant="body2">
                        Ingresos {formatMoney(row.stats.revenueByCurrency)} · Deuda{' '}
                        {formatMoney(row.stats.unpaidByCurrency)}
                      </Typography>
                    </Card>
                    ))}
            </Hidden>
          </Scrollbar>
        </Card>

        <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth="sm">
          <DialogTitle>{editingId ? 'Editar agencia' : 'Nueva agencia'}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                label="Nombre"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                required
                fullWidth
              />
              <TextField
                label="Teléfono"
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                fullWidth
              />
              <TextField
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                fullWidth
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={closeDialog}>Cancelar</Button>
            <Button variant="contained" onClick={handleSave}>
              Guardar
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}>
          <DialogTitle>Eliminar agencia</DialogTitle>
          <DialogContent>
            <Typography>
              ¿Eliminar <strong>{deleteTarget?.name}</strong>? No se puede eliminar si tiene reservas asociadas.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteTarget(null)}>Cancelar</Button>
            <Button color="error" variant="contained" onClick={handleDelete}>
              Eliminar
            </Button>
          </DialogActions>
        </Dialog>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={5000}
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        >
          <Alert severity={snackbar.severity} onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </Page>
  );
}
