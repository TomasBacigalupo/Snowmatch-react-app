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
  buildClientDrawerSections,
  clientDrawerDisplayName,
  formatDrawerDateTime,
  formatStudentGoalLabel,
  mergeClientDrawerProfile,
} from 'src/utils/adminClientDrawer';
import { formatStudentLevelLabel } from 'src/utils/studentLevel';
import {
  createUserTeamMember,
  deleteUserTeamMember,
  updateUserTeamMember,
} from 'src/redux/slices/admin';
import { useDispatch } from 'src/redux/store';

const EMPTY_TEAM_FORM = {
  firstName: '',
  lastName: '',
  skiLevel: '2',
  heightCm: '',
  weightKg: '',
  footLengthCm: '',
  age: '',
};

function DetailField({ label, value }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
        {value || '—'}
      </Typography>
    </Box>
  );
}

DetailField.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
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

  const display = useMemo(() => mergeClientDrawerProfile(client, profile), [client, profile]);
  const detailSections = useMemo(
    () => buildClientDrawerSections(display, translate),
    [display, translate]
  );
  const linkedClients = Array.isArray(display.linkedClients) ? display.linkedClients : [];
  const bookingIntents = Array.isArray(display.bookingIntents) ? display.bookingIntents : [];
  const notificationDevices = Array.isArray(display.notificationDevices)
    ? display.notificationDevices
    : [];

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

  const fullName = clientDrawerDisplayName(display);
  const levelLabel = formatStudentLevelLabel(display.studentLevel, translate);
  const goalLabel = formatStudentGoalLabel(display.studentGoal, translate);
  const emptyValue = '—';
  const t = (key, fallback) => {
    const translated = translate(key);
    return translated && translated !== key ? translated : fallback;
  };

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
            width: { xs: '100%', sm: 520, md: 640 },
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
              <Avatar
                src={display.imageLink || display.imageS3 || undefined}
                sx={{ width: 48, height: 48, bgcolor: 'primary.main', fontWeight: 700 }}
              >
                {getInitials(display.name, display.lastname)}
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="h6" noWrap>
                  {fullName}
                </Typography>
                <Typography variant="body2" color="text.secondary" noWrap>
                  {display.email || t('adminClients.drawer.noEmail', 'Sin email')}
                </Typography>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                  {levelLabel && (
                    <Chip size="small" variant="outlined" label={levelLabel} />
                  )}
                  {goalLabel && (
                    <Chip size="small" variant="outlined" label={goalLabel} />
                  )}
                  {display.contacted === true && (
                    <Chip
                      size="small"
                      color="success"
                      variant="outlined"
                      label={t('adminClients.table.contacted', 'Contactado')}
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
              <>
                {detailSections.map((section) => (
                  <DeskCard key={section.id}>
                    <Typography variant="subtitle2" sx={{ mb: 1.25 }}>
                      {section.title}
                    </Typography>
                    <Box
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                        gap: 1.25,
                      }}
                    >
                      {section.fields.map((field) => (
                        <DetailField key={field.id} label={field.label} value={field.value || emptyValue} />
                      ))}
                    </Box>
                    {section.id === 'contact' && (
                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1.5 }}>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<Iconify icon="mdi:whatsapp" />}
                          onClick={handleWhatsApp}
                          disabled={!display.cellphone}
                        >
                          WhatsApp
                        </Button>
                        <Tooltip title={t('adminClients.drawer.copyEmail', 'Copiar email')}>
                          <span>
                            <IconButton
                              size="small"
                              onClick={() =>
                                handleCopy(display.email, t('adminClients.drawer.emailCopied', 'Email copiado'))
                              }
                              disabled={!display.email}
                            >
                              <Iconify icon="eva:email-outline" />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title={t('adminClients.drawer.copyPhone', 'Copiar teléfono')}>
                          <span>
                            <IconButton
                              size="small"
                              onClick={() =>
                                handleCopy(
                                  `${display.countryCode || ''}${display.cellphone || ''}`,
                                  t('adminClients.drawer.phoneCopied', 'Teléfono copiado')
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
                              onClick={() =>
                                handleCopy(
                                  display.notificationToken,
                                  t('adminClients.drawer.tokenCopied', 'Token copiado')
                                )
                              }
                            >
                              {t('adminClients.drawer.copyToken', 'Copiar token')}
                            </Button>
                          </Tooltip>
                        )}
                      </Stack>
                    )}
                  </DeskCard>
                ))}

                {notificationDevices.length > 0 && (
                  <DeskCard>
                    <Typography variant="subtitle2" sx={{ mb: 1.25 }}>
                      {t('adminClients.drawer.devices', 'Dispositivos')} ({notificationDevices.length})
                    </Typography>
                    <Stack spacing={1}>
                      {notificationDevices.map((device) => (
                        <Box key={device.token}>
                          <Typography variant="body2">
                            {device.platform || t('adminClients.drawer.unknownPlatform', 'Sin plataforma')}
                            {device.createdAt ? ` · ${formatDrawerDateTime(device.createdAt)}` : ''}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {truncateToken(device.token)}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  </DeskCard>
                )}

                {linkedClients.length > 0 && (
                  <Box>
                    <Typography variant="subtitle1" sx={{ mb: 1.25, fontWeight: 700 }}>
                      {t('adminClients.drawer.linkedClients', 'Fichas de escuela')} ({linkedClients.length})
                    </Typography>
                    <Stack spacing={1.25}>
                      {linkedClients.map((linked) => (
                        <DeskCard key={linked.id}>
                          <Typography variant="subtitle2">
                            {`${linked.name || ''} ${linked.lastname || ''}`.trim() || `#${linked.id}`}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {[linked.email, linked.cellphone, linked.level].filter(Boolean).join(' · ') || emptyValue}
                          </Typography>
                          {linked.staysAt && (
                            <Typography variant="caption" color="text.secondary" display="block">
                              {t('adminClients.drawer.staysAt', 'Se hospeda')}: {linked.staysAt}
                            </Typography>
                          )}
                          {linked.notes && (
                            <Typography variant="body2" sx={{ mt: 0.75, whiteSpace: 'pre-wrap' }}>
                              {linked.notes}
                            </Typography>
                          )}
                          <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 0.75 }}>
                            {linked.hobbies && <Chip size="small" variant="outlined" label={linked.hobbies} />}
                            {linked.family && <Chip size="small" variant="outlined" label={linked.family} />}
                            {linked.work && <Chip size="small" variant="outlined" label={linked.work} />}
                            {linked.country && <Chip size="small" variant="outlined" label={linked.country} />}
                            {linked.isRenting === true && (
                              <Chip size="small" variant="outlined" label={t('adminClients.drawer.renting', 'Alquila equipo')} />
                            )}
                            {linked.isTipper === true && (
                              <Chip
                                size="small"
                                variant="outlined"
                                label={`${t('adminClients.drawer.tipper', 'Deja propina')}${
                                  linked.tip != null ? ` · ${linked.tip}` : ''
                                }`}
                              />
                            )}
                          </Stack>
                        </DeskCard>
                      ))}
                    </Stack>
                  </Box>
                )}

                {bookingIntents.length > 0 && (
                  <Box>
                    <Typography variant="subtitle1" sx={{ mb: 1.25, fontWeight: 700 }}>
                      {t('adminClients.drawer.intents', 'Pedidos')} ({bookingIntents.length})
                    </Typography>
                    <Stack spacing={1.25}>
                      {bookingIntents.map((intent) => (
                        <DeskCard key={intent.id}>
                          <Stack direction="row" justifyContent="space-between" spacing={1}>
                            <Typography variant="subtitle2">
                              {intent.title || `${t('adminClients.drawer.intent', 'Pedido')} #${intent.id}`}
                            </Typography>
                            {intent.state && <Chip size="small" variant="outlined" label={intent.state} />}
                          </Stack>
                          <Typography variant="caption" color="text.secondary">
                            {[
                              intent.createdAt ? formatDrawerDateTime(intent.createdAt) : '',
                              intent.resort ? formatAdminBookingResortLabel(intent.resort, translate) : '',
                              `#${intent.id}`,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </Typography>
                          {(intent.note || intent.userComment) && (
                            <Typography variant="body2" sx={{ mt: 0.75, whiteSpace: 'pre-wrap' }}>
                              {intent.note || intent.userComment}
                            </Typography>
                          )}
                        </DeskCard>
                      ))}
                    </Stack>
                  </Box>
                )}
              </>
            )}

            <Box>
              <Typography variant="subtitle1" sx={{ mb: 1.25, fontWeight: 700 }}>
                {t('adminClients.drawer.bookings', 'Reservas')} ({loadingBookings ? '…' : bookings.length})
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
                  {t('adminClients.drawer.noBookings', 'No hay reservas para este cliente.')}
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
                  {t('adminClients.drawer.group', 'Grupo')} ({loadingTeam ? '…' : teamMembers.length})
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Iconify icon="eva:plus-fill" />}
                  onClick={openCreateTeamDialog}
                >
                  {t('adminClients.drawer.addMember', 'Agregar')}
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
                  {t('adminClients.drawer.noGroup', 'Sin miembros en el grupo.')}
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
