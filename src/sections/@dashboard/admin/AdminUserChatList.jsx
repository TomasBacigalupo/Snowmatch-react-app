import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  InputAdornment,
  List,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import Iconify from '../../../components/Iconify';
import Scrollbar from '../../../components/Scrollbar';
import AdminUserChatListItem from './AdminUserChatListItem';
import { conversationIdOf } from '../../../utils/adminUserChats';

const SKELETON_COUNT = 8;

AdminUserChatList.propTypes = {
  conversations: PropTypes.array,
  selectedId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  searchValue: PropTypes.string,
  onSearchChange: PropTypes.func,
  loading: PropTypes.bool,
  loadingMore: PropTypes.bool,
  error: PropTypes.bool,
  total: PropTypes.number,
  hasQuery: PropTypes.bool,
  onSelect: PropTypes.func,
  onLoadMore: PropTypes.func,
  onRetry: PropTypes.func,
};

function ListSkeleton() {
  return (
    <Stack spacing={0}>
      {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
        <Stack
          key={index}
          direction="row"
          spacing={1.5}
          sx={{ px: 2, py: 1.5, borderBottom: (theme) => `1px solid ${theme.palette.divider}` }}
        >
          <Skeleton variant="circular" width={40} height={40} />
          <Box sx={{ flexGrow: 1 }}>
            <Skeleton width="70%" height={18} />
            <Skeleton width="55%" height={16} sx={{ mt: 0.5 }} />
            <Skeleton width="80%" height={16} sx={{ mt: 1 }} />
          </Box>
          <Skeleton width={48} height={14} />
        </Stack>
      ))}
    </Stack>
  );
}

export default function AdminUserChatList({
  conversations = [],
  selectedId,
  searchValue = '',
  onSearchChange,
  loading = false,
  loadingMore = false,
  error = false,
  total = 0,
  hasQuery = false,
  onSelect,
  onLoadMore,
  onRetry,
}) {
  const { t } = useTranslation();
  const showSkeleton = loading && conversations.length === 0;
  const isEmpty = !loading && !error && conversations.length === 0;
  const canLoadMore = conversations.length > 0 && conversations.length < total;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, width: '100%' }}>
      <Box sx={{ p: 2, width: '100%', borderBottom: (theme) => `1px solid ${theme.palette.divider}` }}>
        <TextField
          fullWidth
          size="small"
          value={searchValue}
          onChange={(event) => onSearchChange?.(event.target.value)}
          placeholder={t('adminUserChats.searchPlaceholder')}
          sx={{ width: '100%' }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Iconify icon="eva:search-fill" width={20} height={20} />
              </InputAdornment>
            ),
          }}
        />
        {total > 0 && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
            {t('adminUserChats.showingCount', { shown: conversations.length, total })}
          </Typography>
        )}
      </Box>

      <Box sx={{ flexGrow: 1, minHeight: 0 }}>
        <Scrollbar sx={{ height: '100%' }}>
          {showSkeleton && <ListSkeleton />}

          {error && conversations.length === 0 && (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {t('adminUserChats.loadError')}
              </Typography>
              <Button variant="outlined" onClick={onRetry}>
                {t('adminUserChats.retry')}
              </Button>
            </Box>
          )}

          {isEmpty && (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Iconify icon="eva:message-circle-outline" width={40} height={40} sx={{ color: 'text.disabled', mb: 1.5 }} />
              <Typography variant="body2" color="text.secondary" sx={{ px: 1 }}>
                {hasQuery ? t('adminUserChats.searchEmpty') : t('adminUserChats.empty')}
              </Typography>
            </Box>
          )}

          {!showSkeleton && conversations.length > 0 && (
            <List disablePadding>
              {conversations.map((conversation) => {
                const id = conversationIdOf(conversation);
                return (
                  <AdminUserChatListItem
                    key={id}
                    conversation={conversation}
                    selected={String(selectedId) === String(id)}
                    onSelect={onSelect}
                  />
                );
              })}
            </List>
          )}

          {canLoadMore && (
            <Box sx={{ p: 2, textAlign: 'center' }}>
              <Button variant="outlined" onClick={onLoadMore} disabled={loadingMore || loading}>
                {loadingMore || loading ? t('adminUserChats.loading') : t('adminUserChats.loadMore')}
              </Button>
            </Box>
          )}
        </Scrollbar>
      </Box>
    </Box>
  );
}
