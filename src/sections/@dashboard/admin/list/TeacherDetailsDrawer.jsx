import PropTypes from 'prop-types';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Drawer,
  Box,
  Typography,
  Divider,
  Stack,
  Avatar,
  IconButton,
  Chip,
  TextField,
  Button,
  Autocomplete,
  Paper,
  Tooltip,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Iconify from 'src/components/Iconify';
import { LoadingButton } from '@mui/lab';
import { useDispatch } from 'src/redux/store';
import { editTeacher, getTeachers } from 'src/redux/slices/admin';
import axios from 'src/utils/axios';
import useAuth from 'src/hooks/useAuth';
import TeacherCertificatesList from './TeacherCertificatesList';
import InstructorCertificateDetailsDrawer from './InstructorCertificateDetailsDrawer';
import TeacherAdminNotes from './TeacherAdminNotes';
import { fetchTeacherCertificates, teacherIdOf } from 'src/utils/adminTeacherCertificates';
import { canManageTeacherNotes } from 'src/utils/adminTeacherNotes';
import { formatAdminBookingResortLabel } from 'src/utils/adminBookingResortOptions';
import TeacherResortYearsFields from './TeacherResortYearsFields';
import { resortYearsFromMap, resortYearsMap } from 'src/utils/teacherPayBands';
import TeacherBlockLimits from './TeacherBlockLimits';
import { DEFAULT_SCHOOL_BUSINESS_ID } from 'src/utils/blockLimits';

const PANEL_WIDTH = 440;
const INLINE_PANEL_MAX_HEIGHT = 'calc(100vh - 104px)';
const INLINE_PANEL_GAP = 16;
const INLINE_PANEL_MIN_HEIGHT = 240;

export function teacherDrawerVisibleMaxHeight(
  viewportHeight,
  panelTop,
  gap = INLINE_PANEL_GAP,
  minHeight = INLINE_PANEL_MIN_HEIGHT
) {
  const available = Math.round(Number(viewportHeight) - Number(panelTop) - gap);
  if (!Number.isFinite(available)) return minHeight;
  return Math.max(minHeight, available);
}

const SCROLL_BODY_SX = {
  p: 3,
  flex: '1 1 auto',
  minHeight: 0,
  overflowX: 'hidden',
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  WebkitOverflowScrolling: 'touch',
};

const PANEL_SHELL_SX = {
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  minHeight: 0,
};

TeacherDetailsDrawer.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  teacher: PropTypes.object,
  variant: PropTypes.oneOf(['overlay', 'inline']),
  onWapp: PropTypes.func,
  onEvents: PropTypes.func,
  onDecline: PropTypes.func,
  onConfirm: PropTypes.func,
  confirmLabel: PropTypes.string,
  declineLabel: PropTypes.string,
  confirmIcon: PropTypes.string,
  businessId: PropTypes.number,
};

export default function TeacherDetailsDrawer({
  open,
  onClose,
  teacher,
  variant = 'overlay',
  onWapp,
  onEvents,
  onDecline,
  onConfirm,
  confirmLabel,
  declineLabel,
  confirmIcon,
  businessId,
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const dispatch = useDispatch();
  const { isAdmin, user } = useAuth();
  const isInline = variant === 'inline';
  const teacherId = teacherIdOf(teacher);
  const canSeeNotes = canManageTeacherNotes(user?.role);
  const currentUserId = user?.id ?? user?.userId;
  const panelRef = useRef(null);
  const [inlineMaxHeight, setInlineMaxHeight] = useState(INLINE_PANEL_MAX_HEIGHT);

  const [certificates, setCertificates] = useState([]);
  const [certificatesLoading, setCertificatesLoading] = useState(false);
  const [certificatesError, setCertificatesError] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState(null);

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const formatLabel = (val) => {
    if (!val) return '';
    try {
      return String(val).replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
    } catch (e) {
      return val;
    }
  };
  const [form, setForm] = useState({
    name: '',
    lastname: '',
    email: '',
    cellphone: '',
    countryCode: '',
    role: '',
    level: '',
    priority: 0,
    sports: [],
    languages: [],
    resorts: [],
    resortsEnum: [],
    resortYears: {},
  });

  const [resortOptions, setResortOptions] = useState([]);
  const [resortsLoading, setResortsLoading] = useState(false);
  const sportsOptions = ['SKI', 'SNOWBOARD'];
  const languageOptions = ['Español', 'English', 'Portugues', 'Italiano'];

  useEffect(() => {
    if (teacher) {
      setForm({
        name: teacher.name || '',
        lastname: teacher.lastname || '',
        email: teacher.email || '',
        cellphone: teacher.cellphone || '',
        countryCode: teacher.countryCode || '',
        role: teacher.role || '',
        level: teacher.level ?? '',
        priority: teacher.priority ?? 0,
        sports: teacher.sports || [],
        languages: teacher.languages || teacher.speaks || [],
        resorts: (teacher.resortsEnum || teacher.resorts || [])?.map((r) => r?.value || r?.name || r) || [],
        resortsEnum: (teacher.resortsEnum || teacher.resorts || [])?.map((r) => r?.value || r?.name || r) || [],
        resortYears: resortYearsMap(teacher.resortYears),
      });
      setImageFile(null);
      setImagePreview('');
      setError('');
      setSaving(false);
      setIsEditing(false);
    }
  }, [teacher]);

  useEffect(() => {
    let cancelled = false;
    setSelectedCertificate(null);

    if (!open || !teacherId || !isAdmin) {
      setCertificates([]);
      setCertificatesLoading(false);
      setCertificatesError(false);
      return undefined;
    }

    setCertificatesLoading(true);
    setCertificatesError(false);
    fetchTeacherCertificates(teacherId)
      .then((rows) => {
        if (!cancelled) setCertificates(rows);
      })
      .catch((error) => {
        console.error(error);
        if (!cancelled) {
          setCertificates([]);
          setCertificatesError(true);
        }
      })
      .finally(() => {
        if (!cancelled) setCertificatesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, teacherId, isAdmin]);

  useLayoutEffect(() => {
    if (!isInline || !open) return undefined;

    const updateInlineMaxHeight = () => {
      const node = panelRef.current;
      if (!node || typeof window === 'undefined') return;
      const top = node.getBoundingClientRect().top;
      setInlineMaxHeight(`${teacherDrawerVisibleMaxHeight(window.innerHeight, top)}px`);
    };

    updateInlineMaxHeight();
    const frame = window.requestAnimationFrame(updateInlineMaxHeight);
    window.addEventListener('resize', updateInlineMaxHeight);
    window.addEventListener('scroll', updateInlineMaxHeight, { passive: true, capture: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', updateInlineMaxHeight);
      window.removeEventListener('scroll', updateInlineMaxHeight, { capture: true });
    };
  }, [isInline, open, teacherId]);

  useEffect(() => {
    const fetchResorts = async () => {
      try {
        setResortsLoading(true);
        const resp = await axios.get('/api/enums/resorts');
        const options = Array.isArray(resp.data)
          ? resp.data.map((r) => (typeof r === 'string' ? r : r.value || r.name)).filter(Boolean)
          : [];
        setResortOptions(options);
      } catch (e) {
        setResortOptions(
          (teacher?.resortsEnum || teacher?.resorts || [])?.map((r) => r?.value || r?.name || r) || []
        );
      } finally {
        setResortsLoading(false);
      }
    };
    fetchResorts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview('');
  };

  const handleSave = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    setSaving(true);
    setError('');
    try {
      let imageUrl = teacher?.imageLink;

      if (imageFile) {
        try {
          const userId = teacher?.userId ?? teacher?.id;
          const presignedResponse = await axios.get(`/api/admin/profile-image/presigned-url/${userId}`);
          const presignedUrl = presignedResponse.data.presignedUrl;

          if (typeof presignedUrl !== 'string' || !presignedUrl.startsWith('http')) {
            throw new Error('Invalid presigned URL received from server');
          }

          const uploadResponse = await fetch(presignedUrl, {
            method: 'PUT',
            headers: {
              'Content-Type': imageFile.type,
            },
            body: imageFile,
          });

          if (!uploadResponse.ok) {
            const errorText = await uploadResponse.text();
            throw new Error(`Failed to upload image to S3: ${uploadResponse.status} - ${errorText}`);
          }

          imageUrl = uploadResponse.url.split('?')[0];
        } catch (uploadError) {
          console.error('Error uploading image:', uploadError);
          setError(t('adminReview.drawer.uploadImageError', { message: uploadError.message }));
          setSaving(false);
          return;
        }
      }

      const payload = {
        userId: teacher?.userId ?? teacher?.id,
        name: form.name?.trim?.() ?? form.name,
        lastname: form.lastname?.trim?.() ?? form.lastname,
        email: form.email?.trim?.() ?? form.email,
        cellphone: form.cellphone?.trim?.() ?? form.cellphone,
        countryCode: form.countryCode?.trim?.() ?? form.countryCode,
        role: form.role,
        level: form.level,
        priority: Number(form.priority) || 0,
        sports: form.sports || [],
        languages: form.languages || [],
        resorts: (form.resorts || [])
          .map((r) => (typeof r === 'string' ? r : r?.value || r?.name))
          .filter(Boolean),
        resortsEnum: (form.resortsEnum || [])
          .map((r) => (typeof r === 'string' ? r : r?.value || r?.name))
          .filter(Boolean),
        resortYears: resortYearsFromMap(form.resortYears, form.resortsEnum || form.resorts),
        imageS3: imageUrl,
        imageKey: imageUrl?.split('/').pop(),
      };

      await dispatch(editTeacher(payload));
      await dispatch(getTeachers(0));
      setIsEditing(false);
      onClose();
    } catch (e) {
      console.error('Error saving teacher:', e);
      setError(t('adminReview.drawer.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const isAuth = teacher?.authorized || teacher?.isAuthorized || teacher?.isauthorized;

  const renderContent = () => {
    if (!teacher) return null;

    return (
      <Box
        data-testid="teacher-details-scroll"
        sx={SCROLL_BODY_SX}
        onClick={(e) => e.stopPropagation()}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" spacing={2} alignItems="center" sx={{ minWidth: 0 }}>
            <Avatar src={teacher?.imageLink} alt={teacher?.name} sx={{ width: 48, height: 48 }} />
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6" noWrap>
                {`${teacher?.name || ''} ${teacher?.lastname || ''}`}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ID: {teacher?.id}
              </Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={0.5}>
            {isAdmin && (
              <IconButton onClick={() => setIsEditing((v) => !v)}>
                <Iconify icon={isEditing ? 'eva:edit-2-outline' : 'eva:edit-fill'} />
              </IconButton>
            )}
            <IconButton onClick={onClose}>
              <Iconify icon="eva:close-fill" />
            </IconButton>
          </Stack>
        </Stack>

        <Divider sx={{ my: 2 }} />

        {!isEditing && (
          <Stack spacing={2}>
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                {t('adminReview.drawer.status')}
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip
                  label={teacher?.state}
                  color={(teacher?.state === 'UNAVAILABLE' && 'error') || 'success'}
                  variant={theme.palette.mode === 'light' ? 'outlined' : 'filled'}
                  size="small"
                  sx={{ textTransform: 'capitalize' }}
                />
                <Chip
                  label={
                    isAuth
                      ? t('adminReview.drawer.authorizedYes')
                      : t('adminReview.drawer.authorizedNo')
                  }
                  color={isAuth ? 'success' : 'warning'}
                  variant="outlined"
                  size="small"
                />
                <Chip
                  label={t('adminReview.drawer.priority', { priority: teacher?.priority ?? 0 })}
                  variant="outlined"
                  size="small"
                />
                <Chip
                  label={t('adminReview.drawer.level', { level: teacher?.level ?? '-' })}
                  variant="outlined"
                  size="small"
                />
              </Stack>
            </Box>

            <Box>
              <Typography variant="subtitle2" gutterBottom>
                {t('adminReview.drawer.roleAndLevel')}
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip
                  label={t('adminReview.drawer.role', { role: teacher?.role ?? '-' })}
                  variant="outlined"
                  size="small"
                />
              </Stack>
            </Box>

            <Box>
              <Typography variant="subtitle2" gutterBottom>
                {t('adminReview.drawer.contact')}
              </Typography>
              <Stack spacing={0.5} sx={{ mb: 1.5 }}>
                {teacher?.email && (
                  <Typography variant="body2">
                    {t('adminReview.drawer.email', { email: teacher.email })}
                  </Typography>
                )}
                {teacher?.cellphone && (
                  <Typography variant="body2">
                    {t('adminReview.drawer.phone', { phone: teacher.cellphone })}
                  </Typography>
                )}
                {teacher?.countryCode && (
                  <Typography variant="body2">
                    {t('adminReview.drawer.countryCode', { code: teacher.countryCode })}
                  </Typography>
                )}
              </Stack>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Tooltip title={t('adminReview.menu.wapp')}>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Iconify icon="mdi:whatsapp" />}
                    onClick={() => {
                      if (onWapp) onWapp();
                      else {
                        window.open(
                          `https://wa.me/${teacher?.countryCode || ''}${teacher?.cellphone || ''}`,
                          '_blank'
                        );
                      }
                    }}
                  >
                    {t('adminReview.menu.wapp')}
                  </Button>
                </Tooltip>
                {onEvents && (
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Iconify icon="eva:calendar-fill" />}
                    onClick={onEvents}
                  >
                    {t('adminReview.menu.events')}
                  </Button>
                )}
                {onConfirm && (
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Iconify icon={confirmIcon || 'eva:edit-fill'} />}
                    onClick={onConfirm}
                  >
                    {confirmLabel || t('adminReview.menu.edit')}
                  </Button>
                )}
                {onDecline && (
                  <Button
                    size="small"
                    variant="outlined"
                    color="error"
                    startIcon={<Iconify icon="eva:trash-2-outline" />}
                    onClick={onDecline}
                  >
                    {declineLabel || t('adminReview.menu.decline')}
                  </Button>
                )}
              </Stack>
            </Box>

            <Box>
              <Typography variant="subtitle2" gutterBottom>
                {t('adminReview.drawer.resorts')}
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {(teacher?.resortsEnum || teacher?.resorts || [])?.map((r, idx) => (
                  <Chip
                    key={`resort-${idx}`}
                    label={formatLabel(r?.name || r)}
                    size="small"
                    sx={{ mb: 1 }}
                  />
                ))}
                {!((teacher?.resortsEnum || teacher?.resorts || []).length) && (
                  <Typography variant="body2" color="text.secondary">
                    -
                  </Typography>
                )}
              </Stack>
            </Box>

            <Box>
              <Typography variant="subtitle2" gutterBottom>
                {t('adminReview.drawer.resortYears')}
              </Typography>
              <TeacherResortYearsFields
                resorts={teacher?.resortsEnum || teacher?.resorts || []}
                yearsByResort={resortYearsMap(teacher?.resortYears)}
                readOnly
                t={t}
              />
            </Box>

            <Box>
              <Typography variant="subtitle2" gutterBottom>
                {t('adminReview.drawer.sports')}
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {(teacher?.sports || [])?.map((s, idx) => (
                  <Chip
                    key={`sport-${idx}`}
                    label={formatLabel(s)}
                    size="small"
                    sx={{ mb: 1 }}
                  />
                ))}
                {!((teacher?.sports || []).length) && (
                  <Typography variant="body2" color="text.secondary">
                    -
                  </Typography>
                )}
              </Stack>
            </Box>

            <Box>
              <Typography variant="subtitle2" gutterBottom>
                {t('adminReview.drawer.languages')}
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {(teacher?.languages || teacher?.speaks || [])?.map((l, idx) => (
                  <Chip
                    key={`lang-${idx}`}
                    label={formatLabel(l)}
                    size="small"
                    sx={{ mb: 1 }}
                  />
                ))}
                {!((teacher?.languages || teacher?.speaks || []).length) && (
                  <Typography variant="body2" color="text.secondary">
                    -
                  </Typography>
                )}
              </Stack>
            </Box>

            {isAdmin && (
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  {t('adminTeacherCertificates.title')}
                </Typography>
                <TeacherCertificatesList
                  certificates={certificates}
                  loading={certificatesLoading}
                  error={certificatesError}
                  onSelect={setSelectedCertificate}
                />
              </Box>
            )}

            {canSeeNotes && teacherId && (
              <TeacherAdminNotes
                teacherId={teacherId}
                currentUserId={currentUserId}
                currentUserRole={user?.role}
              />
            )}

            {canSeeNotes && teacherId && (
              <TeacherBlockLimits
                teacherId={Number(teacherId)}
                businessId={businessId || DEFAULT_SCHOOL_BUSINESS_ID}
                schoolAdmin={user?.role === 'SCHOOL_ADMIN'}
              />
            )}
          </Stack>
        )}

        {isEditing && (
          <Box component="form" onSubmit={handleSave} noValidate>
            <Stack spacing={2}>
              <Typography variant="subtitle2">{t('adminReview.drawer.editTeacherData')}</Typography>
              {error && (
                <Typography variant="body2" color="error">
                  {error}
                </Typography>
              )}

              <Box>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  {t('adminReview.drawer.profilePhoto')}
                </Typography>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar
                    src={imagePreview || teacher?.imageLink}
                    alt={teacher?.name}
                    sx={{ width: 80, height: 80 }}
                  />
                  <Stack spacing={1}>
                    <Button
                      type="button"
                      variant="outlined"
                      component="label"
                      size="small"
                      startIcon={<Iconify icon="eva:upload-fill" />}
                    >
                      {t('adminReview.drawer.changeImage')}
                      <input type="file" hidden accept="image/*" onChange={handleImageChange} />
                    </Button>
                    {imagePreview && (
                      <Button
                        type="button"
                        variant="text"
                        size="small"
                        color="error"
                        onClick={handleRemoveImage}
                        startIcon={<Iconify icon="eva:trash-2-outline" />}
                      >
                        {t('adminReview.drawer.removeImage')}
                      </Button>
                    )}
                  </Stack>
                </Stack>
              </Box>

              <TextField
                label={t('adminReview.drawer.firstName')}
                value={form.name}
                onChange={handleChange('name')}
                fullWidth
              />
              <TextField
                label={t('adminReview.drawer.lastName')}
                value={form.lastname}
                onChange={handleChange('lastname')}
                fullWidth
              />
              <TextField
                label={t('adminReview.drawer.emailField')}
                value={form.email}
                onChange={handleChange('email')}
                fullWidth
              />
              <TextField
                label={t('adminReview.drawer.phoneField')}
                value={form.cellphone}
                onChange={handleChange('cellphone')}
                fullWidth
              />
              <TextField
                label={t('adminReview.drawer.countryCodeField')}
                value={form.countryCode}
                onChange={handleChange('countryCode')}
                fullWidth
              />
              <TextField
                label={t('adminReview.drawer.roleField')}
                value={form.role}
                onChange={handleChange('role')}
                fullWidth
              />
              <TextField
                label={t('adminReview.drawer.levelField')}
                value={form.level}
                onChange={handleChange('level')}
                fullWidth
              />
              <TextField
                label={t('adminReview.drawer.priorityField')}
                type="number"
                value={form.priority}
                onChange={handleChange('priority')}
                fullWidth
              />
              <Autocomplete
                multiple
                options={sportsOptions}
                value={form.sports}
                onChange={(_, newValue) => setForm((prev) => ({ ...prev, sports: newValue }))}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip variant="filled" size="small" label={option} {...getTagProps({ index })} />
                  ))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={t('adminReview.drawer.sports')}
                    placeholder={t('adminReview.drawer.sportsPlaceholder')}
                  />
                )}
              />
              <Autocomplete
                multiple
                options={languageOptions}
                value={form.languages}
                onChange={(_, newValue) => setForm((prev) => ({ ...prev, languages: newValue }))}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip variant="filled" size="small" label={option} {...getTagProps({ index })} />
                  ))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={t('adminReview.drawer.languages')}
                    placeholder={t('adminReview.drawer.languagesPlaceholder')}
                  />
                )}
              />
              <Autocomplete
                multiple
                freeSolo
                options={resortOptions}
                loading={resortsLoading}
                value={form.resorts}
                onChange={(_, newValue) => setForm((prev) => ({ ...prev, resorts: newValue }))}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      variant="filled"
                      size="small"
                      label={formatLabel(option)}
                      {...getTagProps({ index })}
                    />
                  ))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={t('adminReview.drawer.resorts')}
                    placeholder={t('adminReview.drawer.resortsPlaceholder')}
                  />
                )}
              />
              <Autocomplete
                multiple
                freeSolo
                options={resortOptions}
                loading={resortsLoading}
                value={form.resortsEnum}
                onChange={(_, newValue) => setForm((prev) => ({ ...prev, resortsEnum: newValue }))}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      variant="filled"
                      size="small"
                      label={formatLabel(option)}
                      {...getTagProps({ index })}
                    />
                  ))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={t('adminReview.drawer.resortsEnum')}
                    placeholder={t('adminReview.drawer.resortsEnumPlaceholder')}
                  />
                )}
              />
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  {t('adminReview.drawer.resortYears')}
                </Typography>
                <TeacherResortYearsFields
                  resorts={form.resortsEnum || form.resorts}
                  yearsByResort={form.resortYears}
                  knownResorts={resortOptions}
                  t={t}
                  onChange={(resort, value) =>
                    setForm((prev) => ({
                      ...prev,
                      resortYears: { ...prev.resortYears, [resort]: value },
                    }))
                  }
                />
              </Box>
              <Stack direction="row" spacing={2} justifyContent="flex-end">
                <Button type="button" variant="outlined" onClick={() => setIsEditing(false)}>
                  {t('adminReview.drawer.cancel')}
                </Button>
                <LoadingButton type="submit" loading={saving} variant="contained">
                  {t('adminReview.drawer.save')}
                </LoadingButton>
              </Stack>
            </Stack>
          </Box>
        )}
      </Box>
    );
  };

  const certificateDrawer = (
    <InstructorCertificateDetailsDrawer
      open={Boolean(selectedCertificate)}
      onClose={() => setSelectedCertificate(null)}
      submission={selectedCertificate}
      resortLabel={
        selectedCertificate
          ? formatAdminBookingResortLabel(selectedCertificate?.requirement?.resort, t)
          : undefined
      }
    />
  );

  if (isInline) {
    return (
      <>
      <Paper
        ref={panelRef}
        elevation={0}
        data-testid="teacher-details-panel"
        sx={{
          ...PANEL_SHELL_SX,
          width: open ? PANEL_WIDTH : 0,
          minWidth: open ? PANEL_WIDTH : 0,
          maxWidth: open ? PANEL_WIDTH : 0,
          transition: theme.transitions.create(['width', 'min-width', 'max-width', 'opacity'], {
            duration: theme.transitions.duration.standard,
          }),
          opacity: open ? 1 : 0,
          alignSelf: 'flex-start',
          position: 'sticky',
          top: 88,
          maxHeight: inlineMaxHeight,
          border: open ? `1px solid ${theme.palette.divider}` : 'none',
          borderRadius: 2,
          bgcolor: 'background.paper',
          flexShrink: 0,
        }}
      >
        {open && teacher ? renderContent() : null}
      </Paper>
      {certificateDrawer}
      </>
    );
  }

  if (!teacher) return null;

  return (
    <>
    <Drawer
      open={open}
      onClose={onClose}
      anchor="right"
      PaperProps={{
        sx: {
          ...PANEL_SHELL_SX,
          paddingTop: 'env(safe-area-inset-top)',
          width: { xs: '100%', sm: 420, md: 520 },
          height: '100%',
          boxSizing: 'border-box',
        },
      }}
      BackdropProps={{
        onClick: onClose,
        sx: { backgroundColor: 'rgba(0, 0, 0, 0.5)' },
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {renderContent()}
    </Drawer>
    {certificateDrawer}
    </>
  );
}
