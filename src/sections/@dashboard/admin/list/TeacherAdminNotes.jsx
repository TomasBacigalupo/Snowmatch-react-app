import PropTypes from 'prop-types';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  IconButton,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import Iconify from 'src/components/Iconify';
import { fDateTime } from 'src/utils/formatTime';
import {
  canDeleteTeacherNote,
  canEditTeacherNote,
  createTeacherAdminNote,
  deleteTeacherAdminNote,
  fetchTeacherAdminNotes,
  teacherNoteAuthorName,
  updateTeacherAdminNote,
} from 'src/utils/adminTeacherNotes';

const MAX_NOTE_LENGTH = 2000;

TeacherAdminNotes.propTypes = {
  teacherId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  currentUserId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  currentUserRole: PropTypes.string,
};

export default function TeacherAdminNotes({ teacherId, currentUserId, currentUserRole }) {
  const { t } = useTranslation();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState('');
  const [busyNoteId, setBusyNoteId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setDraft('');
    setSaveError('');
    setEditingId(null);
    setEditDraft('');

    if (!teacherId) {
      setNotes([]);
      setLoading(false);
      setError(false);
      return undefined;
    }

    setLoading(true);
    setError(false);
    fetchTeacherAdminNotes(teacherId)
      .then((rows) => {
        if (!cancelled) setNotes(rows);
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) {
          setNotes([]);
          setError(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [teacherId]);

  const trimmedDraft = draft.trim();
  const canSubmit = Boolean(trimmedDraft) && trimmedDraft.length <= MAX_NOTE_LENGTH && !saving;

  const roleLabel = useMemo(
    () => ({
      ADMIN: t('adminTeacherNotes.roles.admin'),
      SCHOOL_ADMIN: t('adminTeacherNotes.roles.schoolAdmin'),
    }),
    [t]
  );

  const handleCreate = async (event) => {
    event.preventDefault();
    if (!canSubmit) return;
    setSaving(true);
    setSaveError('');
    try {
      const created = await createTeacherAdminNote(teacherId, trimmedDraft);
      setNotes((prev) => [created, ...prev]);
      setDraft('');
    } catch (err) {
      console.error(err);
      setSaveError(t('adminTeacherNotes.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const handleStartEdit = (note) => {
    setEditingId(note.id);
    setEditDraft(note.body || '');
    setSaveError('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditDraft('');
  };

  const handleSaveEdit = async (note) => {
    const body = editDraft.trim();
    if (!body) return;
    setBusyNoteId(note.id);
    setSaveError('');
    try {
      const updated = await updateTeacherAdminNote(teacherId, note.id, body);
      setNotes((prev) => prev.map((row) => (row.id === note.id ? updated : row)));
      setEditingId(null);
      setEditDraft('');
    } catch (err) {
      console.error(err);
      setSaveError(t('adminTeacherNotes.saveError'));
    } finally {
      setBusyNoteId(null);
    }
  };

  const handleDelete = async (note) => {
    setBusyNoteId(note.id);
    setSaveError('');
    try {
      await deleteTeacherAdminNote(teacherId, note.id);
      setNotes((prev) => prev.filter((row) => row.id !== note.id));
      if (editingId === note.id) handleCancelEdit();
    } catch (err) {
      console.error(err);
      setSaveError(t('adminTeacherNotes.deleteError'));
    } finally {
      setBusyNoteId(null);
    }
  };

  return (
    <Box>
      <Typography variant="subtitle2" gutterBottom>
        {t('adminTeacherNotes.title')}
      </Typography>
      <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1.5 }}>
        {t('adminTeacherNotes.privateHint')}
      </Typography>

      {loading && (
        <Stack spacing={1} sx={{ mb: 2 }}>
          <Skeleton variant="rounded" height={72} />
          <Skeleton variant="rounded" height={72} />
        </Stack>
      )}

      {!loading && error && (
        <Typography variant="body2" color="error" sx={{ mb: 2 }}>
          {t('adminTeacherNotes.loadError')}
        </Typography>
      )}

      {!loading && !error && !notes.length && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {t('adminTeacherNotes.empty')}
        </Typography>
      )}

      {!loading && !error && notes.length > 0 && (
        <Stack spacing={1.5} sx={{ mb: 2 }}>
          {notes.map((note) => {
            const isEditing = editingId === note.id;
            const canEdit = canEditTeacherNote(note, currentUserId);
            const canDelete = canDeleteTeacherNote(note, {
              userId: currentUserId,
              role: currentUserRole,
            });
            return (
              <Box
                key={note.id}
                sx={{
                  p: 1.5,
                  borderRadius: 1,
                  border: (theme) => `1px solid ${theme.palette.divider}`,
                }}
              >
                <Stack direction="row" justifyContent="space-between" spacing={1} alignItems="flex-start">
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle2" noWrap>
                      {teacherNoteAuthorName(note)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {roleLabel[note?.createdBy?.role] || note?.createdBy?.role || '—'}
                      {' · '}
                      {note.createdAt ? fDateTime(note.createdAt) : '—'}
                      {note.updatedAt && note.updatedAt !== note.createdAt
                        ? ` · ${t('adminTeacherNotes.updatedAt', { date: fDateTime(note.updatedAt) })}`
                        : ''}
                    </Typography>
                  </Box>
                  {(canEdit || canDelete) && !isEditing && (
                    <Stack direction="row" spacing={0.25}>
                      {canEdit && (
                        <IconButton size="small" onClick={() => handleStartEdit(note)} aria-label={t('adminTeacherNotes.edit')}>
                          <Iconify icon="eva:edit-fill" width={18} height={18} />
                        </IconButton>
                      )}
                      {canDelete && (
                        <IconButton
                          size="small"
                          color="error"
                          disabled={busyNoteId === note.id}
                          onClick={() => handleDelete(note)}
                          aria-label={t('adminTeacherNotes.delete')}
                        >
                          <Iconify icon="eva:trash-2-outline" width={18} height={18} />
                        </IconButton>
                      )}
                    </Stack>
                  )}
                </Stack>

                {isEditing ? (
                  <Stack spacing={1} sx={{ mt: 1 }}>
                    <TextField
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      multiline
                      minRows={2}
                      fullWidth
                      inputProps={{ maxLength: MAX_NOTE_LENGTH }}
                    />
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Button size="small" onClick={handleCancelEdit}>
                        {t('adminTeacherNotes.cancel')}
                      </Button>
                      <LoadingButton
                        size="small"
                        variant="contained"
                        loading={busyNoteId === note.id}
                        disabled={!editDraft.trim()}
                        onClick={() => handleSaveEdit(note)}
                      >
                        {t('adminTeacherNotes.save')}
                      </LoadingButton>
                    </Stack>
                  </Stack>
                ) : (
                  <Typography variant="body2" sx={{ mt: 1, whiteSpace: 'pre-wrap' }}>
                    {note.body}
                  </Typography>
                )}
              </Box>
            );
          })}
        </Stack>
      )}

      <Box component="form" onSubmit={handleCreate}>
        <TextField
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t('adminTeacherNotes.placeholder')}
          multiline
          minRows={2}
          fullWidth
          inputProps={{ maxLength: MAX_NOTE_LENGTH }}
        />
        {saveError && (
          <Typography variant="body2" color="error" sx={{ mt: 1 }}>
            {saveError}
          </Typography>
        )}
        <LoadingButton
          type="submit"
          variant="contained"
          size="small"
          loading={saving}
          disabled={!canSubmit}
          sx={{ mt: 1 }}
        >
          {t('adminTeacherNotes.add')}
        </LoadingButton>
      </Box>
    </Box>
  );
}
