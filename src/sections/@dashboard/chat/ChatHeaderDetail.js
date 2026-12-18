import PropTypes from 'prop-types';
import { capitalCase } from 'change-case';
import { useTranslation } from 'react-i18next';
// @mui
import { styled } from '@mui/material/styles';
import { Box, Link, Avatar, Typography, AvatarGroup, IconButton, Stack } from '@mui/material';
// router
import { useNavigate, useSearchParams } from 'react-router-dom';
// redux
import { useSelector } from '../../../redux/store';
// utils
import { fToNow } from '../../../utils/formatTime';
import {
  participantAvatarSrc,
  participantDisplayName,
  participantRoleKey,
} from '../../../utils/adminUserChats';
// hooks
import useAuth from '../../../hooks/useAuth';
import useResponsive from '../../../hooks/useResponsive';
// components
import Iconify from '../../../components/Iconify';
import BadgeStatus from '../../../components/BadgeStatus';
import Label from '../../../components/Label';
// routes
import { PATH_GUEST, PATH_DASHBOARD } from '../../../routes/paths';

// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  flexShrink: 0,
  minHeight: 72,
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(1.5, 2),
}));

// ----------------------------------------------------------------------

ChatHeaderDetail.propTypes = {
  participants: PropTypes.array.isRequired,
  monitor: PropTypes.bool,
  selectedTeacherId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onSelectTeacher: PropTypes.func,
};

export default function ChatHeaderDetail({
  participants,
  monitor = false,
  selectedTeacherId,
  onSelectTeacher,
}) {
  const isGroup = participants.length > 1;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isStudent } = useAuth();
  const isDesktop = useResponsive('up', 'md');

  const handleBack = () => {
    if (monitor) {
      const q = searchParams.get('q');
      navigate({
        pathname: PATH_DASHBOARD.admin.userChats,
        search: q ? `?q=${encodeURIComponent(q)}` : '',
      });
      return;
    }
    if (isStudent) {
      navigate(PATH_GUEST.chat);
    } else {
      navigate(PATH_DASHBOARD.chat.root);
    }
  };

  const showBack = !monitor || !isDesktop;

  return (
    <RootStyle>
      {showBack && (
        <IconButton onClick={handleBack} sx={{ mr: 1 }} data-testid="admin-chat-back">
          <Iconify icon="eva:arrow-ios-back-fill" width={20} height={20} />
        </IconButton>
      )}

      {monitor ? (
        <MonitorParticipants
          participants={participants}
          selectedTeacherId={selectedTeacherId}
          onSelectTeacher={onSelectTeacher}
        />
      ) : isGroup ? (
        <GroupAvatar participants={participants} />
      ) : (
        <OneAvatar participants={participants} />
      )}
      <Box sx={{ flexGrow: 1 }} />
      {!monitor && (
        <IconButton>
          <Iconify icon="eva:phone-fill" width={20} height={20} />
        </IconButton>
      )}
    </RootStyle>
  );
}

// ----------------------------------------------------------------------

MonitorParticipants.propTypes = {
  participants: PropTypes.array.isRequired,
  selectedTeacherId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onSelectTeacher: PropTypes.func,
};

function MonitorParticipants({ participants, selectedTeacherId, onSelectTeacher }) {
  const { t } = useTranslation();

  return (
    <Stack
      direction="row"
      spacing={2}
      alignItems="center"
      sx={{ minWidth: 0, overflow: 'hidden', flexWrap: { xs: 'wrap', md: 'nowrap' } }}
    >
      {participants.map((participant, index) => {
        const roleKey = participantRoleKey(participant.role);
        const isTeacher = roleKey === 'instructor';
        const selected =
          isTeacher && selectedTeacherId != null && String(selectedTeacherId) === String(participant.id);
        const clickable = isTeacher && Boolean(onSelectTeacher);
        return (
          <Stack key={participant.id || index} direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
            {index > 0 && (
              <Typography variant="body2" color="text.disabled" sx={{ px: 0.5 }}>
                ·
              </Typography>
            )}
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              onClick={clickable ? () => onSelectTeacher(participant) : undefined}
              sx={{
                minWidth: 0,
                px: clickable ? 0.75 : 0,
                py: clickable ? 0.5 : 0,
                borderRadius: 1,
                cursor: clickable ? 'pointer' : 'default',
                bgcolor: selected ? 'action.selected' : 'transparent',
                '&:hover': clickable ? { bgcolor: 'action.hover' } : undefined,
              }}
            >
              <Avatar
                alt={participantDisplayName(participant)}
                src={participantAvatarSrc(participant)}
                sx={{ width: 36, height: 36 }}
              />
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle2" noWrap>
                  {participantDisplayName(participant)}
                </Typography>
                <Label
                  color={roleKey === 'instructor' ? 'info' : roleKey === 'student' ? 'success' : 'default'}
                  sx={{ height: 18, fontSize: 10 }}
                >
                  {t(`adminUserChats.roles.${roleKey}`)}
                </Label>
              </Box>
            </Stack>
          </Stack>
        );
      })}
    </Stack>
  );
}

// ----------------------------------------------------------------------

OneAvatar.propTypes = {
  participants: PropTypes.array.isRequired,
};

function OneAvatar({ participants }) {
  const participant = [...participants][0];
  const { onlineUsers } = useSelector((state) => state.chat);
  
  // Check if user is online from WebSocket data
  const isOnline = onlineUsers[participant?.id]?.isOnline || false;
  const status = isOnline ? 'online' : (participant?.status || 'offline');

  if (participant === undefined) {
    return null;
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      <Box sx={{ position: 'relative' }}>
        <Avatar src={participantAvatarSrc(participant) || participant.avatar} alt={participant.name} />
        <BadgeStatus status={status} sx={{ position: 'absolute', right: 2, bottom: 2 }} />
      </Box>
      <Box sx={{ ml: 2 }}>
        <Typography variant="subtitle2">{participant.name}</Typography>

        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {isOnline 
            ? 'Online' 
            : participant.status !== 'offline' 
              ? capitalCase(participant.status) 
              : fToNow(participant.lastActivity || '')
          }
        </Typography>
      </Box>
    </Box>
  );
}

// ----------------------------------------------------------------------

GroupAvatar.propTypes = {
  participants: PropTypes.array.isRequired,
};

function GroupAvatar({ participants }) {
  return (
    <div>
      <AvatarGroup
        max={3}
        sx={{
          mb: 0.5,
          '& .MuiAvatar-root': { width: 32, height: 32 },
        }}
      >
        {participants.map((participant) => (
          <Avatar
            key={participant.id}
            alt={participant.name}
            src={participantAvatarSrc(participant) || participant.avatar}
          />
        ))}
      </AvatarGroup>
      <Link variant="body2" underline="none" component="button" color="text.secondary" onClick={() => {}}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {participants.length} persons
          <Iconify icon="eva:arrow-ios-forward-fill" />
        </Box>
      </Link>
    </div>
  );
}
