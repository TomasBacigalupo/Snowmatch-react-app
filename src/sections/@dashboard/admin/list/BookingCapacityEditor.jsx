import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, CircularProgress, IconButton, Stack, Typography } from '@mui/material';
import Iconify from '../../../../components/Iconify';
import {
  canDecrementHeadcount,
  canSaveHeadcount,
  headcountTotal,
  parseHeadcountValue,
  sanitizeHeadcountInput,
} from 'src/utils/adminBookingParticipants';

function HeadcountStepper({
  label,
  value,
  onChange,
  onIncrement,
  onDecrement,
  decrementDisabled,
  incrementAria,
  decrementAria,
  onBlur,
}) {
  return (
    <Stack spacing={0.5} sx={{ minWidth: 140 }}>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
        {label}
      </Typography>
      <Stack
        direction="row"
        alignItems="center"
        sx={{
          height: 40,
          px: 0.25,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1,
          bgcolor: 'background.paper',
        }}
      >
        <IconButton
          size="small"
          onClick={onDecrement}
          disabled={decrementDisabled}
          aria-label={decrementAria}
        >
          <Iconify icon="eva:minus-fill" width={16} height={16} />
        </IconButton>
        <Box
          component="input"
          value={value}
          onChange={(event) => onChange(sanitizeHeadcountInput(event.target.value))}
          onBlur={onBlur}
          inputMode="numeric"
          aria-label={label}
          sx={{
            width: 44,
            border: 0,
            outline: 0,
            bgcolor: 'transparent',
            textAlign: 'center',
            fontWeight: 700,
            fontSize: 16,
            lineHeight: 1.2,
            color: 'text.primary',
            p: 0,
          }}
        />
        <IconButton size="small" onClick={onIncrement} aria-label={incrementAria}>
          <Iconify icon="eva:plus-fill" width={16} height={16} />
        </IconButton>
      </Stack>
    </Stack>
  );
}

HeadcountStepper.propTypes = {
  label: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func,
  onIncrement: PropTypes.func,
  onDecrement: PropTypes.func,
  decrementDisabled: PropTypes.bool,
  incrementAria: PropTypes.string,
  decrementAria: PropTypes.string,
  onBlur: PropTypes.func,
};

BookingCapacityEditor.propTypes = {
  adults: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  childrenCount: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  namedCount: PropTypes.number,
  saving: PropTypes.bool,
  onSave: PropTypes.func,
};

export default function BookingCapacityEditor({
  adults,
  childrenCount,
  namedCount = 0,
  saving = false,
  onSave,
}) {
  const { t } = useTranslation();
  const [draftAdults, setDraftAdults] = useState(String(parseHeadcountValue(adults)));
  const [draftChildren, setDraftChildren] = useState(String(parseHeadcountValue(childrenCount)));

  useEffect(() => {
    setDraftAdults(String(parseHeadcountValue(adults)));
    setDraftChildren(String(parseHeadcountValue(childrenCount)));
  }, [adults, childrenCount]);

  const draftAdultsValue = parseHeadcountValue(draftAdults);
  const draftChildrenValue = parseHeadcountValue(draftChildren);
  const draftTotal = headcountTotal(draftAdults, draftChildren);
  const booking = { adults, children: childrenCount };
  const canSave = canSaveHeadcount({
    adults: draftAdults,
    children: draftChildren,
    namedCount,
    booking,
    saving,
  });
  const belowNamed = draftTotal < namedCount;

  const handleSave = () => {
    if (!canSave) return;
    onSave(draftAdultsValue, draftChildrenValue);
  };

  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: 1.5,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
      }}
    >
      <Stack spacing={1.5}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600, lineHeight: 1.2 }}
            >
              {t('adminBookings.table.capacity')}
            </Typography>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mt: 0.25 }}>
              {t('adminBookings.card.adultsChildren', {
                adults: draftAdultsValue,
                children: draftChildrenValue,
              })}
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
            {t('adminBookings.drawer.namedOfHeadcount', {
              named: namedCount,
              total: draftTotal,
              defaultValue: '{{named}} de {{total}} con datos',
            })}
          </Typography>
        </Stack>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'stretch', sm: 'flex-end' }}
          flexWrap="wrap"
          useFlexGap
        >
          <HeadcountStepper
            label={t('adminBookings.card.adults', { defaultValue: 'Adultos' })}
            value={draftAdults}
            onChange={setDraftAdults}
            onBlur={() => {
              if (draftAdults === '') setDraftAdults('0');
            }}
            onDecrement={() => setDraftAdults(String(Math.max(0, draftAdultsValue - 1)))}
            onIncrement={() => setDraftAdults(String(draftAdultsValue + 1))}
            decrementDisabled={
              !canDecrementHeadcount(draftAdults, draftChildren, namedCount, 'adults')
            }
            decrementAria={t('adminBookings.drawer.decreaseAdults', {
              defaultValue: 'Restar adulto',
            })}
            incrementAria={t('adminBookings.drawer.increaseAdults', {
              defaultValue: 'Sumar adulto',
            })}
          />
          <HeadcountStepper
            label={t('adminBookings.card.children', { defaultValue: 'Niños' })}
            value={draftChildren}
            onChange={setDraftChildren}
            onBlur={() => {
              if (draftChildren === '') setDraftChildren('0');
            }}
            onDecrement={() => setDraftChildren(String(Math.max(0, draftChildrenValue - 1)))}
            onIncrement={() => setDraftChildren(String(draftChildrenValue + 1))}
            decrementDisabled={
              !canDecrementHeadcount(draftAdults, draftChildren, namedCount, 'children')
            }
            decrementAria={t('adminBookings.drawer.decreaseChildren', {
              defaultValue: 'Restar niño',
            })}
            incrementAria={t('adminBookings.drawer.increaseChildren', {
              defaultValue: 'Sumar niño',
            })}
          />
          <Button
            size="small"
            variant={canSave ? 'contained' : 'outlined'}
            onClick={handleSave}
            disabled={!canSave}
            sx={{ height: 40, px: 2, alignSelf: { xs: 'stretch', sm: 'flex-end' } }}
          >
            {saving ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              t('adminBookings.drawer.save', { defaultValue: 'Guardar' })
            )}
          </Button>
        </Stack>
        {belowNamed && (
          <Typography variant="caption" color="error.main">
            {t('adminBookings.drawer.headcountBelowNamed', {
              named: namedCount,
              defaultValue: 'La capacidad no puede ser menor que los {{named}} alumnos con datos.',
            })}
          </Typography>
        )}
      </Stack>
    </Box>
  );
}
