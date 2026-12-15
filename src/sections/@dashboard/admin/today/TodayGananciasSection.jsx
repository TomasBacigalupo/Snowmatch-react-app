import PropTypes from 'prop-types';
import { useMemo } from 'react';
import {
  Box,
  Card,
  LinearProgress,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Iconify from '../../../../components/Iconify';
import {
  consolidateGananciasInArs,
  consolidateTeacherGananciasInArs,
} from '../../../../utils/adminTodayBookings';
import { formatDeskMoney } from './todayDeskUtils';

TodayGananciasSection.propTypes = {
  loading: PropTypes.bool,
  gananciasByCurrency: PropTypes.array,
  teacherGanancias: PropTypes.object,
  usdToArsRate: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onUsdToArsRateChange: PropTypes.func,
  dayLabel: PropTypes.string,
  t: PropTypes.func.isRequired,
};

export default function TodayGananciasSection({
  loading,
  gananciasByCurrency,
  teacherGanancias,
  usdToArsRate,
  onUsdToArsRateChange,
  dayLabel,
  t,
}) {
  const theme = useTheme();
  const rows = useMemo(
    () =>
      gananciasByCurrency?.length
        ? gananciasByCurrency
        : [{ currency: 'ARS', dayGross: 0, dayTeacher: 0, dayTax: 0, net: 0 }],
    [gananciasByCurrency]
  );

  const hasUsd = rows.some((row) => row.currency === 'USD');
  const consolidatedArs = useMemo(
    () => consolidateGananciasInArs(rows, usdToArsRate),
    [rows, usdToArsRate]
  );

  const teacherBreakdown = useMemo(
    () => consolidateTeacherGananciasInArs(teacherGanancias?.byTeacher, usdToArsRate),
    [teacherGanancias, usdToArsRate]
  );

  const { byTeacher: teacherRows, totals: teacherTotals, maxEarnings } = teacherBreakdown;
  const marginPct =
    teacherTotals.payin > 0 ? (teacherTotals.earnings / teacherTotals.payin) * 100 : 0;

  const summaryCards = [
    {
      key: 'payin',
      label: t('adminToday.ganancias.totalPayin'),
      value: formatDeskMoney(teacherTotals.payin, 'ARS'),
      icon: 'eva:credit-card-fill',
      color: theme.palette.success.main,
    },
    {
      key: 'payout',
      label: t('adminToday.ganancias.totalPayout'),
      value: formatDeskMoney(teacherTotals.payout, 'ARS'),
      icon: 'eva:person-fill',
      color: theme.palette.error.main,
    },
    {
      key: 'earnings',
      label: t('adminToday.ganancias.grossProfit'),
      value: formatDeskMoney(teacherTotals.earnings, 'ARS'),
      icon: 'eva:trending-up-fill',
      color: theme.palette.info.main,
    },
    {
      key: 'margin',
      label: t('adminToday.ganancias.marginOnPayin'),
      value: `${marginPct.toLocaleString('es-AR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}%`,
      icon: 'eva:pie-chart-fill',
      color: theme.palette.secondary.main,
    },
  ];

  const renderAmountCell = (value, currency, emphasize = false) => {
    if (loading) return <Skeleton width={80} sx={{ ml: 'auto' }} />;
    const formatted = formatDeskMoney(value, currency);
    if (emphasize) {
      return (
        <Typography variant="subtitle2" color="success.main">
          {formatted}
        </Typography>
      );
    }
    return formatted;
  };

  const renderRow = (
    row,
    { emphasizeNet = false, boldLabel = false, label, formatCurrency = row.currency } = {}
  ) => (
    <TableRow key={label || row.currency}>
      <TableCell>
        <Typography variant="subtitle2" sx={{ fontWeight: boldLabel ? 700 : 500 }}>
          {label || row.currency}
        </Typography>
      </TableCell>
      <TableCell align="right">{renderAmountCell(row.dayGross, formatCurrency)}</TableCell>
      <TableCell align="right">{renderAmountCell(row.dayTeacher, formatCurrency)}</TableCell>
      <TableCell align="right">{renderAmountCell(row.dayTax, formatCurrency)}</TableCell>
      <TableCell align="right">{renderAmountCell(row.net, formatCurrency, emphasizeNet)}</TableCell>
    </TableRow>
  );

  return (
    <Card sx={{ mt: 3, mb: 3, p: 3 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        alignItems={{ xs: 'stretch', sm: 'center' }}
        justifyContent="space-between"
        sx={{ mb: 2 }}
      >
        <Typography variant="h6">
          {t('adminToday.ganancias.title', { day: dayLabel })}
        </Typography>
        <TextField
          label={t('adminToday.ganancias.usdRate')}
          type="number"
          size="small"
          value={usdToArsRate}
          onChange={(event) => onUsdToArsRateChange(event.target.value)}
          inputProps={{ min: 0, step: 1 }}
          sx={{ width: { xs: '100%', sm: 220 } }}
        />
      </Stack>

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('adminToday.ganancias.currency')}</TableCell>
              <TableCell align="right">{t('adminToday.ganancias.total')}</TableCell>
              <TableCell align="right">{t('adminToday.ganancias.teacher')}</TableCell>
              <TableCell align="right">{t('adminToday.ganancias.tax')}</TableCell>
              <TableCell align="right">{t('adminToday.ganancias.net')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => renderRow(row))}
            {hasUsd &&
              renderRow(consolidatedArs, {
                emphasizeNet: true,
                boldLabel: true,
                label: t('adminToday.ganancias.consolidatedArs'),
                formatCurrency: 'ARS',
              })}
          </TableBody>
        </Table>
      </TableContainer>

      <Typography variant="subtitle1" sx={{ mt: 4, mb: 2 }}>
        {t('adminToday.ganancias.teacherDetailTitle')}
      </Typography>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3, flexWrap: 'wrap' }}>
        {summaryCards.map((card) => (
          <Card
            key={card.key}
            variant="outlined"
            sx={{
              p: 2.5,
              minWidth: { xs: '100%', sm: 180 },
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mb: 0.5, display: 'block', textTransform: 'uppercase', letterSpacing: 0.4 }}
              >
                {card.label}
              </Typography>
              <Typography variant="h5" sx={{ color: card.color, fontWeight: 'bold' }} noWrap>
                {loading ? <Skeleton width={90} /> : card.value}
              </Typography>
            </Box>
            <Box
              sx={{
                width: 48,
                height: 48,
                ml: 1,
                flexShrink: 0,
                borderRadius: '50%',
                backgroundColor: `${card.color}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Iconify icon={card.icon} sx={{ width: 24, height: 24, color: card.color }} />
            </Box>
          </Card>
        ))}
      </Stack>

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('adminToday.ganancias.colTeacher')}</TableCell>
              <TableCell align="center">{t('adminToday.ganancias.colPayin')}</TableCell>
              <TableCell align="right">{t('adminToday.ganancias.colPayout')}</TableCell>
              <TableCell align="right">{t('adminToday.ganancias.colEarnings')}</TableCell>
              <TableCell align="right">{t('adminToday.ganancias.colLessons')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading &&
              Array.from({ length: 4 }).map((_, index) => (
                <TableRow key={`teacher-ganancias-skeleton-${index}`}>
                  <TableCell>
                    <Skeleton width={100} />
                  </TableCell>
                  <TableCell align="center">
                    <Skeleton width={80} sx={{ mx: 'auto' }} />
                  </TableCell>
                  <TableCell align="right">
                    <Skeleton width={80} sx={{ ml: 'auto' }} />
                  </TableCell>
                  <TableCell align="right">
                    <Skeleton width={120} sx={{ ml: 'auto' }} />
                  </TableCell>
                  <TableCell align="right">
                    <Skeleton width={32} sx={{ ml: 'auto' }} />
                  </TableCell>
                </TableRow>
              ))}
            {!loading && teacherRows.length === 0 && (
              <TableRow>
                <TableCell colSpan={5}>
                  <Typography variant="body2" color="text.secondary">
                    {t('adminToday.ganancias.teacherDetailEmpty')}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
            {!loading &&
              teacherRows.map((row) => {
                const barValue =
                  maxEarnings > 0 ? Math.max(0, (row.earnings / maxEarnings) * 100) : 0;
                return (
                  <TableRow key={row.teacherKey} hover>
                    <TableCell>
                      <Typography variant="subtitle2">{row.teacherName}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Stack spacing={0.25} alignItems="center">
                        <Typography variant="body2">
                          {formatDeskMoney(row.payin, 'ARS')}
                        </Typography>
                        {row.payinPartsArs?.length > 1 && (
                          <Typography variant="caption" color="text.secondary">
                            (
                            {row.payinPartsArs
                              .map((part) => formatDeskMoney(part, 'ARS'))
                              .join(' + ')}
                            )
                          </Typography>
                        )}
                      </Stack>
                    </TableCell>
                    <TableCell align="right">{formatDeskMoney(row.payout, 'ARS')}</TableCell>
                    <TableCell align="right">
                      <Stack
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                        justifyContent="flex-end"
                      >
                        <Typography
                          variant="subtitle2"
                          color="success.main"
                          sx={{ whiteSpace: 'nowrap' }}
                        >
                          {formatDeskMoney(row.earnings, 'ARS')}
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={barValue}
                          sx={{
                            width: 72,
                            height: 8,
                            borderRadius: 1,
                            bgcolor: 'success.lighter',
                            '& .MuiLinearProgress-bar': {
                              borderRadius: 1,
                              bgcolor: 'success.main',
                            },
                          }}
                        />
                      </Stack>
                    </TableCell>
                    <TableCell align="right">{row.lessonCount}</TableCell>
                  </TableRow>
                );
              })}
            {!loading && teacherRows.length > 0 && (
              <TableRow
                sx={{
                  bgcolor: (muiTheme) =>
                    muiTheme.palette.mode === 'light' ? 'primary.lighter' : 'action.selected',
                  '& td': { fontWeight: 700 },
                }}
              >
                <TableCell>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    {t('adminToday.ganancias.totalRow')}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  {formatDeskMoney(teacherTotals.payin, 'ARS')}
                </TableCell>
                <TableCell align="right">
                  {formatDeskMoney(teacherTotals.payout, 'ARS')}
                </TableCell>
                <TableCell align="right">
                  <Typography variant="subtitle2" color="success.main" sx={{ fontWeight: 700 }}>
                    {formatDeskMoney(teacherTotals.earnings, 'ARS')}
                  </Typography>
                </TableCell>
                <TableCell align="right">{teacherTotals.lessonCount}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );
}
