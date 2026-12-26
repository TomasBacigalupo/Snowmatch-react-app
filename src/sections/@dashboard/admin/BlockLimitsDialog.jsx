import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { useSnackbar } from 'notistack';
import { useTranslation } from 'react-i18next';
import axios from '../../../utils/axios';
import { DialogAnimate } from '../../../components/animate';
import {
  BLOCK_REASONS,
  blockLimitErrorMessage,
  emptyLimitForm,
  limitsFromApi,
  limitsToPayload,
} from '../../../utils/blockLimits';

BlockLimitsDialog.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  businessId: PropTypes.number,
  schoolAdmin: PropTypes.bool,
  onSaved: PropTypes.func,
};

export default function BlockLimitsDialog({ open, onClose, businessId, schoolAdmin = false, onSaved }) {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const [form, setForm] = useState(emptyLimitForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const base = schoolAdmin ? '/api/business/block-limits' : `/api/admin/business/${businessId}/block-limits`;

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;
    setLoading(true);
    axios
      .get(base)
      .then((response) => {
        if (!cancelled) setForm(limitsFromApi(response.data?.limits));
      })
      .catch((error) => {
        if (!cancelled) enqueueSnackbar(blockLimitErrorMessage(error, t), { variant: 'error' });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, base, enqueueSnackbar, t]);

  const handleSave = async () => {
    const payload = limitsToPayload(form);
    if (!payload.ok) {
      enqueueSnackbar(t('blockLimits.invalidLimit'), { variant: 'error' });
      return;
    }
    setSaving(true);
    try {
      await axios.put(base, { limits: payload.limits });
      enqueueSnackbar(t('blockLimits.saved'));
      onSaved?.();
      onClose?.();
    } catch (error) {
      enqueueSnackbar(blockLimitErrorMessage(error, t), { variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DialogAnimate open={open} onClose={onClose}>
      <DialogTitle>{t('blockLimits.schoolTitle')}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {t('blockLimits.schoolHelp')}
        </Typography>
        <Stack spacing={1.5}>
          {BLOCK_REASONS.map((reason) => (
            <TextField
              key={reason}
              size="small"
              type="number"
              label={t(`blockLimits.reasons.${reason}`)}
              value={form[reason]}
              disabled={loading || saving}
              onChange={(event) => setForm((prev) => ({ ...prev, [reason]: event.target.value }))}
              helperText={
                reason === 'SICK' ? t('blockLimits.sickUnit') : t('blockLimits.halfDayUnit')
              }
              inputProps={{ min: 0, step: 1 }}
            />
          ))}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={saving}>
          {t('blockLimits.cancel')}
        </Button>
        <LoadingButton variant="contained" onClick={handleSave} loading={saving} disabled={loading}>
          {t('blockLimits.save')}
        </LoadingButton>
      </DialogActions>
    </DialogAnimate>
  );
}
