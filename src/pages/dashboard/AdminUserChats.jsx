import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Box, Card, Container, Divider, Typography, Button } from '@mui/material';
import axios from '../../utils/axios';
import { PATH_DASHBOARD } from '../../routes/paths';
import useSettings from '../../hooks/useSettings';
import useResponsive from '../../hooks/useResponsive';
import Page from '../../components/Page';
import HeaderBreadcrumbs from '../../components/HeaderBreadcrumbs';
import { ChatWindow } from '../../sections/@dashboard/chat';
import AdminUserChatBookingsPanel from '../../sections/@dashboard/admin/AdminUserChatBookingsPanel';
import AdminUserChatList from '../../sections/@dashboard/admin/AdminUserChatList';
import TeacherDetailsDrawer from '../../sections/@dashboard/admin/list/TeacherDetailsDrawer';
import {
  fetchAdminTeacherProfile,
  mergeTeacherDetails,
  teacherIdOf,
} from '../../utils/adminTeacherCertificates';
import { useSelector } from '../../redux/store';
import { resolveTeacherStudentParticipants } from '../../utils/adminUserChatBookings';
import useAuth from '../../hooks/useAuth';
import LoadingScreen from '../../components/LoadingScreen';
import { formatAdminBookingResortLabel } from '../../utils/adminBookingResortOptions';
import { adminChatSearchFromParams } from '../../utils/adminUserChats';
import { getEffectiveManagedResort } from '../../utils/resortAdminBranding';

const PAGE_SIZE = 50;
const LIST_WIDTH = 340;
const BOOKINGS_WIDTH = 360;

function chatSearch(query) {
  const q = String(query || '').trim();
  return q ? `?q=${encodeURIComponent(q)}` : '';
}

export default function AdminUserChats() {
  const { t } = useTranslation();
  const { conversationId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { themeStretch } = useSettings();
  const isDesktop = useResponsive('up', 'md');
  const { isAdmin, isResortAdmin, isInitialized, user } = useAuth();
  const lockedResort = isResortAdmin ? getEffectiveManagedResort(user) : null;
  const canAccessAdminChats = isAdmin || isResortAdmin;

  const urlQuery = adminChatSearchFromParams(searchParams);
  const [searchInput, setSearchInput] = useState(urlQuery);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const [showBookings, setShowBookings] = useState(false);
  const [teacherDrawerOpen, setTeacherDrawerOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const participants = useSelector((state) => state.chat.participants);
  const { teacher: conversationTeacher } = resolveTeacherStudentParticipants(participants);

  const debounceRef = useRef(null);
  const fetchSeq = useRef(0);

  const pageTitle = t('menu.user chats');
  const breadcrumbLinks = useMemo(
    () => [
      { name: t('menu.dashboard'), href: PATH_DASHBOARD.root },
      { name: pageTitle, href: PATH_DASHBOARD.admin.userChats },
    ],
    [pageTitle, t]
  );

  const loadPage = useCallback(
    async (pageToLoad, append, query) => {
      const seq = fetchSeq.current + 1;
      fetchSeq.current = seq;
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError(false);
      if (!append) {
        setRows([]);
        setTotal(0);
      }
      try {
        const params = { page: pageToLoad, size: PAGE_SIZE };
        const chatApiBase = isResortAdmin ? '/api/resort-admin/chat' : '/api/admin/chat';
        if (lockedResort) {
          params.resort = lockedResort;
        }
        if (query) {
          params.q = query;
        }
        const res = await axios.get(`${chatApiBase}/conversations`, { params });
        if (seq !== fetchSeq.current) return;
        const list = res.data.conversations || [];
        const totalCount =
          res.data.totalCount != null
            ? Number(res.data.totalCount)
            : Number(res.headers['x-total-count'] || 0);
        setTotal(totalCount);
        setRows((prev) => (append ? [...prev, ...list] : list));
        setPage(pageToLoad);
      } catch (e) {
        console.error(e);
        if (seq !== fetchSeq.current) return;
        setError(true);
        if (!append) {
          setRows([]);
          setTotal(0);
        }
      } finally {
        if (seq === fetchSeq.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [isResortAdmin, lockedResort]
  );

  useEffect(() => {
    setSearchInput(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    if (!isInitialized || !canAccessAdminChats) return undefined;
    loadPage(0, false, urlQuery);
    return undefined;
  }, [isInitialized, canAccessAdminChats, lockedResort, urlQuery, loadPage]);

  useEffect(
    () => () => {
      clearTimeout(debounceRef.current);
    },
    []
  );

  useEffect(() => {
    setTeacherDrawerOpen(false);
    setSelectedTeacher(null);
  }, [conversationId]);

  if (!isInitialized) {
    return <LoadingScreen isDashboard />;
  }
  if (!canAccessAdminChats) {
    return <Navigate to={PATH_DASHBOARD.root} replace />;
  }

  const handleSearchChange = (value) => {
    setSearchInput(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const next = String(value || '').trim();
      const params = new URLSearchParams(searchParams);
      if (next) {
        params.set('q', next);
      } else {
        params.delete('q');
      }
      setSearchParams(params, { replace: true });
    }, 400);
  };

  const handleSelectConversation = (id) => {
    setTeacherDrawerOpen(false);
    setSelectedTeacher(null);
    navigate({
      pathname: PATH_DASHBOARD.admin.userChatsView(id),
      search: chatSearch(urlQuery),
    });
  };

  const handleSelectTeacher = async (participant) => {
    const teacher = participant || conversationTeacher;
    const teacherId = teacherIdOf(teacher);
    if (!teacherId) return;
    setSelectedTeacher(teacher);
    setTeacherDrawerOpen(true);
    if (!isAdmin) return;
    try {
      const profile = await fetchAdminTeacherProfile(teacherId);
      setSelectedTeacher(mergeTeacherDetails(teacher, profile));
    } catch (e) {
      console.error(e);
    }
  };

  const handleCloseTeacherDrawer = () => {
    setTeacherDrawerOpen(false);
  };

  const handleLoadMore = () => {
    loadPage(page + 1, true, urlQuery);
  };

  const handleRetry = () => {
    loadPage(0, false, urlQuery);
  };

  const showList = isDesktop || !conversationId;
  const showThread = Boolean(conversationId);
  const inboxHeight = { xs: 'calc(100dvh - 168px)', md: 'calc(100dvh - 196px)' };
  const selectedTeacherId = teacherDrawerOpen ? teacherIdOf(selectedTeacher) : null;

  return (
    <Page title={pageTitle}>
      <Container maxWidth={themeStretch ? false : 'xl'}>
        <HeaderBreadcrumbs heading={pageTitle} links={breadcrumbLinks} sx={{ mb: 2 }} />
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {lockedResort
            ? t('adminUserChats.descriptionResort', {
                resort: formatAdminBookingResortLabel(lockedResort, t),
              })
            : t('adminUserChats.descriptionAll')}
        </Typography>

        <Card sx={{ height: inboxHeight, display: 'flex', overflow: 'hidden' }}>
          {showList && (
            <Box
              sx={{
                width: { xs: '100%', md: LIST_WIDTH },
                flexShrink: 0,
                borderRight: { md: (theme) => `1px solid ${theme.palette.divider}` },
                minHeight: 0,
              }}
            >
              <AdminUserChatList
                conversations={rows}
                selectedId={conversationId}
                searchValue={searchInput}
                onSearchChange={handleSearchChange}
                loading={loading}
                loadingMore={loadingMore}
                error={error}
                total={total}
                hasQuery={Boolean(urlQuery)}
                onSelect={handleSelectConversation}
                onLoadMore={handleLoadMore}
                onRetry={handleRetry}
              />
            </Box>
          )}

          {showThread && (
            <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
              {!isDesktop && (
                <Box sx={{ px: 1.5, py: 1, display: 'flex', justifyContent: 'flex-end' }}>
                  <Button size="small" onClick={() => setShowBookings((prev) => !prev)}>
                    {showBookings
                      ? t('adminUserChats.hideBookings')
                      : t('adminUserChats.showBookings')}
                  </Button>
                </Box>
              )}

              <Box sx={{ flexGrow: 1, minHeight: 0, display: 'flex' }}>
                <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex' }}>
                  <ChatWindow
                    monitor
                    selectedTeacherId={selectedTeacherId}
                    onSelectTeacher={handleSelectTeacher}
                  />
                </Box>

                {isDesktop && (
                  <>
                    <Divider orientation="vertical" flexItem />
                    <Box sx={{ width: BOOKINGS_WIDTH, flexShrink: 0, minHeight: 0 }}>
                      <AdminUserChatBookingsPanel
                        conversationId={conversationId}
                        embedded
                        teacherDetailsOpen={teacherDrawerOpen}
                        onOpenTeacherDetails={() => handleSelectTeacher(conversationTeacher)}
                      />
                    </Box>
                  </>
                )}
              </Box>

              {!isDesktop && showBookings && (
                <>
                  <Divider />
                  <Box sx={{ maxHeight: 420 }}>
                    <AdminUserChatBookingsPanel
                      conversationId={conversationId}
                      embedded
                      teacherDetailsOpen={teacherDrawerOpen}
                      onOpenTeacherDetails={() => handleSelectTeacher(conversationTeacher)}
                    />
                  </Box>
                </>
              )}
            </Box>
          )}

          {isDesktop && !conversationId && (
            <Box
              sx={{
                flexGrow: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                px: 3,
              }}
            >
              <Typography color="text.secondary">{t('adminUserChats.selectConversation')}</Typography>
            </Box>
          )}
        </Card>
      </Container>

      <TeacherDetailsDrawer
        open={teacherDrawerOpen}
        onClose={handleCloseTeacherDrawer}
        teacher={selectedTeacher}
        variant="overlay"
      />
    </Page>
  );
}
