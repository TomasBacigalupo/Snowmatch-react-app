import PropTypes from 'prop-types';
import { Button, IconButton, Stack, TextField, Typography } from '@mui/material';
import Iconify from '../../../../components/Iconify';
import { splitLastPayBand } from '../../../../utils/teacherPayBands';

TeacherPayBandsEditor.propTypes = {
  title: PropTypes.string.isRequired,
  hint: PropTypes.string,
  bands: PropTypes.array.isRequired,
  minLabel: PropTypes.string.isRequired,
  maxLabel: PropTypes.string.isRequired,
  addLabel: PropTypes.string.isRequired,
  kind: PropTypes.oneOf(['hours', 'years']),
  onChange: PropTypes.func.isRequired,
};

export default function TeacherPayBandsEditor({
  title,
  hint,
  bands,
  minLabel,
  maxLabel,
  addLabel,
  kind = 'hours',
  onChange,
}) {
  const updateBand = (index, field, value) => {
    onChange(bands.map((band, i) => (i === index ? { ...band, [field]: value } : band)));
  };

  const addBand = () => {
    onChange(splitLastPayBand(kind, bands));
  };

  const removeBand = (index) => {
    if (bands.length <= 1) return;
    const next = bands.filter((_, i) => i !== index);
    if (next.length) {
      next[next.length - 1] = { ...next[next.length - 1], max: '' };
    }
    onChange(next);
  };

  return (
    <Stack spacing={1.5}>
      <Typography variant="subtitle1">{title}</Typography>
      {hint ? (
        <Typography variant="body2" color="text.secondary">
          {hint}
        </Typography>
      ) : null}
      {bands.map((band, index) => (
        <Stack
          key={band.id || `band-${index}`}
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'stretch', sm: 'center' }}
        >
          <TextField
            size="small"
            type="number"
            label={minLabel}
            value={band.min}
            onChange={(e) => updateBand(index, 'min', e.target.value)}
            inputProps={{ min: 0 }}
            sx={{ minWidth: 140 }}
          />
          <TextField
            size="small"
            type="number"
            label={maxLabel}
            value={band.max}
            onChange={(e) => updateBand(index, 'max', e.target.value)}
            inputProps={{ min: 0 }}
            sx={{ minWidth: 140 }}
            disabled={index === bands.length - 1}
            helperText={index === bands.length - 1 ? maxLabel : undefined}
          />
          <IconButton
            aria-label="remove-band"
            onClick={() => removeBand(index)}
            disabled={bands.length <= 1}
          >
            <Iconify icon="eva:trash-2-outline" />
          </IconButton>
        </Stack>
      ))}
      <Button variant="outlined" onClick={addBand} sx={{ alignSelf: 'flex-start' }}>
        {addLabel}
      </Button>
    </Stack>
  );
}
