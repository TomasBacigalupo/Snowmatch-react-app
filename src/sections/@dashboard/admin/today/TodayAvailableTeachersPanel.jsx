import PropTypes from 'prop-types';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch } from '../../../../redux/store';
import { getTeacher } from '../../../../redux/slices/admin';
import {
  Alert,
  Avatar,
  Box,
  Card,
  Chip,
  InputAdornment,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import Iconify from '../../../../components/Iconify';
import AvailableTeacherDetailsModal from '../list/AvailableTeacherDetailsModal';
import TeacherDetailsDrawer from '../list/TeacherDetailsDrawer';
import {
  fetchMemberEventsForDay,
  formatAvailabilityWindowLabel,
  getDayEventChips,
} from '../../../../utils/adminTodayBookings';

const SEARCH_THRESHOLD = 8;

function getTeacherLabel(member) {
  const fullName = `${member?.name || ''} ${member?.lastname || member?.lastName || ''}`.trim();
  if (!fullName) return member?.email || '—';
  if (member?.level != null && member.level !== '') return `${fullName} · L${member.level}`;
  return fullName;
}

function AvailableTeacherRow({ member, selectedDate, t, onOpen }) {
  const isSchoolMember = member?.sources?.includes('school');
  const [blocksLoading, setBlocksLoading] = useState(isSchoolMember);
  const [dayEventChips, setDayEventChips] = useState([]);

  useEffect(() => {
    if (!isSchoolMember || member?.id == null || !selectedDate) {
      setBlocksLoading(false);
      setDayEventChips([]);
      return undefined;
    }

    let cancelled = false;
    setBlocksLoading(true);
    setDayEventChips([]);

    (async () => {
      try {
        const events = await fetchMemberEventsForDay(member.id, selectedDate);
        if (cancelled) return;
        setDayEventChips(getDayEventChips(events, t));
      } catch {
        if (!cancelled) setDayEventChips([]);
      } finally {
        if (!cancelled) setBlocksLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isSchoolMember, member?.id, selectedDate, t]);

  const windowLabel = member?.sources?.includes('day')
    ? formatAvailabilityWindowLabel(member, t)
    : member?.sources?.includes('school')
      ? t('adminToday.sourceSchool')
      : null;

  return (
    <Box
      onClick={() => onOpen(member)}
      sx={{
        p: 1.25,
        borderRadius: 1,
        cursor: 'pointer',
        border: '1px solid',
        borderColor: 'divider',
        '&:hover': { bgcolor: 'action.hover', borderColor: 'primary.light' },
      }}
    >
      <Stack direction="row" spacing={1.25} alignItems="flex-start">
        <Avatar
          alt={getTeacherLabel(member)}
          src={member.imageLink || undefined}
          sx={{ width: 36, height: 36 }}
        >
          {(member.name || member.email || '?').charAt(0).toUpperCase()}
        </Avatar>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="subtitle2" noWrap>
            {getTeacherLabel(member)}
          </Typography>
          <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mt: 0.5 }}>
            {windowLabel && (
              <Chip
                size="small"
                variant="outlined"
                color={member?.sources?.includes('day') ? 'default' : 'info'}
                label={windowLabel}
                sx={{ height: 20, fontSize: '0.7rem' }}
              />
            )}
            {blocksLoading && (
              <Skeleton variant="rounded" width={56} height={20} sx={{ borderRadius: 1 }} />
            )}
            {!blocksLoading &&
              dayEventChips.map(({ key, label, color }) => (
                <Chip
                  key={`${member.id}-${key}`}
                  size="small"
                  variant="outlined"
                  color={color === 'warning' ? 'warning' : 'default'}
                  label={label}
                  sx={{ height: 20, fontSize: '0.7rem' }}
                />
              ))}
          </Stack>
        </Box>
      </Stack>
    </Box>
  );
}

AvailableTeacherRow.propTypes = {
  member: PropTypes.object.isRequired,
  selectedDate: PropTypes.instanceOf(Date),
  t: PropTypes.func.isRequired,
  onOpen: PropTypes.func.isRequired,
};

TodayAvailableTeachersPanel.propTypes = {
  loading: PropTypes.bool,
  members: PropTypes.array,
  availableTeachers: PropTypes.array,
  dayAvailableError: PropTypes.string,
  dayLabel: PropTypes.string,
  selectedDate: PropTypes.instanceOf(Date),
  t: PropTypes.func.isRequired,
};

export default function TodayAvailableTeachersPanel({
  loading,
  members,
  availableTeachers,
  dayAvailableError,
  dayLabel,
  selectedDate,
  t,
}) {
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [fullTeacher, setFullTeacher] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    setSearchQuery('');
    setSelectedTeacher(null);
    setFullTeacher(null);
  }, [dayLabel]);

  const filteredTeachers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return availableTeachers;
    return availableTeachers.filter((teacher) =>
      getTeacherLabel(teacher).toLowerCase().includes(query)
    );
  }, [availableTeachers, searchQuery]);

  const handleOpenTeacher = useCallback((teacher) => {
    setSelectedTeacher(teacher);
  }, []);

  const handleViewFullDetails = useCallback(
    async (teacher) => {
      if (!teacher?.id) return;
      setDetailsLoading(true);
      try {
        const detailed = await dispatch(getTeacher(teacher.id));
        setFullTeacher(detailed || teacher);
        setSelectedTeacher(null);
      } finally {
        setDetailsLoading(false);
      }
    },
    [dispatch]
  );

  const emptyMessage =
    (members?.length || 0) === 0
      ? t('adminToday.availableTeachersNoneMembers')
      : t('adminToday.availableTeachersEmpty', { day: dayLabel });

  return (
    <Card
      sx={{
        p: 2.5,
        height: '100%',
        position: { md: 'sticky' },
        top: { md: 88 },
        maxHeight: { md: 'calc(100vh - 112px)' },
        overflow: { md: 'auto' },
      }}
    >
      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        justifyContent="space-between"
        sx={{ mb: 1.5 }}
      >
        <Typography variant="h6">
          {t('adminToday.availableTeachersSection', { day: dayLabel })}
        </Typography>
        {!loading && (
          <Chip
            size="small"
            color="success"
            variant="outlined"
            label={t('adminToday.availableTeachersCount', {
              count: availableTeachers.length,
            })}
          />
        )}
      </Stack>

      {dayAvailableError && (
        <Alert severity="warning" sx={{ mb: 1.5 }}>
          {dayAvailableError}
        </Alert>
      )}

      {!loading && availableTeachers.length > SEARCH_THRESHOLD && (
        <TextField
          fullWidth
          size="small"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder={t('adminToday.availableTeachersSearchPlaceholder')}
          sx={{ mb: 1.5 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Iconify icon="eva:search-fill" width={20} />
              </InputAdornment>
            ),
          }}
        />
      )}

      {loading ? (
        <Stack spacing={1}>
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={`avail-skel-${index}`} variant="rounded" height={56} />
          ))}
        </Stack>
      ) : availableTeachers.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {emptyMessage}
        </Typography>
      ) : filteredTeachers.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t('adminToday.availableTeachersSearchEmpty')}
        </Typography>
      ) : (
        <Stack spacing={1}>
          {filteredTeachers.map((member) => (
            <AvailableTeacherRow
              key={member.id}
              member={member}
              selectedDate={selectedDate}
              t={t}
              onOpen={handleOpenTeacher}
            />
          ))}
        </Stack>
      )}

      <AvailableTeacherDetailsModal
        open={Boolean(selectedTeacher)}
        onClose={() => setSelectedTeacher(null)}
        teacher={selectedTeacher}
        onViewDetails={handleViewFullDetails}
        detailsLoading={detailsLoading}
        selectedDate={selectedDate}
      />

      <TeacherDetailsDrawer
        open={Boolean(fullTeacher)}
        onClose={() => setFullTeacher(null)}
        teacher={fullTeacher}
      />
    </Card>
  );
}
