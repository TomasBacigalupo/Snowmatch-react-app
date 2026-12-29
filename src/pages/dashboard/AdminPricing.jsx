import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { NumericFormat } from 'react-number-format';
import {
  Alert,
  Box,
  Button,
  Card,
  CardHeader,
  Container,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// hooks
import useSettings from '../../hooks/useSettings';
import useAuth from '../../hooks/useAuth';
// redux
import {
  clearSchoolLessonPricesError,
  fetchSchoolLessonPrice,
  saveSchoolLessonPrice,
} from '../../redux/slices/schoolLessonPrices';
// utils
import {
  ADMIN_BOOKING_RESORT_OPTIONS,
  formatAdminBookingResortLabel,
} from '../../utils/adminBookingResortOptions';
import {
  buildLessonPriceDraft,
  buildLessonPricePayload,
  emptySchoolLessonPrice,
  SCHOOL_LESSON_PRICE_CURRENCIES,
  validateLessonPriceDraft,
} from '../../utils/schoolLessonPrices';
// components
import Page from '../../components/Page';
import Iconify from '../../components/Iconify';
import HeaderBreadcrumbs from '../../components/HeaderBreadcrumbs';

// ----------------------------------------------------------------------

const PRICE_FIELDS = [
  {
    key: 'price2h',
    labelKey: 'price2h',
    defaultLabel: '2 horas',
    helperKey: 'price2hHelper',
    defaultHelper: 'MORNING 2 HS / AFTERNOON 2 HS',
  },
  {
    key: 'priceHalfDay',
    labelKey: 'priceHalfDay',
    defaultLabel: 'Media jornada (3 h)',
    helperKey: 'priceHalfDayHelper',
    defaultHelper: 'MORNING / AFTERNOON',
  },
  {
    key: 'priceFullDay',
    labelKey: 'priceFullDay',
    defaultLabel: 'Día completo (6 h)',
    helperKey: 'priceFullDayHelper',
    defaultHelper: 'ALL DAY',
  },
];

export default function AdminPricing() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { themeStretch } = useSettings();
  const { isResortAdmin, user } = useAuth();
  const lockedResort = isResortAdmin ? user?.managedResort || null : null;

  const {
    isLoading,
    isSaving,
    error,
    byResort,
  } = useSelector((state) => state.schoolLessonPrices);

  const resortOptions = useMemo(() => {
    const base = ADMIN_BOOKING_RESORT_OPTIONS.filter((option) => Boolean(option.value));
    if (!lockedResort) return base;
    if (base.some((option) => option.value === lockedResort)) {
      return base.filter((option) => option.value === lockedResort);
    }
    return [
      {
        value: lockedResort,
        label: formatAdminBookingResortLabel(lockedResort, t),
      },
    ];
  }, [lockedResort, t]);

  const [resort, setResort] = useState(() => lockedResort || 'CERRO_CATEDRAL');
  const row = byResort?.[resort] || null;
  const [draft, setDraft] = useState(() =>
    buildLessonPriceDraft(emptySchoolLessonPrice(lockedResort || 'CERRO_CATEDRAL'))
  );
  const [snack, setSnack] = useState({ open: false, severity: 'success', message: '' });

  useEffect(() => {
    if (lockedResort && resort !== lockedResort) {
      setResort(lockedResort);
    }
  }, [lockedResort, resort]);

  useEffect(() => {
    if (!resort) return;
    dispatch(fetchSchoolLessonPrice({ resort }));
  }, [dispatch, resort]);

  useEffect(() => {
    setDraft(buildLessonPriceDraft(row || emptySchoolLessonPrice(resort)));
  }, [row, resort]);

  const pageTitle = t('adminSchoolLessonPrices.pageTitle', {
    defaultValue: 'Precios de clases particulares',
  });

  const handleDraftChange = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    const validation = validateLessonPriceDraft(draft);
    if (!validation.ok) {
      setSnack({
        open: true,
        severity: 'error',
        message: t('adminSchoolLessonPrices.invalidAmounts', {
          defaultValue: 'Revisá que todos los montos sean números válidos (≥ 0).',
        }),
      });
      return;
    }

    try {
      await dispatch(
        saveSchoolLessonPrice(buildLessonPricePayload(resort, draft))
      ).unwrap();
      setSnack({
        open: true,
        severity: 'success',
        message: t('adminSchoolLessonPrices.saveSuccess', {
          defaultValue: 'Precios guardados.',
        }),
      });
    } catch (err) {
      setSnack({
        open: true,
        severity: 'error',
        message:
          typeof err === 'string' && err
            ? err
            : t('adminSchoolLessonPrices.saveError', {
                defaultValue: 'No se pudieron guardar los precios.',
              }),
      });
    }
  };

  const loading = isLoading && !row;

  return (
    <Page title={pageTitle}>
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading={pageTitle}
          links={[
            { name: t('menu.dashboard', { defaultValue: 'Dashboard' }), href: PATH_DASHBOARD.root },
            { name: t('menu.admin', { defaultValue: 'Admin' }), href: PATH_DASHBOARD.admin.root },
            { name: pageTitle },
          ]}
        />

        <Alert severity="info" icon={<Iconify icon="eva:info-fill" />} sx={{ mb: 3 }}>
          {t('adminSchoolLessonPrices.info', {
            defaultValue:
              'Configurá el precio total fijo de las clases particulares por centro de ski y moneda. Al crear una reserva, el precio se completa automáticamente según el horario elegido y la moneda del centro, pero sigue siendo editable.',
          })}
        </Alert>

        <Card>
          <CardHeader
            title={t('adminSchoolLessonPrices.heading', {
              defaultValue: 'Catálogo de clases particulares',
            })}
            subheader={t('adminSchoolLessonPrices.subheader', {
              defaultValue:
                'Precios totales fijos por duración. Los campos vacíos no autocompletan precio.',
            })}
            avatar={<Iconify icon="mdi:ski" width={28} height={28} />}
          />
          <Box sx={{ p: 3, pt: 1 }}>
            <Stack spacing={3}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <FormControl size="small" sx={{ maxWidth: 320, minWidth: 220 }}>
                  <InputLabel id="school-lesson-prices-resort-label">
                    {t('adminSchoolLessonPrices.resort', { defaultValue: 'Centro de ski' })}
                  </InputLabel>
                  <Select
                    labelId="school-lesson-prices-resort-label"
                    id="school-lesson-prices-resort"
                    label={t('adminSchoolLessonPrices.resort', { defaultValue: 'Centro de ski' })}
                    value={resort}
                    onChange={(e) => setResort(e.target.value)}
                    disabled={Boolean(lockedResort)}
                  >
                    {resortOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl size="small" sx={{ maxWidth: 200, minWidth: 160 }}>
                  <InputLabel id="school-lesson-prices-currency-label">
                    {t('adminSchoolLessonPrices.currency', { defaultValue: 'Moneda' })}
                  </InputLabel>
                  <Select
                    labelId="school-lesson-prices-currency-label"
                    id="school-lesson-prices-currency"
                    label={t('adminSchoolLessonPrices.currency', { defaultValue: 'Moneda' })}
                    value={draft.currency}
                    onChange={(e) => handleDraftChange('currency', e.target.value)}
                    disabled={loading}
                  >
                    {SCHOOL_LESSON_PRICE_CURRENCIES.map((currency) => (
                      <MenuItem key={currency} value={currency}>
                        {currency}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Stack>

              {loading ? (
                <Stack spacing={2}>
                  {[0, 1, 2].map((i) => (
                    <Skeleton key={i} variant="rounded" height={56} />
                  ))}
                </Stack>
              ) : (
                <>
                  <Grid container spacing={2}>
                    {PRICE_FIELDS.map((field) => (
                      <Grid item xs={12} md={4} key={field.key}>
                        <NumericFormat
                          fullWidth
                          customInput={TextField}
                          label={t(`adminSchoolLessonPrices.${field.labelKey}`, {
                            defaultValue: field.defaultLabel,
                          })}
                          helperText={t(`adminSchoolLessonPrices.${field.helperKey}`, {
                            defaultValue: field.defaultHelper,
                          })}
                          value={draft[field.key]}
                          onValueChange={(values) => handleDraftChange(field.key, values.value)}
                          thousandSeparator=","
                          decimalSeparator="."
                          decimalScale={2}
                          fixedDecimalScale
                          allowNegative={false}
                          disabled={isSaving}
                        />
                      </Grid>
                    ))}
                  </Grid>

                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {t('adminSchoolLessonPrices.currencyHint', {
                      defaultValue:
                        'La moneda del centro se usa como moneda sugerida al crear una reserva.',
                    })}
                  </Typography>

                  <Stack direction="row" spacing={2} justifyContent="flex-end">
                    <Button
                      variant="contained"
                      onClick={handleSave}
                      disabled={loading || isSaving}
                    >
                      {isSaving
                        ? t('adminSchoolLessonPrices.saving', { defaultValue: 'Guardando…' })
                        : t('adminSchoolLessonPrices.save', { defaultValue: 'Guardar' })}
                    </Button>
                  </Stack>
                </>
              )}
            </Stack>
          </Box>
        </Card>

        <Snackbar
          open={Boolean(error)}
          autoHideDuration={6000}
          onClose={() => dispatch(clearSchoolLessonPricesError())}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            severity="error"
            onClose={() => dispatch(clearSchoolLessonPricesError())}
            sx={{ width: '100%' }}
          >
            {error ||
              t('adminSchoolLessonPrices.loadError', {
                defaultValue: 'No se pudieron cargar los precios.',
              })}
          </Alert>
        </Snackbar>

        <Snackbar
          open={snack.open}
          autoHideDuration={4000}
          onClose={() => setSnack((s) => ({ ...s, open: false }))}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            severity={snack.severity}
            onClose={() => setSnack((s) => ({ ...s, open: false }))}
            sx={{ width: '100%' }}
          >
            {snack.message}
          </Alert>
        </Snackbar>
      </Container>
    </Page>
  );
}
