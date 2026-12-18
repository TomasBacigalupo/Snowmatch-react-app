import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useSnackbar } from 'notistack';
import { format, parseISO, addDays } from 'date-fns';
import { NumericFormat } from 'react-number-format';
import {
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Chip,
  Container,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { DateRangePicker } from '@mui/x-date-pickers-pro/DateRangePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import Page from '../../components/Page';
import { PATH_DASHBOARD } from '../../routes/paths';
import { useDispatch } from '../../redux/store';
import {
  broadcastBookingIntent,
  getFilteredTeachersForAdminBooking,
  getUserTeamMembers,
  searchStudentsForAdminBooking,
} from '../../redux/slices/admin';
import {
  createAdminBooking,
  createAdminBookingIntent,
  createAdminBookingRentalReservation,
  setBookingSuccess,
  setIntentSuccess,
} from '../../redux/slices/bookings';
import { fetchGroupLessonResortConfigs } from '../../redux/slices/groupLessonResortConfig';
import {
  ADMIN_BOOKING_RESORT_OPTIONS,
  formatAdminBookingResortLabel,
} from '../../utils/adminBookingResortOptions';
import {
  buildRentalRenterFromClient,
  clearRentalRenterFields,
  pickTeamMemberForRental,
} from '../../utils/adminBookingRentalPrefill';
import {
  buildRentalLinePayload,
  validateRentalFulfillment,
  validateRentalLine,
} from '../../utils/adminGearRentalForm';
import { parseDateQueryParam } from '../../utils/adminTodayBookings';
import ShopTeacherCard from '../../sections/@dashboard/e-commerce/shop/ShopTeacherCard';
import BookingRentalFieldsSection from '../../sections/@dashboard/admin/BookingRentalFieldsSection';
import CreateStudentModal from '../../sections/@dashboard/admin/CreateStudentModal';
import AdminAgencySelect from '../../sections/@dashboard/admin/AdminAgencySelect';
import AgencyBookingStepperModal from '../../sections/@dashboard/admin/AgencyBookingStepperModal';
import BroadcastTeacherMultiSelect from '../../sections/@dashboard/admin/BroadcastTeacherMultiSelect';

const DEFAULT_RENTAL = {
  itemId: '',
  variantId: '',
  startDate: '',
  endDate: '',
  unitsReserved: 1,
  renterFirstName: '',
  renterLastName: '',
  renterHeightCm: '',
  renterWeightKg: '',
  renterFootLengthCm: '',
  renterSkiLevel: 'INTERMEDIATE',
  rentalFulfillment: 'PICKUP_IN_SHOP',
  rentalDestinationType: 'HOTEL_OR_CABIN',
  rentalDestinationDetail: '',
};

const DEFAULT_FORM_DATA = {
  teacher: null,
  student: null,
  dateTimes: [{ date: '', time: 'ALL_DAY', price: '' }],
  resort: 'CERRO_CATEDRAL',
  children: 0,
  adults: 0,
  comment: '',
  teacherSearch: '',
  studentSearch: '',
  bookingType: 'ASSIGNED',
  includesLaunch: false,
  includesEquipment: false,
  showPriceToTeacher: false,
  needTeacherInvoice: false,
  paymentStatus: 'PAID',
  paymentMethod: 'CASH',
  currency: 'ARS',
  suggestedTeacherPayoutAmount: '',
  suggestedTeacherPayoutCurrency: 'ARS',
  internalComment: '',
  groupLessonOffer: null,
  agencyId: null,
  rental: { ...DEFAULT_RENTAL },
};

const STEP_KEYS = ['client', 'dates', 'payment', 'teacher', 'review'];

const PAYMENT_STATUS_LABELS = {
  PAID: 'Pagado',
  UNPAID: 'No Pagado',
  PAID_10: '10% Pagado',
  PAID_20: '20% Pagado',
  PAID_30: '30% Pagado',
  PAID_40: '40% Pagado',
  PAID_50: '50% Pagado',
};

const PAYMENT_METHOD_LABELS = {
  CASH: 'Efectivo',
  TRANSFER: 'Transferencia',
  DEBIT_CARD: 'Tarjeta de Débito',
  CREDIT_CARD: 'Tarjeta de Crédito',
};

const LESSON_TIME_LABELS = {
  MORNING: 'Morning',
  MORNING_2_HS: 'Morning (2hs)',
  AFTERNOON: 'Afternoon',
  AFTERNOON_2_HS: 'Afternoon (2hs)',
  ALL_DAY: 'All Day',
};

function buildInitialFormFromLocation(dateStr) {
  const parsed = parseDateQueryParam(dateStr);
  if (!parsed) {
    return {
      formData: { ...DEFAULT_FORM_DATA, rental: { ...DEFAULT_RENTAL }, groupLessonOffer: null },
      dateRange: { startDate: null, endDate: null },
    };
  }
  const iso = format(parsed, 'yyyy-MM-dd');
  return {
    formData: {
      ...DEFAULT_FORM_DATA,
      rental: { ...DEFAULT_RENTAL },
      groupLessonOffer: null,
      dateTimes: [{ date: iso, time: 'ALL_DAY', price: '' }],
    },
    dateRange: { startDate: parsed, endDate: parsed },
  };
}

export default function AdminCreateBooking() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { enqueueSnackbar } = useSnackbar();

  const returnTo = location.state?.returnTo || PATH_DASHBOARD.admin.bookings;
  const initial = useMemo(
    () => buildInitialFormFromLocation(location.state?.date),
    // Only seed from navigation state on first mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState(initial.formData);
  const [dateRange, setDateRange] = useState(initial.dateRange);
  const [teacherId, setTeacherId] = useState(null);
  const [studentId, setStudentId] = useState(null);
  const [studentOptions, setStudentOptions] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [createStudentOpen, setCreateStudentOpen] = useState(false);
  const [rentalPrefillSource, setRentalPrefillSource] = useState('');
  const [broadcastTeacherIds, setBroadcastTeacherIds] = useState([]);
  const [agencyStepperOpen, setAgencyStepperOpen] = useState(false);

  const { teachers } = useSelector((state) => state.admin);
  const { intentSuccess, error } = useSelector((state) => state.bookings);
  const groupLessonOffers = useSelector((state) => state.groupLessonResortConfig?.items || []);
  const { agencies } = useSelector((state) => state.agency);

  const resolvedStudentId = formData.student?.id ?? studentId;
  const resolvedTeacherId = formData.teacher?.id ?? teacherId;
  const isGroupLessonProduct = Boolean(formData.groupLessonOffer?.id);
  /** Confirmed booking when we have a teacher (student optional for headcount-only / agency). Broadcast still uses intents. */
  const willCreateConfirmedBooking = Boolean(resolvedTeacherId && !isGroupLessonProduct);

  const stepLabels = useMemo(
    () =>
      STEP_KEYS.map((key) =>
        t(`adminBookings.createStepper.steps.${key}`, {
          defaultValue:
            key === 'client'
              ? 'Cliente'
              : key === 'dates'
                ? 'Fechas'
                : key === 'payment'
                  ? 'Pago y extras'
                  : key === 'teacher'
                    ? 'Instructor'
                    : 'Revisión',
        })
      ),
    [t]
  );

  const studentAutocompleteOptions = useMemo(() => {
    const selected = formData.student;
    if (!selected?.id) return studentOptions;
    if (studentOptions.some((s) => s?.id === selected.id)) return studentOptions;
    return [selected, ...studentOptions];
  }, [formData.student, studentOptions]);

  const lessonDateBounds = useMemo(() => {
    const dates = formData.dateTimes.map((dt) => dt.date).filter(Boolean).sort();
    return {
      min: dates[0] || '',
      max: dates[dates.length - 1] || '',
    };
  }, [formData.dateTimes]);

  const offersForResort = useMemo(() => {
    const resort = formData.resort;
    if (!resort) return groupLessonOffers;
    return groupLessonOffers.filter((offer) => offer?.resort === resort);
  }, [groupLessonOffers, formData.resort]);

  const totalPrice = useMemo(
    () => formData.dateTimes.reduce((acc, curr) => acc + Number(curr.price || 0), 0),
    [formData.dateTimes]
  );

  const agencyName = useMemo(() => {
    if (!formData.agencyId) return '';
    const rows = Array.isArray(agencies) ? agencies : [];
    return rows.find((a) => Number(a.id) === Number(formData.agencyId))?.name || `#${formData.agencyId}`;
  }, [agencies, formData.agencyId]);

  const goBack = useCallback(() => {
    navigate(returnTo);
  }, [navigate, returnTo]);

  const applyRentalFromStudent = useCallback(
    async (student) => {
      if (!student?.id) return;

      let teamMember = null;
      try {
        const teamMembers = await dispatch(getUserTeamMembers(student.id));
        teamMember = pickTeamMemberForRental(student, teamMembers);
      } catch {
        teamMember = null;
      }

      const renterPatch = buildRentalRenterFromClient(student, teamMember);
      setFormData((prev) => ({
        ...prev,
        rental: {
          ...prev.rental,
          ...renterPatch,
        },
      }));
      setRentalPrefillSource(
        teamMember
          ? t('adminBookings.rental.prefilledFromClientWithMember', {
              name: `${student.name} ${student.lastname}`.trim(),
            })
          : t('adminBookings.rental.prefilledFromClient', {
              name: `${student.name} ${student.lastname}`.trim(),
            })
      );
    },
    [dispatch, t]
  );

  useEffect(() => {
    dispatch(setBookingSuccess(false));
    dispatch(setIntentSuccess(false));
    dispatch(fetchGroupLessonResortConfigs());
  }, [dispatch]);

  useEffect(() => {
    if (intentSuccess) {
      enqueueSnackbar(
        t('adminBookings.createStepper.pendingSaved', { defaultValue: 'Reserva pendiente guardada.' }),
        { variant: 'success' }
      );
      dispatch(setIntentSuccess(false));
      goBack();
    }
  }, [intentSuccess, dispatch, enqueueSnackbar, goBack, t]);

  useEffect(() => {
    if (error) {
      enqueueSnackbar(
        t('adminBookings.createStepper.submitError', {
          defaultValue: 'Something went wrong. Please try again.',
        }),
        { variant: 'error' }
      );
    }
  }, [error, enqueueSnackbar, t]);

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    if (name === 'children' || name === 'adults' || name === 'comment') {
      setFormData((prevData) => ({
        ...prevData,
        [name]: value,
      }));
    }
  };

  const handleAddDateTime = () => {
    setFormData((prevData) => ({
      ...prevData,
      dateTimes: [...prevData.dateTimes, { date: '', time: 'ALL_DAY', price: '' }],
    }));
  };

  const handleDateRangeChange = (startDate, endDate) => {
    setDateRange({ startDate, endDate });

    if (startDate && endDate) {
      const dates = [];
      let currentDate = startDate;

      while (currentDate <= endDate) {
        dates.push({
          date: format(currentDate, 'yyyy-MM-dd'),
          time: 'ALL_DAY',
          price: '',
        });
        currentDate = addDays(currentDate, 1);
      }

      setFormData((prev) => ({
        ...prev,
        dateTimes: dates,
        rental: {
          ...prev.rental,
          startDate: dates[0]?.date || prev.rental.startDate,
          endDate: dates[dates.length - 1]?.date || prev.rental.endDate,
        },
      }));
    }
  };

  const handlePriceChange = (value, index) => {
    const updatedDateTimes = [...formData.dateTimes];
    updatedDateTimes[index].price = value;
    setFormData((prev) => ({
      ...prev,
      dateTimes: updatedDateTimes,
    }));
  };

  const handleTimeChange = (value, index) => {
    const updatedDateTimes = [...formData.dateTimes];
    updatedDateTimes[index].time = value;
    setFormData((prev) => ({
      ...prev,
      dateTimes: updatedDateTimes,
    }));
  };

  const handleRemoveDate = (index) => {
    const updatedDateTimes = formData.dateTimes.filter((_, i) => i !== index);
    setFormData((prev) => ({
      ...prev,
      dateTimes: updatedDateTimes.length ? updatedDateTimes : [{ date: '', time: 'ALL_DAY', price: '' }],
    }));
  };

  const validateRental = () => {
    const { rental } = formData;
    const lineError = validateRentalLine(rental, t);
    if (lineError) return lineError;
    return validateRentalFulfillment(rental, t);
  };

  const buildRentalPayload = () => buildRentalLinePayload(formData.rental);

  const validateStep = (step) => {
    if (step === 1) {
      const validRow = formData.dateTimes.some(
        (dt) => dt.date && dt.price !== '' && dt.price != null && Number.isFinite(Number(dt.price))
      );
      if (!validRow) {
        enqueueSnackbar(
          t('adminBookings.createStepper.validation.datesRequired', {
            defaultValue: 'Agregá al menos una fecha con precio.',
          }),
          { variant: 'warning' }
        );
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep(activeStep)) return;
    setActiveStep((prev) => Math.min(prev + 1, STEP_KEYS.length - 1));
  };

  const handleBack = () => {
    setActiveStep((prev) => Math.max(prev - 1, 0));
  };

  const handleSubmit = async () => {
    const events = formData.dateTimes.map((dateTime) => ({
      title: formData.bookingType === 'REFERRED' ? 'Referida' : 'Asignada',
      start: dateTime.date,
      end: dateTime.date,
      lessonTime: dateTime.time,
      price: dateTime.price,
      eventType: formData.bookingType === 'REFERRED' ? 'REFERRED' : 'CLASS',
      textColor: formData.bookingType === 'REFERRED' ? '#00FF00' : '#FF0000',
    }));

    const selectedStudentId = formData.student?.id ?? studentId;
    const selectedTeacherId = formData.teacher?.id ?? teacherId;

    if (!selectedStudentId && formData.studentSearch?.trim()) {
      enqueueSnackbar(
        t('adminBookings.createModal.selectClientFromList', {
          defaultValue: 'Select a client from the list (typing a name is not enough).',
        }),
        { variant: 'warning' }
      );
      setActiveStep(0);
      return;
    }

    const shouldBroadcast = broadcastTeacherIds.length > 0 && !selectedTeacherId;

    if (formData.includesEquipment && !isGroupLessonProduct && !shouldBroadcast) {
      const rentalError = validateRental();
      if (rentalError) {
        enqueueSnackbar(rentalError, { variant: 'warning' });
        setActiveStep(2);
        return;
      }
    }

    if (shouldBroadcast && !selectedStudentId) {
      enqueueSnackbar(
        t('adminBookings.broadcast.studentRequired', {
          defaultValue: 'Select a student before broadcasting to teachers.',
        }),
        { variant: 'warning' }
      );
      setActiveStep(0);
      return;
    }

    // Broadcast still uses booking intents (claim flow). Everything else is a real booking,
    // including unassigned group lessons and agency bautismo with headcount only.
    if (shouldBroadcast) {
      setSubmitting(true);
      try {
        const createdIntent = await dispatch(
          createAdminBookingIntent(
            selectedStudentId ?? null,
            formData.comment,
            Number(formData.children),
            Number(formData.adults),
            events,
            totalPrice,
            formData.bookingType,
            formData.includesLaunch,
            formData.includesEquipment,
            formData.paymentStatus,
            formData.paymentMethod,
            formData.internalComment,
            formData.resort,
            null,
            formData.groupLessonOffer?.id ?? null,
            formData.groupLessonOffer?.resort ?? null,
            formData.agencyId,
            formData.currency,
            formData.suggestedTeacherPayoutAmount,
            formData.suggestedTeacherPayoutCurrency,
            { skipSuccess: true }
          )
        );

        if (!createdIntent?.id) {
          enqueueSnackbar(
            t('adminBookings.broadcast.createIntentFailed', {
              defaultValue: 'Could not create the pending booking. Please try again.',
            }),
            { variant: 'error' }
          );
          return;
        }

        try {
          await dispatch(broadcastBookingIntent(createdIntent.id, broadcastTeacherIds));
          enqueueSnackbar(
            t('adminBookings.broadcast.success', {
              defaultValue: 'Pending booking created and broadcast to teachers.',
            }),
            { variant: 'success' }
          );
          goBack();
        } catch {
          enqueueSnackbar(
            t('adminBookings.broadcast.intentCreatedBroadcastFailed', {
              id: createdIntent.id,
              defaultValue:
                'Pending booking #I-{{id}} was created, but broadcast failed. You can retry from the list.',
            }),
            { variant: 'error' }
          );
          goBack();
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setSubmitting(true);
    try {
      const { rental } = formData;
      const created = await dispatch(
        createAdminBooking(
          selectedTeacherId ?? null,
          selectedStudentId ?? null,
          formData.comment,
          Number(formData.children),
          Number(formData.adults),
          events,
          totalPrice,
          formData.bookingType,
          formData.includesLaunch,
          formData.includesEquipment,
          formData.showPriceToTeacher,
          formData.needTeacherInvoice,
          formData.paymentStatus,
          formData.paymentMethod,
          formData.internalComment,
          formData.resort,
          formData.includesEquipment ? rental.rentalFulfillment : null,
          formData.includesEquipment ? rental.rentalDestinationType : null,
          formData.includesEquipment ? rental.rentalDestinationDetail : null,
          formData.groupLessonOffer?.id ?? null,
          formData.groupLessonOffer?.resort ?? null,
          formData.agencyId,
          formData.currency,
          formData.suggestedTeacherPayoutAmount,
          formData.suggestedTeacherPayoutCurrency
        )
      );

      const bookingId = created?.id;
      if (formData.includesEquipment && bookingId) {
        try {
          await dispatch(createAdminBookingRentalReservation(bookingId, buildRentalPayload()));
        } catch {
          enqueueSnackbar(t('adminBookings.rental.bookingCreatedRentalFailed', { id: bookingId }), {
            variant: 'error',
          });
          return;
        }
      }

      enqueueSnackbar(
        formData.includesEquipment
          ? t('adminBookings.rental.bookingWithRentalSuccess')
          : selectedTeacherId
            ? t('adminBookings.createStepper.bookingCreated', {
                defaultValue: 'Booking created successfully',
              })
            : t('adminBookings.createStepper.unassignedBookingCreated', {
                defaultValue: 'Booking created without instructor. You can assign one later.',
              }),
        { variant: 'success' }
      );
      goBack();
    } catch {
      enqueueSnackbar(
        t('adminBookings.createStepper.submitError', {
          defaultValue: 'Something went wrong. Please try again.',
        }),
        { variant: 'error' }
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGroupLessonOfferChange = (offer) => {
    if (offer) {
      setTeacherId(null);
      setBroadcastTeacherIds([]);
    }
    setFormData((prev) => {
      const next = {
        ...prev,
        groupLessonOffer: offer,
      };
      if (offer) {
        next.teacher = null;
        next.teacherSearch = '';
      }
      if (offer?.resort) {
        next.resort = offer.resort;
      }
      if (offer?.price != null && Number.isFinite(Number(offer.price))) {
        const price = String(offer.price);
        next.dateTimes = prev.dateTimes.map((dt) => ({
          ...dt,
          price: dt.price || price,
        }));
      }
      if (offer?.currency) {
        next.currency = offer.currency;
      }
      if (offer?.includesGear) {
        next.includesEquipment = true;
      }
      return next;
    });
  };

  const handleRentalChange = useCallback((patch) => {
    setFormData((prev) => ({
      ...prev,
      rental: { ...prev.rental, ...patch },
    }));
  }, []);

  const handleAgencyBookingApply = useCallback(
    (payload) => {
      const { agencyId, date, lessonTime, persons, agencyPrice, internalComment } = payload;

      let parsedDate = null;
      try {
        parsedDate = parseISO(date);
      } catch {
        parsedDate = null;
      }

      setDateRange({
        startDate: parsedDate,
        endDate: parsedDate,
      });
      setFormData((prev) => ({
        ...prev,
        agencyId,
        adults: persons,
        children: 0,
        paymentStatus: 'UNPAID',
        paymentMethod: 'TRANSFER',
        currency: 'ARS',
        includesEquipment: false,
        internalComment: (internalComment || '').slice(0, 255),
        dateTimes: [
          {
            date,
            time: lessonTime,
            price: String(agencyPrice),
          },
        ],
      }));
      setActiveStep(STEP_KEYS.length - 1);
      enqueueSnackbar(t('adminBookings.agencyBooking.applied'), { variant: 'success' });
    },
    [enqueueSnackbar, t]
  );

  const handleTeacherInputChange = (event, newValue) => {
    dispatch(
      getFilteredTeachersForAdminBooking({
        nameSearch: newValue,
        resort: formData.resort,
        dateTimes: formData.dateTimes,
      })
    );
  };

  const debouncedStudentSearch = useCallback(
    async (value) => {
      try {
        const results = await dispatch(searchStudentsForAdminBooking(value));
        setStudentOptions(Array.isArray(results) ? results : []);
      } catch {
        setStudentOptions([]);
      }
    },
    [dispatch]
  );

  const handleStudentInputChange = (event, newValue) => {
    const selected = formData.student;
    const selectedLabel = selected ? `${selected.name || ''} ${selected.lastname || ''}`.trim() : '';
    const clearingSelection = Boolean(selected && newValue !== selectedLabel);

    if (clearingSelection) {
      setStudentId(null);
    }
    setFormData((prevData) => ({
      ...prevData,
      studentSearch: newValue,
      ...(clearingSelection ? { student: null } : {}),
    }));

    setTimeout(() => {
      debouncedStudentSearch(newValue);
    }, 500);
  };

  const handleStudentCreated = (createdStudent) => {
    const student = {
      id: createdStudent.id,
      name: createdStudent.name,
      lastname: createdStudent.lastname,
      email: createdStudent.email,
      cellphone: createdStudent.cellphone,
      studentLevel: createdStudent.studentLevel,
    };
    setStudentId(student.id);
    setStudentOptions((prev) => (prev.some((s) => s?.id === student.id) ? prev : [student, ...prev]));
    setFormData((prevData) => ({
      ...prevData,
      student,
      studentSearch: `${student.name} ${student.lastname}`.trim(),
    }));
    applyRentalFromStudent(student);
    enqueueSnackbar(t('adminBookings.createStudent.success'), { variant: 'success' });
  };

  const handleStudentChange = (newValue) => {
    setStudentId(newValue?.id ?? null);
    if (!newValue) {
      setRentalPrefillSource('');
      setFormData((prevData) => ({
        ...prevData,
        student: null,
        studentSearch: '',
        rental: clearRentalRenterFields(prevData.rental),
      }));
      return;
    }

    setFormData((prevData) => ({
      ...prevData,
      student: newValue,
      studentSearch: `${newValue.name} ${newValue.lastname}`.trim(),
    }));
    applyRentalFromStudent(newValue);
  };

  const selectTeacher = (teacher) => {
    setTeacherId(teacher.id);
    setBroadcastTeacherIds([]);
    setFormData((prevData) => ({
      ...prevData,
      teacher: teacher || null,
    }));
  };

  const renderClientStep = () => (
    <Box>
      <Typography variant="h6" sx={{ mb: 1 }}>
        {t('adminBookings.createStepper.clientTitle', { defaultValue: 'Estudiante' })}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {t('adminBookings.createStepper.clientHint', {
          defaultValue:
            'Opcional para una reserva pendiente (intent). Con instructor y sin estudiante se guarda pendiente con el instructor en el calendario. Con ambos se crea una reserva confirmada.',
        })}
      </Typography>
      <Stack direction="row" spacing={1} alignItems="flex-start" sx={{ mb: 3, maxWidth: 480 }}>
        <FormControl fullWidth>
          <Autocomplete
            id="student-autocomplete"
            options={studentAutocompleteOptions}
            filterOptions={(options) => options}
            getOptionLabel={(option) =>
              option ? `${option.name || ''} ${option.lastname || ''}`.trim() : ''
            }
            isOptionEqualToValue={(option, value) => option?.id === value?.id}
            value={formData.student}
            inputValue={formData.studentSearch}
            onChange={(e, newValue) => handleStudentChange(newValue)}
            onInputChange={(event, newValue, reason) => {
              if (reason === 'input' || reason === 'clear') {
                handleStudentInputChange(event, newValue);
              }
            }}
            noOptionsText={t('adminBookings.createStudent.noResults')}
            renderInput={(params) => (
              <TextField
                {...params}
                label={t('adminBookings.createStudent.searchLabel')}
                placeholder={t('adminBookings.createStudent.searchPlaceholder')}
              />
            )}
          />
        </FormControl>
        <Button
          variant="outlined"
          onClick={() => setCreateStudentOpen(true)}
          sx={{ minWidth: 44, px: 1, mt: 0.5 }}
          title={t('adminBookings.createStudent.openButton')}
        >
          <PersonAddIcon />
        </Button>
      </Stack>

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  children: Math.max(0, prev.children - 1),
                }))
              }
              color="primary"
            >
              -
            </IconButton>
            <TextField
              sx={{ width: 100 }}
              label={t('adminBookings.createStepper.children', { defaultValue: 'Niños' })}
              type="number"
              name="children"
              value={formData.children}
              onChange={handleFormChange}
              inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }}
            />
            <IconButton
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  children: prev.children + 1,
                }))
              }
              color="primary"
            >
              +
            </IconButton>
          </Box>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  adults: Math.max(0, prev.adults - 1),
                }))
              }
              color="primary"
            >
              -
            </IconButton>
            <TextField
              sx={{ width: 100 }}
              label={t('adminBookings.createStepper.adults', { defaultValue: 'Adultos' })}
              type="number"
              name="adults"
              value={formData.adults}
              onChange={handleFormChange}
              inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }}
            />
            <IconButton
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  adults: prev.adults + 1,
                }))
              }
              color="primary"
            >
              +
            </IconButton>
          </Box>
        </Grid>
      </Grid>

      <TextField
        fullWidth
        margin="normal"
        label={t('adminBookings.createStepper.comment', { defaultValue: 'Comment' })}
        name="comment"
        value={formData.comment}
        onChange={handleFormChange}
        multiline
        rows={2}
      />
    </Box>
  );

  const renderDatesStep = () => (
    <Box>
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} md={6}>
          <FormControl fullWidth>
            <InputLabel id="resort-label">Resort</InputLabel>
            <Select
              labelId="resort-label"
              id="resort-select"
              label="Resort"
              value={formData.resort}
              onChange={(e) =>
                setFormData((prevData) => ({
                  ...prevData,
                  resort: e.target.value,
                  groupLessonOffer:
                    prevData.groupLessonOffer?.resort === e.target.value
                      ? prevData.groupLessonOffer
                      : null,
                }))
              }
            >
              {ADMIN_BOOKING_RESORT_OPTIONS.filter((opt) => opt.value).map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} md={6}>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <DateRangePicker
              localeText={{ start: 'Start Date', end: 'End Date' }}
              value={[dateRange.startDate, dateRange.endDate]}
              onChange={(newValue) => {
                handleDateRangeChange(newValue[0], newValue[1]);
              }}
              slotProps={{ textField: { fullWidth: true } }}
            />
          </LocalizationProvider>
        </Grid>
      </Grid>

      <FormControl fullWidth sx={{ mb: 2, maxWidth: 280 }}>
        <InputLabel id="currency-label">
          {t('adminBookings.editModal.currency', { defaultValue: 'Currency' })}
        </InputLabel>
        <Select
          labelId="currency-label"
          id="currency-select"
          label={t('adminBookings.editModal.currency', { defaultValue: 'Currency' })}
          value={formData.currency}
          onChange={(e) =>
            setFormData((prevData) => ({
              ...prevData,
              currency: e.target.value,
            }))
          }
        >
          <MenuItem value="ARS">ARS</MenuItem>
          <MenuItem value="USD">USD</MenuItem>
          <MenuItem value="BRL">BRL</MenuItem>
        </Select>
      </FormControl>

      <Typography variant="h6" sx={{ mb: 2 }}>
        {t('adminBookings.createStepper.selectedDates', { defaultValue: 'Selected Dates' })}
      </Typography>

      {formData.dateTimes.map((dateTime, index) => (
        <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <DatePicker
              label={`Date ${index + 1}`}
              value={dateTime.date ? parseISO(dateTime.date) : null}
              onChange={(newValue) => {
                const updatedDateTimes = [...formData.dateTimes];
                updatedDateTimes[index].date = newValue ? format(newValue, 'yyyy-MM-dd') : '';
                setFormData((prev) => ({
                  ...prev,
                  dateTimes: updatedDateTimes,
                }));
              }}
              slotProps={{ textField: { sx: { minWidth: 180 } } }}
            />
          </LocalizationProvider>
          <FormControl sx={{ minWidth: 180 }}>
            <InputLabel id={`time-label-${index}`}>Time</InputLabel>
            <Select
              labelId={`time-label-${index}`}
              value={dateTime.time}
              onChange={(e) => handleTimeChange(e.target.value, index)}
              label="Time"
            >
              <MenuItem value="MORNING">Morning</MenuItem>
              <MenuItem value="MORNING_2_HS">Morning (2hs)</MenuItem>
              <MenuItem value="AFTERNOON">Afternoon</MenuItem>
              <MenuItem value="AFTERNOON_2_HS">Afternoon (2hs)</MenuItem>
              <MenuItem value="ALL_DAY">All Day</MenuItem>
            </Select>
          </FormControl>
          <NumericFormat
            sx={{ minWidth: 140 }}
            customInput={TextField}
            label="Price"
            value={dateTime.price}
            onValueChange={(values) => handlePriceChange(values.value, index)}
            thousandSeparator=","
            decimalSeparator="."
            prefix="$"
            decimalScale={2}
            fixedDecimalScale
          />
          <IconButton onClick={() => handleRemoveDate(index)} color="error">
            <DeleteIcon />
          </IconButton>
        </Box>
      ))}

      <Button startIcon={<AddIcon />} onClick={handleAddDateTime} size="small">
        {t('adminBookings.editModal.addDate')}
      </Button>
    </Box>
  );

  const renderPaymentStep = () => (
    <Box>
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <FormControl fullWidth>
            <InputLabel id="booking-type-label">Tipo de Reserva</InputLabel>
            <Select
              labelId="booking-type-label"
              id="booking-type-select"
              label="Tipo de Reserva"
              value={formData.bookingType}
              onChange={(e) =>
                setFormData((prevData) => ({
                  ...prevData,
                  bookingType: e.target.value,
                }))
              }
            >
              <MenuItem value="ASSIGNED">Asignado</MenuItem>
              <MenuItem value="REFERRED">Referida</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} md={6}>
          <Autocomplete
            options={offersForResort}
            value={formData.groupLessonOffer}
            onChange={(e, newValue) => handleGroupLessonOfferChange(newValue)}
            getOptionLabel={(option) => {
              if (!option) return '';
              const title = option.title || option.resortDisplayName || option.resort || '';
              const price =
                option.price != null ? ` · ${option.currency || 'ARS'} ${option.price}` : '';
              return `${title}${price}`.trim();
            }}
            isOptionEqualToValue={(option, value) => option?.id === value?.id}
            renderInput={(params) => (
              <TextField
                {...params}
                label={t('adminBookings.createModal.groupLessonProduct', {
                  defaultValue: 'Group lesson product (optional)',
                })}
                helperText={t('adminBookings.createModal.groupLessonProductHelper', {
                  defaultValue:
                    'Same published offers students book in the app. Links this booking to that product.',
                })}
              />
            )}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <FormControl fullWidth>
            <InputLabel id="payment-status-label">Estado de Pago</InputLabel>
            <Select
              labelId="payment-status-label"
              id="payment-status-select"
              label="Estado de Pago"
              value={formData.paymentStatus}
              onChange={(e) =>
                setFormData((prevData) => ({
                  ...prevData,
                  paymentStatus: e.target.value,
                }))
              }
            >
              {Object.entries(PAYMENT_STATUS_LABELS).map(([value, label]) => (
                <MenuItem key={value} value={value}>
                  {label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} md={6}>
          <FormControl fullWidth>
            <InputLabel id="payment-method-label">Método de Pago</InputLabel>
            <Select
              labelId="payment-method-label"
              id="payment-method-select"
              label="Método de Pago"
              value={formData.paymentMethod}
              onChange={(e) =>
                setFormData((prevData) => ({
                  ...prevData,
                  paymentMethod: e.target.value,
                }))
              }
            >
              {Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => (
                <MenuItem key={value} value={value}>
                  {label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} md={6}>
          <AdminAgencySelect
            value={formData.agencyId}
            onChange={(agencyId) => setFormData((prevData) => ({ ...prevData, agencyId }))}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <NumericFormat
            customInput={TextField}
            fullWidth
            label={t('adminBookings.editModal.suggestedTeacherPayoutAmount')}
            value={formData.suggestedTeacherPayoutAmount}
            onValueChange={(values) =>
              setFormData((prevData) => ({
                ...prevData,
                suggestedTeacherPayoutAmount: values.value,
              }))
            }
            thousandSeparator="."
            decimalSeparator=","
            allowNegative={false}
            decimalScale={2}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <FormControl fullWidth>
            <InputLabel id="suggested-payout-currency-label">
              {t('adminBookings.editModal.suggestedTeacherPayoutCurrency')}
            </InputLabel>
            <Select
              labelId="suggested-payout-currency-label"
              id="suggested-payout-currency-select"
              label={t('adminBookings.editModal.suggestedTeacherPayoutCurrency')}
              value={formData.suggestedTeacherPayoutCurrency}
              onChange={(e) =>
                setFormData((prevData) => ({
                  ...prevData,
                  suggestedTeacherPayoutCurrency: e.target.value,
                }))
              }
              displayEmpty
            >
              <MenuItem value="">
                <em>{t('adminBookings.editModal.suggestedTeacherPayoutCurrencyUnset')}</em>
              </MenuItem>
              <MenuItem value="ARS">ARS</MenuItem>
              <MenuItem value="USD">USD</MenuItem>
              <MenuItem value="BRL">BRL</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={formData.includesLaunch}
                  onChange={(e) =>
                    setFormData((prevData) => ({
                      ...prevData,
                      includesLaunch: e.target.checked,
                    }))
                  }
                />
              }
              label="Incluye Almuerzo"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={formData.includesEquipment}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setFormData((prevData) => ({
                      ...prevData,
                      includesEquipment: checked,
                      rental: checked
                        ? {
                            ...DEFAULT_RENTAL,
                            startDate: lessonDateBounds.min,
                            endDate: lessonDateBounds.max,
                          }
                        : { ...DEFAULT_RENTAL },
                    }));
                    if (checked && formData.student) {
                      applyRentalFromStudent(formData.student);
                    } else if (!checked) {
                      setRentalPrefillSource('');
                    }
                  }}
                />
              }
              label={t('adminBookings.editModal.includesEquipment')}
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={formData.showPriceToTeacher}
                  onChange={(e) =>
                    setFormData((prevData) => ({
                      ...prevData,
                      showPriceToTeacher: e.target.checked,
                    }))
                  }
                />
              }
              label={t('adminBookings.editModal.showPriceToTeacher')}
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={formData.needTeacherInvoice}
                  onChange={(e) =>
                    setFormData((prevData) => ({
                      ...prevData,
                      needTeacherInvoice: e.target.checked,
                    }))
                  }
                />
              }
              label={t('adminBookings.editModal.needTeacherInvoice')}
            />
          </Box>
        </Grid>
        {formData.includesEquipment && (
          <Grid item xs={12}>
            <BookingRentalFieldsSection
              rental={formData.rental}
              onChange={handleRentalChange}
              resort={formData.resort}
              lessonMinDate={lessonDateBounds.min}
              lessonMaxDate={lessonDateBounds.max}
              prefillHint={rentalPrefillSource}
            />
          </Grid>
        )}
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Internal Comment"
            name="internalComment"
            value={formData.internalComment}
            onChange={(e) =>
              setFormData((prevData) => ({
                ...prevData,
                internalComment: e.target.value,
              }))
            }
            multiline
            rows={2}
            inputProps={{ maxLength: 255 }}
            helperText={`${formData.internalComment.length}/255 characters`}
          />
        </Grid>
      </Grid>
    </Box>
  );

  const renderTeacherStep = () => (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <Typography variant="h6">
          {t('adminBookings.createStepper.teacherTitle', { defaultValue: 'Teacher' })}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Chip
            label="Grupal"
            onClick={() => selectTeacher({ id: 1117, name: 'Grupal', lastname: '' })}
            color={teacherId === 1117 ? 'primary' : 'default'}
            variant={teacherId === 1117 ? 'filled' : 'outlined'}
          />
          <Chip
            label="Escuelita"
            onClick={() => selectTeacher({ id: 1118, name: 'Escuelita', lastname: '' })}
            color={teacherId === 1118 ? 'primary' : 'default'}
            variant={teacherId === 1118 ? 'filled' : 'outlined'}
          />
        </Box>
      </Box>
      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <TextField
          fullWidth
          label={t('adminBookings.createStepper.searchTeacher', { defaultValue: 'Search Teacher' })}
          value={formData.teacherSearch || ''}
          onChange={(e) => {
            setFormData((prevData) => ({
              ...prevData,
              teacherSearch: e.target.value,
            }));
            handleTeacherInputChange(e, e.target.value);
          }}
        />
        <Button
          variant="contained"
          onClick={() => handleTeacherInputChange(null, formData.teacherSearch)}
          sx={{ minWidth: 100 }}
        >
          {t('adminBookings.createStepper.search', { defaultValue: 'Search' })}
        </Button>
      </Box>
      <Box
        sx={{
          display: 'grid',
          gap: 3,
          gridTemplateColumns: {
            xs: 'repeat(1, 1fr)',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)',
            lg: 'repeat(4, 1fr)',
          },
          maxHeight: 420,
          overflowY: 'auto',
          mb: 3,
        }}
      >
        {(teachers || []).map((teacher) => (
          <Box
            key={teacher.id}
            onClick={(e) => {
              if (e.shiftKey) {
                const linkTo = PATH_DASHBOARD.eCommerce.viewTeacher(teacher.id);
                window.open(linkTo, '_blank');
              } else {
                selectTeacher(teacher);
              }
            }}
            sx={{
              cursor: 'pointer',
              border: formData.teacher?.id === teacher.id ? '2px solid #2065D1' : 'none',
              borderRadius: '16px',
              p: 1,
              '&:hover': {
                border: '2px solid #2065D1',
                opacity: 0.8,
              },
            }}
          >
            <ShopTeacherCard teacher={teacher} disabled />
            <Typography
              variant="caption"
              sx={{ display: 'block', textAlign: 'center', mt: 1, color: 'text.secondary' }}
            >
              {formData.teacher?.id === teacher.id
                ? t('adminBookings.createStepper.selected', { defaultValue: 'Selected' })
                : t('adminBookings.createStepper.clickToSelect', {
                    defaultValue: 'Click to select, Shift+Click to view profile',
                  })}
            </Typography>
          </Box>
        ))}
      </Box>

      {!resolvedTeacherId ? (
        <Box sx={{ mb: 2 }}>
          <BroadcastTeacherMultiSelect
            resort={formData.resort}
            selectedIds={broadcastTeacherIds}
            onChange={setBroadcastTeacherIds}
            disabled={submitting}
            helperText={
              !resolvedStudentId
                ? t('adminBookings.broadcast.studentRequiredHint', {
                    defaultValue:
                      'A student is required to broadcast. Without candidates, this stays a pending booking as usual.',
                  })
                : t('adminBookings.broadcast.helper', {
                    defaultValue:
                      'Optionally notify several instructors. The first to claim gets the booking. Leave empty to only save a pending booking.',
                  })
            }
          />
        </Box>
      ) : null}
    </Box>
  );

  const renderReviewStep = () => {
    const studentLabel = formData.student
      ? `${formData.student.name || ''} ${formData.student.lastname || ''}`.trim()
      : t('adminBookings.createStepper.noClient', { defaultValue: 'Sin cliente' });
    const teacherLabel = formData.teacher
      ? `${formData.teacher.name || ''} ${formData.teacher.lastname || ''}`.trim()
      : broadcastTeacherIds.length > 0
        ? t('adminBookings.createStepper.broadcastPending', {
            count: broadcastTeacherIds.length,
            defaultValue: 'Pendiente · broadcast a {{count}} instructores',
          })
        : t('adminBookings.createStepper.pendingTeacher', { defaultValue: 'Pendiente (sin instructor)' });

    return (
      <Box>
        <Typography variant="h6" sx={{ mb: 2 }}>
          {t('adminBookings.createStepper.reviewTitle', { defaultValue: 'Revisión' })}
        </Typography>
        <Stack spacing={1.5} sx={{ maxWidth: 640 }}>
          <ReviewRow
            label={t('adminBookings.createStepper.review.client', { defaultValue: 'Cliente' })}
            value={studentLabel}
          />
          <ReviewRow
            label={t('adminBookings.createStepper.review.persons', { defaultValue: 'Personas' })}
            value={`${formData.adults} adultos, ${formData.children} niños`}
          />
          <ReviewRow
            label={t('adminBookings.createStepper.review.resort', { defaultValue: 'Resort' })}
            value={formatAdminBookingResortLabel(formData.resort, t)}
          />
          <ReviewRow
            label={t('adminBookings.createStepper.review.dates', { defaultValue: 'Fechas' })}
            value={
              formData.dateTimes
                .filter((dt) => dt.date)
                .map(
                  (dt) =>
                    `${dt.date} · ${LESSON_TIME_LABELS[dt.time] || dt.time} · ${formData.currency} ${dt.price || 0}`
                )
                .join('\n') || '—'
            }
            multiline
          />
          <ReviewRow
            label={t('adminBookings.createStepper.review.total', { defaultValue: 'Total' })}
            value={`${formData.currency} ${totalPrice}`}
          />
          <ReviewRow
            label={t('adminBookings.createStepper.review.payment', { defaultValue: 'Pago' })}
            value={`${PAYMENT_STATUS_LABELS[formData.paymentStatus] || formData.paymentStatus} · ${
              PAYMENT_METHOD_LABELS[formData.paymentMethod] || formData.paymentMethod
            }`}
          />
          <ReviewRow
            label={t('adminBookings.createStepper.review.type', { defaultValue: 'Tipo' })}
            value={formData.bookingType === 'REFERRED' ? 'Referida' : 'Asignado'}
          />
          {agencyName ? (
            <ReviewRow
              label={t('adminBookings.createStepper.review.agency', { defaultValue: 'Agencia' })}
              value={agencyName}
            />
          ) : null}
          {formData.groupLessonOffer ? (
            <ReviewRow
              label={t('adminBookings.createStepper.review.groupProduct', {
                defaultValue: 'Producto grupal',
              })}
              value={
                formData.groupLessonOffer.title ||
                formData.groupLessonOffer.resortDisplayName ||
                formData.groupLessonOffer.resort
              }
            />
          ) : null}
          <ReviewRow
            label={t('adminBookings.createStepper.review.teacher', { defaultValue: 'Instructor' })}
            value={teacherLabel}
          />
          <ReviewRow
            label={t('adminBookings.createStepper.review.extras', { defaultValue: 'Extras' })}
            value={[
              formData.includesLaunch ? 'Almuerzo' : null,
              formData.includesEquipment ? 'Equipo' : null,
              formData.showPriceToTeacher ? 'Precio al instructor' : null,
              formData.needTeacherInvoice ? 'Factura instructor' : null,
            ]
              .filter(Boolean)
              .join(' · ') || '—'}
          />
          {formData.comment ? (
            <ReviewRow
              label={t('adminBookings.createStepper.review.comment', { defaultValue: 'Comentario' })}
              value={formData.comment}
              multiline
            />
          ) : null}
          {formData.internalComment ? (
            <ReviewRow
              label={t('adminBookings.createStepper.review.internalComment', {
                defaultValue: 'Comentario interno',
              })}
              value={formData.internalComment}
              multiline
            />
          ) : null}
          <Divider sx={{ my: 1 }} />
          <Typography variant="body2" color="text.secondary">
            {willCreateConfirmedBooking
              ? t('adminBookings.createStepper.willConfirm', {
                  defaultValue: 'Se creará una reserva confirmada.',
                })
              : t('adminBookings.createStepper.willPending', {
                  defaultValue: 'Se guardará como reserva pendiente.',
                })}
          </Typography>
        </Stack>
      </Box>
    );
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return renderClientStep();
      case 1:
        return renderDatesStep();
      case 2:
        return renderPaymentStep();
      case 3:
        return renderTeacherStep();
      case 4:
        return renderReviewStep();
      default:
        return null;
    }
  };

  const isLastStep = activeStep === STEP_KEYS.length - 1;

  return (
    <Page title={t('adminBookings.agencyBooking.createBookingTitle', { defaultValue: 'Crear reserva' })}>
      <Container
        maxWidth={false}
        sx={{
          pb: 12,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 'calc(100vh - 120px)',
        }}
      >
        <Box
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            bgcolor: 'background.paper',
            pt: 2,
            pb: 2,
            borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
            mb: 3,
          }}
        >
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            alignItems={{ xs: 'stretch', sm: 'center' }}
            justifyContent="space-between"
            spacing={2}
            sx={{ mb: 2 }}
          >
            <Typography variant="h4">
              {t('adminBookings.agencyBooking.createBookingTitle', { defaultValue: 'Crear reserva' })}
            </Typography>
            <Button size="small" variant="outlined" onClick={() => setAgencyStepperOpen(true)}>
              {t('adminBookings.agencyBooking.openButton')}
            </Button>
          </Stack>
          <Stepper activeStep={activeStep} alternativeLabel sx={{ display: { xs: 'none', md: 'flex' } }}>
            {stepLabels.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
          <Typography variant="subtitle2" sx={{ display: { xs: 'block', md: 'none' }, mt: 1 }}>
            {`${activeStep + 1}/${stepLabels.length} · ${stepLabels[activeStep]}`}
          </Typography>
        </Box>

        <Box sx={{ flex: 1 }}>{renderStepContent()}</Box>

        <Box
          sx={{
            position: 'sticky',
            bottom: 0,
            zIndex: 10,
            bgcolor: 'background.paper',
            borderTop: (theme) => `1px solid ${theme.palette.divider}`,
            py: 2,
            mt: 4,
            mx: { xs: -2, sm: -3 },
            px: { xs: 2, sm: 3 },
          }}
        >
          <Stack direction="row" justifyContent="space-between" spacing={2}>
            <Button color="inherit" onClick={goBack} disabled={submitting}>
              {t('adminBookings.createStepper.cancel', { defaultValue: 'Cancelar' })}
            </Button>
            <Stack direction="row" spacing={1}>
              <Button onClick={handleBack} disabled={activeStep === 0 || submitting}>
                {t('adminBookings.createStepper.back', { defaultValue: 'Atrás' })}
              </Button>
              {isLastStep ? (
                <LoadingButton variant="contained" onClick={handleSubmit} loading={submitting}>
                  {willCreateConfirmedBooking
                    ? t('adminBookings.createStepper.submitConfirm', {
                        defaultValue: 'Create Booking',
                      })
                    : t('adminBookings.createStepper.submitPending', {
                        defaultValue: 'Guardar pendiente',
                      })}
                </LoadingButton>
              ) : (
                <Button variant="contained" onClick={handleNext}>
                  {t('adminBookings.createStepper.next', { defaultValue: 'Siguiente' })}
                </Button>
              )}
            </Stack>
          </Stack>
        </Box>
      </Container>

      <CreateStudentModal
        open={createStudentOpen}
        onClose={() => setCreateStudentOpen(false)}
        onCreated={handleStudentCreated}
        initialName={formData.studentSearch}
      />
      <AgencyBookingStepperModal
        open={agencyStepperOpen}
        onClose={() => setAgencyStepperOpen(false)}
        onApply={handleAgencyBookingApply}
      />
    </Page>
  );
}

function ReviewRow({ label, value, multiline }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
        {label}
      </Typography>
      <Typography
        variant="body1"
        sx={multiline ? { whiteSpace: 'pre-line' } : undefined}
      >
        {value}
      </Typography>
    </Box>
  );
}
