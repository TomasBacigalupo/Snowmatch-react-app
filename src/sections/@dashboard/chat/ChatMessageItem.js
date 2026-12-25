import PropTypes from 'prop-types';
import { formatDistanceToNowStrict } from 'date-fns';
// @mui
import { styled } from '@mui/material/styles';
import { Avatar, Box, Typography } from '@mui/material';
// components
import Image from '../../../components/Image';
import useAuth from 'src/hooks/useAuth';
import { monitorSpeakerSide, participantAvatarSrc, participantDisplayName } from '../../../utils/adminUserChats';

// Helper function to parse dates as UTC
const parseUTCDate = (dateString) => {
  if (!dateString) return new Date(0);
  
  // If it's already a Date object, return it
  if (dateString instanceof Date) return dateString;
  
  // If it's a string, treat timestamps without timezone as UTC
  if (typeof dateString === 'string') {
    // If it has T but no timezone, append Z to treat as UTC
    if (dateString.includes('T') && !dateString.includes('Z') && !/[+-]\d{2}:?\d{2}$/.test(dateString)) {
      return new Date(dateString + 'Z');
    }
    return new Date(dateString);
  }
  
  return new Date(0);
};

// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  display: 'flex',
  marginBottom: theme.spacing(3),
}));

const ContentStyle = styled('div')(({ theme }) => ({
  maxWidth: 320,
  padding: theme.spacing(1.5),
  marginTop: theme.spacing(0.5),
  borderRadius: theme.shape.borderRadius,
  backgroundColor: theme.palette.background.neutral,
}));

const InfoStyle = styled(Typography)(({ theme }) => ({
  display: 'flex',
  marginBottom: theme.spacing(0.75),
  color: theme.palette.text.secondary,
}));

// ----------------------------------------------------------------------

ChatMessageItem.propTypes = {
  message: PropTypes.object.isRequired,
  conversation: PropTypes.object.isRequired,
  onOpenLightbox: PropTypes.func,
  monitor: PropTypes.bool,
};

export default function ChatMessageItem({ message, conversation, onOpenLightbox, monitor = false }) {
  const {user} = useAuth();
  const sender = (conversation.participants || []).find((participant) => String(participant.id) === String(message.senderId));
  const senderName = participantDisplayName(sender) !== '—' ? participantDisplayName(sender) : sender?.name;
  const senderAvatar = participantAvatarSrc(sender);

  const isMine = !monitor && user?.id != null && String(message.senderId) === String(user.id);
  const isRight = monitor ? monitorSpeakerSide(message, conversation) === 'right' : isMine;
  const isImage = message.contentType === 'image';
  const firstName = senderName && String(senderName).split(' ')[0];

  return (
    <RootStyle>
      <Box
        sx={{
          display: 'flex',
          ...(isRight && {
            ml: 'auto',
          }),
        }}
      >
        {!isRight && (
          <Avatar alt={senderName} src={senderAvatar} sx={{ width: 32, height: 32, mr: 2 }} />
        )}

        <div>
          <InfoStyle
            variant="caption"
            sx={{
              ...(isRight && { justifyContent: 'flex-end' }),
            }}
          >
            {(!isRight || monitor) && firstName ? `${firstName}, ` : ''}
            {formatDistanceToNowStrict(parseUTCDate(message.createdAt), {
              addSuffix: true,
            })}
          </InfoStyle>

          <ContentStyle
            sx={{
              ...(isRight && {
                color: 'grey.800',
                bgcolor: monitor ? 'info.main' : 'black',
              }),
              ...(isImage && { p: 0 }),
            }}
          >
            {isImage ? (
              <Image
                alt="attachment"
                src={message.body}
                onClick={() => onOpenLightbox(message.body)}
                sx={{ borderRadius: 1, cursor: 'pointer', '&:hover': { opacity: 0.8 } }}
              />
            ) : (
              <Typography variant="body2" sx={{ color: isRight ? 'common.white' : 'text.primary' }}>
                {message.body}
              </Typography>
            )}
          </ContentStyle>
        </div>

        {isRight && monitor && (
          <Avatar alt={senderName} src={senderAvatar} sx={{ width: 32, height: 32, ml: 2 }} />
        )}
      </Box>
    </RootStyle>
  );
}
