import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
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
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Tab,
  Tabs,
  TextField,
  Typography,
  Alert,
  Avatar,
  Checkbox,
  FormControlLabel,
} from '@mui/material';
import axios from '../../utils/axios';
import Page from '../../components/Page';
import Iconify from '../../components/Iconify';
import Hidden from '../../components/LegacyHidden';
import { TableHeadCustom, TableNoData } from '../../components/table';
import {
  fetchGroupLessonResortConfigs,
  createGroupLessonResortConfig,
  updateGroupLessonResortConfig,
  deleteGroupLessonResortConfig,
  clearError,
} from '../../redux/slices/groupLessonResortConfig';
import {
  GROUP_LESSON_RESORT_OPTIONS,
  GROUP_LESSON_CURRENCY_OPTIONS,
} from '../../utils/groupLessonResortOptions';
import {
  filterGroupLessonResortConfigs,
  sortGroupLessonResortConfigs,
  timeToInput,
} from '../../utils/adminGroupLessonResortList';
import useAuth from '../../hooks/useAuth';
import AdminGroupLessonResortTableRow from '../../sections/@dashboard/admin/list/AdminGroupLessonResortTableRow';
import AdminGroupLessonResortTableCard from '../../sections/@dashboard/admin/list/AdminGroupLessonResortTableCard';

const emptyForm = {
  id: null,
  resort: '',
  price: '',
  currency: 'ARS',
  imageUrl: '',
  title: '',
  description: '',
  includesGear: false,
  skiLevel: '',
  minAge: '',
  minDays: '',
  startTime: '',
  endTime: '',
  indexPosition: '0',
  esFaqs: [],
  enFaqs: [],
  ptFaqs: [],
};

const FAQ_LANGS = [
  { key: 'esFaqs', label: 'Español' },
  { key: 'enFaqs', label: 'English' },
  { key: 'ptFaqs', label: 'Português' },
];

const TABLE_HEAD = [
  { id: 'offer', label: 'Oferta' },
  { id: 'price', label: 'Precio', width: 140 },
  { id: 'conditions', label: 'Condiciones' },
  { id: 'actions', label: '', align: 'right', width: 64 },
];

const emptyFaq = () => ({ question: '', answer: '' });

const mapFaqsFromRow = (faqs) => {
  if (!Array.isArray(faqs)) return [];
  return faqs.map((f) => ({
    question: f?.question != null ? String(f.question) : '',
    answer: f?.answer != null ? String(f.answer) : '',
  }));
};

const fieldSx = {
  minWidth: { xs: '100%', sm: 160 },
  maxWidth: { sm: 240 },
  flex: { sm: '1 1 160px' },
};

export default function AdminGroupLessonResorts() {
  const dispatch = useDispatch();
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

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [resortLocked, setResortLocked] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [faqTab, setFaqTab] = useState(0);

  useEffect(() => {
    dispatch(fetchGroupLessonResortConfigs());
  }, [dispatch]);

  const resetImagePick = () => {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImagePreviewUrl('');
    setImageFile(null);
  };

  const closeDialog = () => {
    resetImagePick();
    setDialogOpen(false);
  };

  const openNew = () => {
    resetImagePick();
    setFaqTab(0);
    setForm(lockedResort ? { ...emptyForm, resort: lockedResort } : emptyForm);
    setResortLocked(Boolean(lockedResort));
    setDialogOpen(true);
  };

  const openEdit = (row) => {
    resetImagePick();
    setFaqTab(0);
    setForm({
      id: row.id,
      resort: row.resort,
      price: row?.price != null ? String(row.price) : '',
      currency: row?.currency || 'ARS',
      imageUrl: row?.imageUrl || '',
      title: row?.title || '',
      description: row?.description || '',
      includesGear: Boolean(row?.includesGear),
      skiLevel: row?.skiLevel || '',
      minAge: row?.minAge != null && row?.minAge !== '' ? String(row.minAge) : '',
      minDays: row?.minDays != null && row?.minDays !== '' ? String(row.minDays) : '',
      startTime: timeToInput(row?.startTime),
      endTime: timeToInput(row?.endTime),
      indexPosition:
        row?.indexPosition != null && row?.indexPosition !== '' ? String(row.indexPosition) : '0',
      esFaqs: mapFaqsFromRow(row?.esFaqs),
      enFaqs: mapFaqsFromRow(row?.enFaqs),
      ptFaqs: mapFaqsFromRow(row?.ptFaqs),
    });
    setResortLocked(true);
    setDialogOpen(true);
  };

  const handleImageFileChange = ({ target }) => {
    const file = target.files?.[0];
    const input = target;
    input.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setSnackbar({ open: true, message: 'Elegí un archivo de imagen', severity: 'error' });
      return;
    }
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
  };

  const handleClearImage = () => {
    resetImagePick();
    setForm((f) => ({ ...f, imageUrl: '' }));
  };

  const updateFaqField = (langKey, index, field, value) => {
    setForm((f) => {
      const next = [...(f[langKey] || [])];
      next[index] = { ...next[index], [field]: value };
      return { ...f, [langKey]: next };
    });
  };

  const addFaq = (langKey) => {
    setForm((f) => ({ ...f, [langKey]: [...(f[langKey] || []), emptyFaq()] }));
  };

  const removeFaq = (langKey, index) => {
    setForm((f) => ({
      ...f,
      [langKey]: (f[langKey] || []).filter((_, i) => i !== index),
    }));
  };

  const handleSave = async () => {
    if (!form.resort || form.price === '') {
      setSnackbar({ open: true, message: 'Resort y precio son obligatorios', severity: 'error' });
      return;
    }
    setSaving(true);
    let imageUrl = form.imageUrl;
    try {
      if (imageFile) {
        const presignedParams = form.id
          ? { configId: form.id }
          : { resort: form.resort };
        const presignedBase = isResortAdmin
          ? '/api/resort-admin/group-lesson-resort-config/image-presigned-url'
          : '/api/admin/group-lesson-resort-config/image-presigned-url';
        const presignedResponse = await axios.get(presignedBase, {
          params: presignedParams,
        });
        const { presignedUrl, imageUrl: uploadedPublicUrl } = presignedResponse.data || {};
        if (typeof presignedUrl !== 'string' || !presignedUrl.startsWith('http')) {
          throw new Error('No se pudo obtener la URL firmada para subir la imagen');
        }
        const uploadResponse = await fetch(presignedUrl, {
          method: 'PUT',
          headers: { 'Content-Type': imageFile.type || 'application/octet-stream' },
          body: imageFile,
        });
        if (!uploadResponse.ok) {
          const errText = await uploadResponse.text().catch(() => '');
          throw new Error(
            errText ? `Error al subir la imagen (${uploadResponse.status})` : 'Error al subir la imagen'
          );
        }
        imageUrl = uploadedPublicUrl || presignedUrl.split('?')[0];
      }

      const isEdit = form.id != null;
      const action = isEdit
        ? await dispatch(
            updateGroupLessonResortConfig({
              id: form.id,
              price: form.price,
              currency: form.currency,
              imageUrl: imageUrl || null,
              title: form.title,
              description: form.description,
              includesGear: form.includesGear,
              skiLevel: form.skiLevel,
              minAge: form.minAge,
              minDays: form.minDays,
              startTime: form.startTime,
              endTime: form.endTime,
              indexPosition: form.indexPosition,
              esFaqs: form.esFaqs,
              enFaqs: form.enFaqs,
              ptFaqs: form.ptFaqs,
              useResortAdmin: isResortAdmin,
            })
          )
        : await dispatch(
            createGroupLessonResortConfig({
              resort: form.resort,
              price: form.price,
              currency: form.currency,
              imageUrl: imageUrl || null,
              title: form.title,
              description: form.description,
              includesGear: form.includesGear,
              skiLevel: form.skiLevel,
              minAge: form.minAge,
              minDays: form.minDays,
              startTime: form.startTime,
              endTime: form.endTime,
              indexPosition: form.indexPosition,
              esFaqs: form.esFaqs,
              enFaqs: form.enFaqs,
              ptFaqs: form.ptFaqs,
              useResortAdmin: isResortAdmin,
            })
          );

      const fulfilled = isEdit
        ? updateGroupLessonResortConfig.fulfilled.match(action)
        : createGroupLessonResortConfig.fulfilled.match(action);
      if (fulfilled) {
        setSnackbar({ open: true, message: 'Guardado correctamente', severity: 'success' });
        closeDialog();
        dispatch(fetchGroupLessonResortConfigs());
      } else {
        const msg =
          typeof action.payload === 'string'
            ? action.payload
            : action.payload?.message || 'No se pudo guardar';
        setSnackbar({ open: true, message: msg, severity: 'error' });
      }
    } catch (err) {
      const msg =
        typeof err === 'string'
          ? err
          : err?.message || err?.error || 'No se pudo guardar la configuración';
      setSnackbar({ open: true, message: msg, severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const showTableSkeleton = isLoading && items.length === 0;
  const hasFilters = Boolean(filterName.trim() || (!lockedResort && filterResort));
  const emptyTitle =
    items.length > 0 && hasFilters
      ? 'No hay ofertas para esos filtros.'
      : 'No hay configuraciones guardadas todavía.';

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
        setSnackbar({ open: true, message: 'Eliminado', severity: 'success' });
        setDeleteTarget(null);
        dispatch(fetchGroupLessonResortConfigs());
      } else {
        const msg =
          typeof action.payload === 'string'
            ? action.payload
            : action.payload?.message || 'No se pudo eliminar';
        setSnackbar({ open: true, message: msg, severity: 'error' });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Page title="Clases">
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
              Clases
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Podés publicar varias ofertas de clase grupal por el mismo centro. Cada fila es una
              oferta distinta.
            </Typography>
          </Box>
          <Button
            variant="contained"
            size="small"
            startIcon={<Iconify icon="eva:plus-fill" />}
            onClick={openNew}
            sx={{ flexShrink: 0 }}
          >
            Nueva oferta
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
                placeholder="Buscar por título, centro o descripción"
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
                label="Centro"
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
                    Todos los centros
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
                          onEditRow={openEdit}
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
                    onEditRow={openEdit}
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

        <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth="md">
          <DialogTitle>Clases grupales — oferta</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <FormControl fullWidth>
                <InputLabel id="gl-resort-label">Centro de esquí</InputLabel>
                <Select
                  labelId="gl-resort-label"
                  label="Centro de esquí"
                  value={form.resort}
                  onChange={(e) => setForm((f) => ({ ...f, resort: e.target.value }))}
                  disabled={resortLocked || Boolean(lockedResort)}
                >
                  {!lockedResort && (
                    <MenuItem value="">
                      <em>Seleccionar…</em>
                    </MenuItem>
                  )}
                  {resortOptions.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Orden de visualización"
                type="number"
                fullWidth
                value={form.indexPosition}
                onChange={(e) => setForm((f) => ({ ...f, indexPosition: e.target.value }))}
                inputProps={{ min: 0, step: 1 }}
                helperText="Menor número = aparece primero entre las ofertas del mismo centro"
              />
              <TextField
                label="Título (clase grupal)"
                fullWidth
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                helperText="Se muestra en la home y en la app como encabezado de la oferta grupal"
              />
              <TextField
                label="Precio (clase grupal)"
                type="number"
                fullWidth
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                inputProps={{ min: 0, step: '0.01' }}
              />
              <FormControl fullWidth>
                <InputLabel id="gl-currency-label">Moneda</InputLabel>
                <Select
                  labelId="gl-currency-label"
                  label="Moneda"
                  value={form.currency}
                  onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
                >
                  {GROUP_LESSON_CURRENCY_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  Imagen promocional
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
                  Subí una imagen al bucket (se guarda el enlace público en la base de datos).
                </Typography>
                <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                  {(imagePreviewUrl || form.imageUrl) && (
                    <Avatar
                      src={imagePreviewUrl || form.imageUrl}
                      variant="rounded"
                      sx={{ width: 120, height: 72 }}
                    />
                  )}
                  <label htmlFor="gl-resort-image-upload">
                    <input
                      id="gl-resort-image-upload"
                      hidden
                      accept="image/*"
                      type="file"
                      onChange={handleImageFileChange}
                      disabled={!form.resort}
                    />
                    <Button variant="outlined" component="span" disabled={!form.resort}>
                      Elegir imagen
                    </Button>
                  </label>
                  {(imagePreviewUrl || form.imageUrl) && (
                    <Button color="inherit" size="small" onClick={handleClearImage}>
                      Quitar imagen
                    </Button>
                  )}
                </Stack>
                {!form.resort && (
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                    Primero elegí el centro de esquí para poder subir la imagen.
                  </Typography>
                )}
              </Box>
              <TextField
                label="Descripción"
                fullWidth
                multiline
                minRows={3}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={Boolean(form.includesGear)}
                    onChange={(e) => setForm((f) => ({ ...f, includesGear: e.target.checked }))}
                  />
                }
                label="Incluye equipo (alquiler)"
              />
              <TextField
                label="Nivel de esquí (texto libre)"
                fullWidth
                value={form.skiLevel}
                onChange={(e) => setForm((f) => ({ ...f, skiLevel: e.target.value }))}
                placeholder="Ej. principiante, intermedio…"
                inputProps={{ maxLength: 256 }}
              />
              <TextField
                label="Edad mínima (años)"
                type="number"
                fullWidth
                value={form.minAge}
                onChange={(e) => setForm((f) => ({ ...f, minAge: e.target.value }))}
                inputProps={{ min: 0, max: 150, step: 1 }}
                helperText="Opcional. Dejá vacío si no aplica."
              />
              <TextField
                label="Días mínimos de reserva"
                type="number"
                fullWidth
                value={form.minDays}
                onChange={(e) => setForm((f) => ({ ...f, minDays: e.target.value }))}
                inputProps={{ min: 1, max: 366, step: 1 }}
                helperText="Opcional. Ej. 3 = al menos tres días de clases o estadía."
              />
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="Hora inicio"
                  type="time"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={form.startTime}
                  onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
                  inputProps={{ step: 300 }}
                />
                <TextField
                  label="Hora fin"
                  type="time"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={form.endTime}
                  onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
                  inputProps={{ step: 300 }}
                />
              </Stack>
              <Divider />
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  Preguntas frecuentes (por idioma)
                </Typography>
                <Tabs
                  value={faqTab}
                  onChange={(_, value) => setFaqTab(value)}
                  variant="scrollable"
                  scrollButtons="auto"
                  sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
                >
                  {FAQ_LANGS.map((lang) => (
                    <Tab
                      key={lang.key}
                      label={`${lang.label} (${(form[lang.key] || []).length})`}
                    />
                  ))}
                </Tabs>
                {FAQ_LANGS.map((lang, tabIndex) => {
                  if (faqTab !== tabIndex) return null;
                  const faqs = form[lang.key] || [];
                  return (
                    <Stack key={lang.key} spacing={2}>
                      {faqs.length === 0 && (
                        <Typography variant="body2" color="text.secondary">
                          No hay preguntas en {lang.label}. Agregá la primera abajo.
                        </Typography>
                      )}
                      {faqs.map((faq, idx) => (
                        <Box
                          key={`${lang.key}-${idx}`}
                          sx={{
                            p: 2,
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 1,
                          }}
                        >
                          <Stack spacing={1.5}>
                            <TextField
                              label="Pregunta"
                              fullWidth
                              value={faq.question}
                              onChange={(e) => updateFaqField(lang.key, idx, 'question', e.target.value)}
                            />
                            <TextField
                              label="Respuesta"
                              fullWidth
                              multiline
                              minRows={2}
                              value={faq.answer}
                              onChange={(e) => updateFaqField(lang.key, idx, 'answer', e.target.value)}
                            />
                            <Box>
                              <Button size="small" color="error" onClick={() => removeFaq(lang.key, idx)}>
                                Quitar pregunta
                              </Button>
                            </Box>
                          </Stack>
                        </Box>
                      ))}
                      <Button variant="outlined" size="small" onClick={() => addFaq(lang.key)}>
                        Agregar pregunta ({lang.label})
                      </Button>
                    </Stack>
                  );
                })}
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={closeDialog}>Cancelar</Button>
            <Button variant="contained" onClick={handleSave} disabled={isLoading || saving}>
              Guardar
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
          <DialogTitle>Eliminar oferta</DialogTitle>
          <DialogContent>
            <Typography variant="body2">
              ¿Eliminar la oferta #{deleteTarget?.id} ({deleteTarget?.resortDisplayName || deleteTarget?.resort})?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteTarget(null)}>Cancelar</Button>
            <Button color="error" variant="contained" onClick={confirmDelete} disabled={saving}>
              Eliminar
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
              {typeof error === 'string' ? error : 'Error'}
            </Alert>
          </Box>
        )}
      </Container>
    </Page>
  );
}
