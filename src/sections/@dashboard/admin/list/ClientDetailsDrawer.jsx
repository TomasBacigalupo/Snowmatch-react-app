import PropTypes from 'prop-types';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  MenuItem,
  Skeleton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { useTheme } from '@mui/material/styles';
import { useSnackbar } from 'notistack';
import Iconify from 'src/components/Iconify';
import Label from 'src/components/Label';
import useLocales from 'src/hooks/useLocales';
import axios from 'src/utils/axios';
import { formatAdminBookingResortLabel } from 'src/utils/adminBookingResortOptions';
import { normalizeAdminBookingListResponse } from 'src/utils/adminTodayBookings';
import {
  createUserTeamMember,
  deleteUserTeamMember,
  updateUserTeamMember,
} from 'src/redux/slices/admin';
import { useDispatch } from 'src/redux/store';

const STUDENT_LEVEL_FALLBACKS = {
  FIRST_TIME: 'Primera vez',
  NEVER_EVER: 'Nunca',
  BEGINNER: 'Principiante',
  INTERMEDIATE: 'Intermedio',
  ADVANCED: 'Avanzado',
  EXPERT: 'Experto',
};

const EMPTY_TEAM_FORM = {
  firstName: '',
  lastName: '',
  skiLevel: '2',
  heightCm: '',
  weightKg: '',
  footLengthCm: '',
  age: '',
};

function DeskCard({ children, sx }) {
  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: 1.5,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}

DeskCard.propTypes = {
  children: PropTypes.node,
  sx: PropTypes.object,
};

function getInitials(name, lastname) {
  const first = String(name || '').trim().charAt(0);
  const last = String(lastname || '').trim().charAt(0);
  const initials = `${first}${last}`.toUpperCase();
  return initials || '?';
}

function formatDate(dateString) {
  if (!dateString) return '-';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/** Earliest start/end → latest end across booking events. */
export function getBookingDateRange(eventList) {
  if (!eventList?.length) return '-';
  const starts = [];
  const ends = [];
  eventList.forEach((event) => {
    if (event?.start) starts.push(new Date(event.start).getTime());
    if (event?.end) {
      const endMs = new Date(event.end).getTime();
      ends.push(endMs);
      if (!event?.start) starts.push(endMs);
    }
  });
  const validStarts = starts.filter((n) => Number.isFinite(n));
  const validEnds = ends.filter((n) => Number.isFinite(n));
  if (!validStarts.length && !validEnds.length) return '-';
  const start = new Date(Math.min(...(validStarts.length ? validStarts : validEnds)));
  const end = new Date(Math.max(...(validEnds.length ? validEnds : validStarts)));
  return `${formatDate(start)} - ${formatDate(end)}`;
}

function formatPrice(price) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
  }).format(price || 0);
}

/** Accept camelCase or snake_case team-member payloads. */
export function normalizeTeamMember(raw) {
  if (!raw) {
    return {
      id: null,
      firstName: '',
      lastName: '',
      skiLevel: null,
      heightCm: null,
      weightKg: null,
      footLengthCm: null,
      age: null,
    };
  }
  const num = (v) => {
    if (v == null || v === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };
  return {
    id: raw.id ?? null,
    firstName: raw.firstName ?? raw.first_name ?? '',
    lastName: raw.lastName ?? raw.last_name ?? '',
    skiLevel: num(raw.skiLevel ?? raw.ski_level),
    heightCm: num(raw.heightCm ?? raw.height_cm),
    weightKg: num(raw.weightKg ?? raw.weight_kg),
    footLengthCm: num(raw.footLengthCm ?? raw.foot_length_cm),
    age: num(raw.age),
  };
}

function truncateToken(token) {
  if (!token) return '';
  const s = String(token);
  if (s.length <= 18) return s;
  return `${s.slice(0, 8)}…${s.slice(-6)}`;
}

function ProfileSkeleton() {
  return (
    <Stack spacing={1.5}>
      <Skeleton variant="rounded" height={88} />
      <Skeleton variant="rounded" height={72} />
      <Skeleton variant="rounded" height={72} />
    </Stack>
  );
}

function BookingCardSkeleton() {
  return (
    <DeskCard>
      <Stack spacing={1}>
        <Skeleton variant="text" width="45%" height={22} />
        <Skeleton variant="text" width="70%" height={18} />
        <Skeleton variant="rounded" width={88} height={22} />
      </Stack>
    </DeskCard>
  );
}

ClientDetailsDrawer.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  client: PropTypes.object,
};

export default function ClientDetailsDrawer({ open, onClose, client }) {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { translate } = useLocales();
  const { enqueueSnackbar } = useSnackbar();

  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [loadingTeam, setLoadingTeam] = useState(false);

  const [teamDialogOpen, setTeamDialogOpen] = useState(false);
  const [teamForm, setTeamForm] = useState(EMPTY_TEAM_FORM);
  const [editingMember, setEditingMember] = useState(null);
  const [savingTeam, setSavingTeam] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingTeam, setDeletingTeam] = useState(false);

  const display = useMemo(() => {
    const base = client || {};
    const merged = { ...base, ...(profile || {}) };
    return {
      id: merged.id ?? merged.userId,
      name: merged.name || '',
      lastname: merged.lastname || '',
      email: merged.email || '',
      cellphone: merged.cellphone || '',
      countryCode: merged.countryCode || '',
      studentLevel: merged.studentLevel || '',
      proCheckCredits: merged.proCheckCredits ?? null,
      state: merged.state || '',
      role: merged.role || '',
      notificationToken: merged.notificationToken || '',
    };
  }, [client, profile]);

  const formatStudentLevel = useCallback(
    (level) => {
      if (!level) return null;
      const translationKey = `school.clients.form.${level}`;
      const translated = translate(translationKey);
      if (translated && translated !== translationKey) return translated;
      return STUDENT_LEVEL_FALLBACKS[level] || level;
    },
    [translate]
  );

  const loadTeamMembers = useCallback(
    async (userId, { signal } = {}) => {
      if (!userId) return [];
      const response = await axios.get(`/api/admin/users/${userId}/team-members`, { signal });
      return (response.data || []).map(normalizeTeamMember);
    },
    []
  );

  useEffect(() => {
    if (!open || client?.id == null) {
      setProfile(null);
      setBookings([]);
      setTeamMembers([]);
      setLoadingProfile(false);
      setLoadingBookings(false);
      setLoadingTeam(false);
      return undefined;
    }

    const userId = client.id;
    const controller = new AbortController();
    let cancelled = false;

    setProfile(null);
    setBookings([]);
    setTeamMembers([]);
    setLoadingProfile(true);
    setLoadingBookings(true);
    setLoadingTeam(true);

    (async () => {
      try {
        const response = await axios.get(`/api/admin/users/${userId}`, {
          signal: controller.signal,
        });
        if (!cancelled) setProfile(response.data || null);
      } catch {
        if (!cancelled && !controller.signal.aborted) setProfile(null);
      } finally {
        if (!cancelled) setLoadingProfile(false);
      }
    })();

    (async () => {
      try {
        const params = new URLSearchParams();
        params.append('studentId', String(userId));
        params.append('size', '100000');
        const response = await axios.get(`/api/admin/bookings/filter?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!cancelled) setBookings(normalizeAdminBookingListResponse(response.data));
      } catch {
        if (!cancelled && !controller.signal.aborted) setBookings([]);
      } finally {
        if (!cancelled) setLoadingBookings(false);
      }
    })();

    (async () => {
      try {
        const members = await loadTeamMembers(userId, { signal: controller.signal });
        if (!cancelled) setTeamMembers(members);
      } catch {
        if (!cancelled && !controller.signal.aborted) setTeamMembers([]);
      } finally {
        if (!cancelled) setLoadingTeam(false);
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [open, client?.id, loadTeamMembers]);

  useEffect(() => {
    if (!open) {
      setTeamDialogOpen(false);
      setEditingMember(null);
      setDeleteTarget(null);
      setTeamForm(EMPTY_TEAM_FORM);
    }
  }, [open]);

  const handleCopy = (text, label) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text));
    enqueueSnackbar(label || 'Copiado', { variant: 'success' });
  };

  const handleWhatsApp = () => {
    const code = display.countryCode || '';
    const phone = display.cellphone || '';
    if (!phone) return;
    const name = display.name || '';
    window.open(`https://wa.me/${code}${phone}?text=Hola ${name}, `, '_blank');
  };

  const openCreateTeamDialog = () => {
    setEditingMember(null);
    setTeamForm(EMPTY_TEAM_FORM);
    setTeamDialogOpen(true);
  };

  const openEditTeamDialog = (member) => {
    setEditingMember(member);
    setTeamForm({
      firstName: member.firstName || '',
      lastName: member.lastName || '',
      skiLevel: String(member.skiLevel ?? 2),
      heightCm: member.heightCm != null ? String(member.heightCm) : '',
      weightKg: member.weightKg != null ? String(member.weightKg) : '',
      footLengthCm: member.footLengthCm != null ? String(member.footLengthCm) : '',
      age: member.age != null ? String(member.age) : '',
    });
    setTeamDialogOpen(true);
  };

  const closeTeamDialog = () => {
    if (savingTeam) return;
    setTeamDialogOpen(false);
    setEditingMember(null);
    setTeamForm(EMPTY_TEAM_FORM);
  };

  const parseTeamForm = () => {
    const firstName = teamForm.firstName.trim();
    const lastName = teamForm.lastName.trim();
    if (!firstName || !lastName) {
      enqueueSnackbar('Nombre y apellido son obligatorios', { variant: 'warning' });
      return null;
    }
    const skiLevel = Number(teamForm.skiLevel);
    if (!Number.isFinite(skiLevel) || skiLevel < 1 || skiLevel > 5) {
      enqueueSnackbar('El nivel debe ser entre 1 y 5', { variant: 'warning' });
      return null;
    }
    const heightCm = Number(teamForm.heightCm);
    const weightKg = Number(teamForm.weightKg);
    const footLengthCm = Number(teamForm.footLengthCm);
    const age = Number(teamForm.age);
    if (![heightCm, weightKg, footLengthCm, age].every((n) => Number.isFinite(n) && n > 0)) {
      enqueueSnackbar('Completá altura, peso, pie y edad con números válidos', {
        variant: 'warning',
      });
      return null;
    }
    return { firstName, lastName, skiLevel, heightCm, weightKg, footLengthCm, age };
  };

  const handleSaveTeamMember = async () => {
    if (!client?.id) return;
    const body = parseTeamForm();
    if (!body) return;
    setSavingTeam(true);
    try {
      if (editingMember?.id != null) {
        await dispatch(updateUserTeamMember(client.id, editingMember.id, body));
        enqueueSnackbar('Miembro actualizado', { variant: 'success' });
      } else {
        await dispatch(createUserTeamMember(client.id, body));
        enqueueSnackbar('Miembro creado', { variant: 'success' });
      }
      const members = await loadTeamMembers(client.id);
      setTeamMembers(members);
      setTeamDialogOpen(false);
      setEditingMember(null);
      setTeamForm(EMPTY_TEAM_FORM);
    } catch {
      enqueueSnackbar(
        editingMember ? 'No se pudo actualizar el miembro' : 'No se pudo crear el miembro',
        { variant: 'error' }
      );
    } finally {
      setSavingTeam(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!client?.id || deleteTarget?.id == null) return;
    setDeletingTeam(true);
    try {
      await dispatch(deleteUserTeamMember(client.id, deleteTarget.id));
      enqueueSnackbar('Miembro eliminado', { variant: 'success' });
      const members = await loadTeamMembers(client.id);
      setTeamMembers(members);
      setDeleteTarget(null);
    } catch {
      enqueueSnackbar('No se pudo eliminar el miembro', { variant: 'error' });
    } finally {
      setDeletingTeam(false);
    }
  };

  const fullName = `${display.name} ${display.lastname}`.trim() || 'Cliente';
  const levelLabel = formatStudentLevel(display.studentLevel);
  const phoneDisplay = [display.countryCode, display.cellphone].filter(Boolean).join(' ') || '—';

  if (!client) return null;

  return (
    <>
      <Drawer
        open={open}
        onClose={onClose}
        anchor="right"
        PaperProps={{
          sx: {
            paddingTop: 'env(safe-area-inset-top)',
            zIndex: (muiTheme) => muiTheme.zIndex.modal + 1,
            width: { xs: '100%', sm: 480, md: 560 },
            display: 'flex',
            flexDirection: 'column',
          },
        }}
        BackdropProps={{
          onClick: onClose,
          sx: { backgroundColor: 'rgba(0, 0, 0, 0.5)' },
        }}
      >
        <Box
          sx={{
            px: 2.5,
            pt: 2,
            pb: 1.5,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            position: 'sticky',
            top: 0,
            zIndex: 2,
          }}
        >
          <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1.5}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
              <Avatar sx={{ width: 48, height: 48, bgcolor: 'primary.main', fontWeight: 700 }}>
                {getInitials(display.name, display.lastname)}
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="h6" noWrap>
                  {fullName}
                </Typography>
                <Typography variant="body2" color="text.secondary" noWrap>
                  {display.email || 'Sin email'}
                </Typography>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                  {levelLabel && (
                    <Chip size="small" variant="outlined" label={levelLabel} />
                  )}
                  {display.proCheckCredits != null && (
                    <Chip
                      size="small"
                      variant="outlined"
                      label={`${display.proCheckCredits} créditos`}
                    />
                  )}
                  {display.state && (
                    <Chip
                      size="small"
                      color={
                        (display.state === 'ACTIVE' && 'success') ||
                        (display.state === 'DECLINED' && 'error') ||
                        'default'
                      }
                      variant={theme.palette.mode === 'light' ? 'outlined' : 'filled'}
                      label={display.state}
                      sx={{ textTransform: 'capitalize' }}
                    />
                  )}
                  {display.role && (
                    <Chip size="small" variant="outlined" label={display.role} />
                  )}
                </Stack>
              </Box>
            </Stack>
            <IconButton onClick={onClose} edge="end">
              <Iconify icon="eva:close-fill" />
            </IconButton>
          </Stack>
        </Box>

        <Box sx={{ flexGrow: 1, minHeight: 0, overflow: 'auto', px: 2.5, py: 2 }}>
          <Stack spacing={2.5}>
            {loadingProfile && !profile ? (
              <ProfileSkeleton />
            ) : (
              <DeskCard>
                <Typography variant="subtitle2" sx={{ mb: 1.25 }}>
                  Contacto
                </Typography>
                <Stack spacing={0.75} sx={{ mb: 1.5 }}>
                  <Typography variant="body2">{display.email || '—'}</Typography>
                  <Typography variant="body2">{phoneDisplay}</Typography>
                </Stack>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Iconify icon="mdi:whatsapp" />}
                    onClick={handleWhatsApp}
                    disabled={!display.cellphone}
                  >
                    WhatsApp
                  </Button>
                  <Tooltip title="Copiar email">
                    <span>
                      <IconButton
                        size="small"
                        onClick={() => handleCopy(display.email, 'Email copiado')}
                        disabled={!display.email}
                      >
                        <Iconify icon="eva:email-outline" />
                      </IconButton>
                    </span>
                  </Tooltip>
                  <Tooltip title="Copiar teléfono">
                    <span>
                      <IconButton
                        size="small"
                        onClick={() =>
                          handleCopy(
                            `${display.countryCode || ''}${display.cellphone || ''}`,
                            'Teléfono copiado'
                          )
                        }
                        disabled={!display.cellphone}
                      >
                        <Iconify icon="eva:phone-outline" />
                      </IconButton>
                    </span>
                  </Tooltip>
                  {display.notificationToken && (
                    <Tooltip title={truncateToken(display.notificationToken)}>
                      <Button
                        size="small"
                        variant="text"
                        color="inherit"
                        onClick={() => handleCopy(display.notificationToken, 'Token copiado')}
                      >
                        Copiar token
                      </Button>
                    </Tooltip>
                  )}
                </Stack>
              </DeskCard>
            )}

            <Box>
              <Typography variant="subtitle1" sx={{ mb: 1.25, fontWeight: 700 }}>
                Reservas ({loadingBookings ? '…' : bookings.length})
              </Typography>
              {loadingBookings ? (
                <Stack spacing={1.25}>
                  <BookingCardSkeleton />
                  <BookingCardSkeleton />
                </Stack>
              ) : bookings.length > 0 ? (
                <Stack spacing={1.25}>
                  {bookings.map((booking) => {
                    const teacherName = booking.teacher
                      ? `${booking.teacher.name || ''} ${booking.teacher.lastname || ''}`.trim()
                      : '';
                    return (
                      <DeskCard key={booking.id}>
                        <Stack
                          direction="row"
                          alignItems="flex-start"
                          justifyContent="space-between"
                          spacing={1}
                          sx={{ mb: 0.75 }}
                        >
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="subtitle2" noWrap>
                              {getBookingDateRange(booking.eventList)}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" noWrap>
                              {formatAdminBookingResortLabel(booking.resort, translate)}
                              {teacherName ? ` · ${teacherName}` : ''}
                            </Typography>
                          </Box>
                          <Label
                            variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'}
                            color={
                              (booking.paymentStatus === 'PENDING' && 'warning') ||
                              (booking.paymentStatus === 'PAID' && 'success') ||
                              'error'
                            }
                            sx={{ textTransform: 'capitalize', flexShrink: 0 }}
                          >
                            {booking.paymentStatus || 'PENDING'}
                          </Label>
                        </Stack>
                        <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                          <Typography variant="caption" color="text.secondary">
                            {booking.adults || 0} adultos · {booking.children || 0} niños
                          </Typography>
                          <Typography variant="caption" color="primary.main" sx={{ fontWeight: 700 }}>
                            {formatPrice(booking.price || 0)}
                          </Typography>
                          <Typography variant="caption" color="text.disabled">
                            #{booking.id}
                          </Typography>
                        </Stack>
                      </DeskCard>
                    );
                  })}
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No hay reservas para este cliente.
                </Typography>
              )}
            </Box>

            <Box>
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ mb: 1.25 }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Grupo ({loadingTeam ? '…' : teamMembers.length})
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Iconify icon="eva:plus-fill" />}
                  onClick={openCreateTeamDialog}
                >
                  Agregar
                </Button>
              </Stack>
              {loadingTeam ? (
                <Stack spacing={1.25}>
                  <BookingCardSkeleton />
                </Stack>
              ) : teamMembers.length > 0 ? (
                <Stack spacing={1.25}>
                  {teamMembers.map((tm) => (
                    <DeskCard key={tm.id}>
                      <Stack
                        direction="row"
                        alignItems="flex-start"
                        justifyContent="space-between"
                        spacing={1}
                      >
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="subtitle2" noWrap>
                            {tm.firstName} {tm.lastName}
                          </Typography>
                          <Stack
                            direction="row"
                            spacing={0.75}
                            flexWrap="wrap"
                            useFlexGap
                            sx={{ mt: 0.75 }}
                          >
                            {tm.skiLevel != null && (
                              <Chip size="small" variant="outlined" label={`Nivel ${tm.skiLevel}`} />
                            )}
                            {tm.heightCm != null && (
                              <Chip size="small" variant="outlined" label={`${tm.heightCm} cm`} />
                            )}
                            {tm.weightKg != null && (
                              <Chip size="small" variant="outlined" label={`${tm.weightKg} kg`} />
                            )}
                            {tm.footLengthCm != null && (
                              <Chip size="small" variant="outlined" label={`Pie ${tm.footLengthCm}`} />
                            )}
                            {tm.age != null && (
                              <Chip size="small" variant="outlined" label={`${tm.age} años`} />
                            )}
                          </Stack>
                        </Box>
                        <Stack direction="row" spacing={0.25}>
                          <IconButton size="small" onClick={() => openEditTeamDialog(tm)}>
                            <Iconify icon="eva:edit-fill" />
                          </IconButton>
                          <IconButton size="small" color="error" onClick={() => setDeleteTarget(tm)}>
                            <Iconify icon="eva:trash-2-fill" />
                          </IconButton>
                        </Stack>
                      </Stack>
                    </DeskCard>
                  ))}
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  Sin miembros en el grupo.
                </Typography>
              )}
            </Box>
          </Stack>
        </Box>
      </Drawer>

      <Dialog open={teamDialogOpen} onClose={closeTeamDialog} fullWidth maxWidth="xs">
        <DialogTitle>{editingMember ? 'Editar miembro' : 'Agregar miembro'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Nombre"
              value={teamForm.firstName}
              onChange={(e) => setTeamForm((prev) => ({ ...prev, firstName: e.target.value }))}
              fullWidth
              required
            />
            <TextField
              label="Apellido"
              value={teamForm.lastName}
              onChange={(e) => setTeamForm((prev) => ({ ...prev, lastName: e.target.value }))}
              fullWidth
              required
            />
            <TextField
              select
              label="Nivel de ski (1-5)"
              value={teamForm.skiLevel}
              onChange={(e) => setTeamForm((prev) => ({ ...prev, skiLevel: e.target.value }))}
              fullWidth
            >
              {[1, 2, 3, 4, 5].map((level) => (
                <MenuItem key={level} value={String(level)}>
                  {level}
                </MenuItem>
              ))}
            </TextField>
            <Stack direction="row" spacing={1.5}>
              <TextField
                label="Altura (cm)"
                type="number"
                value={teamForm.heightCm}
                onChange={(e) => setTeamForm((prev) => ({ ...prev, heightCm: e.target.value }))}
                fullWidth
                inputProps={{ min: 1 }}
              />
              <TextField
                label="Peso (kg)"
                type="number"
                value={teamForm.weightKg}
                onChange={(e) => setTeamForm((prev) => ({ ...prev, weightKg: e.target.value }))}
                fullWidth
                inputProps={{ min: 1 }}
              />
            </Stack>
            <Stack direction="row" spacing={1.5}>
              <TextField
                label="Pie (cm)"
                type="number"
                value={teamForm.footLengthCm}
                onChange={(e) => setTeamForm((prev) => ({ ...prev, footLengthCm: e.target.value }))}
                fullWidth
                inputProps={{ min: 1, step: 0.5 }}
              />
              <TextField
                label="Edad"
                type="number"
                value={teamForm.age}
                onChange={(e) => setTeamForm((prev) => ({ ...prev, age: e.target.value }))}
                fullWidth
                inputProps={{ min: 1 }}
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeTeamDialog} disabled={savingTeam}>
            Cancelar
          </Button>
          <LoadingButton variant="contained" loading={savingTeam} onClick={handleSaveTeamMember}>
            Guardar
          </LoadingButton>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onClose={() => !deletingTeam && setDeleteTarget(null)}>
        <DialogTitle>Eliminar miembro</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            ¿Eliminar a{' '}
            <strong>
              {deleteTarget?.firstName} {deleteTarget?.lastName}
            </strong>{' '}
            del grupo?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)} disabled={deletingTeam}>
            Cancelar
          </Button>
          <LoadingButton
            color="error"
            variant="contained"
            loading={deletingTeam}
            onClick={handleConfirmDelete}
          >
            Eliminar
          </LoadingButton>
        </DialogActions>
      </Dialog>
    </>
  );
}
