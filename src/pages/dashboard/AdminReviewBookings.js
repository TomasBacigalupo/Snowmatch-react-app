import { paramCase } from 'change-case';
import { useState, useEffect, useMemo } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ADMIN_BOOKING_RESORT_FILTER_OPTIONS } from 'src/utils/adminBookingResortOptions';
import { bookingMatchesCustomerSearch } from 'src/utils/adminBookingParticipants';
import { TEACHER_QUICK_CHIPS } from 'src/utils/teacherQuickChips';
// @mui
import {
  Box,
  Card,
  Table,
  Switch,
  Button,
  Tooltip,
  Divider,
  TableBody,
  TableCell,
  TableRow,
  Container,
  IconButton,
  TableContainer,
  TablePagination,
  FormControlLabel,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
  Skeleton,
  Stack,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import Hidden from 'src/components/LegacyHidden';

// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// hooks
import useTable, { emptyRows } from '../../hooks/useTable';
// _mock_
import { _userList } from '../../_mock';
// components
import Page from '../../components/Page';
import Iconify from '../../components/Iconify';
import Scrollbar from '../../components/Scrollbar';
import { TableEmptyRows, TableHeadCustom, TableNoData, TableSelectedActions } from '../../components/table';
// sections
import { AdminTableToolbar, AdminTableRow } from '../../sections/@dashboard/admin/list';
//cosas de fede
import { useDispatch, useSelector, store } from '../../redux/store';
import {
  getTeachers,
  getResortAdminTeachers,
  openModal,
  closeModal,
  getBooking,
  getBookings,
  getResortAdminBookings,
  fetchAllBookingsForExport,
  getBookingIntents,
  getResortAdminBookingIntents,
  openEditBookingModal,
  closeEditBookingModal,
  deleteBooking,
  openDeleteModal,
  closeDeleteModal,
} from '../../redux/slices/admin';
import { DialogAnimate } from '../../components/animate';
import DeclineForm from '../../sections/@dashboard/admin/DeclineForm';
import AdminTableCard from 'src/sections/@dashboard/admin/list/AdminTableCard';
import AdminBookingTableRow from 'src/sections/@dashboard/admin/list/AdminBookingTableRow';
import AdminBookingTableCard from 'src/sections/@dashboard/admin/list/AdminBookingTableCard';
import AdminBookingIntentTableRow from 'src/sections/@dashboard/admin/list/AdminBookingIntentTableRow';
import GearBookingModal from 'src/sections/@dashboard/admin/GearBookingModal';
import BookingSummary from 'src/sections/@dashboard/admin/list/BookingSummary';
import useAuth from 'src/hooks/useAuth';
import BookingDetailsDrawer from 'src/sections/@dashboard/admin/list/BookingDetailsDrawer';
import BookingEditModal from 'src/sections/@dashboard/admin/list/BookingEditModal';
import GearBookingEditModal from 'src/sections/@dashboard/admin/list/GearBookingEditModal';
import { normalizeBookingIntent } from 'src/utils/normalizeBookingIntent';
import { buildGearBookingsCsv, downloadCsv } from 'src/utils/exportGearBookingsCsv';
import {
  bookingMatchesRentalDateRange,
  fetchRentalLinesForBookings,
  yearsInDateRange,
} from 'src/utils/gearRentalDateRange';

// ---------------------------------------------------------------------

/** Build a minimal teacher option so Autocomplete can show chip/ID selections. */
function teacherOptionFromId(id, teachersList = []) {
  if (id === '' || id == null) return null;
  const found = (teachersList || []).find((t) => String(t?.id) === String(id));
  if (found) return found;
  const chip = TEACHER_QUICK_CHIPS.find((t) => String(t.value) === String(id));
  if (chip) return { id: chip.value, name: chip.name, lastname: '' };
  return { id, name: '', lastname: '' };
}

/** Display label for the top teacher Autocomplete (must match toolbar getOptionLabel). */
function getTeacherFilterLabel(teacher) {
  if (!teacher) return '';
  if (typeof teacher === 'string') return teacher;
  const name = `${teacher.name || ''} ${teacher.lastname || ''}`.trim();
  if (name) return teacher.id != null ? `${name} (ID: ${teacher.id})` : name;
  return teacher.id != null ? String(teacher.id) : '';
}

const ROLE_OPTIONS = [
  'PENDING', 'ACCEPTED', 'DECLINED'
];

function sumBookingHours(row) {
  if (!row.eventList?.length) return 0;
  let total = 0;
  row.eventList.forEach((event) => {
    const start = new Date(event.start);
    const end = new Date(event.end);
    const durationInHours = (end - start) / (1000 * 60 * 60);
    if (durationInHours === 4) {
      total += 3;
    } else if (durationInHours > 5) {
      total += 6;
    } else {
      total += durationInHours;
    }
  });
  return total;
}

function compareAdminBookings(rowA, rowB, orderBy, order) {
  const dir = order === 'desc' ? -1 : 1;
  const cmpNum = (a, b) => {
    if (a < b) return -1 * dir;
    if (a > b) return 1 * dir;
    return 0;
  };
  const cmpStr = (a, b) => {
    const sa = String(a ?? '').toLowerCase();
    const sb = String(b ?? '').toLowerCase();
    if (sa < sb) return -1 * dir;
    if (sa > sb) return 1 * dir;
    return 0;
  };
  switch (orderBy) {
    case 'student':
      return cmpStr(
        `${rowA.student?.name || ''} ${rowA.student?.lastname || ''}`.trim(),
        `${rowB.student?.name || ''} ${rowB.student?.lastname || ''}`.trim()
      );
    case 'teacher':
      return cmpStr(
        `${rowA.teacher?.name || ''} ${rowA.teacher?.lastname || ''}`.trim(),
        `${rowB.teacher?.name || ''} ${rowB.teacher?.lastname || ''}`.trim()
      );
    case 'events':
      return cmpNum(rowA.eventList?.length || 0, rowB.eventList?.length || 0);
    case 'hours':
      return cmpNum(sumBookingHours(rowA), sumBookingHours(rowB));
    case 'dates': {
      const da = rowA.eventList?.length ? new Date(rowA.eventList[0].start).getTime() : 0;
      const db = rowB.eventList?.length ? new Date(rowB.eventList[0].start).getTime() : 0;
      return cmpNum(da, db);
    }
    case 'capacity':
      return cmpNum(
        (rowA.adults || 0) + (rowA.children || 0),
        (rowB.adults || 0) + (rowB.children || 0)
      );
    case 'price':
      return cmpNum(Number(rowA.price) || 0, Number(rowB.price) || 0);
    case 'internalComment':
      return cmpStr(rowA.internalComment, rowB.internalComment);
    case 'includes':
      return cmpNum(
        (rowA.includesLunch ? 1 : 0) + (rowA.includesEquipments ? 2 : 0),
        (rowB.includesLunch ? 1 : 0) + (rowB.includesEquipments ? 2 : 0)
      );
    case 'paymentStatus':
      return cmpStr(rowA.paymentStatus, rowB.paymentStatus);
    case 'state':
      return cmpStr(rowA.state, rowB.state);
    case 'comments':
      return cmpStr(
        `${rowA.internalComment || ''} ${rowA.userComment || ''}`,
        `${rowB.internalComment || ''} ${rowB.userComment || ''}`
      );
    case 'resort':
      return cmpStr(rowA.resort, rowB.resort);
    case 'id':
    default:
      return cmpNum(Number(rowA.id) || 0, Number(rowB.id) || 0);
  }
}

function applyBookingListFilters(
  rows,
  { filterResort, filterYear, filterName, order, orderBy, skipYearFilter = false }
) {
  let result = rows ?? [];
  if (filterResort) {
    const resortLabel = ADMIN_BOOKING_RESORT_FILTER_OPTIONS.find((o) => o.value === filterResort)?.label;
    result = result.filter(
      (row) => row.resort === (resortLabel ?? filterResort) || row.resort === filterResort
    );
    if (filterYear && !skipYearFilter) {
      result = result.filter(
        (row) =>
          Array.isArray(row.eventList) &&
          row.eventList.some((e) => new Date(e.start).getFullYear() === filterYear)
      );
    }
  }
  if (filterName?.trim()) {
    result = result.filter((row) => bookingMatchesCustomerSearch(row, filterName));
  }
  const stabilized = result.map((el, index) => [el, index]);
  stabilized.sort((a, b) => {
    const ord = compareAdminBookings(a[0], b[0], orderBy, order);
    if (ord !== 0) return ord;
    return a[1] - b[1];
  });
  return stabilized.map((el) => el[0]);
}

// ----------------------------------------------------------------------

export function AdminBookingsPage({ bookingListKind, pageTitle, heading }) {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const tableHead = useMemo(
    () => [
      { id: 'student', label: t('adminBookings.table.student'), align: 'left' },
      { id: 'teacher', label: t('adminBookings.table.teacher'), align: 'left' },
      { id: 'dates', label: t('adminBookings.table.dates'), align: 'left', width: 188 },
      { id: 'price', label: t('adminBookings.table.price'), align: 'left', width: 100 },
      { id: 'paymentStatus', label: t('adminBookings.table.paymentStatus'), align: 'left', width: 128 },
      { id: 'invoiceCreated', label: t('adminBookings.table.invoiceCreated'), align: 'center', width: 148 },
      { id: 'actions', label: t('adminBookings.table.actions'), align: 'right', width: 112 },
    ],
    [t]
  );

  const tableHeadGear = useMemo(
    () => [
      { id: 'id', label: t('adminBookings.table.id'), align: 'left' },
      { id: 'student', label: t('adminBookings.table.student'), align: 'left' },
      { id: 'state', label: t('adminBookings.table.state'), align: 'left' },
      { id: 'resort', label: t('adminBookings.table.center'), align: 'left' },
      { id: 'price', label: t('adminBookings.table.price'), align: 'left' },
      { id: 'paymentStatus', label: t('adminBookings.table.paymentStatus'), align: 'left' },
      { id: 'invoiceCreated', label: t('adminBookings.table.invoiceCreated'), align: 'center' },
      { id: 'comments', label: t('adminBookings.table.notes'), align: 'left' },
      { id: 'actions', label: t('adminBookings.table.actions'), align: 'right' },
    ],
    [t]
  );

  const tableHeadIntent = useMemo(
    () => [
      { id: 'student', label: t('adminBookings.table.student'), align: 'left' },
      { id: 'teacher', label: t('adminBookings.table.teacher'), align: 'left' },
      { id: 'dates', label: t('adminBookings.table.dates'), align: 'left', width: 188 },
      { id: 'price', label: t('adminBookings.table.price'), align: 'left', width: 100 },
      { id: 'paymentStatus', label: t('adminBookings.table.paymentStatus'), align: 'left', width: 128 },
      { id: 'actions', label: t('adminBookings.table.actions'), align: 'right', width: 220 },
    ],
    [t]
  );

  const {
    dense,
    page,
    order,
    orderBy,
    setOrderBy,
    rowsPerPage,
    setPage,
    //
    selected,
    setSelected,
    onSelectRow,
    onSelectAllRows,
    //
    onSort,
    onChangeDense,
    onChangePage,
    onChangeRowsPerPage,
  } = useTable({
    defaultOrderBy: 'id',
    defaultOrder: 'desc',
    defaultRowsPerPage: bookingListKind === 'lesson' ? 5 : 25,
  });

  const { user, isResortAdmin } = useAuth();
  const lockedResort = isResortAdmin ? user?.managedResort : null;

  const navigate = useNavigate();
  const location = useLocation();

  const [tableData, setTableData] = useState([]);
  const [openDrawer, setOpenDrawer] = useState(false);
  const [filterName, setFilterName] = useState('');
  const [filterRole, setFilterRole] = useState(ROLE_OPTIONS[0]);
  const [filterLevel, setFilterLevel] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  const handleCreateLessonBooking = () => {
    navigate(PATH_DASHBOARD.admin.bookingNew, {
      state: {
        returnTo: `${location.pathname}${location.search}`,
      },
    });
  };
  const [filterMonth, setFilterMonth] = useState(() =>
    bookingListKind === 'gear' ? String(new Date().getMonth() + 1).padStart(2, '0') : ''
  );
  const [filterTeacherId, setFilterTeacherId] = useState('');
  const [filterStudentId, setFilterStudentId] = useState('');
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  /** Selected teacher for Autocomplete (name search → ID → bookings filter). */
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [teacherSearchInput, setTeacherSearchInput] = useState('');
  const [isSearchingTeachers, setIsSearchingTeachers] = useState(false);
  const [teachersSearchError, setTeachersSearchError] = useState(false);
  const [filterResort, setFilterResort] = useState(() =>
    bookingListKind === 'lesson' ? (lockedResort || 'CERRO_CATEDRAL') : (lockedResort || '')
  );
  /** Calendar year for month/day filters (must match lesson event dates in DB). */
  const [filterYear, setFilterYear] = useState(() => new Date().getFullYear());
  const [filterDate, setFilterDate] = useState(null);
  const [listTab, setListTab] = useState(0);
  const filterStatus = 'all';
  const activeListTab = bookingListKind === 'lesson' ? listTab : 0;
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [bookingToEdit, setBookingToEdit] = useState(null);
  const [selectedIntent, setSelectedIntent] = useState(null);
  const [hasLoadedBookings, setHasLoadedBookings] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [filterRentalDateRange, setFilterRentalDateRange] = useState([null, null]);
  const [rentalRangeRows, setRentalRangeRows] = useState(null);
  const [rentalLinesByBookingId, setRentalLinesByBookingId] = useState(() => new Map());
  const [isLoadingRentalLines, setIsLoadingRentalLines] = useState(false);

  const isRentalDateRangeActive =
    bookingListKind === 'gear' &&
    Boolean(filterRentalDateRange?.[0] && filterRentalDateRange?.[1]);

  const handleFilterName = (filterName) => {
    setFilterName(filterName);
    setPage(0);
  };

  const handleDeclineOpenModal = (email) => {
    dispatch(openModal(email));
  };

  const handleDeclineCloseModal = () => {
    dispatch(closeModal());
  };

  const handleEditCloseModal = () => {
    dispatch(closeEditBookingModal());
  };

  const handleDeleteCloseModal = () => {
    dispatch(closeDeleteModal());
  };

  const handleConfirmDelete = () => {
    dispatch(deleteBooking(selectedBookingId));
    dispatch(closeDeleteModal());
  };

  const handleFilterRole = (event) => {
    setFilterRole(event.target.value);
  };

  const handleFilterLevel = (event) => {
    setFilterLevel(event.target.value);
  };

  const dispatchBookings = (partial = {}) => {
    const teacherForQuery = bookingListKind === 'gear' ? '' : (partial.teacherId ?? filterTeacherId);
    const dayArg =
      'day' in partial
        ? partial.day == null
          ? undefined
          : partial.day
        : filterDate
          ? new Date(filterDate).getDate()
          : undefined;
    const stateArg =
      partial.state !== undefined
        ? partial.state
        : filterStatus !== 'all'
          ? filterStatus
          : undefined;
    // Resort filter is handled entirely client-side because the DB has inconsistent
    // formats (CERRO_CATEDRAL and "Cerro Catedral"). Sending resort to the API only
    // returns one format. Instead: send no resort, load a larger batch (2000 covers
    // a full season at any resort), and filter both formats client-side.
    const resortValue = partial.resort !== undefined ? partial.resort : filterResort;
    const resortActive = !!resortValue;
    const resortForApi = '';
    const effectiveSize = resortActive ? 2000 : (partial.rowsPerPage ?? rowsPerPage);
    const effectivePage = resortActive ? 0 : (partial.page ?? page);
    if (isResortAdmin) {
      dispatch(
        getResortAdminBookings(
          teacherForQuery,
          partial.studentId ?? filterStudentId,
          partial.month ?? filterMonth,
          effectivePage,
          effectiveSize,
          dayArg,
          partial.bookingKind ?? bookingListKind,
          partial.year ?? filterYear,
          stateArg
        )
      );
    } else {
      const unassignedOnly = String(teacherForQuery) === 'unassigned';
      dispatch(
        getBookings(
          unassignedOnly ? '' : teacherForQuery,
          partial.studentId ?? filterStudentId,
          partial.month ?? filterMonth,
          effectivePage,
          effectiveSize,
          resortForApi,
          dayArg,
          partial.bookingKind ?? bookingListKind,
          partial.year ?? filterYear,
          stateArg,
          undefined,
          unassignedOnly
        )
      );
    }
  };

  const handleFilterMonth = (event) => {
    setFilterMonth(event.target.value);
    setPage(0);
    dispatchBookings({ month: event.target.value });
  };

  const handleFilterYear = (event) => {
    const y = Number(event.target.value);
    setFilterYear(y);
    setPage(0);
    dispatchBookings({ year: y });
  };

  const handleFilterResort = (event) => {
    if (lockedResort) return;
    setFilterResort(event.target.value);
    setPage(0);
    dispatchBookings({ resort: event.target.value });
  };

  const handleFilterStudentId = (event) => {
    const value = event.target.value;
    setFilterStudentId(value);
    if (!isRentalDateRangeActive) {
      dispatchBookings({ studentId: value });
    }
  };

  const handleFilterRentalDateRange = (value) => {
    const next = value ?? [null, null];
    setFilterRentalDateRange(next);
    setPage(0);
    if (!(next[0] && next[1])) {
      setRentalRangeRows(null);
      setRentalLinesByBookingId(new Map());
      setIsLoadingRentalLines(false);
      dispatchBookings({ page: 0 });
    }
  };

  const handleDeleteRows = (selected) => {
    const deleteRows = tableData.filter((row) => !selected.includes(row.id));
    setSelected([]);
    setTableData(deleteRows);
  };

  const handleEditRow = (id) => {
    dispatch(openEditBookingModal(id));
  };

  const handleConfirmEdit = () => {
    const bookingId = selectedEditBookingId;
    const matchId = (b) => String(b?.id) === String(bookingId);
    const booking =
      displayBookings?.find(matchId) || tableData?.find(matchId) || null;
    dispatch(closeEditBookingModal());
    if (booking) {
      setBookingToEdit(booking);
    }
  };

  const handleCloseBookingEditModal = () => {
    setBookingToEdit(null);
  };

  const handleBookingEditSave = (updatedBooking) => {
    setBookingToEdit(null);
    if (updatedBooking) {
      setSelectedBooking((prev) =>
        prev?.id === updatedBooking.id ? updatedBooking : prev
      );
    }
    refreshBookings?.();
  };

  const handleConfirmRow = (id) => {
    navigate(PATH_DASHBOARD.admin.confirm(id));
  };

  const handleOpenGearDetails = (id) => {
    navigate(PATH_DASHBOARD.admin.bookingsEquiposDetail(id));
  };

  const handleContactWapp = (countryCode, cellphone, name) => {
    window.open(`https://wa.me/${countryCode}${cellphone}?text=${encodeURIComponent(t('adminBookings.whatsappGreeting', { name }))}`, '_blank')
  }

  const displayBookings = useMemo(() => {
    const sourceRows = isRentalDateRangeActive && rentalRangeRows != null ? rentalRangeRows : tableData;
    const base = applyBookingListFilters(sourceRows, {
      filterResort,
      filterYear,
      filterName,
      order,
      orderBy,
      skipYearFilter: isRentalDateRangeActive,
    });
    if (!isRentalDateRangeActive) return base;
    const [rangeStart, rangeEnd] = filterRentalDateRange;
    return base.filter((row) =>
      bookingMatchesRentalDateRange(
        rentalLinesByBookingId.get(row.id) || [],
        rangeStart,
        rangeEnd
      )
    );
  }, [
    tableData,
    rentalRangeRows,
    filterName,
    filterResort,
    filterYear,
    order,
    orderBy,
    isRentalDateRangeActive,
    filterRentalDateRange,
    rentalLinesByBookingId,
  ]);

  const handleExportGearCsv = async () => {
    setIsExporting(true);
    try {
      let rows;
      let linesMap = rentalLinesByBookingId;

      if (isRentalDateRangeActive) {
        rows = displayBookings;
      } else if (filterResort) {
        rows = displayBookings;
      } else {
        const dayArg = filterDate ? new Date(filterDate).getDate() : undefined;
        const fetched = await fetchAllBookingsForExport({
          isResortAdmin,
          teacherId: '',
          studentId: filterStudentId,
          month: filterMonth,
          day: dayArg,
          bookingKind: 'gear',
          year: filterYear,
        });
        rows = applyBookingListFilters(fetched, {
          filterResort,
          filterYear,
          filterName,
          order,
          orderBy,
        });
      }

      if (!rows.length) {
        enqueueSnackbar(t('adminBookings.exportCsvEmpty'), { variant: 'warning' });
        return;
      }

      const missingIds = rows
        .map((r) => r.id)
        .filter((id) => id != null && !linesMap.has(id));
      if (missingIds.length) {
        const fetchedLines = await fetchRentalLinesForBookings(missingIds);
        linesMap = new Map([...linesMap, ...fetchedLines]);
        setRentalLinesByBookingId(linesMap);
      }

      const csv = buildGearBookingsCsv(rows, linesMap, { t });
      const dateStr = new Date().toISOString().split('T')[0];
      downloadCsv(`gear-reservations-${dateStr}.csv`, csv);
      enqueueSnackbar(t('adminBookings.exportCsvSuccess', { count: rows.length }), {
        variant: 'success',
      });
    } catch {
      enqueueSnackbar(t('adminBookings.exportCsvError'), { variant: 'error' });
    } finally {
      setIsExporting(false);
    }
  };

  const denseHeight = dense ? 52 : 72;

  const isNotFound = displayBookings.length === 0;

  const dispatch = useDispatch();

  const {
    teachers: reduxTeachers,
    isOpenModal,
    isOpenEditBookingModal,
    isOpenDeleteModal,
    selectedEmail,
    selectedBookingId,
    selectedEditBookingId,
    bookings,
    bookingIntents,
    isLoadingBookings,
  } = useSelector((state) => state.admin);

  const handleFilterTeacherId = (event) => {
    const value = event?.target?.value ?? event;
    const normalized = value === '' || value == null ? '' : value;
    setFilterTeacherId(normalized);
    // Keep Autocomplete value + input text in sync when quick chips select or clear.
    const nextTeacher = teacherOptionFromId(normalized, reduxTeachers);
    setSelectedTeacher(nextTeacher);
    setTeacherSearchInput(nextTeacher ? getTeacherFilterLabel(nextTeacher) : '');
    setPage(0);
    dispatchBookings({ teacherId: normalized });
  };

  /** Autocomplete selection: resolve teacher object or freeSolo ID string → bookings filter. */
  const handleTeacherSelect = (_event, value) => {
    if (value == null || value === '') {
      setSelectedTeacher(null);
      setFilterTeacherId('');
      setTeacherSearchInput('');
      setPage(0);
      dispatchBookings({ teacherId: '' });
      return;
    }

    if (typeof value === 'string') {
      const trimmed = value.trim();
      // freeSolo: only treat pure numeric input as a teacher ID (name must be selected from options).
      if (!/^\d+$/.test(trimmed)) {
        return;
      }
      const nextTeacher = teacherOptionFromId(trimmed, reduxTeachers);
      setSelectedTeacher(nextTeacher);
      setTeacherSearchInput(getTeacherFilterLabel(nextTeacher));
      setFilterTeacherId(trimmed);
      setPage(0);
      dispatchBookings({ teacherId: trimmed });
      return;
    }

    setSelectedTeacher(value);
    setTeacherSearchInput(getTeacherFilterLabel(value));
    const teacherId = value?.id ?? '';
    setFilterTeacherId(teacherId);
    setPage(0);
    dispatchBookings({ teacherId });
  };

  const handleTeacherSearchInput = (newInputValue) => {
    setTeacherSearchInput(newInputValue ?? '');
  };

  // Debounced teacher name search → options for Autocomplete (then select ID → bookings filter).
  useEffect(() => {
    const query = teacherSearchInput?.trim() ?? '';
    if (!query) {
      setIsSearchingTeachers(false);
      setTeachersSearchError(false);
      return undefined;
    }

    // Skip API search when the input is only the selected teacher's display label (chip/select sync).
    if (selectedTeacher && getTeacherFilterLabel(selectedTeacher) === query) {
      setIsSearchingTeachers(false);
      setTeachersSearchError(false);
      return undefined;
    }

    let cancelled = false;
    setIsSearchingTeachers(true);
    setTeachersSearchError(false);
    const timer = setTimeout(() => {
      const errorBefore = store.getState().admin.error;
      const searchAction = isResortAdmin
        ? getResortAdminTeachers(0, 'TEACHER', query, 0)
        : getTeachers(0, 'TEACHER', query, 0);
      Promise.resolve(dispatch(searchAction))
        .then(() => {
          if (cancelled) return;
          // Thunks map HTTP failures into admin.error instead of rejecting.
          const errorAfter = store.getState().admin.error;
          if (errorAfter && errorAfter !== errorBefore) {
            setTeachersSearchError(true);
          }
        })
        .catch(() => {
          if (!cancelled) setTeachersSearchError(true);
        })
        .finally(() => {
          if (!cancelled) setIsSearchingTeachers(false);
        });
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [teacherSearchInput, selectedTeacher, dispatch, isResortAdmin]);

  // Keep the selected teacher visible in Autocomplete even after a new search replaces options.
  const teacherAutocompleteOptions = useMemo(() => {
    const options = reduxTeachers || [];
    if (!selectedTeacher?.id) return options;
    const alreadyPresent = options.some((t) => String(t?.id) === String(selectedTeacher.id));
    return alreadyPresent ? options : [selectedTeacher, ...options];
  }, [reduxTeachers, selectedTeacher]);

  // When resort or rental date range is active, we loaded all records and paginate client-side.
  const pagedBookings = useMemo(() => {
    if (!filterResort && !isRentalDateRangeActive) return displayBookings;
    const start = page * rowsPerPage;
    return displayBookings.slice(start, start + rowsPerPage);
  }, [displayBookings, filterResort, isRentalDateRangeActive, page, rowsPerPage]);

  const displayRows = activeListTab === 0 ? pagedBookings : (bookingIntents ?? []);

  console.log('Modal states:', { isOpenDeleteModal, selectedBookingId });

  const [reqPage, setReqPage] = useState(0);

  const onChangePage2 = async (event, newPage) => {
    setPage(newPage);
    if (!filterResort && !isRentalDateRangeActive) dispatchBookings({ page: newPage });
  };

  const onChangePage3 = (event, newPage) => {
    dispatch(getTeachers(newPage, filterRole))
    setTableData(reduxTeachers ?? [])
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event) => {
    const newSize = Number(event.target.value);
    onChangeRowsPerPage(event);
    if (!filterResort && !isRentalDateRangeActive) dispatchBookings({ rowsPerPage: newSize, page: 0 });
  };

  useEffect(() => {
    if (!lockedResort) return;
    setFilterResort(lockedResort);
    setPage(0);
    dispatchBookings({ resort: lockedResort, page: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lockedResort]);

  useEffect(() => {
    setTableData(bookings ?? []);
  }, [bookings]);

  useEffect(() => {
    if (!isLoadingBookings) {
      setHasLoadedBookings(true);
    }
  }, [isLoadingBookings]);

  useEffect(() => {
    setHasLoadedBookings(false);
  }, [bookingListKind, activeListTab]);

  useEffect(() => {
    if (user && !isRentalDateRangeActive) dispatchBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, page, rowsPerPage, bookingListKind, isRentalDateRangeActive]);

  useEffect(() => {
    if (!isRentalDateRangeActive) return undefined;

    let cancelled = false;
    const [rangeStart, rangeEnd] = filterRentalDateRange;

    (async () => {
      setIsLoadingRentalLines(true);
      try {
        const years = yearsInDateRange(rangeStart, rangeEnd);
        const byId = new Map();
        await Promise.all(
          years.map(async (year) => {
            const rows = await fetchAllBookingsForExport({
              isResortAdmin,
              teacherId: '',
              studentId: filterStudentId,
              month: '',
              bookingKind: 'gear',
              year,
            });
            (rows || []).forEach((row) => {
              if (row?.id != null) byId.set(row.id, row);
            });
          })
        );
        if (cancelled) return;

        const bookingsList = Array.from(byId.values());
        setRentalRangeRows(bookingsList);

        // Prefetch lines for resort-scoped candidates (name search stays client-side).
        const candidates = applyBookingListFilters(bookingsList, {
          filterResort,
          filterYear: null,
          filterName: '',
          order: 'desc',
          orderBy: 'id',
          skipYearFilter: true,
        });
        const linesMap = await fetchRentalLinesForBookings(candidates.map((b) => b.id));
        if (cancelled) return;
        setRentalLinesByBookingId(linesMap);
      } catch {
        if (!cancelled) {
          setRentalRangeRows([]);
          setRentalLinesByBookingId(new Map());
        }
      } finally {
        if (!cancelled) setIsLoadingRentalLines(false);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isRentalDateRangeActive,
    filterRentalDateRange,
    filterStudentId,
    isResortAdmin,
    filterResort,
  ]);

  useEffect(() => {
    setPage(0);
    setOrderBy('id');
  }, [bookingListKind, setOrderBy, setPage]);

  useEffect(() => {
    if (reduxTeachers) {
      setTeachers(reduxTeachers);
    }
  }, [reduxTeachers]);

  useEffect(() => {
    if (students) {
      setStudents(students);
    }
  }, [students]);

  const handleDeleteRow = (id) => {
    console.log('handleDeleteRow called with id:', id);
    dispatch(openDeleteModal(id));
  }

  const refreshBookings = () => {
    dispatchBookings();
  };

  const refreshBookingIntents = () => {
    if (isResortAdmin) {
      dispatch(
        getResortAdminBookingIntents(
          filterStudentId || undefined,
          filterMonth || undefined,
          page,
          rowsPerPage,
          filterYear
        )
      );
    } else {
      dispatch(
        getBookingIntents(
          filterStudentId || undefined,
          filterMonth || undefined,
          page,
          rowsPerPage,
          filterResort || undefined,
          filterYear
        )
      );
    }
  };

  useEffect(() => {
    if (bookingListKind === 'lesson' && listTab === 1) {
      refreshBookingIntents();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refresh after tab/filters
  }, [bookingListKind, listTab, filterStudentId, filterMonth, filterYear, page, rowsPerPage, filterResort, dispatch]);

  const handleFilterDate = (newValue) => {
    setFilterDate(newValue);
    if (newValue == null) {
      setPage(0);
      dispatchBookings({ day: undefined });
      return;
    }
    const month = newValue.getMonth() + 1;
    const day = newValue.getDate();
    const y = newValue.getFullYear();
    setFilterMonth(String(month).padStart(2, '0'));
    setFilterYear(y);
    setPage(0);
    dispatchBookings({ month: String(month).padStart(2, '0'), day, year: y });
  };

  const tableHeadLabel = bookingListKind === 'gear' ? tableHeadGear : tableHead;

  const activeTableHead = activeListTab === 0 ? tableHeadLabel : tableHeadIntent;
  const tableColumnCount = activeTableHead.length + (activeListTab === 0 ? 1 : 0);
  const showTableSkeleton =
    isLoadingBookings ||
    isLoadingRentalLines ||
    (Boolean(user) && !hasLoadedBookings && !isRentalDateRangeActive);

  const renderTableSkeleton = () =>
    Array.from({ length: Math.min(rowsPerPage, 10) }).map((_, index) => (
      <TableRow key={`skeleton-${index}`}>
        {activeListTab === 0 && (
          <TableCell padding="checkbox">
            <Skeleton animation="wave" variant="circular" width={20} height={20} />
          </TableCell>
        )}
        {activeTableHead.map((headCell) => (
          <TableCell key={headCell.id} align={headCell.align}>
            <Skeleton animation="wave" width="80%" height={dense ? 20 : 24} />
          </TableCell>
        ))}
      </TableRow>
    ));

  const isPartialPage =
    !filterResort &&
    !isRentalDateRangeActive &&
    activeListTab === 0 &&
    (displayBookings?.length || 0) >= rowsPerPage;

  const headerAction =
    bookingListKind === 'gear' ? (
      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
        <Button
          variant="outlined"
          color="inherit"
          size="small"
          startIcon={<Iconify icon="eva:download-fill" />}
          onClick={handleExportGearCsv}
          disabled={isExporting || isLoadingBookings || isLoadingRentalLines}
        >
          {t('adminBookings.exportCsv')}
        </Button>
        {!isResortAdmin && (
          <Button
            variant="contained"
            size="small"
            startIcon={<Iconify icon="eva:plus-fill" />}
            onClick={() => setIsOpen(true)}
          >
            {t('adminBookings.newGearBooking')}
          </Button>
        )}
      </Stack>
    ) : !isResortAdmin && bookingListKind === 'lesson' ? (
      <Button
        variant="contained"
        size="small"
        startIcon={<Iconify icon="eva:plus-fill" />}
        onClick={handleCreateLessonBooking}
      >
        {t('adminBookings.newBooking')}
      </Button>
    ) : null;

  return (
    <Page title={pageTitle}>
      <Container maxWidth={false} sx={{ width: '100%', maxWidth: '100%' }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          justifyContent="space-between"
          spacing={1.5}
          sx={{ mb: 1.5 }}
        >
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={1.5}
            sx={{ minWidth: 0, flex: 1 }}
          >
            <Typography component="h1" variant="h5" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
              {heading}
            </Typography>

            {bookingListKind === 'lesson' && (
              <ToggleButtonGroup
                exclusive
                size="small"
                value={listTab}
                onChange={(e, v) => {
                  if (v !== null) setListTab(v);
                }}
                sx={{
                  flexShrink: 0,
                  bgcolor: 'background.neutral',
                  borderRadius: 1,
                  p: 0.25,
                  '& .MuiToggleButton-root': {
                    px: 1.25,
                    py: 0.5,
                    border: 0,
                    borderRadius: '6px !important',
                    typography: 'body2',
                    fontWeight: 600,
                    color: 'text.secondary',
                    textTransform: 'none',
                    '&.Mui-selected': {
                      bgcolor: 'background.paper',
                      color: 'text.primary',
                      boxShadow: (theme) => theme.customShadows?.z1 || '0 1px 2px rgba(0,0,0,0.08)',
                      '&:hover': { bgcolor: 'background.paper' },
                    },
                  },
                }}
              >
                <ToggleButton value={0}>{t('adminBookings.tabs.bookings')}</ToggleButton>
                <ToggleButton value={1}>{t('adminBookings.tabs.openBookings')}</ToggleButton>
              </ToggleButtonGroup>
            )}
          </Stack>

          {headerAction}
        </Stack>

        {!isResortAdmin && (
          <BookingSummary
            bookings={activeListTab === 0 ? displayBookings : []}
            isGearBookings={bookingListKind === 'gear'}
            isPartialPage={isPartialPage}
          />
        )}

        <Card
          sx={{
            width: '100%',
            maxWidth: '100%',
            border: (theme) => `1px solid ${theme.palette.divider}`,
            boxShadow: 'none',
            overflow: 'hidden',
          }}
        >
          <Box sx={{ px: { xs: 2, sm: 2.5 }, pt: 2, pb: 1.5 }}>
            <AdminTableToolbar
              filterName={filterName}
              filterRole={filterRole}
              filterLevel={filterLevel}
              filterYear={filterYear}
              filterMonth={filterMonth}
              filterTeacherId={filterTeacherId}
              filterStudentId={filterStudentId}
              filterResort={filterResort}
              filterDate={filterDate}
              onFilterName={handleFilterName}
              onFilterRole={handleFilterRole}
              onFilterLevel={handleFilterLevel}
              onFilterYear={handleFilterYear}
              onFilterMonth={handleFilterMonth}
              onFilterTeacherId={handleFilterTeacherId}
              onFilterStudentId={handleFilterStudentId}
              onFilterResort={handleFilterResort}
              onFilterDate={handleFilterDate}
              showRentalDateRange={bookingListKind === 'gear'}
              filterRentalDateRange={filterRentalDateRange}
              onFilterRentalDateRange={handleFilterRentalDateRange}
              teacherOptions={teacherAutocompleteOptions}
              selectedTeacher={selectedTeacher}
              onTeacherSearch={handleTeacherSearchInput}
              onTeacherSelect={handleTeacherSelect}
              teachersLoading={isSearchingTeachers}
              teachersSearchError={teachersSearchError}
              teacherSearchInput={teacherSearchInput}
              bookings
              hideInstructorFilters={bookingListKind === 'gear'}
              hideMoreFilters={isResortAdmin}
              lockResort={lockedResort}
            />
          </Box>

          {bookingListKind === 'gear' && (
            <GearBookingModal
              isOpen={isOpen}
              onClose={() => setIsOpen(false)}
              refreshBookings={refreshBookings}
              filterResort={filterResort}
            />
          )}
          <Divider />
          <Scrollbar sx={{ width: '100%', maxWidth: '100%' }}>
            <Hidden smDown sx={{ width: '100%', maxWidth: '100%' }}>
              <TableContainer
                sx={{
                  position: 'relative',
                  width: '100%',
                  maxWidth: '100%',
                  overflowX: 'hidden',
                }}
              >
                {selected.length > 0 && activeListTab === 0 && (
                  <TableSelectedActions
                    dense={dense}
                    numSelected={selected.length}
                    rowCount={displayRows.length}
                    onSelectAllRows={(checked) =>
                      onSelectAllRows(
                        checked,
                        displayRows?.map((row) => row.id)
                      )
                    }
                    actions={
                      <Tooltip title={t('adminBookings.deleteTooltip')}>
                        <IconButton color="primary" onClick={() => handleDeleteRows(selected)}>
                          <Iconify icon={'eva:trash-2-outline'} />
                        </IconButton>
                      </Tooltip>
                    }
                  />
                )}

                <Table
                  size={dense ? 'small' : 'medium'}
                  sx={{
                    width: '100%',
                    maxWidth: '100%',
                    tableLayout: 'fixed',
                    '& .MuiTableCell-paddingCheckbox': {
                      width: 52,
                      overflow: 'visible',
                    },
                  }}
                >
                  <TableHeadCustom
                    order={order}
                    orderBy={orderBy}
                    headLabel={activeListTab === 0 ? tableHeadLabel : tableHeadIntent}
                    rowCount={displayRows?.length ?? 0}
                    numSelected={selected.length}
                    onSort={onSort}
                    appendTrailingActionsLabel={false}
                    showCheckbox={activeListTab === 0}
                    onSelectAllRows={(checked) =>
                      onSelectAllRows(
                        checked,
                        displayRows?.map((row) => row.id)
                      )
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
                      '& .MuiTableSortLabel-root': {
                        maxWidth: '100%',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      },
                    }}
                  />

                  <TableBody>
                    {showTableSkeleton
                      ? renderTableSkeleton()
                      : activeListTab === 0
                      ? displayRows?.map((row) => (
                          <AdminBookingTableRow
                            key={row.id}
                            row={row}
                            isGearAdminList={bookingListKind === 'gear'}
                            selected={selected.includes(row.id)}
                            onSelectRow={() => onSelectRow(row.id)}
                            onEditRow={() => handleEditRow(row.id)}
                            onConfirmRow={() => handleConfirmRow(row.id)}
                            onDeclineRow={() =>
                              handleDeclineOpenModal(row.student?.email || row.email)
                            }
                            onWapp={() => {
                              handleContactWapp(
                                row.student?.countryCode || row.countryCode,
                                row.student?.cellphone || row.cellphone,
                                row.student?.name || row.name
                              );
                            }}
                            onEvents={() => {
                              if (row.teacher?.id) navigate(PATH_DASHBOARD.admin.events(row.teacher.id));
                            }}
                            onDeleteRow={() => handleDeleteRow(row.id)}
                            refreshBookings={refreshBookings}
                            onOpenDetails={
                              bookingListKind === 'gear' ? handleOpenGearDetails : undefined
                            }
                          />
                        ))
                      : displayRows?.map((row) => (
                          <AdminBookingIntentTableRow
                            key={row.id}
                            row={row}
                            onRefreshIntents={refreshBookingIntents}
                          />
                        ))}

                    {!showTableSkeleton && (
                      <TableEmptyRows height={denseHeight} emptyRows={0} colSpan={tableColumnCount} />
                    )}

                    <TableNoData
                      colSpan={tableColumnCount}
                      isNotFound={
                        !showTableSkeleton &&
                        (activeListTab === 0 ? isNotFound : !(bookingIntents && bookingIntents.length))
                      }
                      title={t('adminBookings.empty.title')}
                      hideImage
                    />
                  </TableBody>
                </Table>
              </TableContainer>
            </Hidden>
            <Hidden smUp sx={{ width: '100%', maxWidth: '100%' }}>
              {showTableSkeleton
                ? Array.from({ length: Math.min(rowsPerPage, 5) }).map((_, index) => (
                    <Card key={`card-skeleton-${index}`} sx={{ width: '100%', my: 0.5, p: 2 }}>
                      <Skeleton animation="wave" variant="text" width="60%" height={28} />
                      <Skeleton animation="wave" variant="text" width="40%" />
                      <Skeleton animation="wave" variant="text" width="50%" />
                    </Card>
                  ))
                : activeListTab === 0 &&
                displayBookings?.map((row) => (
                  <Box
                    key={row.id}
                    onClick={
                      bookingListKind === 'gear'
                        ? undefined
                        : () => {
                            setOpenDrawer(true);
                            setSelectedBooking(row);
                          }
                    }
                  >
                    <AdminBookingTableCard
                      row={row}
                      isGearAdminList={bookingListKind === 'gear'}
                      selected={selected.includes(row.id)}
                      onSelectRow={() => onSelectRow(row.id)}
                      onEditRow={() => handleEditRow(row.id)}
                      onConfirmRow={() => handleConfirmRow(row.id)}
                      onDeclineRow={() =>
                        handleDeclineOpenModal(row.student?.email || row.email)
                      }
                      onWapp={() => {
                        handleContactWapp(
                          row.student?.countryCode || row.countryCode,
                          row.student?.cellphone || row.cellphone,
                          row.student?.name || row.name
                        );
                      }}
                      onEvents={() => {
                        if (row.teacher?.id) navigate(PATH_DASHBOARD.admin.events(row.teacher.id));
                      }}
                      onDeleteRow={() => handleDeleteRow(row.id)}
                      refreshBookings={refreshBookings}
                      onOpenDetails={
                        bookingListKind === 'gear' ? handleOpenGearDetails : undefined
                      }
                    />
                  </Box>
                ))}
              {bookingListKind === 'lesson' && activeListTab === 1 &&
                !showTableSkeleton &&
                displayRows?.map((row) => (
                  <Card
                    key={row.id}
                    sx={{ width: '100%', my: 0.5, p: 2, cursor: 'pointer' }}
                    onClick={() => setSelectedIntent(row)}
                  >
                    <Typography variant="subtitle1">I-{row.id}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {[row.student?.name, row.student?.lastname].filter(Boolean).join(' ') ||
                        t('adminBookings.intent.unassigned')}
                    </Typography>
                    <Typography variant="body2">{row.resort || '—'}</Typography>
                  </Card>
                ))}
              {selectedIntent && (
                <BookingDetailsDrawer
                  open={Boolean(selectedIntent)}
                  onClose={() => setSelectedIntent(null)}
                  booking={normalizeBookingIntent(selectedIntent)}
                  rawIntent={selectedIntent}
                  isIntent
                  refreshBookings={refreshBookingIntents}
                />
              )}
              {openDrawer && selectedBooking && bookingListKind !== 'gear' && (
                <BookingDetailsDrawer
                  open={openDrawer}
                  onClose={() => setOpenDrawer(false)}
                  booking={displayBookings?.find((b) => b.id === selectedBooking?.id) ?? selectedBooking}
                  refreshBookings={refreshBookings}
                  onBookingUpdated={setSelectedBooking}
                />
              )}
            </Hidden>

          </Scrollbar>

          <Box
            sx={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
              flexWrap: 'wrap',
              borderTop: (theme) => `solid 1px ${theme.palette.divider}`,
            }}
          >
            <FormControlLabel
              control={<Switch checked={dense} onChange={onChangeDense} />}
              label={t('adminBookings.dense')}
              sx={{ px: 3, py: 1.5, m: 0 }}
            />
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000]}
              component="div"
              count={filterResort || isRentalDateRangeActive ? displayBookings.length : -1}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={onChangePage2}
              onRowsPerPageChange={handleChangeRowsPerPage}
              sx={{ flex: 1, borderTop: 0 }}
            />
          </Box>
        </Card>
        <DialogAnimate open={isOpenModal} onClose={handleDeclineCloseModal}>
          <DialogTitle>{t('adminBookings.declineDialog.title')}</DialogTitle>
          <DeclineForm
            email={selectedEmail}
            onCancel={handleDeclineCloseModal}
          ></DeclineForm>
        </DialogAnimate>
        <DialogAnimate open={isOpenEditBookingModal} onClose={handleEditCloseModal}>
          <DialogTitle>{t('adminBookings.editDialog.title')}</DialogTitle>
          <DialogActions>
            <Button variant="outlined" color="inherit" onClick={handleEditCloseModal}>
              {t('adminBookings.editDialog.cancel')}
            </Button>
            <Button variant="contained" onClick={handleConfirmEdit}>
              {t('adminBookings.editDialog.confirm')}
            </Button>
          </DialogActions>
        </DialogAnimate>
        <DialogAnimate open={isOpenDeleteModal} onClose={handleDeleteCloseModal}>
          <DialogTitle>{t('adminBookings.deleteDialog.title')}</DialogTitle>
          <DialogContent>
            <Typography>
              {t('adminBookings.deleteDialog.body')}
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button variant="outlined" onClick={handleDeleteCloseModal}>
              {t('adminBookings.deleteDialog.cancel')}
            </Button>
            <Button variant="contained" color="error" onClick={handleConfirmDelete}>
              {t('adminBookings.deleteDialog.confirm')}
            </Button>
          </DialogActions>
        </DialogAnimate>
        {bookingToEdit &&
          (bookingListKind === 'gear' ? (
            <GearBookingEditModal
              open
              onClose={handleCloseBookingEditModal}
              booking={bookingToEdit}
              onSave={handleBookingEditSave}
            />
          ) : (
            <BookingEditModal
              open
              onClose={handleCloseBookingEditModal}
              booking={bookingToEdit}
              onSave={handleBookingEditSave}
            />
          ))}
      </Container>
    </Page>
  );
}

export default function AdminReviewBookings() {
  const { t } = useTranslation();

  return (
    <AdminBookingsPage
      bookingListKind="lesson"
      pageTitle={t('adminBookings.pageTitle')}
      heading={t('adminBookings.heading')}
    />
  );
}
