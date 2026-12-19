import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Button,
  Card,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Snackbar,
  Stack,
} from '@mui/material';
import Page from '../../components/Page';
import HeaderBreadcrumbs from '../../components/HeaderBreadcrumbs';
import { PATH_DASHBOARD } from '../../routes/paths';
import useSettings from '../../hooks/useSettings';
import TeacherLevelHourRatesBar from '../../sections/@dashboard/admin/financial/TeacherLevelHourRatesBar';
import TeacherPayBandsEditor from '../../sections/@dashboard/admin/financial/TeacherPayBandsEditor';
import {
  clearTeacherPayRatesError,
  fetchTeacherPayBands,
  fetchTeacherPayRates,
  saveTeacherPayBands,
  saveTeacherPayRates,
} from '../../redux/slices/teacherPayRates';
import {
  apiRatesFromLevelPrices,
  buildDefaultLevelHourPrices,
  DEFAULT_TEACHER_PAY_ASSOCIATION,
  levelPricesFromApiRates,
  TEACHER_PAY_ASSOCIATIONS,
} from '../../utils/teacherHourPricePresets';
import {
  apiBandsFromDrafts,
  bandDraftsFromApi,
  formatPayBandLabel,
} from '../../utils/teacherPayBands';

/** Must match `ALL_RESORTS` in snowmatch-api `src/lib/resorts.ts` (admin subset). */
const RESORT_OPTIONS = [
  { value: 'CERRO_CATEDRAL', label: 'Cerro Catedral' },
  { value: 'CERRO_BAYO', label: 'Cerro Bayo' },
  { value: 'CHAPELCO', label: 'Chapelco' },
  { value: 'LAGO_HERMOSO', label: 'Lago Hermoso' },
  { value: 'CERRO_CASTOR', label: 'Cerro Castor' },
  { value: 'LAS_LEÑAS', label: 'Las Leñas' },
  { value: 'EL_COLORADO', label: 'El Colorado' },
  { value: 'LA_PARVA', label: 'La Parva' },
  { value: 'VALLE_NEVADO', label: 'Valle Nevado' },
  { value: 'ZERMATT', label: 'Zermatt' },
  { value: 'GRANDVALIRA', label: 'Grandvalira' },
  { value: 'SOLDEU', label: 'Soldeu' },
  { value: 'TARTER', label: 'El Tarter' },
  { value: 'CANILLO', label: 'Canillo' },
  { value: 'ASPEN', label: 'Aspen' },
  { value: 'VAIL', label: 'Vail' },
  { value: 'OTHER', label: 'Other' },
];

export default function AdminTeacherPayRates() {
  const { themeStretch } = useSettings();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const {
    isLoading,
    isSaving,
    isBandsLoading,
    isBandsSaving,
    error,
    rates,
    hourBands,
    yearBands,
  } = useSelector((state) => state.teacherPayRates);

  const [resort, setResort] = useState('CERRO_CATEDRAL');
  const [association, setAssociation] = useState(DEFAULT_TEACHER_PAY_ASSOCIATION);
  const [hourBandId, setHourBandId] = useState('');
  const [yearBandId, setYearBandId] = useState('');
  const [hourBandDrafts, setHourBandDrafts] = useState(() => bandDraftsFromApi([]));
  const [yearBandDrafts, setYearBandDrafts] = useState(() => bandDraftsFromApi([]));
  const [levelPrices, setLevelPrices] = useState(() => buildDefaultLevelHourPrices());
  const [snack, setSnack] = useState({ open: false, severity: 'success', message: '' });

  useEffect(() => {
    dispatch(fetchTeacherPayBands({ resort }));
  }, [dispatch, resort]);

  useEffect(() => {
    setHourBandDrafts(bandDraftsFromApi(hourBands));
    setYearBandDrafts(bandDraftsFromApi(yearBands));
    if (hourBands.length && !hourBands.some((band) => String(band.id) === String(hourBandId))) {
      setHourBandId(String(hourBands[0].id));
    }
    if (yearBands.length && !yearBands.some((band) => String(band.id) === String(yearBandId))) {
      setYearBandId(String(yearBands[0].id));
    }
  }, [hourBands, yearBands, hourBandId, yearBandId]);

  useEffect(() => {
    if (!hourBandId || !yearBandId) return;
    dispatch(fetchTeacherPayRates({ resort, association, hourBandId, yearBandId }));
  }, [dispatch, resort, association, hourBandId, yearBandId]);

  useEffect(() => {
    setLevelPrices(levelPricesFromApiRates(rates));
  }, [rates]);

  const hourBandOptions = useMemo(() => hourBands || [], [hourBands]);
  const yearBandOptions = useMemo(() => yearBands || [], [yearBands]);
  const loading = isLoading || isBandsLoading;

  const handleLevelPriceChange = (levelKey, field, value) => {
    setLevelPrices((prev) => ({
      ...prev,
      [levelKey]: {
        ...prev[levelKey],
        [field]: value,
      },
    }));
  };

  const handleSaveBands = async () => {
    try {
      await dispatch(
        saveTeacherPayBands({
          resort,
          hourBands: apiBandsFromDrafts(hourBandDrafts),
          yearBands: apiBandsFromDrafts(yearBandDrafts),
        })
      ).unwrap();
      setSnack({
        open: true,
        severity: 'success',
        message: t('adminTeacherPayRates.bandsSaveSuccess'),
      });
    } catch (err) {
      setSnack({
        open: true,
        severity: 'error',
        message: typeof err === 'string' ? err : t('adminTeacherPayRates.bandsSaveError'),
      });
    }
  };

  const handleSave = async () => {
    const payloadRates = apiRatesFromLevelPrices(levelPrices);
    if (payloadRates.some((r) => !Number.isFinite(r.amount) || r.amount < 0)) {
      setSnack({
        open: true,
        severity: 'error',
        message: t('adminTeacherPayRates.invalidAmounts'),
      });
      return;
    }
    try {
      await dispatch(
        saveTeacherPayRates({
          resort,
          association,
          rates: payloadRates,
          hourBandId,
          yearBandId,
        })
      ).unwrap();
      setSnack({
        open: true,
        severity: 'success',
        message: t('adminTeacherPayRates.saveSuccess'),
      });
    } catch (err) {
      setSnack({
        open: true,
        severity: 'error',
        message: typeof err === 'string' ? err : t('adminTeacherPayRates.saveError'),
      });
    }
  };

  return (
    <Page title={t('adminTeacherPayRates.pageTitle')}>
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading={t('adminTeacherPayRates.heading')}
          links={[
            { name: t('adminTeacherPayRates.dashboard'), href: PATH_DASHBOARD.root },
            { name: t('adminTeacherPayRates.admin'), href: PATH_DASHBOARD.admin.root },
            { name: t('adminTeacherPayRates.heading') },
          ]}
        />

        <Stack spacing={3}>
          <Card sx={{ p: 3 }}>
            <Stack spacing={3}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <FormControl size="small" sx={{ maxWidth: 320, minWidth: 220 }}>
                  <InputLabel id="teacher-pay-rates-resort-label">
                    {t('adminTeacherPayRates.resort')}
                  </InputLabel>
                  <Select
                    labelId="teacher-pay-rates-resort-label"
                    label={t('adminTeacherPayRates.resort')}
                    value={resort}
                    onChange={(e) => {
                      setResort(e.target.value);
                      setHourBandId('');
                      setYearBandId('');
                    }}
                  >
                    {RESORT_OPTIONS.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Stack>

              {isBandsLoading ? (
                <Stack spacing={1.5}>
                  <Skeleton variant="text" width={220} height={32} />
                  <Skeleton variant="rounded" height={56} />
                  <Skeleton variant="rounded" height={56} />
                </Stack>
              ) : (
                <>
                  <TeacherPayBandsEditor
                    title={t('adminTeacherPayRates.hourBandsTitle')}
                    hint={t('adminTeacherPayRates.hourBandsHint')}
                    bands={hourBandDrafts}
                    minLabel={t('adminTeacherPayRates.minHours')}
                    maxLabel={t('adminTeacherPayRates.maxHours')}
                    addLabel={t('adminTeacherPayRates.addHourBand')}
                    kind="hours"
                    onChange={setHourBandDrafts}
                  />
                  <TeacherPayBandsEditor
                    title={t('adminTeacherPayRates.yearBandsTitle')}
                    hint={t('adminTeacherPayRates.yearBandsHint')}
                    bands={yearBandDrafts}
                    minLabel={t('adminTeacherPayRates.minYears')}
                    maxLabel={t('adminTeacherPayRates.maxYears')}
                    addLabel={t('adminTeacherPayRates.addYearBand')}
                    kind="years"
                    onChange={setYearBandDrafts}
                  />
                  <Stack direction="row" spacing={2} justifyContent="flex-end">
                    <Button
                      variant="outlined"
                      onClick={handleSaveBands}
                      disabled={isBandsSaving || isBandsLoading}
                    >
                      {isBandsSaving
                        ? t('adminTeacherPayRates.saving')
                        : t('adminTeacherPayRates.saveBands')}
                    </Button>
                  </Stack>
                </>
              )}
            </Stack>
          </Card>

          <Card sx={{ p: 3 }}>
            <Stack spacing={3}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <FormControl size="small" sx={{ maxWidth: 320, minWidth: 220 }}>
                  <InputLabel id="teacher-pay-rates-association-label">
                    {t('adminTeacherPayRates.association')}
                  </InputLabel>
                  <Select
                    labelId="teacher-pay-rates-association-label"
                    label={t('adminTeacherPayRates.association')}
                    value={association}
                    onChange={(e) => setAssociation(e.target.value)}
                  >
                    {TEACHER_PAY_ASSOCIATIONS.map((option) => (
                      <MenuItem key={option} value={option}>
                        {option}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl size="small" sx={{ maxWidth: 320, minWidth: 220 }}>
                  <InputLabel id="teacher-pay-rates-hour-band-label">
                    {t('adminTeacherPayRates.hourBand')}
                  </InputLabel>
                  <Select
                    labelId="teacher-pay-rates-hour-band-label"
                    label={t('adminTeacherPayRates.hourBand')}
                    value={hourBandId}
                    onChange={(e) => setHourBandId(e.target.value)}
                  >
                    {hourBandOptions.map((band) => (
                      <MenuItem key={band.id} value={String(band.id)}>
                        {formatPayBandLabel(band, t('adminTeacherPayRates.hoursUnit'))}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl size="small" sx={{ maxWidth: 320, minWidth: 220 }}>
                  <InputLabel id="teacher-pay-rates-year-band-label">
                    {t('adminTeacherPayRates.yearBand')}
                  </InputLabel>
                  <Select
                    labelId="teacher-pay-rates-year-band-label"
                    label={t('adminTeacherPayRates.yearBand')}
                    value={yearBandId}
                    onChange={(e) => setYearBandId(e.target.value)}
                  >
                    {yearBandOptions.map((band) => (
                      <MenuItem key={band.id} value={String(band.id)}>
                        {formatPayBandLabel(band, t('adminTeacherPayRates.yearsUnit'))}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Stack>

              {loading ? (
                <Stack spacing={1.5}>
                  <Skeleton variant="text" width={280} height={32} />
                  <Skeleton variant="text" width="90%" />
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <Stack key={i} direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                      <Skeleton variant="rounded" width={56} height={40} />
                      <Skeleton variant="rounded" width={200} height={40} />
                      <Skeleton variant="rounded" width={200} height={40} />
                    </Stack>
                  ))}
                </Stack>
              ) : (
                <TeacherLevelHourRatesBar
                  levelPrices={levelPrices}
                  onLevelPriceChange={handleLevelPriceChange}
                />
              )}

              <Stack direction="row" spacing={2} justifyContent="flex-end">
                <Button
                  variant="contained"
                  onClick={handleSave}
                  disabled={loading || isSaving || !hourBandId || !yearBandId}
                >
                  {isSaving
                    ? t('adminTeacherPayRates.saving')
                    : t('adminTeacherPayRates.save')}
                </Button>
              </Stack>
            </Stack>
          </Card>
        </Stack>

        <Snackbar
          open={Boolean(error)}
          autoHideDuration={6000}
          onClose={() => dispatch(clearTeacherPayRatesError())}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            severity="error"
            onClose={() => dispatch(clearTeacherPayRatesError())}
            sx={{ width: '100%' }}
          >
            {error || t('adminTeacherPayRates.loadError')}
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
