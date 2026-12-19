import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import {
  Avatar,
  Box,
  Button,
  Checkbox,
  Divider,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import {
  GROUP_LESSON_CURRENCY_OPTIONS,
  GROUP_LESSON_RESORT_OPTIONS,
} from '../../../../utils/groupLessonResortOptions';
import {
  emptyGroupLessonFaq,
  GROUP_LESSON_FAQ_LANGS,
} from '../../../../utils/adminGroupLessonResortForm';

AdminGroupLessonResortForm.propTypes = {
  form: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
  resortOptions: PropTypes.array,
  resortLocked: PropTypes.bool,
  imagePreviewUrl: PropTypes.string,
  onImageFileChange: PropTypes.func,
  onClearImage: PropTypes.func,
  faqTab: PropTypes.number,
  onFaqTabChange: PropTypes.func,
};

export default function AdminGroupLessonResortForm({
  form,
  onChange,
  resortOptions = GROUP_LESSON_RESORT_OPTIONS,
  resortLocked = false,
  imagePreviewUrl = '',
  onImageFileChange,
  onClearImage,
  faqTab = 0,
  onFaqTabChange,
}) {
  const { t } = useTranslation();

  const setField = (field, value) => {
    onChange({ ...form, [field]: value });
  };

  const updateFaqField = (langKey, index, field, value) => {
    const next = [...(form[langKey] || [])];
    next[index] = { ...next[index], [field]: value };
    setField(langKey, next);
  };

  const addFaq = (langKey) => {
    setField(langKey, [...(form[langKey] || []), emptyGroupLessonFaq()]);
  };

  const removeFaq = (langKey, index) => {
    setField(
      langKey,
      (form[langKey] || []).filter((_, i) => i !== index),
    );
  };

  return (
    <Stack spacing={2}>
      <FormControl fullWidth>
        <InputLabel id="gl-resort-label">{t('adminGroupLessonProduct.form.resort')}</InputLabel>
        <Select
          labelId="gl-resort-label"
          label={t('adminGroupLessonProduct.form.resort')}
          value={form.resort}
          onChange={(e) => setField('resort', e.target.value)}
          disabled={resortLocked}
        >
          {!resortLocked && (
            <MenuItem value="">
              <em>{t('adminGroupLessonProduct.form.resortPlaceholder')}</em>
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
        label={t('adminGroupLessonProduct.form.indexPosition')}
        type="number"
        fullWidth
        value={form.indexPosition}
        onChange={(e) => setField('indexPosition', e.target.value)}
        inputProps={{ min: 0, step: 1 }}
        helperText={t('adminGroupLessonProduct.form.indexPositionHelper')}
      />
      <TextField
        label={t('adminGroupLessonProduct.form.title')}
        fullWidth
        value={form.title}
        onChange={(e) => setField('title', e.target.value)}
        helperText={t('adminGroupLessonProduct.form.titleHelper')}
      />
      <TextField
        label={t('adminGroupLessonProduct.form.price')}
        type="number"
        fullWidth
        value={form.price}
        onChange={(e) => setField('price', e.target.value)}
        inputProps={{ min: 0, step: '0.01' }}
      />
      <FormControl fullWidth>
        <InputLabel id="gl-currency-label">{t('adminGroupLessonProduct.form.currency')}</InputLabel>
        <Select
          labelId="gl-currency-label"
          label={t('adminGroupLessonProduct.form.currency')}
          value={form.currency}
          onChange={(e) => setField('currency', e.target.value)}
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
          {t('adminGroupLessonProduct.form.image')}
        </Typography>
        <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
          {t('adminGroupLessonProduct.form.imageHelper')}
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
              onChange={onImageFileChange}
              disabled={!form.resort}
            />
            <Button variant="outlined" component="span" disabled={!form.resort}>
              {t('adminGroupLessonProduct.form.chooseImage')}
            </Button>
          </label>
          {(imagePreviewUrl || form.imageUrl) && (
            <Button color="inherit" size="small" onClick={onClearImage}>
              {t('adminGroupLessonProduct.form.clearImage')}
            </Button>
          )}
        </Stack>
        {!form.resort && (
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
            {t('adminGroupLessonProduct.form.imageNeedsResort')}
          </Typography>
        )}
      </Box>
      <TextField
        label={t('adminGroupLessonProduct.form.description')}
        fullWidth
        multiline
        minRows={3}
        value={form.description}
        onChange={(e) => setField('description', e.target.value)}
      />
      <FormControlLabel
        control={
          <Checkbox
            checked={Boolean(form.includesGear)}
            onChange={(e) => setField('includesGear', e.target.checked)}
          />
        }
        label={t('adminGroupLessonProduct.form.includesGear')}
      />
      <TextField
        label={t('adminGroupLessonProduct.form.skiLevel')}
        fullWidth
        value={form.skiLevel}
        onChange={(e) => setField('skiLevel', e.target.value)}
        placeholder={t('adminGroupLessonProduct.form.skiLevelPlaceholder')}
        inputProps={{ maxLength: 256 }}
      />
      <TextField
        label={t('adminGroupLessonProduct.form.minAge')}
        type="number"
        fullWidth
        value={form.minAge}
        onChange={(e) => setField('minAge', e.target.value)}
        inputProps={{ min: 0, max: 150, step: 1 }}
        helperText={t('adminGroupLessonProduct.form.minAgeHelper')}
      />
      <TextField
        label={t('adminGroupLessonProduct.form.minDays')}
        type="number"
        fullWidth
        value={form.minDays}
        onChange={(e) => setField('minDays', e.target.value)}
        inputProps={{ min: 1, max: 366, step: 1 }}
        helperText={t('adminGroupLessonProduct.form.minDaysHelper')}
      />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
          label={t('adminGroupLessonProduct.form.startTime')}
          type="time"
          fullWidth
          InputLabelProps={{ shrink: true }}
          value={form.startTime}
          onChange={(e) => setField('startTime', e.target.value)}
          inputProps={{ step: 300 }}
        />
        <TextField
          label={t('adminGroupLessonProduct.form.endTime')}
          type="time"
          fullWidth
          InputLabelProps={{ shrink: true }}
          value={form.endTime}
          onChange={(e) => setField('endTime', e.target.value)}
          inputProps={{ step: 300 }}
        />
      </Stack>
      <Divider />
      <Box>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          {t('adminGroupLessonProduct.form.faqs')}
        </Typography>
        <Tabs
          value={faqTab}
          onChange={(_, value) => onFaqTabChange?.(value)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
        >
          {GROUP_LESSON_FAQ_LANGS.map((lang) => (
            <Tab
              key={lang.key}
              label={`${lang.label} (${(form[lang.key] || []).length})`}
            />
          ))}
        </Tabs>
        {GROUP_LESSON_FAQ_LANGS.map((lang, tabIndex) => {
          if (faqTab !== tabIndex) return null;
          const faqs = form[lang.key] || [];
          return (
            <Stack key={lang.key} spacing={2}>
              {faqs.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                  {t('adminGroupLessonProduct.form.faqsEmpty', { lang: lang.label })}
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
                      label={t('adminGroupLessonProduct.form.faqQuestion')}
                      fullWidth
                      value={faq.question}
                      onChange={(e) => updateFaqField(lang.key, idx, 'question', e.target.value)}
                    />
                    <TextField
                      label={t('adminGroupLessonProduct.form.faqAnswer')}
                      fullWidth
                      multiline
                      minRows={2}
                      value={faq.answer}
                      onChange={(e) => updateFaqField(lang.key, idx, 'answer', e.target.value)}
                    />
                    <Box>
                      <Button size="small" color="error" onClick={() => removeFaq(lang.key, idx)}>
                        {t('adminGroupLessonProduct.form.faqRemove')}
                      </Button>
                    </Box>
                  </Stack>
                </Box>
              ))}
              <Button variant="outlined" size="small" onClick={() => addFaq(lang.key)}>
                {t('adminGroupLessonProduct.form.faqAdd', { lang: lang.label })}
              </Button>
            </Stack>
          );
        })}
      </Box>
    </Stack>
  );
}
