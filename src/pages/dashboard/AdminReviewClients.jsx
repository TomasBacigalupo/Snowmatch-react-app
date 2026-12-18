import { paramCase } from 'change-case';
import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { useTranslation } from 'react-i18next';
// @mui
import {
  Box,
  Button,
  Card,
  Table,
  Switch,
  Tooltip,
  TableBody,
  TableCell,
  TableRow,
  Container,
  IconButton,
  TableContainer,
  TablePagination,
  FormControlLabel,
  DialogTitle,
  Divider,
  Stack,
  Typography,
  Skeleton,
} from '@mui/material';
import Hidden from 'src/components/LegacyHidden';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// hooks
import useTable from '../../hooks/useTable';
import useAuth from '../../hooks/useAuth';
// components
import Page from '../../components/Page';
import Iconify from '../../components/Iconify';
import Scrollbar from '../../components/Scrollbar';
import { TableEmptyRows, TableHeadCustom, TableNoData, TableSelectedActions } from '../../components/table';
// sections
import { AdminTableToolbar } from '../../sections/@dashboard/admin/list';
import ClientAcquisitionSummary from '../../sections/@dashboard/admin/list/ClientAcquisitionSummary';
import { useDispatch, useSelector } from '../../redux/store';
import {
  getTeachers,
  getResortAdminClients,
  openModal,
  closeModal,
  setClientContacted,
} from '../../redux/slices/admin';
import { DialogAnimate } from '../../components/animate';
import DeclineForm from '../../sections/@dashboard/admin/DeclineForm';
import AdminTableCard from 'src/sections/@dashboard/admin/list/AdminTableCard';
import AdminTableRowClients from 'src/sections/@dashboard/admin/list/AdminTableRowClients';
import ClientDetailsDrawer from 'src/sections/@dashboard/admin/list/ClientDetailsDrawer';
import CreateStudentModal from 'src/sections/@dashboard/admin/CreateStudentModal';
import axios from '../../utils/axios';

// ----------------------------------------------------------------------

const ROLE_OPTIONS = ['TEACHER', 'STUDENT'];

// ----------------------------------------------------------------------

export default function AdminReviewClients() {
  const {
    dense,
    page,
    order,
    orderBy,
    rowsPerPage,
    setPage,
    selected,
    setSelected,
    onSelectRow,
    onSelectAllRows,
    onSort,
    onChangeDense,
    onChangeRowsPerPage,
  } = useTable({ defaultRowsPerPage: 10 });

  const navigate = useNavigate();
  const { isResortAdmin } = useAuth();
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const tableHead = useMemo(() => {
    const head = [
      { id: 'id', label: t('adminClients.table.id'), align: 'left' },
      { id: 'name', label: t('adminClients.table.name'), align: 'left' },
      { id: 'phone', label: t('adminClients.table.phone'), align: 'left' },
      { id: 'email', label: t('adminClients.table.email'), align: 'left' },
      { id: 'level', label: t('adminClients.table.level'), align: 'left' },
      { id: 'contacted', label: t('adminClients.table.contacted'), align: 'center' },
    ];
    return isResortAdmin ? head.filter((col) => col.id !== 'contacted') : head;
  }, [isResortAdmin, t]);

  const [tableData, setTableData] = useState([]);
  const [filterNameInput, setFilterNameInput] = useState('');
  const [filterName, setFilterName] = useState('');
  const [filterRole] = useState(ROLE_OPTIONS[1]);
  const [filterLevel] = useState(0);
  const [filterResort, setFilterResort] = useState('');
  const [filterContacted, setFilterContacted] = useState('');
  const [filterHasBooking, setFilterHasBooking] = useState('');
  const [isLoadingClients, setIsLoadingClients] = useState(true);
  const [hasLoadedClients, setHasLoadedClients] = useState(false);
  const [acquisition, setAcquisition] = useState(null);
  const [isLoadingAcquisition, setIsLoadingAcquisition] = useState(false);

  const debounceRef = useRef(null);
  const fetchSeq = useRef(0);

  const [selectedClient, setSelectedClient] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [createClientOpen, setCreateClientOpen] = useState(false);

  const handleFilterName = (value) => {
    setFilterNameInput(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setFilterName(value);
      setPage(0);
    }, 400);
  };

  const handleFilterRole = () => {};
  const handleFilterLevel = () => {};

  const handleFilterResort = (event) => {
    setFilterResort(event.target.value);
    setPage(0);
  };

  const handleFilterContacted = (event) => {
    setFilterContacted(event.target.value);
    setPage(0);
  };

  const handleFilterHasBooking = (event) => {
    setFilterHasBooking(event.target.value);
    setPage(0);
  };

  const handleDeclineOpenModal = (email) => {
    dispatch(openModal(email));
  };

  const handleDeclineCloseModal = () => {
    dispatch(closeModal());
  };

  const handleDeleteRows = (selectedRows) => {
    const deleteRows = tableData.filter((row) => !selectedRows.includes(row.id));
    setSelected([]);
    setTableData(deleteRows);
  };

  const handleEditRow = (id) => {
    navigate(PATH_DASHBOARD.user.edit(paramCase(String(id))));
  };

  const handleConfirmRow = (id) => {
    navigate(PATH_DASHBOARD.admin.confirm(id));
  };

  const handleContactWapp = (countryCode, cellphone, name) => {
    window.open(`https://wa.me/${countryCode}${cellphone}?text=Hola ${name}, `, '_blank');
  };

  const denseHeight = dense ? 52 : 72;
  const isNotFound = !tableData.length;
  const showTableSkeleton = isLoadingClients || !hasLoadedClients;

  const dispatch = useDispatch();
  const { teachers, isOpenModal, selectedEmail } = useSelector((state) => state.admin);

  const fetchClients = async (pageNum, size) => {
    const seq = ++fetchSeq.current;
    setIsLoadingClients(true);
    try {
      if (isResortAdmin) {
        await dispatch(getResortAdminClients(pageNum, filterName, size));
      } else {
        await dispatch(
          getTeachers(pageNum, filterRole, filterName, filterLevel, size, filterResort, 'id', {
            contacted: filterContacted,
            hasBooking: filterHasBooking,
          })
        );
      }
    } finally {
      if (seq === fetchSeq.current) {
        setIsLoadingClients(false);
        setHasLoadedClients(true);
      }
    }
  };

  const fetchAcquisition = async () => {
    if (isResortAdmin) return;
    setIsLoadingAcquisition(true);
    try {
      const response = await axios.get('/api/admin/users/acquisition?role=STUDENT');
      setAcquisition(response.data || null);
    } catch (error) {
      enqueueSnackbar(t('adminClients.summary.loadError'), { variant: 'error' });
      setAcquisition(null);
    } finally {
      setIsLoadingAcquisition(false);
    }
  };

  const onChangePage2 = (event, newPage) => {
    fetchClients(newPage, rowsPerPage);
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    onChangeRowsPerPage(event);
    setPage(0);
    fetchClients(0, Number(event.target.value));
  };

  const handleRowClick = (row) => {
    setSelectedClient(row);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedClient(null);
  };

  const handleClientCreated = () => {
    enqueueSnackbar(t('adminBookings.createStudent.successCreated'), { variant: 'success' });
    fetchClients(page, rowsPerPage);
    fetchAcquisition();
  };

  useEffect(() => {
    setTableData(teachers ?? []);
  }, [teachers]);

  useEffect(() => {
    fetchClients(0, rowsPerPage);
    setPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterRole, filterName, filterLevel, filterResort, filterContacted, filterHasBooking, isResortAdmin]);

  useEffect(() => {
    fetchAcquisition();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isResortAdmin]);

  const renderTableSkeleton = () =>
    Array.from({ length: Math.min(rowsPerPage, 10) }).map((_, index) => (
      <TableRow key={`skeleton-${index}`}>
        {tableHead.map((headCell) => (
          <TableCell key={headCell.id} align={headCell.align}>
            <Skeleton animation="wave" width="80%" height={dense ? 20 : 24} />
          </TableCell>
        ))}
      </TableRow>
    ));

  return (
    <Page title={t('adminClients.pageTitle')}>
      <Container maxWidth={false}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          justifyContent="space-between"
          spacing={1.5}
          sx={{ mb: 1.5 }}
        >
          <Typography component="h1" variant="h5" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
            {t('adminClients.heading')}
          </Typography>

          <Button
            variant="contained"
            size="small"
            startIcon={<Iconify icon="eva:plus-fill" />}
            onClick={() => setCreateClientOpen(true)}
          >
            {t('adminClients.createClient')}
          </Button>
        </Stack>

        {!isResortAdmin && (
          <ClientAcquisitionSummary summary={acquisition} loading={isLoadingAcquisition} />
        )}

        <Card
          sx={{
            border: (theme) => `1px solid ${theme.palette.divider}`,
            boxShadow: 'none',
            overflow: 'hidden',
          }}
        >
          <Box sx={{ px: { xs: 2, sm: 2.5 }, pt: 2, pb: 1.5 }}>
            <AdminTableToolbar
              filterName={filterNameInput}
              filterRole={filterRole}
              filterLevel={filterLevel}
              filterResort={filterResort}
              filterContacted={filterContacted}
              filterHasBooking={filterHasBooking}
              onFilterName={handleFilterName}
              onFilterRole={handleFilterRole}
              onFilterLevel={handleFilterLevel}
              onFilterResort={handleFilterResort}
              onFilterContacted={handleFilterContacted}
              onFilterHasBooking={handleFilterHasBooking}
              optionsRole={ROLE_OPTIONS}
              showRole={false}
              showLevel={false}
              showMountain={false}
              showTeacherId={false}
              showMonth={false}
              showStudentId={false}
              showSearchAdmin={false}
              showResort={!isResortAdmin}
              showClientFilters={!isResortAdmin}
            />
          </Box>

          <Divider />

          <Scrollbar>
            <Hidden smDown>
              <TableContainer sx={{ minWidth: 800, position: 'relative' }}>
                {selected.length > 0 && (
                  <TableSelectedActions
                    dense={dense}
                    numSelected={selected.length}
                    rowCount={tableData.length}
                    onSelectAllRows={(checked) =>
                      onSelectAllRows(checked, tableData?.map((row) => row.id))
                    }
                    actions={
                      <Tooltip title={t('adminClients.deleteTooltip')}>
                        <IconButton color="primary" onClick={() => handleDeleteRows(selected)}>
                          <Iconify icon="eva:trash-2-outline" />
                        </IconButton>
                      </Tooltip>
                    }
                  />
                )}

                <Table size={dense ? 'small' : 'medium'}>
                  <TableHeadCustom
                    order={order}
                    orderBy={orderBy}
                    headLabel={tableHead}
                    rowCount={tableData?.length ?? 0}
                    numSelected={selected.length}
                    onSort={onSort}
                    onSelectAllRows={(checked) =>
                      onSelectAllRows(checked, tableData?.map((row) => row.id))
                    }
                    sx={{
                      bgcolor: 'background.neutral',
                      '& .MuiTableCell-head': {
                        bgcolor: 'background.neutral',
                        verticalAlign: 'middle',
                      },
                      '& .MuiTableCell-head:not(.MuiTableCell-paddingCheckbox)': {
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      },
                    }}
                  />

                  <TableBody>
                    {showTableSkeleton
                      ? renderTableSkeleton()
                      : tableData?.map((row) => (
                          <AdminTableRowClients
                            key={row.id ?? row.userId}
                            row={row}
                            selected={selected.includes(row.id)}
                            onSelectRow={() => onSelectRow(row.id)}
                            onEditRow={() => handleEditRow(row.id)}
                            onConfirmRow={() => handleConfirmRow(row.id)}
                            onDeclineRow={() => handleDeclineOpenModal(row.email)}
                            onWapp={() =>
                              handleContactWapp(row.countryCode, row.cellphone, row.name)
                            }
                            onEvents={() => navigate(PATH_DASHBOARD.admin.events(row.id))}
                            onContactedChange={
                              isResortAdmin
                                ? undefined
                                : (contacted) => dispatch(setClientContacted(row.id, contacted))
                            }
                            onClick={() => handleRowClick(row)}
                          />
                        ))}

                    {!showTableSkeleton && <TableEmptyRows height={denseHeight} emptyRows={0} />}
                    <TableNoData
                      isNotFound={!showTableSkeleton && isNotFound}
                      title={t('adminClients.emptyState')}
                      hideImage
                    />
                  </TableBody>
                </Table>
              </TableContainer>
            </Hidden>

            <Hidden smUp>
              {showTableSkeleton
                ? Array.from({ length: Math.min(rowsPerPage, 5) }).map((_, index) => (
                    <Card key={`card-skeleton-${index}`} sx={{ width: '100%', my: 0.5, p: 2 }}>
                      <Skeleton animation="wave" variant="text" width="60%" height={28} />
                      <Skeleton animation="wave" variant="text" width="40%" />
                      <Skeleton animation="wave" variant="text" width="50%" />
                    </Card>
                  ))
                : tableData?.map((row) => (
                    <AdminTableCard
                      key={row.id ?? row.userId}
                      row={row}
                      selected={selected.includes(row.id)}
                      onSelectRow={() => onSelectRow(row.id)}
                      onEditRow={() => handleEditRow(row.id)}
                      onConfirmRow={() => handleConfirmRow(row.id)}
                      onDeclineRow={() => handleDeclineOpenModal(row.email)}
                      onWapp={() => handleContactWapp(row.countryCode, row.cellphone, row.name)}
                      onEvents={() => navigate(PATH_DASHBOARD.admin.events(row.id))}
                      onContactedChange={
                        isResortAdmin
                          ? undefined
                          : (contacted) => dispatch(setClientContacted(row.id, contacted))
                      }
                      onClick={() => handleRowClick(row)}
                      showRole={false}
                      showStudentLevel
                    />
                  ))}
            </Hidden>
          </Scrollbar>

          <Box sx={{ position: 'relative' }}>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={-1}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={onChangePage2}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
            <FormControlLabel
              control={<Switch checked={dense} onChange={onChangeDense} />}
              label={t('adminClients.dense')}
              sx={{ px: 3, py: 1.5, top: 0, position: { md: 'absolute' } }}
            />
          </Box>
        </Card>

        <DialogAnimate open={isOpenModal} onClose={handleDeclineCloseModal}>
          <DialogTitle>{t('adminClients.declineDialogTitle')}</DialogTitle>
          <DeclineForm email={selectedEmail} onCancel={handleDeclineCloseModal} />
        </DialogAnimate>

        <ClientDetailsDrawer
          open={isDrawerOpen}
          onClose={handleCloseDrawer}
          client={selectedClient}
        />

        <CreateStudentModal
          open={createClientOpen}
          onClose={() => setCreateClientOpen(false)}
          onCreated={handleClientCreated}
        />
      </Container>
    </Page>
  );
}
