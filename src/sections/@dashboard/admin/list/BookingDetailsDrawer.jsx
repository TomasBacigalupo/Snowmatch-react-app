import PropTypes from 'prop-types';
import { useState, useRef, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
// @mui
import {
  Drawer,
  Box,
  Typography,
  Divider,
  Stack,
  Chip,
  IconButton,
  Button,
  Card,
  CardContent,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  InputAdornment,
  Tooltip,
  Checkbox,
  FormControlLabel,
  Autocomplete,
  CircularProgress,
  Collapse,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
// components
import Iconify from '../../../../components/Iconify';
import Label from '../../../../components/Label';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import esLocale from '@fullcalendar/core/locales/es';
import enLocale from '@fullcalendar/core/locales/en-gb';
import ptBrLocale from '@fullcalendar/core/locales/pt-br';
import { CalendarStyle, CalendarToolbar } from '../../calendar';
import BookingEditModal from './BookingEditModal';
import BookingIntentEditModal from './BookingIntentEditModal';
import PayoutEditModal from './PayoutEditModal';
import ReassignTeacherDrawer from './ReassignTeacherDrawer';
import BookingRentalFulfillmentSection from './BookingRentalFulfillmentSection';
import BookingCapacityEditor from './BookingCapacityEditor';
import LessonSessionStatus from '../LessonSessionStatus';
// hooks
import useResponsive from 'src/hooks/useResponsive';
// utils
import { formatAdminBookingResortLabel } from 'src/utils/adminBookingResortOptions';
import {
  getBookingCustomerLabel,
  getBookingRosterClients,
  getBookingRosterStudents,
  isGroupLessonBooking,
  getGroupLessonOfferLabel,
  headcountTotal,
} from 'src/utils/adminBookingParticipants';
import { isSameCalendarDay } from 'src/utils/adminTodayBookings';
// redux
import { useDispatch } from 'react-redux';
import { useSnackbar } from 'notistack';
import { createPayout, openTeacherInvoice } from '../../../../redux/slices/bookings';
import {
  fetchPayouts,
  setBookingInvoiceCreated,
  rosterStudentOntoBooking,
  rosterClientOntoBooking,
  searchBookingRosterCandidates,
  updateBookingHeadcount,
  removeRosterStudentFromBooking,
  removeRosterClientFromBooking,
} from 'src/redux/slices/admin';
import useAuth from '../../../../hooks/useAuth';
import axios from '../../../../utils/axios';

function getIntlLocale(lang) {
  if (lang?.startsWith('pt')) return 'pt-BR';
  if (lang?.startsWith('en')) return 'en-US';
  return 'es-AR';
}

function getCalendarLocale(lang) {
  if (lang?.startsWith('pt')) return ptBrLocale;
  if (lang?.startsWith('en')) return enLocale;
  return esLocale;
}

function DeskCard({ children, sx }) {
  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: 1.5,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}

DeskCard.propTypes = {
  children: PropTypes.node,
  sx: PropTypes.object,
};

function DeskMetric({ label, value, valueSx }) {
  return (
    <Stack spacing={0.25} sx={{ minWidth: 0, flex: 1 }}>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ fontWeight: 600, lineHeight: 1.2 }}
        noWrap
      >
        {label}
      </Typography>
      {typeof value === 'string' || typeof value === 'number' ? (
        <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1.25, ...valueSx }} noWrap>
          {value}
        </Typography>
      ) : (
        value
      )}
    </Stack>
  );
}

DeskMetric.propTypes = {
  label: PropTypes.string,
  value: PropTypes.node,
  valueSx: PropTypes.object,
};

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

BookingDetailsDrawer.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  booking: PropTypes.object,
  refreshBookings: PropTypes.func,
  isIntent: PropTypes.bool,
  rawIntent: PropTypes.object,
  onBookingUpdated: PropTypes.func,
  onAssignStudent: PropTypes.func,
  selectedDate: PropTypes.instanceOf(Date),
  readOnly: PropTypes.bool,
};

export default function BookingDetailsDrawer({
  open,
  onClose,
  booking,
  refreshBookings,
  isIntent = false,
  rawIntent,
  onBookingUpdated,
  onAssignStudent,
  selectedDate,
  readOnly = false,
}) {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const { t, i18n } = useTranslation();
  const { isResortAdmin } = useAuth();
  const isDesktop = useResponsive('up', 'sm');
  const intlLocale = getIntlLocale(i18n.language);
  const calendarLocale = getCalendarLocale(i18n.language);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [uploadingInvoice, setUploadingInvoice] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [payoutModalOpen, setPayoutModalOpen] = useState(false);
  const [uploadingPayout, setUploadingPayout] = useState(false);
  const [payoutSuccess, setPayoutSuccess] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState('');
  const [payoutEditModalOpen, setPayoutEditModalOpen] = useState(false);
  const [selectedPayout, setSelectedPayout] = useState(null);
  const [reassignDrawerOpen, setReassignDrawerOpen] = useState(false);
  const fileInputRef = useRef(null);
  const payoutFileInputRef = useRef(null);
  const calendarRef = useRef(null);
  const [file, setFile] = useState(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState(null);
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [calendarView, setCalendarView] = useState('dayGridMonth');
  const [classEventDialogOpen, setClassEventDialogOpen] = useState(false);
  const [selectedClassEvent, setSelectedClassEvent] = useState(null);
  const [invoiceCreated, setInvoiceCreated] = useState(false);
  const [updatingInvoiceCreated, setUpdatingInvoiceCreated] = useState(false);
  const [rosterDialogOpen, setRosterDialogOpen] = useState(false);
  const [rosterStudentOptions, setRosterStudentOptions] = useState([]);
  const [rosterClientOptions, setRosterClientOptions] = useState([]);
  const [rosterMode, setRosterMode] = useState('search');
  const [newClientForm, setNewClientForm] = useState({ name: '', lastname: '', cellphone: '', level: '' });
  const [selectedRosterStudent, setSelectedRosterStudent] = useState(null);
  const [selectedRosterClient, setSelectedRosterClient] = useState(null);
  const [rosterSubmitting, setRosterSubmitting] = useState(false);
  const [headcountSaving, setHeadcountSaving] = useState(false);
  const [calendarExpanded, setCalendarExpanded] = useState(false);

  const emptyValue = t('adminBookings.drawer.emptyValue');

  useEffect(() => {
    setInvoiceCreated(!!booking?.invoiceCreated);
  }, [booking?.id, booking?.invoiceCreated]);

  useEffect(() => {
    setCalendarExpanded(false);
    const firstStart = booking?.eventList?.[0]?.start;
    if (firstStart) {
      setCalendarDate(new Date(firstStart));
    }
    // Intentionally only when drawer opens or booking id changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booking?.id, open]);

  const translateEnum = (group, value, fallback) => {
    if (!value) return fallback;
    const key = `adminBookings.enums.${group}.${value}`;
    const translated = t(key);
    return translated === key ? value : translated;
  };

  const handleEditClick = () => {
    setEditModalOpen(true);
  };

  const handleEditClose = () => {
    setEditModalOpen(false);
  };

  const handleEditSave = (updatedBooking) => {
    console.log('Updated booking:', updatedBooking);
    setEditModalOpen(false);
    if (onBookingUpdated && updatedBooking) {
      onBookingUpdated(updatedBooking);
    }
    if (refreshBookings) {
      refreshBookings();
    }
  };

  const handleInvoiceCreatedChange = async (checked) => {
    if (!booking?.id || isIntent) return;
    const previousValue = invoiceCreated;
    setInvoiceCreated(checked);
    setUpdatingInvoiceCreated(true);
    try {
      await dispatch(setBookingInvoiceCreated(booking.id, checked));
      onBookingUpdated?.({ ...booking, invoiceCreated: checked });
      enqueueSnackbar(
        t(
          checked
            ? 'adminBookings.drawer.invoiceMarkedCreated'
            : 'adminBookings.drawer.invoiceMarkedPending'
        ),
        { variant: 'success' }
      );
      refreshBookings?.();
    } catch {
      setInvoiceCreated(previousValue);
      enqueueSnackbar(t('adminBookings.drawer.invoiceUpdateError'), { variant: 'error' });
    } finally {
      setUpdatingInvoiceCreated(false);
    }
  };

  const handleWhatsAppContact = (phoneNumber, name) => {
    const message = t('adminBookings.drawer.whatsappMessage', { name, id: booking?.id });
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  const validateFile = (uploadFile) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(uploadFile.type)) {
      alert(t('adminBookings.drawer.invalidFileType'));
      return false;
    }
    if (uploadFile.size > 10 * 1024 * 1024) {
      alert(t('adminBookings.drawer.fileTooLarge'));
      return false;
    }
    return true;
  };

  const handleInvoiceUpload = (event) => {
    const uploadFile = event.target.files[0];
    if (!uploadFile || !validateFile(uploadFile)) return;

    setUploadingInvoice(true);

    setTimeout(() => {
      console.log('Archivo a subir:', uploadFile);
      setUploadingInvoice(false);
      setUploadSuccess(true);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      setTimeout(() => setUploadSuccess(false), 3000);

      if (refreshBookings) {
        refreshBookings();
      }
    }, 2000);
  };

  const handlePayoutModalOpen = () => {
    setPayoutModalOpen(true);
  };

  const refreshBookingPayouts = async () => {
    if (!booking?.id || isIntent) {
      return;
    }
    try {
      const payouts = await dispatch(fetchPayouts(booking.id));
      if (onBookingUpdated) {
        onBookingUpdated({
          ...booking,
          payouts: Array.isArray(payouts) ? payouts : [],
        });
      }
    } catch (error) {
      // Redux already stores the error.
    }
  };

  const handlePayoutModalClose = () => {
    setPayoutModalOpen(false);
    setPayoutAmount('');
    setFile(null);
    refreshBookingPayouts();
    if (payoutFileInputRef.current) {
      payoutFileInputRef.current.value = '';
    }
  };

  const handlePayoutUpload = async (event) => {
    const uploadFile = event.target.files[0];
    if (!uploadFile || !validateFile(uploadFile)) return;
    setFile(uploadFile);
  };

  const handlePayoutSubmit = async () => {
    if (!payoutAmount || payoutAmount <= 0) {
      alert(t('adminBookings.drawer.invalidAmount'));
      return;
    }
    try {
      if (!booking?.id || !booking?.teacher?.id) {
        alert(t('adminBookings.drawer.missingBookingTeacher'));
        return;
      }
      await dispatch(createPayout(booking.id, file, booking.teacher.id, parseFloat(payoutAmount)));

      setUploadingPayout(false);
      setPayoutSuccess(true);
      handlePayoutModalClose();

      setTimeout(() => setPayoutSuccess(false), 3000);
    } catch (error) {
      setUploadingPayout(false);
      console.error('Error al crear el payout:', error);
      alert(t('adminBookings.drawer.payoutRegisterError'));
    }
  };

  const handlePayoutEditClick = (payout) => {
    setSelectedPayout(payout);
    setPayoutEditModalOpen(true);
  };

  const handlePayoutEditClose = () => {
    setPayoutEditModalOpen(false);
    setSelectedPayout(null);
  };

  const handlePayoutEditSave = () => {
    refreshBookingPayouts();
  };

  const handleReassignSuccess = (result) => {
    const updatedBooking = result?.originalBooking || result;
    const mergedBooking = {
      ...booking,
      ...updatedBooking,
      eventList: updatedBooking?.eventList?.length ? updatedBooking.eventList : booking?.eventList,
    };
    if (onBookingUpdated) {
      onBookingUpdated(mergedBooking);
    }
    if (refreshBookings) {
      refreshBookings();
    }
  };

  const canReassignTeacher =
    !readOnly &&
    !isResortAdmin &&
    !isIntent &&
    booking?.type !== 'GEAR_ONLY';

  const handleCalendarToday = () => {
    const calendarEl = calendarRef.current;
    if (calendarEl) {
      const calendarApi = calendarEl.getApi();
      calendarApi.today();
      setCalendarDate(calendarApi.getDate());
    }
  };

  const handleCalendarChangeView = (newView) => {
    const calendarEl = calendarRef.current;
    if (calendarEl) {
      const calendarApi = calendarEl.getApi();
      calendarApi.changeView(newView);
      setCalendarView(newView);
    }
  };

  const handleCalendarDatePrev = () => {
    const calendarEl = calendarRef.current;
    if (calendarEl) {
      const calendarApi = calendarEl.getApi();
      calendarApi.prev();
      setCalendarDate(calendarApi.getDate());
    }
  };

  const handleCalendarDateNext = () => {
    const calendarEl = calendarRef.current;
    if (calendarEl) {
      const calendarApi = calendarEl.getApi();
      calendarApi.next();
      setCalendarDate(calendarApi.getDate());
    }
  };

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString(intlLocale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const formatPrice = (price) =>
    new Intl.NumberFormat(intlLocale, {
      style: 'currency',
      currency: booking?.currency || 'ARS',
    }).format(price);

  const formatSuggestedTeacherPayout = () => {
    if (booking?.suggestedTeacherPayoutAmount == null) return null;
    const currency =
      booking?.suggestedTeacherPayoutCurrency || booking?.currency || 'ARS';
    return new Intl.NumberFormat(intlLocale, {
      style: 'currency',
      currency,
    }).format(booking.suggestedTeacherPayoutAmount);
  };

  const suggestedTeacherPayoutLabel = formatSuggestedTeacherPayout();

  const formatEventTime = (dateString) =>
    new Date(dateString).toLocaleTimeString(intlLocale, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

  const formatEventDate = (dateString) =>
    new Date(dateString).toLocaleDateString(intlLocale, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });

  const formatEventTimeRange = (start, end) =>
    `${formatEventTime(start)}–${formatEventTime(end)}`;

  const getEventDurationHours = (start, end) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    return (endDate - startDate) / (1000 * 60 * 60);
  };

  const formatEventDuration = (start, end) => {
    const hours = getEventDurationHours(start, end);
    const rounded = Number.isInteger(hours) ? hours : Math.round(hours * 10) / 10;
    return t('adminBookings.drawer.classEventDurationHours', { hours: rounded });
  };

  const classSessions = useMemo(
    () =>
      booking?.eventList?.map((event, index) => ({
        ...event,
        sessionIndex: index,
      })) || [],
    [booking?.eventList]
  );

  const heroSession = useMemo(() => {
    if (!classSessions.length) return null;
    if (selectedDate) {
      const onDay = classSessions.find((session) => isSameCalendarDay(session.start, selectedDate));
      if (onDay) return onDay;
    }
    return classSessions[0];
  }, [classSessions, selectedDate]);

  const calendarEvents = useMemo(
    () =>
      classSessions.map((event) => ({
        title: formatEventTimeRange(event.start, event.end),
        start: event.start,
        end: event.end,
        allDay: false,
        color: theme.palette.primary.main,
        extendedProps: {
          rawEvent: event,
          sessionIndex: event.sessionIndex,
        },
      })),
    [classSessions, intlLocale, theme.palette.primary.main]
  );

  const paymentMethodLabel = booking?.bookingPaymentMethod
    ? translateEnum('paymentMethod', booking.bookingPaymentMethod, booking.bookingPaymentMethod)
    : t('adminBookings.drawer.paymentPending');

  const bookingTypeLabel = translateEnum(
    'bookingType',
    booking?.type || 'ASSIGNED',
    booking?.type || 'ASSIGNED'
  );

  const stateLabel = translateEnum('state', booking?.state, booking?.state);
  const paymentStatusLabel = translateEnum(
    'paymentStatus',
    booking?.paymentStatus || 'PENDING',
    booking?.paymentStatus || 'PENDING'
  );

  const resortLabel = formatAdminBookingResortLabel(booking?.resort, t);

  const hasBookingTeacher = booking?.teacher?.id != null;
  const teacherLabel = hasBookingTeacher
    ? [booking?.teacher?.name, booking?.teacher?.lastname].filter(Boolean).join(' ') ||
      t('adminBookings.drawer.instructorFallback')
    : t('adminBookings.intent.unassigned');

  const studentLabel =
    [booking?.student?.name, booking?.student?.lastname].filter(Boolean).join(' ') || emptyValue;

  const customerLabel = getBookingCustomerLabel(booking, emptyValue);
  const headerTitle = customerLabel !== emptyValue ? customerLabel : studentLabel;
  const hasIncludes = Boolean(booking?.includesLaunch || booking?.includesEquipments);
  const hasClientComment = hasText(booking?.userComment);
  const hasInternalComment = hasText(booking?.internalComment);
  const hasAnyComment = hasClientComment || hasInternalComment;
  const hasPayouts = Boolean(booking?.payouts?.length || booking?.teacherPayout);

  const rosterClients = useMemo(() => getBookingRosterClients(booking), [booking]);
  const rosterStudents = useMemo(() => getBookingRosterStudents(booking), [booking]);
  const namedCount = (rosterStudents?.length || 0) + (rosterClients?.length || 0);
  const savedTotal = headcountTotal(booking?.adults, booking?.children);
  const groupLesson = isGroupLessonBooking(booking);
  const groupLessonLabel = getGroupLessonOfferLabel(booking);
  const hasBookingStudent = Boolean(
    booking?.student &&
      ([booking.student.name, booking.student.lastname].filter(Boolean).join(' ').trim() ||
        booking.student.id)
  );
  const canAssignStudent =
    typeof onAssignStudent === 'function' && hasBookingTeacher && !hasBookingStudent;
  const canRosterStudentOntoClass =
    !readOnly && !isIntent && Array.isArray(booking?.eventList) && booking.eventList.length > 0;

  const handleOpenRosterDialog = () => {
    setSelectedRosterStudent(null);
    setSelectedRosterClient(null);
    setRosterStudentOptions([]);
    setRosterClientOptions([]);
    setRosterMode('search');
    setNewClientForm({ name: '', lastname: '', cellphone: '', level: '' });
    setRosterDialogOpen(true);
  };

  const handleCloseRosterDialog = () => {
    if (rosterSubmitting) return;
    setRosterDialogOpen(false);
    setSelectedRosterStudent(null);
    setSelectedRosterClient(null);
    setRosterStudentOptions([]);
    setRosterClientOptions([]);
  };

  const handleRosterSearch = async (query) => {
    if (!booking?.id) return;
    try {
      const data = await dispatch(searchBookingRosterCandidates(booking.id, query || ''));
      setRosterStudentOptions(Array.isArray(data?.users) ? data.users : []);
      setRosterClientOptions(Array.isArray(data?.clients) ? data.clients : []);
    } catch {
      setRosterStudentOptions([]);
      setRosterClientOptions([]);
    }
  };

  const handleConfirmRosterStudent = async () => {
    if (!booking?.id) return;
    setRosterSubmitting(true);
    try {
      let updated = null;
      if (rosterMode === 'create') {
        if (!newClientForm.name?.trim()) {
          enqueueSnackbar(
            t('adminBookings.drawer.createClientNameRequired', {
              defaultValue: 'El nombre del alumno es obligatorio.',
            }),
            { variant: 'warning' }
          );
          setRosterSubmitting(false);
          return;
        }
        updated = await dispatch(
          rosterClientOntoBooking(booking.id, {
            name: newClientForm.name.trim(),
            lastname: newClientForm.lastname?.trim() || null,
            cellphone: newClientForm.cellphone?.trim() || null,
            level: newClientForm.level?.trim() || null,
          })
        );
      } else if (selectedRosterStudent?.id) {
        updated = await dispatch(rosterStudentOntoBooking(booking.id, selectedRosterStudent.id));
      } else if (selectedRosterClient?.id) {
        updated = await dispatch(rosterClientOntoBooking(booking.id, selectedRosterClient.id));
      } else {
        setRosterSubmitting(false);
        return;
      }
      enqueueSnackbar(t('adminBookings.drawer.addStudentSuccess'), { variant: 'success' });
      setRosterDialogOpen(false);
      setSelectedRosterStudent(null);
      setSelectedRosterClient(null);
      if (updated && onBookingUpdated) {
        onBookingUpdated({
          ...booking,
          adults: updated.adults ?? booking.adults,
          children: updated.children ?? booking.children,
          headcount: updated.headcount,
          namedCount: updated.namedCount,
        });
      }
      if (refreshBookings) {
        await refreshBookings();
      }
    } catch (error) {
      const message =
        (typeof error === 'string' && error) ||
        error?.message ||
        t('adminBookings.drawer.addStudentError');
      enqueueSnackbar(message, { variant: 'error' });
    } finally {
      setRosterSubmitting(false);
    }
  };

  const handleSaveHeadcount = async (adults, children) => {
    if (!booking?.id) return;
    if (adults + children < namedCount) {
      enqueueSnackbar(
        t('adminBookings.drawer.headcountBelowNamed', {
          named: namedCount,
          defaultValue: 'La capacidad no puede ser menor que los {{named}} alumnos con datos.',
        }),
        { variant: 'warning' }
      );
      return;
    }
    setHeadcountSaving(true);
    try {
      const updated = await dispatch(updateBookingHeadcount(booking.id, adults, children));
      enqueueSnackbar(
        t('adminBookings.drawer.headcountSaved', { defaultValue: 'Cantidad de alumnos actualizada.' }),
        { variant: 'success' }
      );
      if (updated && onBookingUpdated) {
        onBookingUpdated({
          ...booking,
          adults: updated.adults,
          children: updated.children,
          headcount: updated.headcount,
          namedCount: updated.namedCount,
        });
      }
      if (refreshBookings) await refreshBookings();
    } catch (error) {
      const message =
        (typeof error === 'string' && error) ||
        error?.message ||
        t('adminBookings.drawer.headcountError', {
          defaultValue: 'No se pudo actualizar la cantidad de alumnos.',
        });
      enqueueSnackbar(message, { variant: 'error' });
    } finally {
      setHeadcountSaving(false);
    }
  };

  const handleRemoveRosterStudent = async (userId) => {
    if (!booking?.id || !userId) return;
    try {
      const updated = await dispatch(removeRosterStudentFromBooking(booking.id, userId));
      if (updated && onBookingUpdated) {
        onBookingUpdated({
          ...booking,
          namedCount: updated.namedCount,
        });
      }
      if (refreshBookings) await refreshBookings();
    } catch (error) {
      enqueueSnackbar(error?.message || t('adminBookings.drawer.addStudentError'), {
        variant: 'error',
      });
    }
  };

  const handleRemoveRosterClient = async (clientId) => {
    if (!booking?.id || !clientId) return;
    try {
      const updated = await dispatch(removeRosterClientFromBooking(booking.id, clientId));
      if (updated && onBookingUpdated) {
        onBookingUpdated({
          ...booking,
          namedCount: updated.namedCount,
        });
      }
      if (refreshBookings) await refreshBookings();
    } catch (error) {
      enqueueSnackbar(error?.message || t('adminBookings.drawer.addStudentError'), {
        variant: 'error',
      });
    }
  };

  const handleClassEventOpen = (event, sessionIndex) => {
    setSelectedClassEvent({ ...event, sessionIndex });
    setClassEventDialogOpen(true);
  };

  const handleClassEventClose = () => {
    setClassEventDialogOpen(false);
    setSelectedClassEvent(null);
  };

  const handleCalendarEventClick = (info) => {
    info.jsEvent.preventDefault();
    const { rawEvent, sessionIndex } = info.event.extendedProps;
    if (rawEvent) {
      handleClassEventOpen(rawEvent, sessionIndex);
    }
  };

  const renderWhatsAppAction = (phoneNumber, name) => {
    const onClick = () => handleWhatsAppContact(phoneNumber, name);

    if (isDesktop) {
      return (
        <Tooltip title={t('adminBookings.menu.whatsapp')}>
          <IconButton
            size="small"
            onClick={onClick}
            sx={{
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Iconify icon="logos:whatsapp-icon" width={20} />
          </IconButton>
        </Tooltip>
      );
    }

    return (
      <Button
        size="small"
        variant="outlined"
        startIcon={<Iconify icon="logos:whatsapp-icon" />}
        onClick={onClick}
        sx={{ minWidth: 'auto' }}
      >
        {t('adminBookings.menu.whatsapp')}
      </Button>
    );
  };

  useEffect(() => {
    if (!open || !booking?.id || isIntent || readOnly) {
      return undefined;
    }

    let cancelled = false;

    (async () => {
      try {
        const payouts = await dispatch(fetchPayouts(booking.id));
        if (cancelled || !onBookingUpdated) {
          return;
        }
        onBookingUpdated({
          ...booking,
          payouts: Array.isArray(payouts) ? payouts : [],
        });
      } catch (error) {
        // Redux already stores the error; keep drawer usable without payouts.
      }
    })();

    return () => {
      cancelled = true;
    };
    // Only refetch when the drawer opens for a booking; avoid loops from onBookingUpdated merges.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, booking?.id, dispatch, isIntent, readOnly]);

  useEffect(() => {
    if (file && file.type.startsWith('image/')) {
      const objectUrl = URL.createObjectURL(file);
      setFilePreviewUrl(objectUrl);

      return () => {
        URL.revokeObjectURL(objectUrl);
      };
    }
    setFilePreviewUrl(null);
    return undefined;
  }, [file]);

  return (
    <>
      <Drawer
        open={open}
        onClose={onClose}
        anchor="right"
        PaperProps={{
          sx: {
            paddingTop: 'env(safe-area-inset-top)',
            zIndex: (muiTheme) => muiTheme.zIndex.modal + 1,
            width: {
              xs: '100%',
              sm: 600,
              md: 720,
            },
            display: 'flex',
            flexDirection: 'column',
          },
        }}
        BackdropProps={{
          onClick: onClose,
          sx: { backgroundColor: 'rgba(0, 0, 0, 0.5)' },
        }}
      >
        <Box
          sx={{
            px: 2.5,
            pt: 2,
            pb: 1.5,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            position: 'sticky',
            top: 0,
            zIndex: 2,
          }}
        >
          <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1.5}>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography variant="h6" noWrap>
                {headerTitle}
              </Typography>
              <Typography variant="body2" color="text.secondary" noWrap>
                {isIntent
                  ? t('adminBookings.intent.drawerTitle', { id: booking?.id })
                  : t('adminBookings.drawer.subtitle', { id: booking?.id })}
                {resortLabel ? ` · ${resortLabel}` : ''}
                {booking?.agency?.name ? ` · ${booking.agency.name}` : ''}
              </Typography>
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                {isIntent ? (
                  <Label
                    variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'}
                    color="warning"
                  >
                    {t('adminBookings.intent.openStatus')}
                  </Label>
                ) : (
                  <Label
                    variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'}
                    color={
                      (booking?.state === 'DECLINED' && 'error') ||
                      (booking?.state === 'PENDING' && 'warning') ||
                      'success'
                    }
                  >
                    {stateLabel}
                  </Label>
                )}
                <Label
                  variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'}
                  color={
                    (booking?.paymentStatus === 'PENDING' && 'warning') ||
                    (booking?.paymentStatus === 'UNPAID' && 'error') ||
                    (booking?.paymentStatus === 'PAID' && 'success') ||
                    (booking?.paymentStatus?.startsWith('PAID_') && 'info') ||
                    'error'
                  }
                >
                  {paymentStatusLabel}
                </Label>
                <Label
                  variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'}
                  color={
                    (booking?.type === 'REFERRED' && 'info') ||
                    (booking?.type === 'ASSIGNED' && 'secondary') ||
                    'default'
                  }
                >
                  {bookingTypeLabel}
                </Label>
                {groupLesson ? (
                  <Label variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'} color="info">
                    {t('adminBookings.intent.groupLessonBadge')}
                    {groupLessonLabel ? ` · ${groupLessonLabel}` : ''}
                  </Label>
                ) : null}
              </Stack>
            </Box>
            <Stack direction="row" spacing={0.5} sx={{ flexShrink: 0 }}>
              {!readOnly && (
                <IconButton onClick={handleEditClick} aria-label={t('adminBookings.drawer.edit')}>
                  <Iconify icon="eva:edit-fill" />
                </IconButton>
              )}
              <IconButton onClick={onClose}>
                <Iconify icon="eva:close-fill" />
              </IconButton>
            </Stack>
          </Stack>
        </Box>

        <Box sx={{ px: 2.5, py: 2, flex: 1, overflow: 'auto', pb: { xs: 10, sm: 4 } }}>
          <Stack spacing={2}>
            <DeskCard>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                divider={
                  <Divider
                    orientation="vertical"
                    flexItem
                    sx={{ display: { xs: 'none', sm: 'block' } }}
                  />
                }
              >
                <DeskMetric
                  label={t('adminBookings.drawer.classEventTime')}
                  value={
                    heroSession
                      ? `${formatEventDate(heroSession.start)} · ${formatEventTimeRange(
                          heroSession.start,
                          heroSession.end
                        )} · ${formatEventDuration(heroSession.start, heroSession.end)}`
                      : emptyValue
                  }
                />
                <DeskMetric
                  label={t('adminBookings.table.price')}
                  value={formatPrice(booking?.price)}
                  valueSx={{ color: 'primary.main' }}
                />
                <DeskMetric
                  label={t('adminBookings.table.capacity')}
                  value={
                    !isIntent ? (
                      <Stack spacing={0.15} sx={{ minWidth: 0 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1.25 }}>
                          {savedTotal === 1
                            ? t('adminBookings.drawer.capacityTotalOne', {
                                defaultValue: '1 alumno',
                              })
                            : t('adminBookings.drawer.capacityTotal', {
                                count: savedTotal,
                                defaultValue: '{{count}} alumnos',
                              })}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.2 }}>
                          {t('adminBookings.drawer.namedOfHeadcount', {
                            named: namedCount,
                            total: savedTotal,
                            defaultValue: '{{named}} de {{total}} con datos',
                          })}
                        </Typography>
                      </Stack>
                    ) : (
                      t('adminBookings.card.adultsChildren', {
                        adults: booking?.adults ?? 0,
                        children: booking?.children ?? 0,
                      })
                    )
                  }
                />
                <DeskMetric
                  label={t('adminBookings.drawer.paymentMethod')}
                  value={
                    <Label
                      variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'}
                      color={
                        (booking?.bookingPaymentMethod === 'CASH' && 'default') ||
                        (booking?.bookingPaymentMethod === 'TRANSFER' && 'info') ||
                        (booking?.bookingPaymentMethod === 'WIRE_TRANSFER' && 'info') ||
                        (booking?.bookingPaymentMethod === 'DEBIT_CARD' && 'secondary') ||
                        (booking?.bookingPaymentMethod === 'CREDIT_CARD' && 'primary') ||
                        'default'
                      }
                    >
                      {paymentMethodLabel}
                    </Label>
                  }
                />
              </Stack>
              {((suggestedTeacherPayoutLabel && !readOnly) || hasIncludes) && (
                <Stack
                  direction="row"
                  spacing={1.5}
                  flexWrap="wrap"
                  useFlexGap
                  alignItems="center"
                  sx={{ mt: 1.5, pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}
                >
                  {suggestedTeacherPayoutLabel && !readOnly && (
                    <Typography variant="caption" color="text.secondary">
                      {t('adminBookings.drawer.suggestedTeacherPayout')}:{' '}
                      <Box component="span" sx={{ color: 'primary.main', fontWeight: 700 }}>
                        {suggestedTeacherPayoutLabel}
                      </Box>
                    </Typography>
                  )}
                  {hasIncludes && (
                    <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                      {booking?.includesLaunch && (
                        <Chip size="small" label={t('adminBookings.row.lunch')} color="primary" />
                      )}
                      {booking?.includesEquipments && (
                        <Chip
                          size="small"
                          label={t('adminBookings.row.equipmentShort')}
                          color="primary"
                        />
                      )}
                    </Stack>
                  )}
                </Stack>
              )}
            </DeskCard>

            {!isIntent && !readOnly && (
              <BookingCapacityEditor
                adults={booking?.adults}
                childrenCount={booking?.children}
                namedCount={namedCount}
                saving={headcountSaving}
                onSave={handleSaveHeadcount}
              />
            )}

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <DeskCard sx={{ flex: 1 }}>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  spacing={1}
                  sx={{ mb: 1 }}
                >
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    {t('adminBookings.table.student')}
                  </Typography>
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    {canRosterStudentOntoClass && (
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<Iconify icon="eva:person-add-fill" />}
                        onClick={handleOpenRosterDialog}
                      >
                        {t('adminBookings.drawer.addStudentToClass')}
                      </Button>
                    )}
                    {canAssignStudent && !readOnly && (
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<Iconify icon="eva:person-add-fill" />}
                        onClick={onAssignStudent}
                      >
                        {t('adminBookings.intent.assignStudent')}
                      </Button>
                    )}
                    {booking?.student?.cellphone &&
                      renderWhatsAppAction(
                        booking.student.cellphone,
                        `${booking.student.name} ${booking.student.lastname}`
                      )}
                  </Stack>
                </Stack>
                {hasBookingStudent ? (
                  <Stack spacing={0.25}>
                    <Typography variant="subtitle2">{studentLabel}</Typography>
                    {booking?.student?.cellphone && (
                      <Typography variant="body2" color="text.secondary">
                        {booking.student.cellphone}
                      </Typography>
                    )}
                  </Stack>
                ) : null}
                {rosterStudents.length > 0 && (
                  <Stack spacing={1} sx={{ mt: hasBookingStudent ? 1.25 : 0 }}>
                    {hasBookingStudent && (
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        {t('adminBookings.drawer.rosterParticipants')}
                      </Typography>
                    )}
                    {rosterStudents.map((student) => {
                      if (
                        hasBookingStudent &&
                        booking?.student?.id != null &&
                        student?.id === booking.student.id
                      ) {
                        return null;
                      }
                      const name =
                        [student?.name, student?.lastname].filter(Boolean).join(' ') || emptyValue;
                      return (
                        <Stack
                          key={`roster-student-${student.id}`}
                          direction="row"
                          alignItems="center"
                          justifyContent="space-between"
                          spacing={1}
                        >
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="body2" noWrap>
                              {name}
                            </Typography>
                            {student?.cellphone && (
                              <Typography variant="caption" color="text.secondary">
                                {student.cellphone}
                              </Typography>
                            )}
                          </Box>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            {student?.cellphone && renderWhatsAppAction(student.cellphone, name)}
                            {!isIntent && !readOnly && (
                              <IconButton
                                size="small"
                                onClick={() => handleRemoveRosterStudent(student.id)}
                                aria-label={t('adminBookings.drawer.removeFromRoster', {
                                  defaultValue: 'Quitar del roster',
                                })}
                              >
                                <Iconify icon="eva:close-fill" width={16} height={16} />
                              </IconButton>
                            )}
                          </Stack>
                        </Stack>
                      );
                    })}
                  </Stack>
                )}
                {!hasBookingStudent && rosterStudents.length === 0 && rosterClients.length === 0 && (
                  <Typography variant="subtitle2">{emptyValue}</Typography>
                )}
                {rosterClients.length > 0 && (
                  <Stack spacing={1} sx={{ mt: 1.25 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      {t('adminBookings.drawer.clients')}
                    </Typography>
                    {rosterClients.map((client) => {
                      const name =
                        [client?.name, client?.lastname].filter(Boolean).join(' ') || emptyValue;
                      return (
                        <Stack
                          key={`roster-client-${client.id}`}
                          direction="row"
                          alignItems="center"
                          justifyContent="space-between"
                          spacing={1}
                        >
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="body2" noWrap>
                              {name}
                            </Typography>
                            {client?.cellphone && (
                              <Typography variant="caption" color="text.secondary">
                                {client.cellphone}
                              </Typography>
                            )}
                            {client?.level && (
                              <Typography variant="caption" color="text.secondary" display="block">
                                {t('adminBookings.drawer.levelLabel')}: {client.level}
                              </Typography>
                            )}
                          </Box>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            {client?.cellphone && renderWhatsAppAction(client.cellphone, name)}
                            {!isIntent && !readOnly && (
                              <IconButton
                                size="small"
                                onClick={() => handleRemoveRosterClient(client.id)}
                                aria-label={t('adminBookings.drawer.removeFromRoster', {
                                  defaultValue: 'Quitar del roster',
                                })}
                              >
                                <Iconify icon="eva:close-fill" width={16} height={16} />
                              </IconButton>
                            )}
                          </Stack>
                        </Stack>
                      );
                    })}
                  </Stack>
                )}
              </DeskCard>

              <DeskCard sx={{ flex: 1 }}>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  spacing={1}
                  sx={{ mb: 1 }}
                >
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    {t('adminBookings.table.teacher')}
                  </Typography>
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    {canReassignTeacher && (
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<Iconify icon="eva:people-fill" />}
                        onClick={() => setReassignDrawerOpen(true)}
                      >
                        {hasBookingTeacher
                          ? t('adminBookings.drawer.reassignTeacher')
                          : t('adminBookings.drawer.assignTeacher', {
                              defaultValue: 'Asignar instructor',
                            })}
                      </Button>
                    )}
                    {booking?.teacher?.cellphone &&
                      renderWhatsAppAction(
                        booking.teacher.cellphone,
                        `${booking.teacher.name} ${booking.teacher.lastname}`
                      )}
                  </Stack>
                </Stack>
                <Typography variant="subtitle2">{teacherLabel}</Typography>
                {booking?.teacher?.cellphone && (
                  <Typography variant="body2" color="text.secondary">
                    {booking.teacher.cellphone}
                  </Typography>
                )}
              </DeskCard>
            </Stack>

            {hasAnyComment && (
              <DeskCard>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontWeight: 600, display: 'block', mb: 1 }}
                >
                  {t('adminBookings.drawer.comments')}
                </Typography>
                <Stack spacing={1.25}>
                  {hasInternalComment && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {t('adminBookings.drawer.internalComment')}
                      </Typography>
                      <Typography variant="body2">{booking.internalComment}</Typography>
                    </Box>
                  )}
                  {hasClientComment && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {t('adminBookings.drawer.clientComment')}
                      </Typography>
                      <Typography variant="body2">{booking.userComment}</Typography>
                    </Box>
                  )}
                </Stack>
              </DeskCard>
            )}

            {!isIntent && (
              <BookingRentalFulfillmentSection
                booking={booking}
                open={open}
                reservationsBase={
                  readOnly
                    ? '/api/agency-admin/rental/reservations/booking'
                    : '/api/rental/admin/reservations/booking'
                }
              />
            )}

            <DeskCard>
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={1}
                sx={{ mb: 1 }}
              >
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  {t('adminBookings.drawer.classesSection')}
                </Typography>
                {classSessions.length > 0 && (
                  <Button
                    size="small"
                    variant="text"
                    endIcon={
                      <Iconify
                        icon={calendarExpanded ? 'eva:chevron-up-fill' : 'eva:chevron-down-fill'}
                      />
                    }
                    onClick={() => setCalendarExpanded((prev) => !prev)}
                  >
                    {calendarExpanded
                      ? t('adminBookings.drawer.hideCalendar')
                      : t('adminBookings.drawer.showCalendar')}
                  </Button>
                )}
              </Stack>

              {classSessions.length > 0 ? (
                <Stack spacing={1}>
                  {classSessions.map((session) => (
                    <Box
                      key={`${session.start}-${session.sessionIndex}`}
                      onClick={() => handleClassEventOpen(session, session.sessionIndex)}
                      sx={{
                        px: 1.25,
                        py: 1,
                        borderRadius: 1,
                        border: '1px solid',
                        borderColor: 'divider',
                        cursor: 'pointer',
                        '&:hover': {
                          bgcolor: theme.palette.mode === 'light' ? 'grey.50' : 'action.hover',
                          borderColor: 'primary.light',
                        },
                      }}
                    >
                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        spacing={1}
                      >
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="subtitle2" noWrap>
                            {formatEventDate(session.start)} ·{' '}
                            {formatEventTimeRange(session.start, session.end)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatEventDuration(session.start, session.end)}
                          </Typography>
                          {!['PENDING', 'DECLINED'].includes(booking?.state) && (
                            <LessonSessionStatus event={session} detailed sx={{ mt: 0.5 }} />
                          )}
                        </Box>
                        <Iconify icon="eva:chevron-right-fill" sx={{ color: 'text.disabled' }} />
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  {emptyValue}
                </Typography>
              )}

              <Collapse in={calendarExpanded}>
                <Box sx={{ mt: 1.5 }}>
                  <CalendarStyle
                    sx={{
                      '& .fc .fc-event': { cursor: 'pointer' },
                    }}
                  >
                    <CalendarToolbar
                      date={calendarDate}
                      view={calendarView}
                      onNextDate={handleCalendarDateNext}
                      onPrevDate={handleCalendarDatePrev}
                      onToday={handleCalendarToday}
                      onChangeView={handleCalendarChangeView}
                    />
                    <FullCalendar
                      ref={calendarRef}
                      plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                      initialView="dayGridMonth"
                      initialDate={calendarDate}
                      headerToolbar={false}
                      locale={calendarLocale}
                      events={calendarEvents}
                      rerenderDelay={10}
                      dayMaxEventRows={3}
                      eventDisplay="block"
                      displayEventTime={false}
                      height="auto"
                      slotMinTime="08:00:00"
                      slotMaxTime="20:00:00"
                      allDaySlot={false}
                      weekends
                      editable={false}
                      selectable={false}
                      selectMirror
                      eventClick={handleCalendarEventClick}
                    />
                  </CalendarStyle>
                </Box>
              </Collapse>
            </DeskCard>

            {!isIntent && !readOnly && (
              <DeskCard>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontWeight: 600, display: 'block', mb: 1 }}
                >
                  {t('adminBookings.drawer.paymentsSection')}
                </Typography>

                {(uploadSuccess || payoutSuccess) && (
                  <Stack spacing={1} sx={{ mb: 1.5 }}>
                    {uploadSuccess && (
                      <Alert severity="success">
                        {t('adminBookings.drawer.invoiceUploadedSuccess')}
                      </Alert>
                    )}
                    {payoutSuccess && (
                      <Alert severity="success">
                        {t('adminBookings.drawer.payoutRegisteredSuccess')}
                      </Alert>
                    )}
                  </Stack>
                )}

                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={1}
                  alignItems={{ xs: 'stretch', sm: 'center' }}
                  justifyContent="space-between"
                  sx={{ mb: 1.5 }}
                >
                  <Stack spacing={0.25} sx={{ minWidth: 0, flex: 1 }}>
                    <Typography variant="subtitle2">
                      {t('adminBookings.drawer.invoiceSection')}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {booking?.teacherInvoiceUrl
                        ? t('adminBookings.drawer.invoiceLoadedDesc')
                        : t('adminBookings.drawer.invoiceMissing')}
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={invoiceCreated}
                          disabled={updatingInvoiceCreated}
                          onChange={(e) => handleInvoiceCreatedChange(e.target.checked)}
                        />
                      }
                      label={t('adminBookings.drawer.invoiceCreated')}
                      sx={{ mr: 0 }}
                    />
                    {booking?.teacherInvoiceUrl && (
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<Iconify icon="eva:eye-fill" />}
                        onClick={() => openTeacherInvoice(booking.id, booking.teacherInvoiceUrl)}
                      >
                        {t('adminBookings.drawer.viewInvoice')}
                      </Button>
                    )}
                  </Stack>
                </Stack>

                <Divider sx={{ my: 1.5 }} />

                <Stack spacing={1.25}>
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={1}
                  >
                    <Typography variant="subtitle2">
                      {t('adminBookings.drawer.payoutSection')}
                    </Typography>
                    {!hasPayouts && (
                      <Button
                        size="small"
                        variant="contained"
                        startIcon={<Iconify icon="eva:plus-fill" />}
                        onClick={handlePayoutModalOpen}
                      >
                        {t('adminBookings.drawer.registerPayout')}
                      </Button>
                    )}
                  </Stack>

                  {booking?.payouts?.length > 0 ? (
                    <Stack spacing={1}>
                      {booking.payouts.map((payout, index) => (
                        <Box
                          key={payout.id || index}
                          sx={{
                            p: 1.25,
                            borderRadius: 1,
                            border: '1px solid',
                            borderColor: 'divider',
                          }}
                        >
                          <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={1}
                            alignItems={{ xs: 'stretch', sm: 'center' }}
                            justifyContent="space-between"
                          >
                            <Box sx={{ minWidth: 0 }}>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {t('adminBookings.drawer.payoutNumber', {
                                  id: payout.id || index + 1,
                                })}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" display="block">
                                {t('adminBookings.drawer.transferredAmount', {
                                  amount: formatPrice(payout.amount),
                                })}
                              </Typography>
                              {payout.transferDate && (
                                <Typography variant="caption" color="text.secondary" display="block">
                                  {t('adminBookings.drawer.date', {
                                    date: formatDate(payout.transferDate),
                                  })}
                                </Typography>
                              )}
                              {payout.note && (
                                <Typography variant="caption" color="text.secondary" display="block">
                                  {t('adminBookings.drawer.payoutNote', { note: payout.note })}
                                </Typography>
                              )}
                              {payout.status && (
                                <Label
                                  variant={theme.palette.mode === 'light' ? 'ghost' : 'filled'}
                                  color={
                                    (payout.status === 'PENDING' && 'warning') ||
                                    (payout.status === 'COMPLETED' && 'success') ||
                                    'error'
                                  }
                                  sx={{ mt: 0.75 }}
                                >
                                  {payout.status}
                                </Label>
                              )}
                            </Box>
                            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                              {payout.invoiceUrl && (
                                <Button
                                  size="small"
                                  variant="outlined"
                                  startIcon={<Iconify icon="eva:eye-fill" />}
                                  onClick={() => window.open(payout.invoiceUrl, '_blank')}
                                >
                                  {t('adminBookings.drawer.viewReceipt')}
                                </Button>
                              )}
                              <Button
                                size="small"
                                variant="outlined"
                                startIcon={<Iconify icon="eva:edit-fill" />}
                                onClick={() => handlePayoutEditClick(payout)}
                              >
                                {t('adminBookings.drawer.edit')}
                              </Button>
                            </Stack>
                          </Stack>
                        </Box>
                      ))}
                    </Stack>
                  ) : booking?.teacherPayout ? (
                    <Box
                      sx={{
                        p: 1.25,
                        borderRadius: 1,
                        border: '1px solid',
                        borderColor: 'divider',
                      }}
                    >
                      <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        spacing={1}
                        alignItems={{ xs: 'stretch', sm: 'center' }}
                        justifyContent="space-between"
                      >
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="caption" color="text.secondary" display="block">
                            {t('adminBookings.drawer.transferredAmount', {
                              amount: formatPrice(booking.teacherPayout.amount),
                            })}
                          </Typography>
                          {booking.teacherPayout.transferDate && (
                            <Typography variant="caption" color="text.secondary" display="block">
                              {t('adminBookings.drawer.date', {
                                date: formatDate(booking.teacherPayout.transferDate),
                              })}
                            </Typography>
                          )}
                          {booking.teacherPayout.note && (
                            <Typography variant="caption" color="text.secondary" display="block">
                              {t('adminBookings.drawer.payoutNote', {
                                note: booking.teacherPayout.note,
                              })}
                            </Typography>
                          )}
                        </Box>
                        {booking.teacherPayout.receiptUrl && (
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<Iconify icon="eva:eye-fill" />}
                            onClick={() => window.open(booking.teacherPayout.receiptUrl, '_blank')}
                          >
                            {t('adminBookings.drawer.viewReceipt')}
                          </Button>
                        )}
                      </Stack>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      {t('adminBookings.drawer.payoutMissing')}
                    </Typography>
                  )}
                </Stack>
              </DeskCard>
            )}
          </Stack>
        </Box>
      </Drawer>

      {isIntent ? (
        <BookingIntentEditModal
          open={editModalOpen}
          onClose={handleEditClose}
          intent={rawIntent || booking}
          onSave={handleEditSave}
        />
      ) : (
        !readOnly && (
          <BookingEditModal
            open={editModalOpen}
            onClose={handleEditClose}
            booking={booking}
            onSave={handleEditSave}
          />
        )
      )}

      {!readOnly && (
        <ReassignTeacherDrawer
          open={reassignDrawerOpen}
          onClose={() => setReassignDrawerOpen(false)}
          booking={booking}
          onSuccess={handleReassignSuccess}
        />
      )}

      <Dialog open={rosterDialogOpen} onClose={handleCloseRosterDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{t('adminBookings.drawer.addStudentDialogTitle')}</DialogTitle>
        <DialogContent>
          <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
            <Button
              size="small"
              variant={rosterMode === 'search' ? 'contained' : 'outlined'}
              onClick={() => setRosterMode('search')}
            >
              {t('adminBookings.drawer.rosterSearchTab', { defaultValue: 'Buscar' })}
            </Button>
            <Button
              size="small"
              variant={rosterMode === 'create' ? 'contained' : 'outlined'}
              onClick={() => setRosterMode('create')}
            >
              {t('adminBookings.drawer.rosterCreateTab', { defaultValue: 'Crear alumno' })}
            </Button>
          </Stack>
          {rosterMode === 'search' ? (
            <Stack spacing={2}>
              <Typography variant="body2" color="text.secondary">
                {t('adminBookings.drawer.addStudentHelper')}
              </Typography>
              <Autocomplete
                options={rosterStudentOptions}
                value={selectedRosterStudent}
                onChange={(e, newValue) => {
                  setSelectedRosterStudent(newValue);
                  setSelectedRosterClient(null);
                }}
                onInputChange={(e, newInputValue) => handleRosterSearch(newInputValue)}
                getOptionLabel={(option) =>
                  `${option?.name || ''} ${option?.lastname || ''}`.trim() ||
                  String(option?.id ?? '')
                }
                isOptionEqualToValue={(option, value) => option?.id === value?.id}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    margin="dense"
                    label={t('adminBookings.drawer.snowmatchUsers', {
                      defaultValue: 'Usuarios Snowmatch',
                    })}
                    placeholder={t('adminBookings.drawer.addStudentPlaceholder')}
                  />
                )}
              />
              <Autocomplete
                options={rosterClientOptions}
                value={selectedRosterClient}
                onChange={(e, newValue) => {
                  setSelectedRosterClient(newValue);
                  setSelectedRosterStudent(null);
                }}
                onInputChange={(e, newInputValue) => handleRosterSearch(newInputValue)}
                getOptionLabel={(option) =>
                  `${option?.name || ''} ${option?.lastname || ''}`.trim() ||
                  String(option?.id ?? '')
                }
                isOptionEqualToValue={(option, value) => option?.id === value?.id}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    margin="dense"
                    label={t('adminBookings.drawer.clientsCrm', {
                      defaultValue: 'Clientes (CRM / escuela)',
                    })}
                    placeholder={t('adminBookings.drawer.addStudentPlaceholder')}
                  />
                )}
              />
            </Stack>
          ) : (
            <Stack spacing={1.5} sx={{ pt: 0.5 }}>
              <TextField
                label={t('adminBookings.drawer.clientName', { defaultValue: 'Nombre' })}
                value={newClientForm.name}
                onChange={(e) => setNewClientForm((prev) => ({ ...prev, name: e.target.value }))}
                required
                fullWidth
              />
              <TextField
                label={t('adminBookings.drawer.clientLastname', { defaultValue: 'Apellido' })}
                value={newClientForm.lastname}
                onChange={(e) => setNewClientForm((prev) => ({ ...prev, lastname: e.target.value }))}
                fullWidth
              />
              <TextField
                label={t('adminBookings.drawer.clientPhone', { defaultValue: 'Teléfono' })}
                value={newClientForm.cellphone}
                onChange={(e) => setNewClientForm((prev) => ({ ...prev, cellphone: e.target.value }))}
                fullWidth
              />
              <TextField
                label={t('adminBookings.drawer.levelLabel')}
                value={newClientForm.level}
                onChange={(e) => setNewClientForm((prev) => ({ ...prev, level: e.target.value }))}
                fullWidth
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseRosterDialog} disabled={rosterSubmitting}>
            {t('adminBookings.intent.close')}
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmRosterStudent}
            disabled={
              rosterSubmitting ||
              (rosterMode === 'search' && !selectedRosterStudent?.id && !selectedRosterClient?.id) ||
              (rosterMode === 'create' && !newClientForm.name?.trim())
            }
            startIcon={rosterSubmitting ? <CircularProgress size={16} color="inherit" /> : null}
          >
            {t('adminBookings.drawer.addStudentConfirm')}
          </Button>
        </DialogActions>
      </Dialog>

      <PayoutEditModal
        open={payoutEditModalOpen}
        onClose={handlePayoutEditClose}
        payout={selectedPayout}
        onSave={handlePayoutEditSave}
        selectedBookingId={booking?.id}
      />

      <Dialog open={classEventDialogOpen} onClose={handleClassEventClose} maxWidth="xs" fullWidth>
        <DialogTitle>
          {selectedClassEvent &&
            t('adminBookings.drawer.classEventDetailTitle', {
              index: (selectedClassEvent.sessionIndex ?? 0) + 1,
              total: classSessions.length,
            })}
        </DialogTitle>
        <DialogContent>
          {selectedClassEvent && (
            <Stack spacing={2} sx={{ pt: 0.5 }}>
              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  {t('adminBookings.drawer.classEventDate')}
                </Typography>
                <Typography variant="body1">{formatEventDate(selectedClassEvent.start)}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  {t('adminBookings.drawer.classEventTime')}
                </Typography>
                <Typography variant="body1">
                  {formatEventTimeRange(selectedClassEvent.start, selectedClassEvent.end)}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  {t('adminBookings.drawer.classEventDuration')}
                </Typography>
                <Typography variant="body1">
                  {formatEventDuration(selectedClassEvent.start, selectedClassEvent.end)}
                </Typography>
              </Box>
              <Divider />
              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  {t('adminBookings.table.teacher')}
                </Typography>
                <Typography variant="body1">{teacherLabel}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  {t('adminBookings.table.student')}
                </Typography>
                <Typography variant="body1">{studentLabel}</Typography>
              </Box>
              {(() => {
                const eventClients = Array.isArray(selectedClassEvent?.clients)
                  ? selectedClassEvent.clients
                  : selectedClassEvent?.clients
                    ? Object.values(selectedClassEvent.clients)
                    : [];
                if (!eventClients.length) return null;
                return (
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">
                      {t('adminBookings.drawer.clients')}
                    </Typography>
                    <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                      {eventClients.map((client) => (
                        <Typography key={`event-client-${client.id}`} variant="body1">
                          {[client?.name, client?.lastname].filter(Boolean).join(' ') || emptyValue}
                        </Typography>
                      ))}
                    </Stack>
                  </Box>
                );
              })()}
              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  {t('adminBookings.table.resort')}
                </Typography>
                <Typography variant="body1">{resortLabel}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  {t('adminBookings.table.capacity')}
                </Typography>
                <Typography variant="body1">
                  {t('adminBookings.card.adultsChildren', {
                    adults: booking?.adults ?? 0,
                    children: booking?.children ?? 0,
                  })}
                </Typography>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClassEventClose}>{t('adminBookings.deleteDialog.cancel')}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={payoutModalOpen} onClose={handlePayoutModalClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Iconify icon="eva:credit-card-fill" />
            <Typography variant="h6">{t('adminBookings.drawer.registerPayoutTitle')}</Typography>
          </Stack>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label={t('adminBookings.drawer.amountLabel')}
              type="number"
              value={payoutAmount}
              onChange={(e) => setPayoutAmount(e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start">$</InputAdornment>,
              }}
              helperText={t('adminBookings.drawer.amountHelper')}
            />
            <Box>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {t('adminBookings.drawer.transferProof')}
              </Typography>
              <Button
                variant="outlined"
                startIcon={<Iconify icon="eva:upload-fill" />}
                onClick={() => payoutFileInputRef.current?.click()}
                disabled={uploadingPayout}
                fullWidth
              >
                {uploadingPayout
                  ? t('adminBookings.drawer.uploading')
                  : t('adminBookings.drawer.selectProof')}
              </Button>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                {t('adminBookings.drawer.fileFormatsHint')}
              </Typography>

              {file && (
                <Box
                  sx={{ mt: 2, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}
                >
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Iconify
                      icon={file.type.startsWith('image/') ? 'eva:image-fill' : 'eva:file-text-fill'}
                      sx={{ color: 'primary.main', fontSize: 24 }}
                    />
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                        {file.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </Typography>
                    </Box>
                    <IconButton size="small" onClick={() => setFile(null)} color="error">
                      <Iconify icon="eva:close-fill" />
                    </IconButton>
                  </Stack>

                  {file.type.startsWith('image/') && filePreviewUrl && (
                    <Box sx={{ mt: 2, textAlign: 'center' }}>
                      <img
                        src={filePreviewUrl}
                        alt={t('adminBookings.drawer.previewAlt')}
                        style={{
                          maxWidth: '100%',
                          maxHeight: '200px',
                          objectFit: 'contain',
                          borderRadius: '4px',
                        }}
                      />
                    </Box>
                  )}

                  {file.type === 'application/pdf' && (
                    <Box sx={{ mt: 2, textAlign: 'center' }}>
                      <Card variant="outlined">
                        <CardContent>
                          <Iconify
                            icon="eva:file-text-fill"
                            sx={{ fontSize: 48, color: 'error.main' }}
                          />
                          <Typography variant="body2" sx={{ mt: 1 }}>
                            {t('adminBookings.drawer.pdfPreviewUnavailable')}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Box>
                  )}
                </Box>
              )}
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handlePayoutModalClose} disabled={uploadingPayout}>
            {t('adminBookings.deleteDialog.cancel')}
          </Button>
          <Button
            onClick={handlePayoutSubmit}
            variant="contained"
            disabled={!payoutAmount || uploadingPayout}
          >
            {uploadingPayout
              ? t('adminBookings.drawer.registering')
              : t('adminBookings.drawer.registerPayout')}
          </Button>
        </DialogActions>
      </Dialog>

      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.pdf"
        style={{ display: 'none' }}
        onChange={handleInvoiceUpload}
      />

      <input
        ref={payoutFileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.pdf"
        style={{ display: 'none' }}
        onChange={handlePayoutUpload}
      />
    </>
  );
}
