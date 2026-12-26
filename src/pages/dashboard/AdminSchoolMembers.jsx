import { useEffect, useMemo, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Card,
  Container,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TablePagination,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { useSnackbar } from 'notistack';
import { Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Iconify from '../../components/Iconify';
import Page from '../../components/Page';
import LoadingScreen from '../../components/LoadingScreen';
import Scrollbar from '../../components/Scrollbar';
import Hidden from '../../components/LegacyHidden';
import { DialogAnimate } from '../../components/animate';
import { TableHeadCustom, TableNoData } from '../../components/table';
import useAuth from '../../hooks/useAuth';
import useTable from '../../hooks/useTable';
import { PATH_DASHBOARD } from '../../routes/paths';
import { useDispatch, useSelector } from '../../redux/store';
import {
  fireTeacher,
  getAdminBusinessMembers,
  getAdminBusinessPending,
  hireTeacher,
  rejectBusinessRequest,
  setManagedBusinessId,
} from '../../redux/slices/business';
import { getTeachers } from '../../redux/slices/admin';
import TeacherDetailsDrawer from '../../sections/@dashboard/admin/list/TeacherDetailsDrawer';
import BlockLimitsDialog from '../../sections/@dashboard/admin/BlockLimitsDialog';
import axios from '../../utils/axios';
import {
  currentMonthKey,
  DEFAULT_SCHOOL_BUSINESS_ID,
  isOverSickLimit,
  usageByTeacherId,
} from '../../utils/blockLimits';
import SchoolMembersSummary from '../../sections/@dashboard/admin/list/SchoolMembersSummary';
import SchoolMemberTableRow from '../../sections/@dashboard/admin/list/SchoolMemberTableRow';
import SchoolMemberTableCard from '../../sections/@dashboard/admin/list/SchoolMemberTableCard';
import { formatAdminBookingResortLabel } from '../../utils/adminBookingResortOptions';
import {
  collectSchoolMemberLevels,
  collectSchoolMemberResorts,
  countSchoolMemberKpis,
  filterSchoolMembers,
  getSchoolMemberDisplayName,
} from '../../utils/schoolMembers';

const SCHOOL_BUSINESS_ID = DEFAULT_SCHOOL_BUSINESS_ID;

const getTeacherLabel = (teacher) => {
  if (!teacher) return '';
  const name = [teacher.name, teacher.lastname].filter(Boolean).join(' ');
  return teacher.email ? `${name} (${teacher.email})` : name;
};

function errorMessage(error) {
  if (!error) return '';
  if (typeof error === 'string') return error;
  return String(error?.message || error);
}

export default function AdminSchoolMembers() {
  const { t } = useTranslation();
  const { isAdmin, isInitialized } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { members, pending, isLoading } = useSelector((state) => state.business);
  const { teachers: teacherSearchResults, isLoading: isSearchingTeachers } = useSelector((state) => state.admin);

  const {
    dense,
    page,
    rowsPerPage,
    setPage,
    onChangeDense,
    onChangeRowsPerPage,
  } = useTable({ defaultRowsPerPage: 10, defaultOrderBy: 'name' });

  const [tab, setTab] = useState('members');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterResort, setFilterResort] = useState('');
  const [filterLevel, setFilterLevel] = useState('');
  const [hasLoaded, setHasLoaded] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [teacherSearch, setTeacherSearch] = useState('');
  const [teacherToAdd, setTeacherToAdd] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [businessId, setBusinessId] = useState(SCHOOL_BUSINESS_ID);
  const [schools, setSchools] = useState([]);
  const [limitsOpen, setLimitsOpen] = useState(false);
  const [usageMap, setUsageMap] = useState({});

  const isPending = tab === 'pending';
  const sourceTeachers = isPending ? pending : members;

  const filteredTeachers = useMemo(
    () =>
      filterSchoolMembers(sourceTeachers, {
        search: searchQuery,
        resort: filterResort,
        level: filterLevel,
      }),
    [sourceTeachers, searchQuery, filterResort, filterLevel]
  );

  const pagedTeachers = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredTeachers.slice(start, start + rowsPerPage);
  }, [filteredTeachers, page, rowsPerPage]);

  const kpis = useMemo(() => countSchoolMemberKpis(members, pending), [members, pending]);
  const resortOptions = useMemo(
    () => collectSchoolMemberResorts([...(members || []), ...(pending || [])]),
    [members, pending]
  );
  const levelOptions = useMemo(
    () => collectSchoolMemberLevels([...(members || []), ...(pending || [])]),
    [members, pending]
  );

  const tableHead = useMemo(
    () => [
      { id: 'instructor', label: t('adminSchoolMembers.table.instructor'), align: 'left' },
      { id: 'resorts', label: t('adminSchoolMembers.table.resorts'), align: 'left' },
      { id: 'level', label: t('adminSchoolMembers.table.level'), align: 'left' },
      { id: 'phone', label: t('adminSchoolMembers.table.phone'), align: 'left' },
      { id: 'authorized', label: t('adminSchoolMembers.table.authorized'), align: 'center' },
    ],
    [t]
  );

  const memberIds = useMemo(() => new Set((members || []).map((member) => member.id)), [members]);
  const addableTeachers = useMemo(
    () => (teacherSearchResults || []).filter((teacher) => !memberIds.has(teacher.id)),
    [teacherSearchResults, memberIds]
  );

  const showSkeleton = !hasLoaded || (isLoading && !(sourceTeachers || []).length);
  const hasFilters = Boolean(searchQuery.trim() || filterResort || filterLevel);
  const isNotFound = !showSkeleton && filteredTeachers.length === 0;
  const emptyTitle = hasFilters
    ? t('adminSchoolMembers.emptyFiltered')
    : isPending
      ? t('adminSchoolMembers.emptyPending')
      : t('adminSchoolMembers.emptyMembers');

  const loadLists = async (schoolId = businessId) => {
    await Promise.all([
      dispatch(getAdminBusinessMembers(schoolId)),
      dispatch(getAdminBusinessPending(schoolId)),
    ]);
    try {
      const usage = await axios.get(`/api/admin/business/${schoolId}/block-usage`, {
        params: { month: currentMonthKey() },
      });
      setUsageMap(usageByTeacherId(usage.data));
    } catch (error) {
      setUsageMap({});
    }
    setHasLoaded(true);
  };

  useEffect(() => {
    if (!isInitialized || !isAdmin) return undefined;
    axios
      .get('/api/business')
      .then((response) => {
        const rows = Array.isArray(response.data) ? response.data : [];
        setSchools(rows.filter((school) => school?.id != null));
      })
      .catch(() => setSchools([]));
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, isInitialized]);

  useEffect(() => {
    if (!isInitialized || !isAdmin) return undefined;

    setHasLoaded(false);
    dispatch(setManagedBusinessId(businessId));
    loadLists(businessId);

    return () => {
      dispatch(setManagedBusinessId(null));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, isAdmin, isInitialized, businessId]);

  useEffect(() => {
    if (!addDialogOpen) return undefined;
    const timer = setTimeout(() => {
      dispatch(getTeachers(0, 'TEACHER', teacherSearch, 0, 25));
    }, 400);
    return () => clearTimeout(timer);
  }, [addDialogOpen, teacherSearch, dispatch]);

  useEffect(() => {
    setPage(0);
  }, [tab, searchQuery, filterResort, filterLevel, setPage]);

  useEffect(() => {
    const maxPage = Math.max(0, Math.ceil(filteredTeachers.length / rowsPerPage) - 1);
    if (page > maxPage) {
      setPage(maxPage);
    }
  }, [filteredTeachers.length, page, rowsPerPage, setPage]);

  if (!isInitialized) {
    return <LoadingScreen isDashboard />;
  }

  if (!isAdmin) {
    return <Navigate to="/access-denied" replace />;
  }

  const handleContactWapp = (teacher) => {
    window.open(
      `https://wa.me/${teacher?.countryCode || ''}${teacher?.cellphone || ''}?text=Hola ${teacher?.name || ''}, `,
      '_blank'
    );
  };

  const handleRowClick = (row) => {
    if (drawerOpen && selectedTeacher?.id === row.id) {
      setDrawerOpen(false);
      setSelectedTeacher(null);
      return;
    }
    setSelectedTeacher(row);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setSelectedTeacher(null);
  };

  const handleOpenAddDialog = () => {
    setTeacherToAdd(null);
    setTeacherSearch('');
    setAddDialogOpen(true);
  };

  const handleCloseAddDialog = () => {
    if (isAdding) return;
    setAddDialogOpen(false);
    setTeacherToAdd(null);
    setTeacherSearch('');
  };

  const handleAddMember = async () => {
    if (!teacherToAdd?.id) return;
    setIsAdding(true);
    try {
      await dispatch(hireTeacher(teacherToAdd));
      enqueueSnackbar(t('adminSchoolMembers.addMember.success'));
      setAddDialogOpen(false);
      setTeacherToAdd(null);
      setTeacherSearch('');
    } catch (error) {
      enqueueSnackbar(errorMessage(error), { variant: 'error' });
    } finally {
      setIsAdding(false);
    }
  };

  const openConfirm = (type, teacher) => {
    setConfirmAction({ type, teacher });
  };

  const closeConfirm = () => {
    if (isConfirming) return;
    setConfirmAction(null);
  };

  const handleConfirmAction = async () => {
    if (!confirmAction?.teacher) return;
    const { type, teacher } = confirmAction;
    setIsConfirming(true);
    try {
      if (type === 'remove') {
        await dispatch(fireTeacher(teacher));
        enqueueSnackbar(t('adminSchoolMembers.remove.success'));
      } else if (type === 'approve') {
        await dispatch(hireTeacher(teacher));
        enqueueSnackbar(t('adminSchoolMembers.approve.success'));
      } else if (type === 'reject') {
        await dispatch(rejectBusinessRequest(teacher));
        enqueueSnackbar(t('adminSchoolMembers.reject.success'));
      }
      setConfirmAction(null);
      if (selectedTeacher?.id === teacher.id) {
        handleCloseDrawer();
      }
    } catch (error) {
      enqueueSnackbar(errorMessage(error), { variant: 'error' });
    } finally {
      setIsConfirming(false);
    }
  };

  const confirmCopy = confirmAction
    ? {
        title: t(`adminSchoolMembers.${confirmAction.type}.title`, {
          name: getSchoolMemberDisplayName(confirmAction.teacher),
        }),
        message: t(`adminSchoolMembers.${confirmAction.type}.message`, {
          name: getSchoolMemberDisplayName(confirmAction.teacher),
        }),
        confirm: t(`adminSchoolMembers.${confirmAction.type}.confirm`),
      }
    : null;

  const renderTableSkeleton = () =>
    Array.from({ length: Math.min(rowsPerPage, 10) }).map((_, index) => (
      <TableRow key={`skeleton-${index}`}>
        {tableHead.map((headCell) => (
          <TableCell key={headCell.id} align={headCell.align}>
            <Skeleton animation="wave" width="80%" height={dense ? 20 : 24} />
          </TableCell>
        ))}
        <TableCell />
      </TableRow>
    ));

  return (
    <Page title={t('adminSchoolMembers.title')}>
      <Container maxWidth={false}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          justifyContent="space-between"
          spacing={1.5}
          sx={{ mb: 1.5 }}
        >
          <Typography component="h1" variant="h5" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
            {t('adminSchoolMembers.heading')}
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel>{t('blockLimits.school')}</InputLabel>
              <Select
                label={t('blockLimits.school')}
                value={businessId}
                onChange={(event) => setBusinessId(Number(event.target.value))}
              >
                {(schools.some((school) => Number(school.id) === businessId)
                  ? schools
                  : [{ id: businessId, name: t('blockLimits.defaultSchool') }, ...schools]
                ).map(
                  (school) => (
                    <MenuItem key={school.id} value={school.id}>
                      {school.name || school.id}
                    </MenuItem>
                  )
                )}
              </Select>
            </FormControl>
            <Button variant="outlined" size="small" onClick={() => setLimitsOpen(true)}>
              {t('blockLimits.schoolTitle')}
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<Iconify icon="eva:plus-fill" />}
              onClick={handleOpenAddDialog}
            >
              {t('adminSchoolMembers.addMember.button')}
            </Button>
          </Stack>
        </Stack>

        <SchoolMembersSummary kpis={kpis} loading={!hasLoaded} />

        <Tabs
          value={tab}
          onChange={(_, value) => setTab(value)}
          variant="scrollable"
          allowScrollButtonsMobile
          sx={{ mb: 2 }}
        >
          <Tab
            value="members"
            label={`${t('adminSchoolMembers.tabs.members')} (${kpis.total})`}
          />
          <Tab
            value="pending"
            label={`${t('adminSchoolMembers.tabs.pending')} (${kpis.pending})`}
          />
        </Tabs>

        <Card
          sx={{
            border: (theme) => `1px solid ${theme.palette.divider}`,
            boxShadow: 'none',
            overflow: 'hidden',
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={1.5}
            sx={{ px: { xs: 2, sm: 2.5 }, pt: 2, pb: 1.5 }}
          >
            <TextField
              fullWidth
              size="small"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={t('adminSchoolMembers.searchPlaceholder')}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
                  </InputAdornment>
                ),
              }}
            />
            <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 200 } }}>
              <InputLabel>{t('adminSchoolMembers.resort')}</InputLabel>
              <Select
                label={t('adminSchoolMembers.resort')}
                value={filterResort}
                onChange={(event) => setFilterResort(event.target.value)}
              >
                <MenuItem value="">{t('adminSchoolMembers.allResorts')}</MenuItem>
                {resortOptions.map((resort) => (
                  <MenuItem key={resort} value={resort}>
                    {formatAdminBookingResortLabel(resort, t)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 160 } }}>
              <InputLabel>{t('adminSchoolMembers.level')}</InputLabel>
              <Select
                label={t('adminSchoolMembers.level')}
                value={filterLevel}
                onChange={(event) => setFilterLevel(event.target.value)}
              >
                <MenuItem value="">{t('adminSchoolMembers.allLevels')}</MenuItem>
                {levelOptions.map((level) => (
                  <MenuItem key={level} value={String(level)}>
                    {level}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>

          <Divider />

          <Scrollbar>
            <Hidden smDown>
              <TableContainer sx={{ minWidth: 800, position: 'relative' }}>
                <Table size={dense ? 'small' : 'medium'}>
                  <TableHeadCustom
                    headLabel={tableHead}
                    appendTrailingActionsLabel
                    sx={{
                      bgcolor: 'background.neutral',
                      '& .MuiTableCell-head': {
                        bgcolor: 'background.neutral',
                        verticalAlign: 'middle',
                      },
                    }}
                  />
                  <TableBody>
                    {showSkeleton
                      ? renderTableSkeleton()
                      : pagedTeachers.map((row) => (
                          <SchoolMemberTableRow
                            key={row.id}
                            row={row}
                            selected={drawerOpen && selectedTeacher?.id === row.id}
                            isPending={isPending}
                            onClick={() => handleRowClick(row)}
                            onEvents={() => navigate(PATH_DASHBOARD.admin.events(row.id))}
                            onWapp={() => handleContactWapp(row)}
                            onApprove={() => openConfirm('approve', row)}
                            onReject={() => openConfirm('reject', row)}
                            onRemove={() => openConfirm('remove', row)}
                            overSickLimit={isOverSickLimit(usageMap[row.id])}
                          />
                        ))}
                    {!showSkeleton && (
                      <TableNoData isNotFound={isNotFound} title={emptyTitle} hideImage colSpan={6} />
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Hidden>

            <Hidden smUp>
              <Box sx={{ px: 1.5, py: 1 }}>
                {showSkeleton
                  ? Array.from({ length: Math.min(rowsPerPage, 5) }).map((_, index) => (
                      <Card key={`card-skeleton-${index}`} sx={{ width: '100%', my: 0.5, p: 2, boxShadow: 'none' }}>
                        <Skeleton animation="wave" variant="text" width="60%" height={28} />
                        <Skeleton animation="wave" variant="text" width="40%" />
                        <Skeleton animation="wave" variant="text" width="50%" />
                      </Card>
                    ))
                  : pagedTeachers.map((row) => (
                      <SchoolMemberTableCard
                        key={row.id}
                        row={row}
                        selected={drawerOpen && selectedTeacher?.id === row.id}
                        isPending={isPending}
                        onClick={() => handleRowClick(row)}
                        onApprove={() => openConfirm('approve', row)}
                        onReject={() => openConfirm('reject', row)}
                        onRemove={() => openConfirm('remove', row)}
                        overSickLimit={isOverSickLimit(usageMap[row.id])}
                      />
                    ))}
                {!showSkeleton && isNotFound && (
                  <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
                    {emptyTitle}
                  </Typography>
                )}
              </Box>
            </Hidden>
          </Scrollbar>

          <Box sx={{ position: 'relative' }}>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={filteredTeachers.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              onRowsPerPageChange={(event) => {
                onChangeRowsPerPage(event);
                setPage(0);
              }}
            />
            <FormControlLabel
              control={<Switch checked={dense} onChange={onChangeDense} />}
              label={t('adminSchoolMembers.dense')}
              sx={{ px: 3, py: 1.5, top: 0, position: { md: 'absolute' } }}
            />
          </Box>
        </Card>

        <TeacherDetailsDrawer
          open={drawerOpen}
          onClose={handleCloseDrawer}
          teacher={selectedTeacher}
          businessId={businessId}
          onWapp={() => handleContactWapp(selectedTeacher)}
          onEvents={() => selectedTeacher?.id && navigate(PATH_DASHBOARD.admin.events(selectedTeacher.id))}
          onConfirm={isPending ? () => openConfirm('approve', selectedTeacher) : undefined}
          onDecline={
            selectedTeacher
              ? () => openConfirm(isPending ? 'reject' : 'remove', selectedTeacher)
              : undefined
          }
          confirmLabel={t('adminSchoolMembers.menu.approve')}
          declineLabel={
            isPending ? t('adminSchoolMembers.menu.reject') : t('adminSchoolMembers.menu.remove')
          }
          confirmIcon="eva:checkmark-circle-2-fill"
        />

        <BlockLimitsDialog
          open={limitsOpen}
          onClose={() => setLimitsOpen(false)}
          businessId={businessId}
          onSaved={() => loadLists(businessId)}
        />

        <DialogAnimate open={addDialogOpen} onClose={handleCloseAddDialog}>
          <DialogTitle>{t('adminSchoolMembers.addMember.title')}</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {t('adminSchoolMembers.addMember.description')}
            </Typography>
            <Autocomplete
              options={addableTeachers}
              value={teacherToAdd}
              onChange={(_, value) => setTeacherToAdd(value)}
              onInputChange={(_, value, reason) => {
                if (reason === 'input' || reason === 'clear') {
                  setTeacherSearch(value);
                }
              }}
              getOptionLabel={getTeacherLabel}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              loading={isSearchingTeachers}
              filterOptions={(options) => options}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={t('adminSchoolMembers.addMember.searchLabel')}
                  placeholder={t('adminSchoolMembers.addMember.searchPlaceholder')}
                  autoFocus
                />
              )}
              noOptionsText={t('adminSchoolMembers.addMember.noTeachers')}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseAddDialog} disabled={isAdding}>
              {t('adminSchoolMembers.addMember.cancel')}
            </Button>
            <LoadingButton
              variant="contained"
              onClick={handleAddMember}
              loading={isAdding}
              disabled={!teacherToAdd?.id}
            >
              {t('adminSchoolMembers.addMember.confirm')}
            </LoadingButton>
          </DialogActions>
        </DialogAnimate>

        <DialogAnimate open={Boolean(confirmAction)} onClose={closeConfirm}>
          <DialogTitle>{confirmCopy?.title}</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary">
              {confirmCopy?.message}
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={closeConfirm} disabled={isConfirming}>
              {t('adminSchoolMembers.addMember.cancel')}
            </Button>
            <LoadingButton
              variant="contained"
              color={confirmAction?.type === 'approve' ? 'primary' : 'error'}
              onClick={handleConfirmAction}
              loading={isConfirming}
            >
              {confirmCopy?.confirm}
            </LoadingButton>
          </DialogActions>
        </DialogAnimate>
      </Container>
    </Page>
  );
}
