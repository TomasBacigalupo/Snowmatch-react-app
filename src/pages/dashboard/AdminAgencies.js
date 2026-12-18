import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { PDFDownloadLink } from '@react-pdf/renderer';
import {
  Autocomplete,
  Box,
  Button,
  Card,
  Checkbox,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Snackbar,
  Alert,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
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
import { TableNoData } from '../../components/table';
import useTable from '../../hooks/useTable';
import {
  getAgencies,
  createAgency,
  updateAgency,
  deleteAgency,
  clearAgenciesError,
  getAgencyBookingsSummary,
} from '../../redux/slices/agency';
import { getBookings } from '../../redux/slices/admin';
import { ADMIN_BOOKING_RESORT_FILTER_OPTIONS } from '../../utils/adminBookingResortOptions';
import AgencyBookingsSummary from '../../sections/@dashboard/admin/agency/AgencyBookingsSummary';
import AgencyPaymentPDF from '../../sections/@dashboard/admin/agency/AgencyPaymentPDF';
import AdminBookingTableRow from '../../sections/@dashboard/admin/list/AdminBookingTableRow';
import AdminBookingTableCard from '../../sections/@dashboard/admin/list/AdminBookingTableCard';
import BookingDetailsDrawer from '../../sections/@dashboard/admin/list/BookingDetailsDrawer';
import GearBookingDetailsDrawer from '../../sections/@dashboard/admin/list/GearBookingDetailsDrawer';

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

const STATE_OPTIONS = [
  { value: 'all', label: 'Todos' },
  { value: 'ACCEPTED', label: 'Aceptadas' },
  { value: 'PENDING', label: 'Pendientes' },
  { value: 'DECLINED', label: 'Rechazadas' },
];

const YEAR_RANGE = 8;

function buildAgencyPaymentFilename(agencyName) {
  const safeName = (agencyName || 'agencia')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const date = new Date().toISOString().slice(0, 10);
  return `cobro-agencia-${safeName}-${date}.pdf`;
}

function AgenciesTableSkeleton({ rows = 6, cols = 7 }) {
  return Array.from({ length: rows }).map((_, index) => (
    <TableRow key={`agency-booking-skel-${index}`}>
      {Array.from({ length: cols }).map((__, cell) => (
        <TableCell key={`skel-cell-${index}-${cell}`}>
          <Skeleton animation="wave" height={20} />
        </TableCell>
      ))}
    </TableRow>
  ));
}

export default function AdminAgencies() {
  const dispatch = useDispatch();
  const { agencies, agenciesLoading, agenciesError, agencySummary, agencySummaryLoading } = useSelector(
    (s) => s.agency
  );
  const { bookings, isLoadingBookings } = useSelector((s) => s.admin);

  const {
    dense,
    page,
    rowsPerPage,
    selected,
    setSelected,
    onSelectRow,
    onSelectAllRows,
    onChangePage,
    onChangeRowsPerPage,
    onChangeDense,
    setPage,
  } = useTable({ defaultOrderBy: 'id', defaultOrder: 'desc', defaultRowsPerPage: 25 });

  const currentYear = new Date().getFullYear();
  const [filterYear, setFilterYear] = useState(currentYear);
  const [filterMonth, setFilterMonth] = useState('');
  const [filterResort, setFilterResort] = useState('');
  const [filterState, setFilterState] = useState('all');
  const [bookingKind, setBookingKind] = useState('lesson');
  const [selectedAgency, setSelectedAgency] = useState(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const agencyOptions = useMemo(
    () => (Array.isArray(agencies) ? agencies : []).slice().sort((a, b) => (a.name || '').localeCompare(b.name || '')),
    [agencies]
  );

  const yearOptions = useMemo(() => {
    const years = [];
    for (let i = 0; i < YEAR_RANGE; i += 1) years.push(currentYear - i);
    return years;
  }, [currentYear]);

  const tableRows = useMemo(() => (Array.isArray(bookings) ? bookings : []), [bookings]);
  const showSelect = Boolean(selectedAgency?.id);
  const isPartialPage = tableRows.length >= rowsPerPage;

  const tableHead = useMemo(() => {
    if (bookingKind === 'gear') {
      return [
        { id: 'id', label: 'ID' },
        { id: 'agency', label: 'Agencia' },
        { id: 'student', label: 'Cliente' },
        { id: 'state', label: 'Estado' },
        { id: 'resort', label: 'Centro' },
        { id: 'price', label: 'Precio' },
        { id: 'paymentStatus', label: 'Pago' },
        { id: 'invoiceCreated', label: 'Factura' },
        { id: 'comments', label: 'Notas' },
      ];
    }
    return [
      { id: 'student', label: 'Cliente' },
      { id: 'agency', label: 'Agencia' },
      { id: 'teacher', label: 'Instructor' },
      { id: 'dates', label: 'Fechas' },
      { id: 'price', label: 'Precio' },
      { id: 'paymentStatus', label: 'Pago' },
      { id: 'invoiceCreated', label: 'Factura' },
    ];
  }, [bookingKind]);

  const loadBookings = useCallback(() => {
    dispatch(
      getBookings(
        undefined,
        undefined,
        filterMonth || undefined,
        page,
        rowsPerPage,
        filterResort || undefined,
        undefined,
        bookingKind,
        filterYear,
        filterState === 'all' ? undefined : filterState,
        selectedAgency?.id || undefined,
        undefined,
        !selectedAgency?.id
      )
    );
  }, [
    dispatch,
    filterMonth,
    page,
    rowsPerPage,
    filterResort,
    bookingKind,
    filterYear,
    filterState,
    selectedAgency,
  ]);

  const loadSummary = useCallback(() => {
    dispatch(
      getAgencyBookingsSummary({
        year: filterYear,
        month: filterMonth || undefined,
        resort: filterResort || undefined,
        state: filterState,
        bookingKind,
        agencyId: selectedAgency?.id || undefined,
      })
    );
  }, [dispatch, filterYear, filterMonth, filterResort, filterState, bookingKind, selectedAgency]);

  useEffect(() => {
    dispatch(getAgencies());
  }, [dispatch]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    setSelected([]);
  }, [filterYear, filterMonth, filterResort, filterState, bookingKind, selectedAgency, page, setSelected]);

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

  const openEdit = (row) => {
    setEditingId(row.id);
    setForm({
      name: row.name || '',
      phone: row.phone || '',
      email: row.email || '',
    });
    setDialogOpen(true);
    setManageOpen(false);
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
    } catch (e) {
      setSnackbar({
        open: true,
        message: typeof e === 'string' ? e : e?.message || 'No se pudo eliminar',
        severity: 'error',
      });
    }
  };

  const selectedBookings = useMemo(
    () => tableRows.filter((row) => selected.includes(row.id)),
    [tableRows, selected]
  );

  const showTableSkeleton = isLoadingBookings && tableRows.length === 0;
  const colCount = tableHead.length + (showSelect ? 1 : 0);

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
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={1.5}
            sx={{ minWidth: 0, flex: 1 }}
          >
            <Typography component="h1" variant="h5" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
              Agencias
            </Typography>
            <ToggleButtonGroup
              exclusive
              size="small"
              value={bookingKind}
              onChange={(e, v) => {
                if (v != null) {
                  setBookingKind(v);
                  setPage(0);
                }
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

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {showSelect && selectedBookings.length > 0 && (
              <PDFDownloadLink
                document={
                  <AgencyPaymentPDF agency={selectedAgency} bookings={selectedBookings} />
                }
                fileName={buildAgencyPaymentFilename(selectedAgency?.name)}
                style={{ textDecoration: 'none' }}
              >
                {({ loading }) => (
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<Iconify icon="eva:download-outline" />}
                    disabled={loading}
                  >
                    {loading ? 'Generando…' : `PDF cobro (${selectedBookings.length})`}
                  </Button>
                )}
              </PDFDownloadLink>
            )}
            <Button variant="outlined" size="small" onClick={() => setManageOpen(true)}>
              Administrar
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<Iconify icon="eva:plus-fill" />}
              onClick={openCreate}
            >
              Nueva agencia
            </Button>
          </Stack>
        </Stack>

        <AgencyBookingsSummary summary={agencySummary} loading={agencySummaryLoading} />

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
                options={agencyOptions}
                loading={agenciesLoading}
                value={selectedAgency}
                onChange={(_, value) => {
                  setSelectedAgency(value);
                  setPage(0);
                }}
                getOptionLabel={(option) => option?.name || ''}
                isOptionEqualToValue={(a, b) => a?.id === b?.id}
                renderInput={(params) => <TextField {...params} label="Agencia" placeholder="Todas" />}
              />
              <FormControl size="small" sx={{ minWidth: 110 }}>
                <InputLabel>Año</InputLabel>
                <Select
                  label="Año"
                  value={filterYear}
                  onChange={(e) => {
                    setFilterYear(Number(e.target.value));
                    setPage(0);
                  }}
                >
                  {yearOptions.map((y) => (
                    <MenuItem key={y} value={y}>
                      {y}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel>Mes</InputLabel>
                <Select
                  label="Mes"
                  value={filterMonth}
                  onChange={(e) => {
                    setFilterMonth(e.target.value === '' ? '' : Number(e.target.value));
                    setPage(0);
                  }}
                >
                  {MONTH_OPTIONS.map((o) => (
                    <MenuItem key={String(o.value)} value={o.value}>
                      {o.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 160 }}>
                <InputLabel>Centro</InputLabel>
                <Select
                  label="Centro"
                  value={filterResort}
                  onChange={(e) => {
                    setFilterResort(e.target.value);
                    setPage(0);
                  }}
                >
                  {ADMIN_BOOKING_RESORT_FILTER_OPTIONS.map((o) => (
                    <MenuItem key={o.value || 'all'} value={o.value}>
                      {o.label || (o.value ? o.value : 'Todos')}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel>Estado</InputLabel>
                <Select
                  label="Estado"
                  value={filterState}
                  onChange={(e) => {
                    setFilterState(e.target.value);
                    setPage(0);
                  }}
                >
                  {STATE_OPTIONS.map((o) => (
                    <MenuItem key={o.value} value={o.value}>
                      {o.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
          </Box>

          <Divider />

          <Scrollbar>
            <Hidden smDown>
              <TableContainer sx={{ position: 'relative' }}>
                <Table size={dense ? 'small' : 'medium'} sx={{ tableLayout: 'fixed', width: '100%' }}>
                  <TableHead>
                    <TableRow>
                      {showSelect && (
                        <TableCell padding="checkbox">
                          <Checkbox
                            indeterminate={selected.length > 0 && selected.length < tableRows.length}
                            checked={tableRows.length > 0 && selected.length === tableRows.length}
                            onChange={(e) =>
                              onSelectAllRows(
                                e.target.checked,
                                tableRows.map((row) => row.id)
                              )
                            }
                          />
                        </TableCell>
                      )}
                      {tableHead.map((col) => (
                        <TableCell key={col.id}>{col.label}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {showTableSkeleton ? (
                      <AgenciesTableSkeleton cols={colCount} />
                    ) : (
                      tableRows.map((row) => (
                        <AdminBookingTableRow
                          key={row.id}
                          row={row}
                          isGearAdminList={bookingKind === 'gear'}
                          showAgencyColumn
                          selected={selected.includes(row.id)}
                          onSelectRow={showSelect ? () => onSelectRow(row.id) : undefined}
                          refreshBookings={() => {
                            loadBookings();
                            loadSummary();
                          }}
                        />
                      ))
                    )}

                    <TableNoData
                      isNotFound={!showTableSkeleton && tableRows.length === 0}
                      title="No hay reservas de agencias con estos filtros"
                      hideImage
                    />
                  </TableBody>
                </Table>
              </TableContainer>
            </Hidden>

            <Hidden smUp>
              {showTableSkeleton
                ? Array.from({ length: Math.min(rowsPerPage, 5) }).map((_, index) => (
                    <Card key={`card-skel-${index}`} sx={{ width: '100%', my: 0.5, p: 2 }}>
                      <Skeleton animation="wave" variant="text" width="60%" height={28} />
                      <Skeleton animation="wave" variant="text" width="40%" />
                    </Card>
                  ))
                : tableRows.map((row) => (
                    <Box
                      key={row.id}
                      sx={{ px: 1, py: 0.5 }}
                      onClick={() => {
                        setSelectedBooking(row);
                        setDrawerOpen(true);
                      }}
                    >
                      {showSelect && (
                        <Checkbox
                          checked={selected.includes(row.id)}
                          onChange={(e) => {
                            e.stopPropagation();
                            onSelectRow(row.id);
                          }}
                          onClick={(e) => e.stopPropagation()}
                          sx={{ ml: 1 }}
                        />
                      )}
                      <AdminBookingTableCard
                        row={row}
                        isGearAdminList={bookingKind === 'gear'}
                        refreshBookings={() => {
                          loadBookings();
                          loadSummary();
                        }}
                      />
                    </Box>
                  ))}
              {!showTableSkeleton && tableRows.length === 0 && (
                <Box sx={{ p: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    No hay reservas de agencias con estos filtros
                  </Typography>
                </Box>
              )}
              {drawerOpen && selectedBooking && (
                bookingKind === 'gear' ? (
                  <GearBookingDetailsDrawer
                    open={drawerOpen}
                    onClose={() => {
                      setDrawerOpen(false);
                      setSelectedBooking(null);
                    }}
                    booking={tableRows.find((b) => b.id === selectedBooking?.id) ?? selectedBooking}
                    refreshBookings={() => {
                      loadBookings();
                      loadSummary();
                    }}
                  />
                ) : (
                  <BookingDetailsDrawer
                    open={drawerOpen}
                    onClose={() => {
                      setDrawerOpen(false);
                      setSelectedBooking(null);
                    }}
                    booking={tableRows.find((b) => b.id === selectedBooking?.id) ?? selectedBooking}
                    refreshBookings={() => {
                      loadBookings();
                      loadSummary();
                    }}
                  />
                )
              )}
            </Hidden>
          </Scrollbar>

          <Box sx={{ position: 'relative' }}>
            <TablePagination
              component="div"
              count={isPartialPage ? -1 : page * rowsPerPage + tableRows.length}
              page={page}
              onPageChange={(e, newPage) => {
                onChangePage(e, newPage);
              }}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => {
                onChangeRowsPerPage(e);
              }}
              rowsPerPageOptions={[10, 25, 50, 100]}
              labelRowsPerPage="Filas:"
              labelDisplayedRows={({ from, to }) =>
                isPartialPage ? `${from}–${to}` : `${from}–${to} de ${page * rowsPerPage + tableRows.length}`
              }
            />
            {isPartialPage && (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ position: 'absolute', left: 16, bottom: 18, display: { xs: 'none', sm: 'block' } }}
              >
                Más resultados en la siguiente página
              </Typography>
            )}
            <FormControlLabel
              control={<Switch checked={dense} onChange={onChangeDense} />}
              label="Compacto"
              sx={{ px: 2, py: 1.5, top: 0, position: { md: 'absolute' } }}
            />
          </Box>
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

        <Dialog open={manageOpen} onClose={() => setManageOpen(false)} fullWidth maxWidth="md">
          <DialogTitle>Administrar agencias</DialogTitle>
          <DialogContent>
            {agenciesLoading && agencyOptions.length === 0 ? (
              <Stack spacing={1} sx={{ mt: 1 }}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={`manage-skel-${i}`} height={36} />
                ))}
              </Stack>
            ) : agencyOptions.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                No hay agencias registradas.
              </Typography>
            ) : (
              <TableContainer sx={{ mt: 1 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Nombre</TableCell>
                      <TableCell>Teléfono</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell align="right">Acciones</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {agencyOptions.map((row) => (
                      <TableRow key={row.id} hover>
                        <TableCell>
                          <Typography variant="subtitle2">{row.name}</Typography>
                        </TableCell>
                        <TableCell>{row.phone || '—'}</TableCell>
                        <TableCell>{row.email || '—'}</TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                            <Tooltip title="Editar">
                              <IconButton size="small" onClick={() => openEdit(row)}>
                                <Iconify icon="eva:edit-fill" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Eliminar">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => setDeleteTarget(row)}
                              >
                                <Iconify icon="eva:trash-2-outline" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setManageOpen(false)}>Cerrar</Button>
            <Button
              variant="contained"
              startIcon={<Iconify icon="eva:plus-fill" />}
              onClick={() => {
                setManageOpen(false);
                openCreate();
              }}
            >
              Nueva agencia
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}>
          <DialogTitle>Eliminar agencia</DialogTitle>
          <DialogContent>
            <Typography>
              ¿Eliminar <strong>{deleteTarget?.name}</strong>? No se puede eliminar si tiene reservas
              asociadas.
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
          <Alert
            severity={snackbar.severity}
            onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </Page>
  );
}
