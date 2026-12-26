import { gridColumnLookupSelector } from '@mui/x-data-grid';
import { createSlice } from '@reduxjs/toolkit';
import sum from 'lodash/sum';
import uniqBy from 'lodash/uniqBy';
// utils
import axios from '../../utils/axios';
import { normalizeAdminBookingListResponse } from '../../utils/adminTodayBookings';
//
import { dispatch } from '../store';

// ----------------------------------------------------------------------

const initialState = {
  isLoading: false,
  isLoadingBookings: false,
  error: null,
  teachers: [],
  bookings: [],
  teacher: null,
  isOpenModal: false,
  isOpenEditBookingModal: false,
  isOpenDeleteModal: false,
  booking: null,
  selectedEmail: '',
  selectedBookingId: null,
  selectedEditBookingId: null,
  documents: [],
  successMessage: null,
  payouts: [],
  bookingIntents: [],
  resortAdmins: [],
  agencyAdmins: [],
  rentalAdmins: [],
  searchedUser: null,
  financialData: {
    bookings: [],
    payouts: [],
    payments: [],
    kpis: {
      totalBookings: 0,
      totalRevenue: 0,
      pendingPayouts: 0,
      completedPayouts: 0,
      bookingsWithPayout: 0,
      bookingsWithoutPayout: 0,
      bookingsWithInvoice: 0,
    },
    charts: {
      revenueTimeSeries: [],
      paymentMethodBreakdown: [],
      bookingsTimeSeries: [],
    },
  },
  financialSummary: {
    paidBookingsTotal: 0,
    paidBookingsCount: 0,
    paidBookingsTotalUsd: 0,
    paidBookingsCountUsd: 0,
    unpaidBookingsTotal: 0,
    unpaidBookingsCount: 0,
    unpaidBookingsTotalUsd: 0,
    unpaidBookingsCountUsd: 0,
    completedPayoutsTotal: 0,
    completedPayoutsCount: 0,
    pendingNonMemberSuggestedTotal: 0,
    pendingNonMemberSuggestedCount: 0,
    pendingMemberBookingCount: 0,
    missingSuggestedCount: 0,
    missingSuggestedBookings: [],
    pendingMemberHoursByLevel: [],
    hoursByLevel: [],
    agencyDebts: [],
  },
  financialBookings: [],
  isLoadingFinancialBookings: false,
  resortStats: null,
  isLoadingResortStats: false,
  memberLessonStats: [],
  isLoadingMemberLessonStats: false,
};

const slice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    // START LOADING
    startLoading(state) {
      state.isLoading = true;
    },

    startLoadingBookings(state) {
      state.isLoadingBookings = true;
    },

    // HAS ERROR
    hasError(state, action) {
      state.isLoading = false;
      state.isLoadingBookings = false;
      state.isLoadingMemberLessonStats = false;
      state.error = action.payload;
    },

    // GET TEACHERS
    getTeachersSuccess(state, action) {
      state.isLoading = false;
      const rows = Array.isArray(action.payload) ? action.payload : [];
      // Node /admin/filter historically returned userid; Java UserDto and Autocomplete use id.
      state.teachers = rows.map((user) => ({
        ...user,
        id: user?.id ?? user?.userid ?? user?.userId,
      }));
    },

    updateClientContacted(state, action) {
      const { userId, contacted } = action.payload || {};
      state.teachers = (state.teachers || []).map((u) =>
        u?.id === userId ? { ...u, contacted } : u
      );
      if (state.teacher?.id === userId) {
        state.teacher = { ...state.teacher, contacted };
      }
      state.isLoading = false;
    },

    getDocumentsSuccess(state, action) {
      state.isLoading = false;
      state.documents = action.payload;
    },

    getTeacherSuccess(state, action) {
      state.isLoading = false;
      state.teacher = action.payload;
    },

    getBookingsSuccess(state, action) {
      state.isLoading = false;
      state.isLoadingBookings = false;
      state.bookings = action.payload;
    },

    updateBookingSuccess(state, action) {
      state.isLoading = false;
      const updated = action.payload;
      if (!updated?.id) {
        return;
      }
      const exists = (state.bookings || []).some((booking) => booking.id === updated.id);
      if (exists) {
        state.bookings = state.bookings.map((booking) =>
          booking.id === updated.id ? updated : booking
        );
      } else {
        state.bookings = [updated, ...(state.bookings || [])];
      }
    },

    updateBookingInvoiceCreated(state, action) {
      const { bookingId, invoiceCreated } = action.payload || {};
      state.bookings = (state.bookings || []).map((booking) =>
        booking?.id === bookingId ? { ...booking, invoiceCreated } : booking
      );
    },

    deleteBookingSuccess(state, action) {
      state.isLoading = false;
      state.bookings = state.bookings.filter(booking => booking.id !== action.payload.id);
    },

    getBookingIntentsSuccess(state, action) {
      state.isLoading = false;
      state.isLoadingBookings = false;
      state.bookingIntents = action.payload;
    },

    openModal(state, email) {
      state.isOpenModal = true;
      state.selectedEmail = email.payload;
    },

    openEditBookingModal(state, action) {
      state.isOpenEditBookingModal = true;
      state.selectedEditBookingId = action.payload;
    },

    openDeleteModal(state, action) {
      state.isOpenDeleteModal = true;
      state.selectedBookingId = action.payload;
    },

    // CLOSE MODAL
    closeModal(state) {
      state.isOpenModal = false;
      state.selectedEmail = null;
    },

    closeEditBookingModal(state) {
      state.isOpenEditBookingModal = false;
      state.selectedEditBookingId = null;
    },

    closeDeleteModal(state) {
      state.isOpenDeleteModal = false;
      state.selectedBookingId = null;
    },

    // BOOKING CREATION SUCCESS
    createBookingSuccess(state) {
      state.isLoading = false;
      state.successMessage = 'Booking created successfully';     
    },

    // CLEAR SUCCESS MESSAGE
    clearSuccessMessage(state) {
      state.successMessage = null;
    },

    // FETCH PAYOUTS FOR BOOKING
    fetchPayoutsSuccess(state, action) {
      const { bookingId, payouts } = action.payload;
      
      // Update the specific booking in bookings array
      state.bookings = state.bookings.map(booking => 
        booking.id === bookingId 
          ? { ...booking, payouts: payouts }
          : booking
      );
      
      // Update the current booking if it matches
      if (state.booking && state.booking.id === bookingId) {
        state.booking = { ...state.booking, payouts: payouts };
      }
      
      state.isLoading = false;
    },

    // EDIT PAYOUT SUCCESS
    editPayoutSuccess(state, action) {
      const updatedPayout = action.payload;
      
      // Update payouts in all bookings that contain this payout
      state.bookings = state.bookings.map(booking => {
        if (booking.payouts) {
          const updatedPayouts = booking.payouts.map(payout => 
            payout.id === updatedPayout.id ? updatedPayout : payout
          );
          return { ...booking, payouts: updatedPayouts };
        }
        return booking;
      });
      
      // Update the current booking if it has payouts
      if (state.booking && state.booking.payouts) {
        const updatedPayouts = state.booking.payouts.map(payout => 
          payout.id === updatedPayout.id ? updatedPayout : payout
        );
        state.booking = { ...state.booking, payouts: updatedPayouts };
      }
      
      state.isLoading = false;
    },

    // GET FINANCIAL DATA
    getFinancialDataSuccess(state, action) {
      state.isLoading = false;
      state.financialData = action.payload;
    },

    getFinancialSummarySuccess(state, action) {
      state.isLoading = false;
      state.financialSummary = action.payload;
    },

    getFinancialBookingsStart(state) {
      state.isLoadingFinancialBookings = true;
    },

    getFinancialBookingsSuccess(state, action) {
      state.isLoadingFinancialBookings = false;
      state.financialBookings = action.payload;
    },

    getFinancialBookingsError(state) {
      state.isLoadingFinancialBookings = false;
      state.financialBookings = [];
    },

        // MARK PAYOUT AS PAID
    markPayoutAsPaidSuccess(state, action) {
      state.isLoading = false;
      // Update the payout in financial data if it exists
      if (state.financialData?.payouts) {
        state.financialData.payouts = state.financialData.payouts.map(payout =>
          payout.id === action.payload.id ? { ...payout, status: 'paid', paidAt: new Date().toISOString() } : payout
        );
      }
    },

    // GET ALL PAYOUTS
    getAllPayoutsSuccess(state, action) {
      state.isLoading = false;
      state.payouts = action.payload;
    },

    createPayoutSuccess(state, action) {
      state.isLoading = false;
      if (action.payload?.id) {
        state.payouts = [action.payload, ...(state.payouts || [])];
      }
    },

    createPayoutsBatchSuccess(state, action) {
      state.isLoading = false;
      const created = Array.isArray(action.payload) ? action.payload : [];
      if (created.length) {
        state.payouts = [...created, ...(state.payouts || [])];
      }
    },

    broadcastLessonSuccess(state, action) {
      state.isLoading = false;
      state.error = null;
      state.successMessage = action.payload;
    },

    getResortAdminsSuccess(state, action) {
      state.isLoading = false;
      state.resortAdmins = action.payload;
    },

    getAgencyAdminsSuccess(state, action) {
      state.isLoading = false;
      state.agencyAdmins = action.payload;
    },

    getRentalAdminsSuccess(state, action) {
      state.isLoading = false;
      state.rentalAdmins = action.payload;
    },

    findUserByEmailSuccess(state, action) {
      state.isLoading = false;
      state.searchedUser = action.payload;
    },

    clearSearchedUser(state) {
      state.searchedUser = null;
    },

    startLoadingResortStats(state) {
      state.isLoadingResortStats = true;
      state.error = null;
    },

    getResortAdminStatsSuccess(state, action) {
      state.isLoadingResortStats = false;
      state.resortStats = action.payload;
    },

    hasResortStatsError(state, action) {
      state.isLoadingResortStats = false;
      state.error = action.payload;
    },

    startLoadingMemberLessonStats(state) {
      state.isLoadingMemberLessonStats = true;
      state.error = null;
    },

    getMemberLessonStatsSuccess(state, action) {
      state.isLoadingMemberLessonStats = false;
      state.memberLessonStats = action.payload;
    },
  }
});

// Reducer
export default slice.reducer;

// Actions
export const {
  openModal,
  closeModal,
  getSelectedEmail,
  openEditBookingModal,
  closeEditBookingModal,
  openDeleteModal,
  closeDeleteModal,
  createBookingSuccess,
  clearSuccessMessage,
} = slice.actions;

// ----------------------------------------------------------------------

export function getTeachers(page, role, name, level, size = 25, resort = '', sortBy = 'id', extraFilters = {}) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const contacted = extraFilters?.contacted;
      const hasBooking = extraFilters?.hasBooking;
      const params = new URLSearchParams({
        page: page ?? 0,
        role: role ?? '',
        level: level ?? '',
        name: name ?? '',
        size,
        sortBy: sortBy ?? 'id',
        ...(resort ? { resort } : {}),
        ...(contacted === 'true' || contacted === 'false' ? { contacted } : {}),
        ...(hasBooking === 'true' || hasBooking === 'false' ? { hasBooking } : {}),
      });
      const response = await axios.get(`/api/admin/filter?${params.toString()}`);
      dispatch(slice.actions.getTeachersSuccess(response.data));
    } catch (error) {
      dispatch(slice.actions.hasError(error));
    }
  };
}

/** Student search for admin booking modal — does not overwrite the teacher list in redux. */
export function searchStudentsForAdminBooking(name, size = 25) {
  return async () => {
    const params = new URLSearchParams({
      page: 0,
      role: 'STUDENT',
      level: 0,
      name: name ?? '',
      size,
      sortBy: 'id',
    });
    const response = await axios.get(`/api/admin/filter?${params.toString()}`);
    return response.data || [];
  };
}

export function getResortAdminTeachers(page, role, name, level, size = 25, sortBy = 'priority') {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const params = new URLSearchParams({
        page: page ?? 0,
        role: role ?? '',
        level: level ?? '',
        name: name ?? '',
        size,
        sortBy: sortBy ?? 'priority',
      });
      const response = await axios.get(`/api/resort-admin/teachers/filter?${params.toString()}`);
      dispatch(slice.actions.getTeachersSuccess(response.data));
    } catch (error) {
      dispatch(slice.actions.hasError(error));
    }
  };
}

export function getResortAdminClients(page, name, size = 25) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const params = new URLSearchParams({
        page: page ?? 0,
        name: name ?? '',
        size,
      });
      const response = await axios.get(`/api/resort-admin/clients/filter?${params.toString()}`);
      dispatch(slice.actions.getTeachersSuccess(response.data));
    } catch (error) {
      dispatch(slice.actions.hasError(error));
    }
  };
}

export function setClientContacted(userId, contacted) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.put(
        `/api/admin/users/${userId}/contacted?contacted=${contacted}`
      );
      dispatch(
        slice.actions.updateClientContacted({
          userId,
          contacted: response?.data?.contacted,
        })
      );
    } catch (error) {
      dispatch(slice.actions.hasError(error));
    }
  };
}

export function getTeachersAdmin(name, page, filters, resort, size = 20) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const body = Array.isArray(filters) ? filters : [];
      const q = new URLSearchParams({
        page: String(page),
        size: String(size),
        resort: resort ?? '',
        name: name ?? '',
      });
      const response = await axios.post(`/api/users/teachers/available?${q.toString()}`, body);
      dispatch(slice.actions.getTeachersSuccess(response.data));
    } catch (error) {
      dispatch(slice.actions.hasError(error));
    }
  };
}

/** GET /api/users/filter_teachers — UserService.getFilteredFreeTeachersInTimeRange (resortsEnum, AVAILABLE, authorized). */
export function getFilteredTeachersForAdminBooking({
  nameSearch,
  resort,
  dateTimes,
  page = 0,
  size = 100,
  level = 0,
}) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const validDates = (dateTimes || []).map((dt) => dt.date).filter(Boolean);
      if (validDates.length === 0) {
        dispatch(slice.actions.getTeachersSuccess([]));
        return;
      }
      const sorted = [...validDates].sort();
      const startDate = `${sorted[0]}T00:00:00`;
      const endDate = `${sorted[sorted.length - 1]}T23:59:59`;

      const q = new URLSearchParams({
        level: String(level),
        startDate,
        endDate,
        page: String(page),
        size: String(size),
      });
      if (resort) {
        q.append('resort', resort);
      }

      const response = await axios.get(`/api/users/filter_teachers?${q.toString()}`);
      let teachers = response.data || [];
      const needle = (nameSearch || '').trim().toLowerCase();
      if (needle) {
        teachers = teachers.filter(
          (t) =>
            (t.name && t.name.toLowerCase().includes(needle)) ||
            (t.lastname && t.lastname.toLowerCase().includes(needle))
        );
      }
      dispatch(slice.actions.getTeachersSuccess(teachers));
    } catch (error) {
      dispatch(slice.actions.hasError(error));
    }
  };
}

/** POST /api/admin/events/broadcast — Uber-style offer to multiple instructors. */
export function broadcastLesson(body) {
  return async () => {
    try {
      const response = await axios.post('/api/admin/events/broadcast', body);
      dispatch(slice.actions.broadcastLessonSuccess(response.data));
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

function buildBookingsFilterParams({
  teacherId,
  studentId,
  month,
  page,
  size,
  resort,
  day,
  bookingKind,
  year,
  state,
  agencyId,
}) {
  const params = new URLSearchParams();
  if (page != null && page !== '') params.append('page', page);
  if (teacherId) params.append('teacherId', teacherId);
  if (studentId) params.append('studentId', studentId);
  if (month) params.append('month', month);
  if (resort) params.append('resort', resort);
  if (day) params.append('day', day);
  if (bookingKind) params.append('bookingKind', bookingKind);
  if (year != null && year !== '') params.append('year', year);
  if (state && String(state).toLowerCase() !== 'all') params.append('state', state);
  if (agencyId) params.append('agencyId', agencyId);
  params.append('size', size);
  return params;
}

/** Fetch all matching bookings without updating Redux (for CSV export). */
export async function fetchAllBookingsForExport(
  {
    isResortAdmin = false,
    teacherId,
    studentId,
    month,
    day,
    bookingKind,
    year,
    state,
    agencyId,
  } = {}
) {
  const params = buildBookingsFilterParams({
    teacherId,
    studentId,
    month,
    page: 0,
    size: 100000,
    resort: '',
    day,
    bookingKind,
    year,
    state,
    agencyId,
  });
  const url = isResortAdmin
    ? `/api/resort-admin/bookings/filter?${params.toString()}`
    : `/api/admin/bookings/filter?${params.toString()}`;
  const response = await axios.get(url);
  return normalizeAdminBookingListResponse(response.data);
}

export function getBookings(teacherId, studentId, month, page, size = 100000, resort, day, bookingKind, year, state, agencyId, unassigned, hasAgency, useAgencyAdmin = false) {
  return async () => {
    dispatch(slice.actions.startLoadingBookings());
    try {
      const params = new URLSearchParams();
      if (page) params.append('page', page);
      if (unassigned) {
        params.append('unassigned', 'true');
      } else if (teacherId) {
        params.append('teacherId', teacherId);
      }
      if (studentId) params.append('studentId', studentId);
      if (month) params.append('month', month);
      if (resort) params.append('resort', resort);
      if (day) params.append('day', day);
      if (bookingKind) params.append('bookingKind', bookingKind);
      if (year != null && year !== '') params.append('year', year);
      if (state && String(state).toLowerCase() !== 'all') params.append('state', state);
      if (agencyId) params.append('agencyId', agencyId);
      if (hasAgency && !agencyId) params.append('hasAgency', 'true');
      params.append('size', size);

      const filterPath = useAgencyAdmin
        ? '/api/agency-admin/bookings/filter'
        : '/api/admin/bookings/filter';
      const response = await axios.get(`${filterPath}?${params.toString()}`);
      dispatch(slice.actions.getBookingsSuccess(response.data));
    } catch (error) {
      dispatch(slice.actions.hasError(error));
    }
  };
}

export function getResortAdminBookings(teacherId, studentId, month, page, size = 100000, day, bookingKind, year, state) {
  return async () => {
    dispatch(slice.actions.startLoadingBookings());
    try {
      const params = new URLSearchParams();
      if (page) params.append('page', page);
      if (teacherId) params.append('teacherId', teacherId);
      if (studentId) params.append('studentId', studentId);
      if (month) params.append('month', month);
      if (day) params.append('day', day);
      if (bookingKind) params.append('bookingKind', bookingKind);
      if (year != null && year !== '') params.append('year', year);
      if (state && String(state).toLowerCase() !== 'all') params.append('state', state);
      params.append('size', size);

      const response = await axios.get(`/api/resort-admin/bookings/filter?${params.toString()}`);
      dispatch(slice.actions.getBookingsSuccess(response.data));
    } catch (error) {
      dispatch(slice.actions.hasError(error));
    }
  };
}

export function getBookingIntents(studentId, month, page, size = 100, resort, year) {
  return async () => {
    dispatch(slice.actions.startLoadingBookings());
    try {
      const params = new URLSearchParams();
      params.append('page', page ?? 0);
      params.append('size', size);
      params.append('state', 'OPEN');
      if (studentId) params.append('studentId', studentId);
      if (month) params.append('month', month);
      if (resort) params.append('resort', resort);
      if (year != null) params.append('year', year);
      const response = await axios.get(`/api/admin/booking-intents/filter?${params.toString()}`);
      dispatch(slice.actions.getBookingIntentsSuccess(response.data));
    } catch (error) {
      dispatch(slice.actions.hasError(error));
    }
  };
}

export function getResortAdminBookingIntents(studentId, month, page, size = 100, year) {
  return async () => {
    dispatch(slice.actions.startLoadingBookings());
    try {
      const params = new URLSearchParams();
      params.append('page', page ?? 0);
      params.append('size', size);
      params.append('state', 'OPEN');
      if (studentId) params.append('studentId', studentId);
      if (month) params.append('month', month);
      if (year != null) params.append('year', year);
      const response = await axios.get(`/api/resort-admin/booking-intents/filter?${params.toString()}`);
      dispatch(slice.actions.getBookingIntentsSuccess(response.data));
    } catch (error) {
      dispatch(slice.actions.hasError(error));
    }
  };
}

export function convertBookingIntent(intentId, teacherId, onDone, studentUserId, targetEventId) {
  return async () => {
    try {
      const body = { teacherId };
      if (studentUserId != null && studentUserId !== '') {
        body.studentUserId = Number(studentUserId);
      }
      if (targetEventId != null && targetEventId !== '') {
        body.targetEventId = Number(targetEventId);
      }
      await axios.post(`/api/admin/booking-intents/${intentId}/convert`, body);
      if (onDone) await onDone();
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

/** POST /api/admin/booking-intents/{id}/broadcast — offer OPEN intent to candidate teachers. */
export function broadcastBookingIntent(intentId, teacherIds) {
  return async () => {
    try {
      const response = await axios.post(`/api/admin/booking-intents/${intentId}/broadcast`, {
        teacherIds: (teacherIds || []).map((id) => Number(id)),
      });
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function cancelBookingIntent(intentId, onDone) {
  return async () => {
    try {
      await axios.delete(`/api/admin/booking-intents/${intentId}`);
      if (onDone) await onDone();
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function editAdminBookingIntent(intentId, {
  type,
  studentId,
  price,
  resort,
  userComment,
  children,
  adults,
  internalComment,
  includesLaunch,
  includesEquipments,
  paymentStatus,
  bookingPaymentMethod,
  eventList,
  agencyId,
  currency,
  suggestedTeacherPayoutAmount,
  suggestedTeacherPayoutCurrency,
}) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.put(`/api/admin/booking-intents/${intentId}`, {
        id: intentId,
        type,
        studentId,
        price,
        resort,
        userComment,
        children,
        adults,
        internalComment,
        includesLaunch,
        includesEquipments,
        paymentStatus,
        bookingPaymentMethod,
        ...(eventList != null ? { eventList } : {}),
        ...(agencyId != null ? { agencyId: agencyId === '' ? 0 : agencyId } : {}),
        ...(currency != null && currency !== '' ? { currency } : {}),
        suggestedTeacherPayoutAmount,
        suggestedTeacherPayoutCurrency,
      });
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function getTeacher(id) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.get('/api/admin/users/' + id);
      dispatch(slice.actions.getTeacherSuccess(response.data));
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      return null;
    }
  };
}

export function getUserTeamMembers(userId) {
  return async () => {
    const response = await axios.get(`/api/admin/users/${userId}/team-members`);
    return response.data || [];
  };
}

export function createUserTeamMember(userId, body) {
  return async () => {
    const response = await axios.post(`/api/admin/users/${userId}/team-members`, body);
    return response.data;
  };
}

export function updateUserTeamMember(userId, teamMemberId, body) {
  return async () => {
    const response = await axios.put(`/api/admin/users/${userId}/team-members/${teamMemberId}`, body);
    return response.data;
  };
}

export function deleteUserTeamMember(userId, teamMemberId) {
  return async () => {
    await axios.delete(`/api/admin/users/${userId}/team-members/${teamMemberId}`);
  };
}

export function declineTeacher(teacherData) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.post('/api/admin/decline/' + teacherData.email);
    } catch (error) {
      dispatch(slice.actions.hasError(error));
    }
  };
}

export function confirmTeacher(teacherData) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const teacher = {
        email: teacherData.email,
        cellphone: teacherData.cellphone,
        name: teacherData.name,
        lastname: teacherData.lastname,
        notes: teacherData.notes,
        level: teacherData.level,
        id: teacherData.id,
        dni: teacherData.dni
      }
      const response = await axios.post('/api/admin/approve/' + teacher.email + "?level=" + teacher.level + "&dni=" + teacher.dni + "&name=" + teacher.name + "&lastName=" + teacher.lastname);
      dispatch(slice.actions.getTeacherSuccess(response.data));
    } catch (error) {
      dispatch(slice.actions.hasError(error));
    }
  };
}

export function editTeacher(teacherData) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.put('/api/admin/users/' + teacherData.userId, teacherData);
      dispatch(slice.actions.getTeacherSuccess(response.data));
    } catch (error) {
      dispatch(slice.actions.hasError(error));
    }
  };
}

export function updateDocument(teacherId, documentName, state, callback) {
  return async () => { 
    try {
      const pathState = state === "VERIFIED" ? "verify" : "reject"
      const response = await axios.put(`api/admin/${teacherId}/documents/${documentName}/${pathState}`)
      callback(response.status === 200)
      // //updateCurrentTeacherDocument
    } catch(error){
      callback(false)
    }
  }
}

export function getTeacherDocuments(id) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.get('/api/admin/users/' + id + '/documents');
      dispatch(slice.actions.getDocumentsSuccess(response.data));
    } catch (error) {
      dispatch(slice.actions.hasError(error));
    }
  };
}

export function fetchAdminBookingById(bookingId) {
  return async () => {
    try {
      const response = await axios.get(`/api/admin/bookings/${bookingId}`);
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function fetchTeacherPayoutDetails(userId) {
  return async () => {
    const response = await axios.get(`/api/admin/users/${userId}/payout-details`);
    return Array.isArray(response.data) ? response.data : [];
  };
}

/** Roster a platform student onto this booking (writes to every lesson). */
export function rosterStudentOntoBooking(bookingId, userId, eventId) {
  return async () => {
    const body = { userId: Number(userId) };
    if (eventId != null && eventId !== '') {
      body.eventId = Number(eventId);
    }
    const response = await axios.post(`/api/admin/bookings/${bookingId}/roster/students`, body);
    return response.data;
  };
}

export function fetchBookingRoster(bookingId) {
  return async () => {
    const response = await axios.get(`/api/bookings/${bookingId}/roster`);
    return response.data;
  };
}

export function searchBookingRosterCandidates(bookingId, q) {
  return async () => {
    const params = new URLSearchParams();
    if (q) params.append('q', q);
    const response = await axios.get(`/api/bookings/${bookingId}/roster/search?${params.toString()}`);
    return response.data;
  };
}

export function rosterClientOntoBooking(bookingId, clientIdOrNew) {
  return async () => {
    const body =
      typeof clientIdOrNew === 'object' && clientIdOrNew != null
        ? { client: clientIdOrNew }
        : { clientId: Number(clientIdOrNew) };
    const response = await axios.post(`/api/bookings/${bookingId}/roster/clients`, body);
    return response.data;
  };
}

export function removeRosterStudentFromBooking(bookingId, userId) {
  return async () => {
    const response = await axios.delete(`/api/bookings/${bookingId}/roster/students/${userId}`);
    return response.data;
  };
}

export function removeRosterClientFromBooking(bookingId, clientId) {
  return async () => {
    const response = await axios.delete(`/api/bookings/${bookingId}/roster/clients/${clientId}`);
    return response.data;
  };
}

export function updateBookingHeadcount(bookingId, adults, children) {
  return async () => {
    const response = await axios.put(`/api/bookings/${bookingId}/headcount`, {
      adults: Number(adults) || 0,
      children: Number(children) || 0,
    });
    return response.data;
  };
}

export function deleteBooking(bookingId) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.delete(`/api/admin/bookings/${bookingId}`);
      dispatch(slice.actions.deleteBookingSuccess(response.data));
    } catch (error) {
      dispatch(slice.actions.hasError(error));
    }
  }
}

export function createBlog(blogData) {
  console.log("pase", blogData)
  return async () => {
      //dispatch(slice.actions.startLoading());
      try {
        console.log("pase3")
          const response = await axios.post(`/api/blog/`,
              blogData
          );
          const blog = response.data
          console.log(blog);
          //dispatch(slice.actions.getBookingSuccess(bookings));
      } catch (error) {
        console.log(error)
          dispatch(slice.actions.hasError(error));
      }
  }; 
}

export function setBookingInvoiceCreated(bookingId, invoiceCreated) {
  return async () => {
    try {
      const response = await axios.put(
        `/api/admin/bookings/${bookingId}/invoice-created?invoiceCreated=${invoiceCreated}`
      );
      dispatch(
        slice.actions.updateBookingInvoiceCreated({
          bookingId,
          invoiceCreated: response?.data?.invoiceCreated ?? invoiceCreated,
        })
      );
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function editAdminBooking(bookingId, {
  type,
  teacherId,
  studentId,
  clientId,
  price,
  resort,
  state,
  userComment,
  rateId,
  children,
  adults,
  internalComment,
  includesLaunch,
  includesEquipments,
  showPriceToTeacher,
  invoiceCreated,
  needTeacherInvoice,
  paymentStatus,
  bookingPaymentMethod,
  rentalFulfillment,
  rentalDestinationType,
  rentalDestinationDetail,
  eventList,
  groupLesson,
  groupLessonResort,
  groupLessonConfigId,
  clientLevel,
  agencyId,
  currency,
  suggestedTeacherPayoutAmount,
  suggestedTeacherPayoutCurrency,
}) {
  return async () => {
      dispatch(slice.actions.startLoading());
      try {
          const toPositiveId = (value) => {
              if (value == null || value === '') return null;
              const parsed = Number(value);
              return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
          };
          const resolvedTeacherId = toPositiveId(teacherId);
          const resolvedStudentId = toPositiveId(studentId);
          const resolvedClientId = toPositiveId(clientId);

          const response = await axios.put(`api/admin/bookings/${bookingId}`, {
              id: bookingId,
              type,
              ...(resolvedTeacherId != null ? { teacherId: resolvedTeacherId } : {}),
              // Omit empty studentId so client-only bookings do not map to User id 0
              ...(resolvedStudentId != null ? { studentId: resolvedStudentId } : {}),
              ...(resolvedClientId != null ? { clientId: resolvedClientId } : {}),
              price,
              resort,
              state,
              userComment,
              rateId,
              children,
              adults,
              internalComment,
              includesLaunch,
              includesEquipments,
              showPriceToTeacher,
              invoiceCreated,
              needTeacherInvoice,
              paymentStatus,
              bookingPaymentMethod,
              rentalFulfillment,
              rentalDestinationType,
              rentalDestinationDetail,
              ...(eventList != null ? { eventList } : {}),
              ...(groupLesson != null ? { groupLesson } : {}),
              ...(groupLessonResort != null ? { groupLessonResort } : {}),
              ...(groupLessonConfigId != null ? { groupLessonConfigId } : {}),
              ...(clientLevel != null && clientLevel !== '' ? { clientLevel } : {}),
              ...(agencyId != null ? { agencyId: agencyId === '' ? 0 : agencyId } : {}),
              ...(currency != null && currency !== '' ? { currency } : {}),
              suggestedTeacherPayoutAmount,
              suggestedTeacherPayoutCurrency,
          });
          dispatch(slice.actions.updateBookingSuccess(response.data));
          return response.data;
      } catch (error) {
          dispatch(slice.actions.hasError(error));
                throw error;
    }
  };
}

function addUtcOffset(dateString) {
  const date = new Date(dateString);
  const utcOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - utcOffset).toISOString();
}

function extractTeacherEvents(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

function toIdRef(entity) {
  if (entity == null) return undefined;
  if (typeof entity === 'object' && entity.id != null) return { id: entity.id };
  if (typeof entity === 'number' || typeof entity === 'string') return { id: entity };
  return undefined;
}

function toIdList(list) {
  if (!Array.isArray(list)) return [];
  return list.map(toIdRef).filter(Boolean);
}

function normalizeEventType(type, source) {
  if (source === 'APP' && type === 'App Class') return 'App class';
  return type;
}

/** Same shape as admin CalendarForm → updateEventByUserIdAndEventId. */
function buildCalendarAdminEventPayload(existing, schedule, studentId) {
  const students = toIdList(existing.students);
  const resolvedStudents =
    students.length > 0 ? students : studentId ? [{ id: studentId }] : [];

  return {
    id: existing.id,
    title: existing.title,
    description: existing.description ?? '',
    textColor: existing.textColor,
    start: schedule.start,
    end: schedule.end,
    type: normalizeEventType(existing.type, existing.source),
    price: existing.price,
    resort: existing.resort,
    students: resolvedStudents,
    state: existing.state ?? 'ACCEPTED',
    payed: existing.payed ?? false,
  };
}

/** Reschedule booking class events using the admin calendar update path. */
export function updateAdminBookingEventSchedule(teacherId, eventId, schedule, options = {}) {
  const { studentId } = options;

  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const listResponse = await axios.get(`/api/admin/user/${teacherId}/event?page=1&size=300`);
      const existing = extractTeacherEvents(listResponse.data).find(
        (event) => Number(event.id) === Number(eventId)
      );

      if (!existing) {
        throw new Error(`Event ${eventId} not found for teacher ${teacherId}`);
      }

      const ownerId = existing.owner?.id ?? teacherId;
      const payload = buildCalendarAdminEventPayload(existing, schedule, studentId);
      const start = addUtcOffset(payload.start);
      const end = addUtcOffset(payload.end);

      const response = await axios.put(`/api/admin/user/${ownerId}/event/${eventId}`, {
        ...payload,
        start,
        end,
      });
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function reassignBookingTeacher(bookingId, teacherId, money = null) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const payload = { teacherId };
      if (money && money.price != null && money.currency) {
        payload.price = Number(money.price);
        payload.currency = money.currency;
        if (money.suggestedTeacherPayoutAmount !== '' && money.suggestedTeacherPayoutAmount != null) {
          const parsed = Number(money.suggestedTeacherPayoutAmount);
          if (!Number.isNaN(parsed)) {
            payload.suggestedTeacherPayoutAmount = parsed;
            if (money.suggestedTeacherPayoutCurrency) {
              payload.suggestedTeacherPayoutCurrency = money.suggestedTeacherPayoutCurrency;
            }
          }
        } else {
          payload.suggestedTeacherPayoutAmount = null;
          payload.suggestedTeacherPayoutCurrency = null;
        }
      }
      const response = await axios.post(`/api/admin/bookings/${bookingId}/reassign`, payload);
      dispatch(slice.actions.updateBookingSuccess(response.data));
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function splitReassignBookingTeacher(bookingId, payload) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.post(`api/admin/bookings/${bookingId}/split-reassign`, payload);
      const { originalBooking, newBooking } = response.data || {};
      if (originalBooking) {
        dispatch(slice.actions.updateBookingSuccess(originalBooking));
      }
      if (newBooking) {
        dispatch(slice.actions.updateBookingSuccess(newBooking));
      }
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function fetchPayouts(bookingId) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.get(`/api/bookings/${bookingId}/payouts`);
      const payouts = response.data;
      
      dispatch(slice.actions.fetchPayoutsSuccess({ 
        bookingId, 
        payouts 
      }));
      
      return payouts;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function editPayout(payoutId, payoutData) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.put(`/api/payouts/${payoutId}`, payoutData);
      
      dispatch(slice.actions.editPayoutSuccess(response.data));
      
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

// Financial Dashboard Actions
export function getFinancialSummary({ from, to, resort, businessId }) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const params = new URLSearchParams();
      if (from) params.append('from', from);
      if (to) params.append('to', to);
      if (resort) params.append('resort', resort);
      if (businessId != null) params.append('businessId', String(businessId));

      const response = await axios.get(`/api/admin/financial/summary?${params.toString()}`);
      const data = response.data || {};
      const financialSummary = {
        paidBookingsTotal: data.paidBookingsTotal || 0,
        paidBookingsCount: data.paidBookingsCount || 0,
        paidBookingsTotalUsd: data.paidBookingsTotalUsd || 0,
        paidBookingsCountUsd: data.paidBookingsCountUsd || 0,
        unpaidBookingsTotal: data.unpaidBookingsTotal || 0,
        unpaidBookingsCount: data.unpaidBookingsCount || 0,
        unpaidBookingsTotalUsd: data.unpaidBookingsTotalUsd || 0,
        unpaidBookingsCountUsd: data.unpaidBookingsCountUsd || 0,
        completedPayoutsTotal: data.completedPayoutsTotal || 0,
        completedPayoutsCount: data.completedPayoutsCount || 0,
        pendingNonMemberSuggestedTotal: data.pendingNonMemberSuggestedTotal || 0,
        pendingNonMemberSuggestedCount: data.pendingNonMemberSuggestedCount || 0,
        pendingMemberBookingCount: data.pendingMemberBookingCount || 0,
        missingSuggestedCount: data.missingSuggestedCount || 0,
        missingSuggestedBookings: Array.isArray(data.missingSuggestedBookings)
          ? data.missingSuggestedBookings
          : [],
        pendingMemberHoursByLevel: Array.isArray(data.pendingMemberHoursByLevel)
          ? data.pendingMemberHoursByLevel
          : [],
        hoursByLevel: Array.isArray(data.hoursByLevel) ? data.hoursByLevel : [],
        agencyDebts: Array.isArray(data.agencyDebts) ? data.agencyDebts : [],
      };

      dispatch(slice.actions.getFinancialSummarySuccess(financialSummary));
      return { payload: financialSummary };
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function getFinancialBookings({ from, to, resort, businessId, category }) {
  return async () => {
    dispatch(slice.actions.getFinancialBookingsStart());
    try {
      const params = new URLSearchParams();
      if (from) params.append('from', from);
      if (to) params.append('to', to);
      if (resort) params.append('resort', resort);
      if (businessId != null) params.append('businessId', String(businessId));
      if (category) params.append('category', category);

      const response = await axios.get(`/api/admin/financial/bookings?${params.toString()}`);
      const bookings = Array.isArray(response.data) ? response.data : [];
      dispatch(slice.actions.getFinancialBookingsSuccess(bookings));
      return { payload: bookings };
    } catch (error) {
      dispatch(slice.actions.getFinancialBookingsError());
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function getFinancialData(filters) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const params = new URLSearchParams();
      
      // Add filter parameters
      if (filters.dateRange?.startDate) {
        params.append('startDate', filters.dateRange.startDate.toISOString());
      }
      if (filters.dateRange?.endDate) {
        params.append('endDate', filters.dateRange.endDate.toISOString());
      }
      if (filters.resort) {
        params.append('resort', filters.resort);
      }
      if (filters.instructor) {
        params.append('instructor', filters.instructor);
      }
      if (filters.bookingStatus && filters.bookingStatus !== 'all') {
        params.append('bookingStatus', filters.bookingStatus);
      }
      if (filters.payoutStatus && filters.payoutStatus !== 'all') {
        params.append('payoutStatus', filters.payoutStatus);
      }
      if (filters.paymentMethod && filters.paymentMethod !== 'all') {
        params.append('paymentMethod', filters.paymentMethod);
      }

      const response = await axios.get(`/api/admin/financial/data?${params.toString()}`);
      
      // Process and structure the data
      const financialData = {
        bookings: response.data.bookings || [],
        payouts: response.data.payouts || [],
        payments: response.data.payments || [],
        kpis: {
          totalBookings: response.data.kpis?.totalBookings || 0,
          totalRevenue: response.data.kpis?.totalRevenue || 0,
          pendingPayouts: response.data.kpis?.pendingPayouts || 0,
          completedPayouts: response.data.kpis?.completedPayouts || 0,
          bookingsWithPayout: response.data.kpis?.bookingsWithPayout || 0,
          bookingsWithoutPayout: response.data.kpis?.bookingsWithoutPayout || 0,
          bookingsWithInvoice: response.data.kpis?.bookingsWithInvoice || 0,
        },
        charts: {
          revenueTimeSeries: response.data.charts?.revenueTimeSeries || [],
          paymentMethodBreakdown: response.data.charts?.paymentMethodBreakdown || [],
          bookingsTimeSeries: response.data.charts?.bookingsTimeSeries || [],
        },
      };
      
      dispatch(slice.actions.getFinancialDataSuccess(financialData));
      return { payload: financialData };
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function exportFinancialData(filters) {
  return async () => {
    try {
      const params = new URLSearchParams();
      
      // Add filter parameters
      if (filters.dateRange?.startDate) {
        params.append('startDate', filters.dateRange.startDate.toISOString());
      }
      if (filters.dateRange?.endDate) {
        params.append('endDate', filters.dateRange.endDate.toISOString());
      }
      if (filters.resort) {
        params.append('resort', filters.resort);
      }
      if (filters.instructor) {
        params.append('instructor', filters.instructor);
      }
      if (filters.bookingStatus && filters.bookingStatus !== 'all') {
        params.append('bookingStatus', filters.bookingStatus);
      }
      if (filters.payoutStatus && filters.payoutStatus !== 'all') {
        params.append('payoutStatus', filters.payoutStatus);
      }
      if (filters.paymentMethod && filters.paymentMethod !== 'all') {
        params.append('paymentMethod', filters.paymentMethod);
      }

      const response = await axios.get(`/api/admin/financial/export?${params.toString()}`, {
        responseType: 'blob',
      });
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `financial-data-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error('Error exporting financial data:', error);
      throw error;
    }
  };
}

export function markPayoutAsPaid(payoutId) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.put(`/api/payouts/${payoutId}/mark-paid`);
      dispatch(slice.actions.markPayoutAsPaidSuccess(response.data));
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

function normalizePayoutsList(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (Array.isArray(payload?.content)) {
    return payload.content;
  }
  return [];
}

export function getAdminPayoutTeachers({ from, to, resort } = {}) {
  return async () => {
    const params = new URLSearchParams({ from, to });
    if (resort) params.set('resort', resort);
    const response = await axios.get(`/api/admin/payouts/teachers?${params.toString()}`);
    return response.data;
  };
}

export function getAdminPayoutTeacherDetail(teacherId, { from, to, resort } = {}) {
  return async () => {
    const params = new URLSearchParams({ from, to });
    if (resort) params.set('resort', resort);
    const response = await axios.get(
      `/api/admin/payouts/teachers/${teacherId}?${params.toString()}`
    );
    return response.data;
  };
}

// Get all payouts
export function getAllPayouts(page = 0, pageSize = 1000) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.get(`/api/payouts/?page=${page}&pageSize=${pageSize}`);
      const payouts = normalizePayoutsList(response.data);
      dispatch(slice.actions.getAllPayoutsSuccess(payouts));
      return payouts;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

async function uploadPayoutReceipt(bookingId, file) {
  const presignedResponse = await axios.get(`/api/payouts/preSignedUrlPayout/${bookingId}`);
  const presignedUrl = presignedResponse.data;

  const uploadResponse = await fetch(presignedUrl, {
    method: 'PUT',
    body: file,
    headers: {
      'Content-Type': file.type,
    },
  });

  if (!uploadResponse.ok) {
    throw new Error('Failed to upload payout receipt to S3');
  }

  return typeof presignedUrl === 'string' ? presignedUrl.split('?')[0] : null;
}

export function createMultiBookingPayout({ teacherId, payouts, note, file }) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      if (!payouts?.length) {
        throw new Error('No payouts to create');
      }

      const sharedNote = note?.trim() ? note.trim() : null;
      const created = [];

      // One payout per booking with that booking's amount; same note on each.
      for (const payout of payouts) {
        const invoiceUrl = file ? await uploadPayoutReceipt(payout.bookingId, file) : null;

        const payoutDto = {
          userId: teacherId,
          bookingIds: [payout.bookingId],
          amount: payout.amount,
          note: sharedNote,
          ...(invoiceUrl ? { invoiceUrl } : {}),
        };

        const response = await axios.post('/api/payouts/', payoutDto);
        created.push(response.data);
      }

      if (created.length) {
        dispatch(slice.actions.createPayoutsBatchSuccess(created));
      }

      return created;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function getResortAdmins(page = 1) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.get(`/api/admin/resort-admins?page=${page}`);
      dispatch(slice.actions.getResortAdminsSuccess(response.data));
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function getSchoolMemberLessonStats(from, to, businessId = 13, resort = '') {
  return async () => {
    dispatch(slice.actions.startLoadingMemberLessonStats());
    try {
      const params = new URLSearchParams({ from, to });
      if (resort) {
        params.set('resort', resort);
      }
      const response = await axios.get(
        `/api/admin/business/${businessId}/lesson-stats/members?${params.toString()}`
      );
      dispatch(slice.actions.getMemberLessonStatsSuccess(response.data));
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function getTeacherLessonStats(from, to, resort = '') {
  return async () => {
    dispatch(slice.actions.startLoadingMemberLessonStats());
    try {
      const params = new URLSearchParams({ from, to });
      if (resort) {
        params.set('resort', resort);
      }
      const response = await axios.get(`/api/admin/lesson-stats/teachers?${params.toString()}`);
      dispatch(slice.actions.getMemberLessonStatsSuccess(response.data));
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function findUserByEmail(email) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.get(`/api/admin/users/by-email/${encodeURIComponent(email)}`);
      dispatch(slice.actions.findUserByEmailSuccess(response.data));
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      dispatch(slice.actions.clearSearchedUser());
      throw error;
    }
  };
}

export function assignResortAdmin(userId, resort) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.put(`/api/admin/users/${userId}/assign-resort-admin?resort=${encodeURIComponent(resort)}`);
      dispatch(slice.actions.findUserByEmailSuccess(response.data));
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function revokeResortAdmin(userId) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.put(`/api/admin/users/${userId}/revoke-resort-admin`);
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function createResortAdmin({ email, name, lastname, resort }) {
  return async () => {
    try {
      const response = await axios.post('/api/admin/resort-admins', {
        email,
        name,
        lastname,
        resort,
      });
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function sendResortAdminPasswordReset(userId) {
  return async () => {
    try {
      const response = await axios.post(`/api/admin/resort-admins/${userId}/reset-password`);
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function getAgencyAdmins() {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.get('/api/admin/agency-admins');
      dispatch(slice.actions.getAgencyAdminsSuccess(response.data));
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function assignAgencyAdmin(userId, agencyId) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.put(
        `/api/admin/users/${userId}/assign-agency-admin?agencyId=${encodeURIComponent(agencyId)}`
      );
      dispatch(slice.actions.findUserByEmailSuccess(response.data));
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function revokeAgencyAdmin(userId) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.put(`/api/admin/users/${userId}/revoke-agency-admin`);
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function createAgencyAdmin({ email, name, lastname, agencyId }) {
  return async () => {
    try {
      const response = await axios.post('/api/admin/agency-admins', {
        email,
        name,
        lastname,
        agencyId,
      });
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function sendAgencyAdminPasswordReset(userId) {
  return async () => {
    try {
      const response = await axios.post(`/api/admin/agency-admins/${userId}/reset-password`);
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function getRentalAdmins() {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.get('/api/admin/rental-admins');
      dispatch(slice.actions.getRentalAdminsSuccess(response.data));
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function assignRentalAdmin(userId, providerId) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.put(
        `/api/admin/users/${userId}/assign-rental-admin?providerId=${encodeURIComponent(providerId)}`
      );
      dispatch(slice.actions.findUserByEmailSuccess(response.data));
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function revokeRentalAdmin(userId) {
  return async () => {
    dispatch(slice.actions.startLoading());
    try {
      const response = await axios.put(`/api/admin/users/${userId}/revoke-rental-admin`);
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function createRentalAdmin({ email, name, lastname, providerId }) {
  return async () => {
    try {
      const response = await axios.post('/api/admin/rental-admins', {
        email,
        name,
        lastname,
        providerId,
      });
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function sendRentalAdminPasswordReset(userId) {
  return async () => {
    try {
      const response = await axios.post(`/api/admin/rental-admins/${userId}/reset-password`);
      return response.data;
    } catch (error) {
      dispatch(slice.actions.hasError(error));
      throw error;
    }
  };
}

export function getResortAdminStats(year) {
  return async () => {
    dispatch(slice.actions.startLoadingResortStats());
    try {
      const response = await axios.get('/api/resort-admin/stats', {
        params: { year },
      });
      dispatch(slice.actions.getResortAdminStatsSuccess(response.data));
    } catch (error) {
      const message = error?.response?.data || error?.message || 'Error loading resort stats';
      dispatch(slice.actions.hasResortStatsError(message));
    }
  };
}

function generateTempPassword() {
  return `Sm${Math.random().toString(36).slice(2, 10)}A1!`;
}

/** Creates a STUDENT via /api/users/create without switching the admin session. */
export function createAdminStudent({ email, name, lastname, countryCode, cellphone }) {
  return async () => {
    try {
      const response = await axios.post('/api/users/create', {
        email,
        password: generateTempPassword(),
        name,
        lastname,
        countryCode,
        cellphone,
        role: 'STUDENT',
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  };
}

/** Sends app_signup_invite WhatsApp template to a new student (admin only). */
export function sendAppSignupInvite({ userId, countryCode, cellphone, name }) {
  return async () => {
    const response = await axios.post('/api/admin/whatsapp/app-signup-invite', {
      userId,
      countryCode,
      cellphone,
      name,
    });
    return response.data;
  };
}

/** Sends admin_new_booking_notification WhatsApp template to the booking student (admin only). */
export function sendAdminNewBookingPhoneNotification({ bookingId, userId, countryCode, cellphone }) {
  return async () => {
    const response = await axios.post('/api/admin/whatsapp/new-booking-phone-notification', {
      bookingId,
      userId,
      countryCode,
      cellphone,
    });
    return response.data;
  };
}