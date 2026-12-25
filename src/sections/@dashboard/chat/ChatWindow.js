import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
// @mui
import { Box, Divider, Skeleton, Stack, Typography } from '@mui/material';
// redux
import { useDispatch, useSelector } from '../../../redux/store';
import {
  addRecipients,
  onSendMessage,
  getConversation,
  getAdminConversation,
  getParticipants,
  getAdminParticipants,
  markConversationAsRead,
  resetActiveConversation,
  resetParticipants,
  sendMessage,
  resetUnreadCount,
} from '../../../redux/slices/chat';
// services
import webSocketService from '../../../services/websocketService';
// routes
import { PATH_DASHBOARD } from '../../../routes/paths';
// hooks
import useAuth from '../../../hooks/useAuth';
//
import ChatRoom from './ChatRoom';
import ChatMessageList from './ChatMessageList';
import ChatHeaderDetail from './ChatHeaderDetail';
import ChatMessageInput from './ChatMessageInput';
import ChatHeaderCompose from './ChatHeaderCompose';

// ----------------------------------------------------------------------

const emptyConversation = {
  id: '',
  messages: [],
  participants: [],
  unreadCount: 0,
  type: '',
};

const conversationSelector = (state, conversationId) => {
  const { conversations, activeConversationId } = state.chat;
  const lookupId = conversationId || activeConversationId;
  const conversation = lookupId
    ? conversations.byId[lookupId] || conversations.byId[String(lookupId)]
    : null;
  return conversation || emptyConversation;
};

ChatWindow.propTypes = {
  monitor: PropTypes.bool,
  selectedTeacherId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onSelectTeacher: PropTypes.func,
};

export default function ChatWindow({ monitor = false, selectedTeacherId, onSelectTeacher }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { conversationId: conversationIdParam, conversationKey } = useParams();
  const conversationId = conversationIdParam || conversationKey;
  const { t } = useTranslation();
  const { isResortAdmin } = useAuth();
  const { contacts, recipients, participants, activeConversationId, isLoading } = useSelector((state) => state.chat);
  const conversation = useSelector((state) => conversationSelector(state, conversationId));
  const [monitorLoading, setMonitorLoading] = useState(Boolean(monitor && conversationId));

  const isAdminUserChatMonitor = monitor || pathname.includes('/admin/user-chats');

  const mode = conversationId ? 'DETAIL' : 'COMPOSE';
  const displayParticipants = isAdminUserChatMonitor
    ? participants
    : participants.filter((item) => item.id !== '8864c717-587d-472a-929a-8e5f298024da-0');

  useEffect(() => {
    const getDetails = async () => {
      if (isAdminUserChatMonitor) {
        const adminChatOpts = { resortAdmin: isResortAdmin };
        setMonitorLoading(true);
        dispatch(resetActiveConversation());
        dispatch(resetParticipants());
        try {
          await Promise.all([
            dispatch(getAdminParticipants(conversationId, adminChatOpts)),
            dispatch(getAdminConversation(conversationId, adminChatOpts)),
          ]);
        } catch (error) {
          console.error(error);
          navigate({ pathname: PATH_DASHBOARD.admin.userChats, search });
        } finally {
          setMonitorLoading(false);
        }
        return;
      }

      dispatch(getParticipants(conversationId));
      try {
        await dispatch(getConversation(conversationId));
        
        // Subscribe to WebSocket for real-time updates
        // Ensure we're subscribed to the correct conversation channel
        if (conversationId && webSocketService.isConnected()) {
          webSocketService.subscribeToConversation(conversationId);
          console.log(`📡 ChatWindow: Subscribed to conversation channel: conversation-${conversationId}`);
        }
        
        // Reset unread count when opening conversation
        dispatch(resetUnreadCount({ conversationId }));
      } catch (error) {
        console.error(error);
        navigate(PATH_DASHBOARD.chat.new);
      }
    };
    
    if (conversationId) {
      getDetails();
    } else if (activeConversationId) {
      dispatch(resetActiveConversation());
      webSocketService.unsubscribeFromConversation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  useEffect(() => {
    if (!isAdminUserChatMonitor && activeConversationId) {
      dispatch(markConversationAsRead(activeConversationId));
    }
  }, [dispatch, activeConversationId, isAdminUserChatMonitor]);

  const handleAddRecipients = (nextRecipients) => {
    dispatch(addRecipients(nextRecipients));
  };

  const handleSendMessage = async (value) => {
    try {
      console.log('value', {value});
      // First, optimistically add the message to the UI
      // Ensure the message object has the correct structure for the reducer
      const messageData = {
        conversationId: conversationId,
        messageId: value.messageId,
        message: value.message,
        contentType: value.contentType,
        attachments: value.attachments,
        createdAt: value.createdAt,
        senderId: value.senderId,
      };
      dispatch(onSendMessage(messageData));
      
      // Then send it to the API
      await dispatch(sendMessage(conversationId, value));
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Stack sx={{ flexGrow: 1, minWidth: '1px',}}>
      {mode === 'DETAIL' ? (
        <ChatHeaderDetail
          participants={displayParticipants}
          monitor={isAdminUserChatMonitor}
          selectedTeacherId={selectedTeacherId}
          onSelectTeacher={onSelectTeacher}
        />
      ) : (
        <ChatHeaderCompose
          recipients={recipients}
          contacts={Object.values(contacts.byId)}
          onAddRecipients={handleAddRecipients}
        />
      )}

      <Divider />

      <Box sx={{ flexGrow: 1, display: 'flex', overflow: 'hidden' }}>
        <Stack sx={{ flexGrow: 1, minWidth: 0 }}>
          {isAdminUserChatMonitor &&
          (monitorLoading || isLoading) &&
          !(conversation.messages || []).length ? (
            <Stack spacing={2} sx={{ p: 3, flexGrow: 1 }} data-testid="admin-chat-thread-skeleton">
              <Skeleton variant="rounded" width="60%" height={56} />
              <Skeleton variant="rounded" width="50%" height={56} sx={{ alignSelf: 'flex-end' }} />
              <Skeleton variant="rounded" width="70%" height={56} />
            </Stack>
          ) : (
            <ChatMessageList
              conversation={conversation}
              conversationKey={conversationId}
              monitor={isAdminUserChatMonitor}
            />
          )}

          {isAdminUserChatMonitor ? (
            <>
              <Divider />
              <Box sx={{ px: 2, py: 1.25, bgcolor: 'background.neutral' }}>
                <Typography variant="caption" color="text.secondary">
                  {t('adminUserChats.readOnly')}
                </Typography>
              </Box>
            </>
          ) : (
            <>
              <Divider />
              <ChatMessageInput
                conversationId={conversationId}
                onSend={handleSendMessage}
                disabled={pathname === PATH_DASHBOARD.chat.new}
              />
            </>
          )}
        </Stack>

        {mode === 'DETAIL' && !isAdminUserChatMonitor && (
          <ChatRoom conversation={conversation} participants={displayParticipants} />
        )}
      </Box>
    </Stack>
  );
}
