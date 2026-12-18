import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Box, Chip, Skeleton, Stack, Typography } from '@mui/material';
import {
  certificateStateColor,
  certificateStateKey,
  certificateTitle,
} from '../../../../utils/adminTeacherCertificates';
import { formatAdminBookingResortLabel } from '../../../../utils/adminBookingResortOptions';

TeacherCertificatesList.propTypes = {
  certificates: PropTypes.array,
  loading: PropTypes.bool,
  error: PropTypes.bool,
  compact: PropTypes.bool,
  onSelect: PropTypes.func,
};

export default function TeacherCertificatesList({
  certificates = [],
  loading = false,
  error = false,
  compact = false,
  onSelect,
}) {
  const { t } = useTranslation();

  if (loading) {
    return (
      <Stack spacing={1}>
        {Array.from({ length: compact ? 2 : 3 }).map((_, index) => (
          <Skeleton key={index} variant="rounded" height={compact ? 44 : 56} />
        ))}
      </Stack>
    );
  }

  if (error) {
    return (
      <Typography variant="body2" color="error">
        {t('adminTeacherCertificates.loadError')}
      </Typography>
    );
  }

  if (!certificates.length) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t('adminTeacherCertificates.empty')}
      </Typography>
    );
  }

  return (
    <Stack spacing={1}>
      {certificates.map((certificate) => {
        const stateKey = certificateStateKey(certificate.state);
        const resortLabel = formatAdminBookingResortLabel(certificate?.requirement?.resort, t);
        return (
          <Box
            key={certificate.id}
            onClick={onSelect ? () => onSelect(certificate) : undefined}
            sx={{
              px: 1.25,
              py: 1,
              borderRadius: 1,
              border: (theme) => `1px solid ${theme.palette.divider}`,
              cursor: onSelect ? 'pointer' : 'default',
              '&:hover': onSelect ? { bgcolor: 'action.hover' } : undefined,
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle2" noWrap>
                  {certificateTitle(certificate)}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap>
                  {resortLabel}
                </Typography>
              </Box>
              <Chip
                size="small"
                color={certificateStateColor(certificate.state)}
                label={t(`adminTeacherCertificates.states.${stateKey}`)}
                sx={{ flexShrink: 0 }}
              />
            </Stack>
          </Box>
        );
      })}
    </Stack>
  );
}
