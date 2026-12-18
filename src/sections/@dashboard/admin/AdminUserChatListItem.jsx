import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Avatar, Box, ListItemButton, Stack, Typography } from '@mui/material';
import Label from '../../../components/Label';
import {
  conversationActivityLabel,
  conversationIdOf,
  conversationParticipants,
  conversationPreviewText,
  participantAvatarSrc,
  participantDisplayName,
  participantRoleKey,
} from '../../../utils/adminUserChats';

AdminUserChatListItem.propTypes = {
  conversation: PropTypes.object.isRequired,
  selected: PropTypes.bool,
  onSelect: PropTypes.func,
};

function RoleChip({ role }) {
  const { t } = useTranslation();
  const key = participantRoleKey(role);
  const color = key === 'instructor' ? 'info' : key === 'student' ? 'success' : 'default';
  return (
    <Label color={color} sx={{ height: 18, fontSize: 10, px: 0.75 }}>
      {t(`adminUserChats.roles.${key}`)}
    </Label>
  );
}

RoleChip.propTypes = {
  role: PropTypes.string,
};

export default function AdminUserChatListItem({ conversation, selected, onSelect }) {
  const { t } = useTranslation();
  const id = conversationIdOf(conversation);
  const [p1, p2] = conversationParticipants(conversation);

  return (
    <ListItemButton
      data-testid="admin-user-chat-row"
      selected={selected}
      onClick={() => onSelect?.(id)}
      sx={{
        alignItems: 'flex-start',
        px: 2,
        py: 1.5,
        gap: 1.5,
        borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
      }}
    >
      <Box sx={{ position: 'relative', width: 48, height: 48, flexShrink: 0, mt: 0.25 }}>
        <Avatar
          alt={participantDisplayName(p1)}
          src={participantAvatarSrc(p1)}
          sx={{ width: 32, height: 32, position: 'absolute', left: 0, bottom: 0, zIndex: 2, border: (theme) => `2px solid ${theme.palette.background.paper}` }}
        />
        <Avatar
          alt={participantDisplayName(p2)}
          src={participantAvatarSrc(p2)}
          sx={{ width: 32, height: 32, position: 'absolute', right: 0, top: 0 }}
        />
      </Box>

      <Box sx={{ minWidth: 0, flexGrow: 1 }}>
        <Stack direction="row" spacing={0.75} alignItems="center" sx={{ minWidth: 0 }}>
          <Typography variant="subtitle2" noWrap sx={{ minWidth: 0 }}>
            {participantDisplayName(p1)}
          </Typography>
          <RoleChip role={p1?.role} />
        </Stack>
        <Stack direction="row" spacing={0.75} alignItems="center" sx={{ minWidth: 0, mt: 0.25 }}>
          <Typography variant="body2" color="text.secondary" noWrap sx={{ minWidth: 0 }}>
            {participantDisplayName(p2)}
          </Typography>
          <RoleChip role={p2?.role} />
        </Stack>
        <Typography variant="body2" color="text.secondary" noWrap sx={{ mt: 0.75 }}>
          {conversationPreviewText(conversation, t)}
        </Typography>
      </Box>

      <Box sx={{ flexShrink: 0, textAlign: 'right', ml: 1 }}>
        <Typography variant="caption" color="text.disabled" sx={{ whiteSpace: 'nowrap' }}>
          {conversationActivityLabel(conversation)}
        </Typography>
        {id && (
          <Typography variant="caption" color="text.disabled" display="block">
            #{id}
          </Typography>
        )}
      </Box>
    </ListItemButton>
  );
}
