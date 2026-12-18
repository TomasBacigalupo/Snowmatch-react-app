import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import {
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  IconButton,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import Iconify from 'src/components/Iconify';
import { fetchInstructorCertificateFileUrl } from 'src/redux/slices/resortCertificates';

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

function isImageContentType(contentType) {
  if (!contentType) return false;
  return (
    contentType.startsWith('image/jpeg') ||
    contentType.startsWith('image/png') ||
    contentType.startsWith('image/webp')
  );
}

function isPdfContentType(contentType) {
  return Boolean(contentType && contentType.startsWith('application/pdf'));
}

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString();
}

function DetailField({ label, children }) {
  return (
    <Box>
      <Typography variant="subtitle2" color="text.secondary">
        {label}
      </Typography>
      {typeof children === 'string' || typeof children === 'number' ? (
        <Typography variant="body1">{children || '—'}</Typography>
      ) : (
        children
      )}
    </Box>
  );
}

DetailField.propTypes = {
  label: PropTypes.string.isRequired,
  children: PropTypes.node,
};

InstructorCertificateDetailsDrawer.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  submission: PropTypes.object,
  resortLabel: PropTypes.string,
  onVerify: PropTypes.func,
  onReject: PropTypes.func,
  reviewing: PropTypes.bool,
};

export default function InstructorCertificateDetailsDrawer({
  open,
  onClose,
  submission,
  resortLabel,
  onVerify,
  onReject,
  reviewing = false,
}) {
  const dispatch = useDispatch();
  const [fileUrl, setFileUrl] = useState(null);
  const [fileLoading, setFileLoading] = useState(false);
  const [fileError, setFileError] = useState('');

  useEffect(() => {
    if (!open || !submission?.id) {
      setFileUrl(null);
      setFileLoading(false);
      setFileError('');
      return undefined;
    }

    let cancelled = false;

    const loadFile = async () => {
      setFileLoading(true);
      setFileError('');
      setFileUrl(null);
      try {
        const data = await dispatch(fetchInstructorCertificateFileUrl(submission.id)).unwrap();
        if (cancelled) return;
        setFileUrl(data?.url || null);
        if (!data?.url) setFileError('No se pudo obtener el archivo');
      } catch (e) {
        if (!cancelled) setFileError(String(e));
      } finally {
        if (!cancelled) setFileLoading(false);
      }
    };

    loadFile();

    return () => {
      cancelled = true;
    };
  }, [dispatch, open, submission?.id]);

  const instructorName = submission
    ? [submission.instructor?.name, submission.instructor?.lastname].filter(Boolean).join(' ') ||
      '—'
    : '—';

  const contentType = submission?.contentType || '';
  const showImage = isImageContentType(contentType);
  const showPdf = isPdfContentType(contentType);

  const handleOpenFile = () => {
    if (fileUrl) {
      window.open(fileUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      anchor="right"
      PaperProps={{
        sx: {
          width: {
            xs: '100%',
            sm: 520,
            md: 600,
          },
        },
      }}
      BackdropProps={{
        onClick: onClose,
        sx: { backgroundColor: 'rgba(0, 0, 0, 0.5)' },
      }}
    >
      <Box sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="h5">Detalle del envío</Typography>
          <IconButton onClick={onClose}>
            <Iconify icon="eva:close-fill" />
          </IconButton>
        </Stack>

        <Divider sx={{ my: 2 }} />

        {!submission ? (
          <Typography color="text.secondary">Sin envío seleccionado</Typography>
        ) : (
          <Box sx={{ flex: 1, overflow: 'auto' }}>
            <Stack spacing={2.5}>
              <DetailField label="Instructor">{instructorName}</DetailField>

              <DetailField label="Email">{submission.instructor?.email || '—'}</DetailField>

              <DetailField label="Requisito">{submission.requirement?.name || '—'}</DetailField>

              <DetailField label="Resort">
                {resortLabel || submission.requirement?.resort || '—'}
              </DetailField>

              <DetailField label="Estado">
                <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                  <Chip
                    size="small"
                    label={stateLabel(submission.state)}
                    color={stateColor(submission.state)}
                    sx={{ width: 'fit-content' }}
                  />
                  {submission.state === 'REJECTED' && submission.rejectionReason ? (
                    <Typography variant="caption" color="error">
                      {submission.rejectionReason}
                    </Typography>
                  ) : null}
                </Stack>
              </DetailField>

              <DetailField label="Archivo">{submission.fileName || '—'}</DetailField>

              <DetailField label="Subido">{formatDate(submission.uploadedAt)}</DetailField>

              {submission.reviewedAt ? (
                <DetailField label="Revisado">{formatDate(submission.reviewedAt)}</DetailField>
              ) : null}

              <Box>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{ mb: 1 }}
                >
                  <Typography variant="subtitle2" color="text.secondary">
                    Vista previa
                  </Typography>
                  <Button
                    size="small"
                    disabled={!fileUrl || fileLoading}
                    onClick={handleOpenFile}
                    startIcon={<Iconify icon="eva:external-link-fill" />}
                  >
                    Abrir archivo
                  </Button>
                </Stack>

                {fileLoading ? (
                  <Skeleton variant="rounded" width="100%" height={320} />
                ) : fileError ? (
                  <Typography color="error" variant="body2">
                    {fileError}
                  </Typography>
                ) : fileUrl && showImage ? (
                  <Box
                    component="img"
                    src={fileUrl}
                    alt={submission.fileName || 'Certificado'}
                    sx={{
                      width: '100%',
                      maxHeight: 420,
                      objectFit: 'contain',
                      borderRadius: 1,
                      border: (theme) => `1px solid ${theme.palette.divider}`,
                      bgcolor: 'background.neutral',
                    }}
                  />
                ) : fileUrl && showPdf ? (
                  <Box
                    component="iframe"
                    src={fileUrl}
                    title={submission.fileName || 'Certificado PDF'}
                    sx={{
                      width: '100%',
                      height: 420,
                      border: (theme) => `1px solid ${theme.palette.divider}`,
                      borderRadius: 1,
                    }}
                  />
                ) : fileUrl ? (
                  <Typography variant="body2" color="text.secondary">
                    Vista previa no disponible para este tipo de archivo. Usá Abrir archivo.
                  </Typography>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Sin archivo
                  </Typography>
                )}
              </Box>
            </Stack>
          </Box>
        )}

        {submission && (onVerify || onReject) ? (
          <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ pt: 2, mt: 'auto' }}>
            {onReject && submission.state !== 'REJECTED' ? (
              <Button color="error" disabled={reviewing} onClick={() => onReject(submission)}>
                Rechazar
              </Button>
            ) : null}
            {onVerify && submission.state !== 'VERIFIED' ? (
              <Button
                color="success"
                variant="contained"
                disabled={reviewing}
                onClick={() => onVerify(submission)}
              >
                Verificar
              </Button>
            ) : null}
          </Stack>
        ) : null}
      </Box>
    </Drawer>
  );
}
