import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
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
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Snackbar,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import Page from '../../components/Page';
import HeaderBreadcrumbs from '../../components/HeaderBreadcrumbs';
import { PATH_DASHBOARD } from '../../routes/paths';
import useSettings from '../../hooks/useSettings';
import InstructorCertificateDetailsDrawer from '../../sections/@dashboard/admin/list/InstructorCertificateDetailsDrawer';
import { fNumber } from '../../utils/formatNumber';
import {
  clearError,
  createResortCertificateRequirement,
  fetchInstructorCertificateSubmissions,
  fetchResortCertificateRequirements,
  fetchResortCertificateSummary,
  reviewInstructorCertificate,
  updateResortCertificateRequirement,
} from '../../redux/slices/resortCertificates';
/** Must match `ALL_RESORTS` in snowmatch-api `src/lib/resorts.ts`. */
const RESORT_OPTIONS = [
  { value: 'CERRO_CATEDRAL', label: 'Cerro Catedral' },
  { value: 'CERRO_BAYO', label: 'Cerro Bayo' },
  { value: 'CHAPELCO', label: 'Chapelco' },
  { value: 'LAGO_HERMOSO', label: 'Lago Hermoso' },
  { value: 'CERRO_CASTOR', label: 'Cerro Castor' },
  { value: 'LAS_LEÑAS', label: 'Las Leñas' },
  { value: 'EL_COLORADO', label: 'El Colorado' },
  { value: 'LA_PARVA', label: 'La Parva' },
  { value: 'VALLE_NEVADO', label: 'Valle Nevado' },
  { value: 'ZERMATT', label: 'Zermatt' },
  { value: 'GRANDVALIRA', label: 'Grandvalira' },
  { value: 'SOLDEU', label: 'Soldeu' },
  { value: 'TARTER', label: 'El Tarter' },
  { value: 'CANILLO', label: 'Canillo' },
  { value: 'ASPEN', label: 'Aspen' },
  { value: 'VAIL', label: 'Vail' },
  { value: 'OTHER', label: 'Other' },
];

const STATE_OPTIONS = [
  { value: '', label: 'Todos' },
  { value: 'NEEDS_VERIFICATION', label: 'En revisión' },
  { value: 'VERIFIED', label: 'Verificado' },
  { value: 'REJECTED', label: 'Rechazado' },
];

const emptyForm = {
  id: null,
  resort: 'CERRO_CATEDRAL',
  name: '',
  description: '',
  sortOrder: '0',
  active: true,
};

function stateLabel(state) {
  if (state === 'NEEDS_VERIFICATION') return 'En revisión';
  if (state === 'VERIFIED') return 'Verificado';
  if (state === 'REJECTED') return 'Rechazado';
  return state || '—';
}

function stateColor(state) {
  if (state === 'NEEDS_VERIFICATION') return 'warning';
  if (state === 'VERIFIED') return 'success';
  if (state === 'REJECTED') return 'error';
  return 'default';
}

const SKELETON_ROW_COUNT = 4;

function CertificateKpiCell({ title, value }) {
  return (
    <Stack spacing={0.15} sx={{ minWidth: 0, flex: 1, py: 0.25 }}>
      <Typography
        variant="caption"
        sx={{ color: 'text.secondary', fontWeight: 600, lineHeight: 1.2 }}
        noWrap
      >
        {title}
      </Typography>
      <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }} noWrap>
        {value}
      </Typography>
    </Stack>
  );
}

function ResortCertificateKpis({ summary, loading }) {
  const items = [
    { key: 'totalTeachers', title: 'Profesores', value: fNumber(summary?.totalTeachers || 0) },
    {
      key: 'teachersWithNoCertificates',
      title: 'Sin certificados',
      value: fNumber(summary?.teachersWithNoCertificates || 0),
    },
    {
      key: 'pendingCertificates',
      title: 'Pendientes',
      value: fNumber(summary?.pendingCertificates || 0),
    },
  ];

  return (
    <Card
      sx={{
        px: { xs: 1.5, sm: 2 },
        py: 1.25,
        mb: 3,
        border: (th) => `1px solid ${th.palette.divider}`,
        boxShadow: 'none',
        borderRadius: 1.5,
      }}
    >
      <Box
        sx={{
          display: 'grid',
          gap: { xs: 1.25, sm: 0 },
          gridTemplateColumns: {
            xs: 'repeat(1, minmax(0, 1fr))',
            sm: 'repeat(3, minmax(0, 1fr))',
          },
        }}
      >
        {items.map((item, index) => (
          <Box
            key={item.key}
            sx={{
              display: 'flex',
              alignItems: 'center',
              minWidth: 0,
              px: { xs: 0, sm: index === 0 ? 0 : 2 },
              borderLeft: {
                xs: 'none',
                sm: index === 0 ? 'none' : (th) => `1px solid ${th.palette.divider}`,
              },
            }}
          >
            {loading ? (
              <Stack spacing={0.5} sx={{ width: '100%' }}>
                <Skeleton width="60%" height={14} />
                <Skeleton width="40%" height={24} />
              </Stack>
            ) : (
              <CertificateKpiCell title={item.title} value={item.value} />
            )}
          </Box>
        ))}
      </Box>
    </Card>
  );
}

function RequirementsTableSkeleton() {
  return Array.from({ length: SKELETON_ROW_COUNT }).map((_, index) => (
    <TableRow key={`req-skeleton-${index}`}>
      <TableCell>
        <Skeleton animation="wave" width="70%" height={20} />
      </TableCell>
      <TableCell>
        <Skeleton animation="wave" width="90%" height={20} />
      </TableCell>
      <TableCell>
        <Skeleton animation="wave" width={32} height={20} />
      </TableCell>
      <TableCell>
        <Skeleton animation="wave" variant="rounded" width={64} height={24} />
      </TableCell>
      <TableCell align="right">
        <Stack direction="row" spacing={1} justifyContent="flex-end">
          <Skeleton animation="wave" variant="rounded" width={56} height={28} />
          <Skeleton animation="wave" variant="rounded" width={80} height={28} />
        </Stack>
      </TableCell>
    </TableRow>
  ));
}

function SubmissionsTableSkeleton() {
  return Array.from({ length: SKELETON_ROW_COUNT }).map((_, index) => (
    <TableRow key={`sub-skeleton-${index}`}>
      <TableCell>
        <Stack spacing={0.5}>
          <Skeleton animation="wave" width="60%" height={20} />
          <Skeleton animation="wave" width="80%" height={16} />
        </Stack>
      </TableCell>
      <TableCell>
        <Skeleton animation="wave" width="70%" height={20} />
      </TableCell>
      <TableCell>
        <Skeleton animation="wave" variant="rounded" width={88} height={24} />
      </TableCell>
      <TableCell>
        <Skeleton animation="wave" width="75%" height={20} />
      </TableCell>
      <TableCell>
        <Skeleton animation="wave" width="85%" height={20} />
      </TableCell>
      <TableCell align="right">
        <Stack direction="row" spacing={1} justifyContent="flex-end">
          <Skeleton animation="wave" variant="rounded" width={40} height={28} />
          <Skeleton animation="wave" variant="rounded" width={72} height={28} />
          <Skeleton animation="wave" variant="rounded" width={72} height={28} />
        </Stack>
      </TableCell>
    </TableRow>
  ));
}

export default function AdminResortCertificates() {
  const { themeStretch } = useSettings();
  const dispatch = useDispatch();
  const { requirements, submissions, summary, isLoading, submissionsLoading, summaryLoading, error } =
    useSelector((state) => state.resortCertificates);

  const [resortFilter, setResortFilter] = useState('CERRO_CATEDRAL');
  const [stateFilter, setStateFilter] = useState('NEEDS_VERIFICATION');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [rejectDialog, setRejectDialog] = useState({ open: false, id: null, reason: '' });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [reviewing, setReviewing] = useState(false);

  const loadRequirements = () => {
    dispatch(fetchResortCertificateRequirements({ resort: resortFilter || undefined }));
  };

  const loadSubmissions = () => {
    dispatch(
      fetchInstructorCertificateSubmissions({
        resort: resortFilter || undefined,
        state: stateFilter || undefined,
      })
    );
  };

  const loadSummary = () => {
    if (!resortFilter) return;
    dispatch(fetchResortCertificateSummary({ resort: resortFilter }));
  };

  useEffect(() => {
    loadRequirements();
    loadSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resortFilter]);

  useEffect(() => {
    loadSubmissions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resortFilter, stateFilter]);

  const sortedRequirements = useMemo(
    () =>
      [...requirements].sort(
        (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || Number(a.id) - Number(b.id)
      ),
    [requirements]
  );

  const openNew = () => {
    setForm({ ...emptyForm, resort: resortFilter || 'CERRO_CATEDRAL' });
    setDialogOpen(true);
  };

  const openEdit = (row) => {
    setForm({
      id: row.id,
      resort: row.resort || resortFilter,
      name: row.name || '',
      description: row.description || '',
      sortOrder: row.sortOrder != null ? String(row.sortOrder) : '0',
      active: row.active !== false,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      setSnackbar({ open: true, message: 'El nombre es obligatorio', severity: 'error' });
      return;
    }
    setSaving(true);
    const payload = {
      resort: form.resort,
      name: form.name.trim(),
      description: form.description.trim() || null,
      sortOrder: Number(form.sortOrder) || 0,
      active: form.active,
    };
    try {
      if (form.id) {
        await dispatch(
          updateResortCertificateRequirement({
            id: form.id,
            name: payload.name,
            description: payload.description,
            sortOrder: payload.sortOrder,
            active: payload.active,
          })
        ).unwrap();
        setSnackbar({ open: true, message: 'Requisito actualizado', severity: 'success' });
      } else {
        await dispatch(createResortCertificateRequirement(payload)).unwrap();
        setSnackbar({ open: true, message: 'Requisito creado', severity: 'success' });
      }
      setDialogOpen(false);
      loadRequirements();
      loadSummary();
    } catch (e) {
      setSnackbar({ open: true, message: String(e), severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (row) => {
    try {
      await dispatch(
        updateResortCertificateRequirement({ id: row.id, active: !row.active })
      ).unwrap();
      loadRequirements();
      loadSummary();
    } catch (e) {
      setSnackbar({ open: true, message: String(e), severity: 'error' });
    }
  };

  const resortLabel = useMemo(() => {
    const code = selectedSubmission?.requirement?.resort || resortFilter;
    return RESORT_OPTIONS.find((o) => o.value === code)?.label || code || '—';
  }, [selectedSubmission, resortFilter]);

  const openSubmissionDrawer = (row) => {
    setSelectedSubmission(row);
    setDrawerOpen(true);
  };

  const closeSubmissionDrawer = () => {
    setDrawerOpen(false);
    setSelectedSubmission(null);
  };

  const applyReviewToSelected = (updated) => {
    if (!updated?.id) return;
    setSelectedSubmission((prev) =>
      prev && prev.id === updated.id
        ? {
            ...prev,
            state: updated.state,
            rejectionReason: updated.rejectionReason,
            reviewedAt: updated.reviewedAt,
            reviewedBy: updated.reviewedBy,
          }
        : prev
    );
  };

  const handleVerify = async (id) => {
    setReviewing(true);
    try {
      const updated = await dispatch(
        reviewInstructorCertificate({ id, state: 'VERIFIED' })
      ).unwrap();
      applyReviewToSelected(updated);
      setSnackbar({ open: true, message: 'Certificado verificado', severity: 'success' });
      loadSubmissions();
      loadSummary();
    } catch (e) {
      setSnackbar({ open: true, message: String(e), severity: 'error' });
    } finally {
      setReviewing(false);
    }
  };

  const handleReject = async () => {
    if (!rejectDialog.reason.trim()) {
      setSnackbar({ open: true, message: 'Indicá el motivo del rechazo', severity: 'error' });
      return;
    }
    setReviewing(true);
    try {
      const updated = await dispatch(
        reviewInstructorCertificate({
          id: rejectDialog.id,
          state: 'REJECTED',
          rejectionReason: rejectDialog.reason.trim(),
        })
      ).unwrap();
      applyReviewToSelected(updated);
      setRejectDialog({ open: false, id: null, reason: '' });
      setSnackbar({ open: true, message: 'Certificado rechazado', severity: 'success' });
      loadSubmissions();
      loadSummary();
    } catch (e) {
      setSnackbar({ open: true, message: String(e), severity: 'error' });
    } finally {
      setReviewing(false);
    }
  };

  return (
    <Page title="Certificados">
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading="Certificados"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Admin', href: PATH_DASHBOARD.admin.root },
            { name: 'Certificados' },
          ]}
        />

        {error ? (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => dispatch(clearError())}>
            {String(error)}
          </Alert>
        ) : null}

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3 }}>
          <FormControl sx={{ minWidth: 220 }}>
            <InputLabel>Resort</InputLabel>
            <Select
              label="Resort"
              value={resortFilter}
              onChange={(e) => setResortFilter(e.target.value)}
            >
              {RESORT_OPTIONS.map((o) => (
                <MenuItem key={o.value} value={o.value}>
                  {o.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Estado envíos</InputLabel>
            <Select
              label="Estado envíos"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
            >
              {STATE_OPTIONS.map((o) => (
                <MenuItem key={o.value || 'all'} value={o.value}>
                  {o.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>

        <ResortCertificateKpis summary={summary} loading={summaryLoading} />

        <Card sx={{ p: 2, mb: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Typography variant="h6">Requisitos</Typography>
            <Button variant="contained" onClick={openNew}>
              Agregar requisito
            </Button>
          </Stack>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Descripción</TableCell>
                  <TableCell>Orden</TableCell>
                  <TableCell>Activo</TableCell>
                  <TableCell align="right">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading ? (
                  <RequirementsTableSkeleton />
                ) : sortedRequirements.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5}>No hay requisitos para este resort.</TableCell>
                  </TableRow>
                ) : (
                  sortedRequirements.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.name}</TableCell>
                      <TableCell>{row.description || '—'}</TableCell>
                      <TableCell>{row.sortOrder}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={row.active ? 'Activo' : 'Inactivo'}
                          color={row.active ? 'success' : 'default'}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <Button size="small" onClick={() => openEdit(row)}>
                            Editar
                          </Button>
                          <Button size="small" onClick={() => void handleToggleActive(row)}>
                            {row.active ? 'Desactivar' : 'Activar'}
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>

        <Card sx={{ p: 2 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Envíos de instructores
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Instructor</TableCell>
                  <TableCell>Requisito</TableCell>
                  <TableCell>Estado</TableCell>
                  <TableCell>Archivo</TableCell>
                  <TableCell>Subido</TableCell>
                  <TableCell align="right">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {submissionsLoading ? (
                  <SubmissionsTableSkeleton />
                ) : submissions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6}>No hay envíos con estos filtros.</TableCell>
                  </TableRow>
                ) : (
                  submissions.map((row) => (
                    <TableRow
                      key={row.id}
                      hover
                      onClick={() => openSubmissionDrawer(row)}
                      sx={{ cursor: 'pointer' }}
                    >
                      <TableCell>
                        <Box>
                          <Typography variant="body2">
                            {[row.instructor?.name, row.instructor?.lastname]
                              .filter(Boolean)
                              .join(' ') || '—'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {row.instructor?.email || ''}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{row.requirement?.name || '—'}</TableCell>
                      <TableCell>
                        <Chip size="small" label={stateLabel(row.state)} color={stateColor(row.state)} />
                        {row.state === 'REJECTED' && row.rejectionReason ? (
                          <Typography variant="caption" display="block" color="error">
                            {row.rejectionReason}
                          </Typography>
                        ) : null}
                      </TableCell>
                      <TableCell>{row.fileName || '—'}</TableCell>
                      <TableCell>
                        {row.uploadedAt ? new Date(row.uploadedAt).toLocaleString() : '—'}
                      </TableCell>
                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <Stack direction="row" spacing={1} justifyContent="flex-end" flexWrap="wrap">
                          <Button size="small" onClick={() => openSubmissionDrawer(row)}>
                            Ver
                          </Button>
                          {row.state !== 'VERIFIED' ? (
                            <Button
                              size="small"
                              color="success"
                              onClick={() => void handleVerify(row.id)}
                            >
                              Verificar
                            </Button>
                          ) : null}
                          {row.state !== 'REJECTED' ? (
                            <Button
                              size="small"
                              color="error"
                              onClick={() =>
                                setRejectDialog({ open: true, id: row.id, reason: '' })
                              }
                            >
                              Rechazar
                            </Button>
                          ) : null}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>

        <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
          <DialogTitle>{form.id ? 'Editar requisito' : 'Nuevo requisito'}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <FormControl fullWidth disabled={Boolean(form.id)}>
                <InputLabel>Resort</InputLabel>
                <Select
                  label="Resort"
                  value={form.resort}
                  onChange={(e) => setForm((f) => ({ ...f, resort: e.target.value }))}
                >
                  {RESORT_OPTIONS.map((o) => (
                    <MenuItem key={o.value} value={o.value}>
                      {o.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Nombre"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                fullWidth
              />
              <TextField
                label="Descripción"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                fullWidth
                multiline
                minRows={2}
              />
              <TextField
                label="Orden"
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                fullWidth
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={form.active}
                    onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
                  />
                }
                label="Activo"
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button variant="contained" disabled={saving} onClick={() => void handleSave()}>
              {saving ? 'Guardando…' : 'Guardar'}
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog
          open={rejectDialog.open}
          onClose={() => setRejectDialog({ open: false, id: null, reason: '' })}
          fullWidth
          maxWidth="sm"
        >
          <DialogTitle>Rechazar certificado</DialogTitle>
          <DialogContent>
            <TextField
              label="Motivo"
              value={rejectDialog.reason}
              onChange={(e) => setRejectDialog((d) => ({ ...d, reason: e.target.value }))}
              fullWidth
              multiline
              minRows={2}
              sx={{ mt: 1 }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setRejectDialog({ open: false, id: null, reason: '' })}>
              Cancelar
            </Button>
            <Button
              color="error"
              variant="contained"
              disabled={reviewing}
              onClick={() => void handleReject()}
            >
              Rechazar
            </Button>
          </DialogActions>
        </Dialog>

        <InstructorCertificateDetailsDrawer
          open={drawerOpen}
          onClose={closeSubmissionDrawer}
          submission={selectedSubmission}
          resortLabel={resortLabel}
          reviewing={reviewing}
          onVerify={(row) => void handleVerify(row.id)}
          onReject={(row) => setRejectDialog({ open: true, id: row.id, reason: '' })}
        />

        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        >
          <Alert
            severity={snackbar.severity}
            onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </Page>
  );
}
