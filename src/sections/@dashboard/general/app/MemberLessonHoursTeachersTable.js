import PropTypes from 'prop-types';
import { useMemo } from 'react';
import {
  Box,
  Button,
  Card,
  CardHeader,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PATH_DASHBOARD } from '../../../../routes/paths';
import {
  formatHours,
  getLessonHoursSeriesColors,
  getRowHours,
  getTeacherDisplayName,
  sortTeachersByTotalDesc,
} from './memberLessonHoursUtils';

function HoursMixBar({ assigned, required, total }) {
  const theme = useTheme();
  const seriesColors = getLessonHoursSeriesColors(theme);
  if (!total) {
    return (
      <Box
        sx={{
          width: '100%',
          height: 8,
          borderRadius: 1,
          bgcolor: 'grey.200',
        }}
      />
    );
  }

  const assignedPct = (assigned / total) * 100;
  const requiredPct = (required / total) * 100;

  return (
    <Box
      sx={{
        width: '100%',
        height: 8,
        borderRadius: 1,
        overflow: 'hidden',
        display: 'flex',
        bgcolor: 'grey.200',
        minWidth: 72,
      }}
    >
      <Box sx={{ width: `${assignedPct}%`, bgcolor: seriesColors.assigned }} />
      <Box sx={{ width: `${requiredPct}%`, bgcolor: seriesColors.required }} />
    </Box>
  );
}

HoursMixBar.propTypes = {
  assigned: PropTypes.number.isRequired,
  required: PropTypes.number.isRequired,
  total: PropTypes.number.isRequired,
};

MemberLessonHoursTeachersTable.propTypes = {
  teachers: PropTypes.array,
  totals: PropTypes.shape({
    assigned: PropTypes.number,
    required: PropTypes.number,
    total: PropTypes.number,
  }).isRequired,
  period: PropTypes.string,
  loading: PropTypes.bool,
  onTeacherClick: PropTypes.func,
};

export default function MemberLessonHoursTeachersTable({
  teachers = [],
  totals,
  period = '',
  loading = false,
  onTeacherClick,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const ranked = useMemo(() => sortTeachersByTotalDesc(teachers), [teachers]);

  return (
    <Card>
      <CardHeader
        title={t('generalApp.memberLessonHours.teachersTitle')}
        action={
          <Button
            size="small"
            onClick={() => navigate(PATH_DASHBOARD.admin.schoolMemberLessons)}
          >
            {t('generalApp.memberLessonHours.viewDetails')}
          </Button>
        }
      />
      <Box sx={{ px: 2, pb: 2 }}>
        {loading ? (
          <Stack spacing={1.5} sx={{ py: 2 }}>
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} variant="rounded" height={36} />
            ))}
          </Stack>
        ) : ranked.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ px: 1, py: 3 }}>
            {t('generalApp.memberLessonHours.emptyTeachers', { period })}
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t('generalApp.memberLessonHours.columns.teacher')}</TableCell>
                  <TableCell align="center">{t('generalApp.memberLessonHours.columns.level')}</TableCell>
                  <TableCell sx={{ minWidth: 120 }}>
                    {t('generalApp.memberLessonHours.columns.mix')}
                  </TableCell>
                  <TableCell align="right">{t('generalApp.memberLessonHours.columns.assigned')}</TableCell>
                  <TableCell align="right">{t('generalApp.memberLessonHours.columns.required')}</TableCell>
                  <TableCell align="right">{t('generalApp.memberLessonHours.columns.total')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {ranked.map((row) => {
                  const { assigned, required, total } = getRowHours(row);
                  return (
                    <TableRow
                      key={row.id}
                      hover
                      onClick={onTeacherClick ? () => onTeacherClick(row) : undefined}
                      sx={onTeacherClick ? { cursor: 'pointer' } : undefined}
                    >
                      <TableCell>{getTeacherDisplayName(row)}</TableCell>
                      <TableCell align="center">{row.level ?? '—'}</TableCell>
                      <TableCell>
                        <HoursMixBar assigned={assigned} required={required} total={total} />
                      </TableCell>
                      <TableCell align="right">{formatHours(assigned)}</TableCell>
                      <TableCell align="right">{formatHours(required)}</TableCell>
                      <TableCell align="right">
                        <Typography variant="subtitle2">{formatHours(total)}</Typography>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={3}>
                    <Typography variant="subtitle2">
                      {t('generalApp.memberLessonHours.columns.total')}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="subtitle2">{formatHours(totals.assigned)}</Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="subtitle2">{formatHours(totals.required)}</Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="subtitle2">{formatHours(totals.total)}</Typography>
                  </TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </TableContainer>
        )}
      </Box>
    </Card>
  );
}
