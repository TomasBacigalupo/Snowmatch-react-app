import PropTypes from 'prop-types';
import { useCallback, useEffect, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  FormControlLabel,
  Skeleton,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { useSnackbar } from 'notistack';
import { useTranslation } from 'react-i18next';
import axios from 'src/utils/axios';
import {
  BLOCK_REASONS,
  blockLimitErrorMessage,
  currentMonthKey,
  emptyLimitForm,
  formatAllowance,
  memberLimitsToPayload,
} from 'src/utils/blockLimits';

TeacherBlockLimits.propTypes = {
  teacherId: PropTypes.number,
  businessId: PropTypes.number,
  schoolAdmin: PropTypes.bool,
};

export default function TeacherBlockLimits({ teacherId, businessId, schoolAdmin = false }) {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reasons, setReasons] = useState(null);
  const [form, setForm] = useState(emptyLimitForm);
  const [useSchool, setUseSchool] = useState({});

  const url = schoolAdmin
    ? `/api/business/members/${teacherId}/block-limits`
    : `/api/admin/business/${businessId}/members/${teacherId}/block-limits`;

  const load = useCallback(async () => {
    if (!teacherId || (!schoolAdmin && !businessId)) return;
    setLoading(true);
    try {
      const response = await axios.get(url, { params: { month: currentMonthKey() } });
      const next = response.data?.reasons || {};
      setReasons(next);
      const nextForm = emptyLimitForm();
      const nextUseSchool = {};
      BLOCK_REASONS.forEach((reason) => {
        const row = next[reason];
        nextUseSchool[reason] = !row?.custom;
        nextForm[reason] = row?.custom && row.customLimit != null ? String(row.customLimit) : '';
      });
      setForm(nextForm);
      setUseSchool(nextUseSchool);
    } catch (error) {
      setReasons(null);
    } finally {
      setLoading(false);
    }
  }, [businessId, schoolAdmin, teacherId, url]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async () => {
    const payload = memberLimitsToPayload(form, useSchool);
    if (!payload.ok) {
      enqueueSnackbar(t('blockLimits.invalidLimit'), { variant: 'error' });
      return;
    }
    setSaving(true);
    try {
      const response = await axios.put(url, { limits: payload.limits });
      setReasons(response.data?.reasons || null);
      enqueueSnackbar(t('blockLimits.memberSaved'));
    } catch (error) {
      enqueueSnackbar(blockLimitErrorMessage(error, t), { variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (!teacherId || (!schoolAdmin && !businessId)) return null;
  if (!loading && !reasons) return null;

  return (
    <Box>
      <Typography variant="subtitle2" gutterBottom>
        {t('blockLimits.memberTitle')}
      </Typography>
      {loading ? (
        <Stack spacing={1}>
          <Skeleton variant="text" width="70%" />
          <Skeleton variant="rounded" height={40} />
          <Skeleton variant="rounded" height={40} />
        </Stack>
      ) : (
        <Stack spacing={1.5}>
          {reasons?.SICK?.overLimit ? (
            <Chip size="small" color="warning" label={t('blockLimits.overSickLimit')} sx={{ alignSelf: 'flex-start' }} />
          ) : null}
          {BLOCK_REASONS.map((reason) => (
            <Box key={reason}>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                {t(`blockLimits.reasons.${reason}`)} · {formatAllowance(reasons?.[reason], t)}
              </Typography>
              <FormControlLabel
                control={
                  <Switch
                    size="small"
                    checked={Boolean(useSchool[reason])}
                    onChange={(event) =>
                      setUseSchool((prev) => ({ ...prev, [reason]: event.target.checked }))
                    }
                  />
                }
                label={t('blockLimits.useSchoolLimit')}
              />
              {!useSchool[reason] ? (
                <TextField
                  size="small"
                  type="number"
                  fullWidth
                  label={t('blockLimits.customLimit')}
                  value={form[reason]}
                  onChange={(event) => setForm((prev) => ({ ...prev, [reason]: event.target.value }))}
                  inputProps={{ min: 0, step: 1 }}
                />
              ) : null}
            </Box>
          ))}
          <Stack direction="row" justifyContent="flex-end">
            <LoadingButton size="small" variant="contained" loading={saving} onClick={handleSave}>
              {t('blockLimits.save')}
            </LoadingButton>
          </Stack>
          <Button size="small" onClick={load} disabled={saving}>
            {t('blockLimits.reload')}
          </Button>
        </Stack>
      )}
    </Box>
  );
}
