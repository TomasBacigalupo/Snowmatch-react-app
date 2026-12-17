import { createSlice } from '@reduxjs/toolkit';
import { utcDateToLocalDate, utcToLocalDate } from 'src/utils/dateUtils';
// utils
import axios from '../../utils/axios';
//
import { dispatch } from '../store';
import { start } from 'nprogress';
import dayjs from 'dayjs';
import { sendAdminNewBookingPhoneNotification } from './admin';

function appendSuggestedTeacherPayout(payload, amount, currency) {
    const parsed = amount === '' || amount == null ? null : Number(amount);
    if (parsed != null && !Number.isNaN(parsed)) {
        payload.suggestedTeacherPayoutAmount = parsed;
        if (currency) {
            payload.suggestedTeacherPayoutCurrency = currency;
        }
    }
}

// ----------------------------------------------------------------------

const initialState = {
    isLoading: false,
    loadingPayment: false,
    error: null,
    bookings: [],
    booking: null,
    isOpenModal: false,
    selectedBookingId: null,
    pendingBookings: [],
    upcomingBookings: [],
    message: null,
    adults: 1,
    children: 0,
    bookSuccess: false,
    intentSuccess: false,
    events: [],
    assignedStudents: [],
    preferenceId:'',
    createBookingError: false,
};

const slice = createSlice({
    name: 'bookings',
    initialState,
    reducers: {
        // START LOADING
        startLoading(state) {
            state.isLoading = true;
        },

        startLoadingPayment(state) {
            state.loadingPayment = true;
        },

        // HAS ERROR
        hasError(state, action) {
            state.isLoading = false;
            state.error = action.payload;
        },

        acceptBookingSuccess(state, action) {
            const bookinId = action.payload;
            state.pendingBookings = state.pendingBookings.filter((booking) => booking.id !== bookinId);
            state.bookings = state.bookings.filter((booking) => booking.id !== bookinId);
            state.isLoading = false;
        },

        // GET BOOKINGS
        getBookingsSuccess(state, action) {
            state.isLoading = false;
            state.bookings = action.payload;
        },

        // GET UPCOMING BOOKINGS
        getUpcomingBookingsSuccess(state, action) {
            state.isLoading = false;
            state.upcomingBookings = action.payload;
        },

        // GET BOOKING
        getBookingSuccess(state, action) {
            state.isLoading = false;
            state.booking = action.payload;
        },




        // CREATE EVENT
        createEventSuccess(state, action) {
            const newEvent = action.payload;
            state.isLoading = false;
            console.log(newEvent)
            console.log(state.events)
            state.events = [...state.events, {
                ...newEvent,
                start: newEvent.start.toDate(),
                end: newEvent.end.toDate()
            }];
        },

        // UPDATE EVENT
        updateEventSuccess(state, action) {
            const event = action.payload;
            const updateEvents = state.events.map((_event, i) => {
                if (_event.id === event.id) {
                    return {
                        ...event,
                        start: event.start.toDate(),
                        end: event.end.toDate()
                    };
                }
                return _event;
            });
            state.isLoading = false;
            state.events = updateEvents;
        },

        // PAYED LESSON
        payLessonSuccess(state, action) {
            const { eventId } = action.payload
            state.isLoadingPayment = false;
            state.lesson = { ...state.lesson, payed: true }
            const updateEvents = state.events.map((_event, i) => {
                if (_event.id === eventId) {
                    return {
                        ..._event,
                        payed: true
                    };
                }
                return _event;
            });
            state.isLoading = false;
            state.events = updateEvents;
        },

        // UNPAID LESSON
        unpaidLessonSuccess(state, action) {
            const eventId = action.payload
            state.isLoadingPayment = false;
            state.lesson = { ...state.lesson, payed: true };
            const updateEvents = state.events.map((_event, i) => {
                if (_event.id === eventId) {
                    return {
                        ..._event,
                        payed: true
                    };
                }
                return _event;
            });
            state.isLoading = false;
            state.events = updateEvents;
        },

        //DECLINED LESSON SUCCESS
        declinedLessonSuccess(state, action) {
            const eventId = action.payload
            state.isLoadingPayment = false;
            state.lesson = { ...state.lesson, state: 'DECLINED' };
            const updateEvents = state.events.map((_event, i) => {
                if (_event.id === eventId) {
                    return {
                        ..._event,
                        state: 'DECLINED'
                    };
                }
                return _event;
            });
            state.isLoading = false;
            state.events = updateEvents;
        },

        //ACCEPTED LESSON SUCCESS
        acceptedLessonSuccess(state, action) {
            const eventId = action.payload
            state.isLoadingPayment = false;
            state.lesson = { ...state.lesson, state: 'ACCEPTED' };
            const updateEvents = state.events.map((_event, i) => {
                if (_event.id === eventId) {
                    return {
                        ..._event,
                        state: 'ACCEPTED'
                    };
                }
                return _event;
            });
            const updatedLessons = state.lessons.map((_event, i) => {
                if (_event.id === eventId) {
                    return {
                        ..._event,
                        state: 'ACCEPTED'
                    };
                }
                return _event;
            });
            state.lessons = updatedLessons;
            state.isLoading = false;
            state.events = updateEvents;
        },

        // SELECT EVENT
        selectEvent(state, action) {
            const eventId = action.payload;
            state.selectedEventId = eventId;
            state.isOpenModal = true;
            state.selectedEventId = eventId;
        },

        // CRATED PREFERENCE
        cratePreferenceSuccess(state, action) {
            const preferenceId = action.payload;
            state.preferenceId = preferenceId;
            state.loadingPayment = false
        },

        // CHANGE MESSAGE
        changeMessage(state, action) {
            const message = action.payload;
            state.message = message;
        },

        changeAdults(state, action) {
            const adults = action.payload;
            state.adults = adults;
        },

        changeChildren(state, action) {
            const children = action.payload;
            state.children = children;
        },
        changeAsignedStudents(state, action) {
            state.assignedStudents = action.payload;
        },
        createBookingSuccess(state, action) {
            state.isLoading = false;
            state.loadingPayment = false;
            state.bookSuccess = true;
        },
        onCreateBookingError(state, action) {
            state.isLoading = false;
            state.loadingPayment = false;
            state.bookSuccess = false;
            state.createBookingError = true;
        },

        bookingPending(state, action) {
            state.isLoading = false;
            state.bookSuccess = false;
        },

        getEventsSuccess(state, action) {
            state.isLoading = false;
            state.events = action.payload;
        },

        setBookingSuccess(state, action) {
            state.bookSuccess = action.payload;
        },

        setIntentSuccess(state, action) {
            state.intentSuccess = action.payload;
        },

        createIntentSuccess(state) {
            state.isLoading = false;
            state.loadingPayment = false;
            state.intentSuccess = true;
        },

        // UPDATE BOOKING WITH INVOICE
        updateBookingWithInvoice(state, action) {
            const { bookingId, invoiceData } = action.payload;
            
            // Update the specific booking in bookings array
            state.bookings = state.bookings.map(booking => 
                booking.id === bookingId 
                    ? { ...booking, teacherInvoiceUrl: invoiceData.url }
                    : booking
            );
            
            // Update the current booking if it matches
            if (state.booking && state.booking.id === bookingId) {
                state.booking = { ...state.booking, teacherInvoiceUrl: invoiceData.url };
            }
            
            // Update in pendingBookings if it exists there
            state.pendingBookings = state.pendingBookings.map(booking => 
                booking.id === bookingId 
                    ? { ...booking, teacherInvoiceUrl: invoiceData.url }
                    : booking
            );
            
            // Update in upcomingBookings if it exists there
            state.upcomingBookings = state.upcomingBookings.map(booking => 
                booking.id === bookingId 
                    ? { ...booking, teacherInvoiceUrl: invoiceData.url }
                    : booking
            );
            
            state.isLoading = false;
        },

        // UPDATE BOOKING WITH PAYOUT
        updateBookingWithPayout(state, action) {
            const { bookingId, payoutData } = action.payload;
            
            // Update the specific booking in bookings array
            state.bookings = state.bookings.map(booking => 
                booking.id === bookingId 
                    ? { ...booking, teacherPayout: payoutData }
                    : booking
            );
            
            // Update the current booking if it matches
            if (state.booking && state.booking.id === bookingId) {
                state.booking = { ...state.booking, teacherPayout: payoutData };
            }
            
            // Update in pendingBookings if it exists there
            state.pendingBookings = state.pendingBookings.map(booking => 
                booking.id === bookingId 
                    ? { ...booking, teacherPayout: payoutData }
                    : booking
            );
            
            // Update in upcomingBookings if it exists there
            state.upcomingBookings = state.upcomingBookings.map(booking => 
                booking.id === bookingId 
                    ? { ...booking, teacherPayout: payoutData }
                    : booking
            );
            
            state.isLoading = false;
        },



    },
});

// Reducer
export default slice.reducer;

// Actions
export const { openModal, closeModal, selectEvent, changeMessage, bookingPending, changeAsignedStudents, onCreateBookingError, setBookingSuccess, setIntentSuccess, updateBookingWithInvoice, updateBookingWithPayout } = slice.actions;

// ----------------------------------------------------------------------

export function getBookings(state) {
    return async () => {
        const accessToken = window.localStorage.getItem('accessToken');
        if (!accessToken) {
            dispatch(slice.actions.hasError(new Error('No authentication token found')));
            return;
        }

        dispatch(slice.actions.startLoading());
        try {
            const url = state === 'ALL' ? '/api/bookings' : `/api/bookings?state=${state}`;
            const response = await axios.get(url);
            const bookings = response.data
            dispatch(slice.actions.getBookingsSuccess(bookings));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}




// ----------------------------------------------------------------------

export function getLessonById(id) {
    return async () => {
        dispatch(slice.actions.startLoading());
        try {
            const responseEvent = await axios.get(`/api/events/lessons/byId/${id}`);
            dispatch(slice.actions.getLessonSuccess(responseEvent.data));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

// ----------------------------------------------------------------------

export function createEvent(newEvent) {
    return async () => {
        try {
            const start = addUtcOffset(newEvent.start); // Adjust start time with UTC offset
            const end = addUtcOffset(newEvent.end); // Adjust end time with UTC offset

            const response = await axios.post('/api/events/create', {
                ...newEvent,
                start,
                end,
            });
            dispatch(slice.actions.createEventSuccess(newEvent));
            return response;
        } catch (error) {
            return error;
        }
    };
}

function addUtcOffset(dateString) {
    const date = new Date(dateString);
    const utcOffset = date.getTimezoneOffset() * 60000; // Get the UTC offset in milliseconds
    const adjustedDate = new Date(date.getTime() - utcOffset);
    return adjustedDate.toISOString(); // Convert back to the ISO 8601 format for consistency
}


// ----------------------------------------------------------------------

export function updateEvent(eventId, updateEvent) {
    return async () => {
        const start = addUtcOffset(updateEvent.start); // Adjust start time with UTC offset
        const end = addUtcOffset(updateEvent.end); // Adjust end time with UTC offset
        //dispatch(slice.actions.startLoading());
        try {
            const response = await axios.put(`/api/events/byId/${eventId}`, {
                ...updateEvent,
                start,
                end
            });
            dispatch(slice.actions.updateEventSuccess({ ...updateEvent, id: eventId, start, end }));
            return response;
        } catch (error) {
            //dispatch(slice.actions.hasError(error));
            return error;
        }
    };
}

export function updateEventByUserIdAndEventId(userId, eventId, updatedEvent) {
    const start = addUtcOffset(updatedEvent.start); // Adjust start time with UTC offset
    const end = addUtcOffset(updatedEvent.end); // Adjust end time with UTC offset
    return async () => {
        //dispatch(slice.actions.startLoading());
        try {
            const response = await axios.put(`/api/admin/user/${userId}/event/${eventId}`, { ...updatedEvent, start, end });
            dispatch(slice.actions.updateEventSuccess({ ...updatedEvent, id: eventId }));
            return response;
        } catch (error) {
            //dispatch(slice.actions.hasError(error));
            return error;
        }
    };
}




export function getUpcomingEvents() {
    return async () => {
        dispatch(slice.actions.startLoading());
        try {
            const response = await axios.get('/api/events/');

            const events = response.data.map(e => {
                return {
                    ...e,
                    start: utcToLocalDate(e.start),
                    end: utcToLocalDate(e.end)
                };
            });

            const today = new Date()
            const tomorrow = new Date(today)
            tomorrow.setDate(tomorrow.getDate() + 1)
            const totomorrow = new Date(today)
            totomorrow.setDate(totomorrow.getDate() + 2)


            const a1 = events.filter(e => e.start.toDateString() === today.toDateString() || (e.start <= today && today <= e.end) || e.end.toDateString() === today.toDateString());
            const a2 = events.filter(e => e.start.toDateString() === tomorrow.toDateString() || (e.start <= tomorrow && tomorrow <= e.end) || e.end.toDateString() === tomorrow.toDateString());
            const a3 = events.filter(e => e.start.toDateString() === totomorrow.toDateString() || (e.start <= totomorrow && totomorrow <= e.end) || e.end.toDateString() === totomorrow.toDateString());


            dispatch(slice.actions.getUpcomingEventsSuccess([a1, a2, a3]));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

// ----------------------------------------------------------------------

export function setUnpaid(eventId) {
    return async () => {
        dispatch(slice.actions.startLoading());
        try {
            await axios.put(`/api/events/byId/${eventId}/unpaid`);
            dispatch(slice.actions.unpaidLessonSuccess({ eventId }));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

// ----------------------------------------------------------------------

export function setPaid(eventId) {
    return async () => {
        dispatch(slice.actions.startLoading());
        try {
            await axios.put(`/api/events/byId/${eventId}/pay`);
            dispatch(slice.actions.paidLessonSuccess({ eventId }));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

export function setAccepted(eventId) {
    return async () => {
        dispatch(slice.actions.startLoading());
        try {
            await axios.put(`/api/events/lessons/${eventId}/accept`);
            dispatch(slice.actions.acceptedLessonSuccess({ eventId }));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}
 
export function createBooking(teacherId, message, children, adults, events, totalPrice, resort) {
    return async () => {
        dispatch(slice.actions.startLoading());
        try {
            await axios.post(`/api/bookings`, {
                teacherId: teacherId,
                teacher:{
                    id: teacherId,
                },
                userComment: message,
                eventList: events.map(e => {
                    if (e.lessonTime === 'AFTERNOON') {

                        return {
                            ...e,
                            start: utcToLocalDate(new Date(e.date).setHours(14, 0, 0, 0)),
                            end: utcToLocalDate(new Date(e.date).setHours(17, 0, 0, 0)),
                            lessonTime: 'AFTERNOON'
                        }
                    }
                    if (e.lessonTime === 'MORNING') {
                        return {
                            ...e,
                            start: utcToLocalDate(new Date(e.date).setHours(10, 0, 0, 0)),
                            end: utcToLocalDate(new Date(e.date).setHours(13, 0, 0, 0)),
                            lessonTime: 'MORNING'
                        }
                    }
                    if (e.lessonTime === 'MORNING_2HS') {
                        return {
                            ...e,
                            start: utcToLocalDate(new Date(e.date).setHours(10, 0, 0, 0)),
                            end: utcToLocalDate(new Date(e.date).setHours(12, 0, 0, 0)),
                            lessonTime: 'MORNING_2HS'
                        }
                    }
                    if (e.lessonTime === 'AFTERNOON_2HS') {
                        return {
                            ...e,
                            start: utcToLocalDate(new Date(e.date).setHours(14, 0, 0, 0)),
                            end: utcToLocalDate(new Date(e.date).setHours(16, 0, 0, 0)),
                            lessonTime: 'AFTERNOON_2HS'
                        }
                    }
                    return {
                        ...e,
                        start: utcToLocalDate(new Date(e.date).setHours(10, 0, 0, 0)),
                        end: utcToLocalDate(new Date(e.date).setHours(17, 0, 0, 0)),
                    }
                }),
                children: children,
                adults: adults,
                price: totalPrice,
                payedReservation: 0,
                resort
            });
            dispatch(slice.actions.createBookingSuccess());
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

export function createAdminBooking(
    teacherId,
    studentId,
    message,
    children,
    adults,
    events,
    totalPrice,
    bookingType,
    includesLaunch,
    includesEquipment,
    showPriceToTeacher,
    needTeacherInvoice,
    paymentStatus,
    paymentMethod,
    internalComment,
    resort,
    rentalFulfillment,
    rentalDestinationType,
    rentalDestinationDetail,
    groupLessonConfigId,
    groupLessonResort,
    agencyId,
    currency,
    suggestedTeacherPayoutAmount,
    suggestedTeacherPayoutCurrency
) {
    return async () => {
        dispatch(slice.actions.startLoading());
        try {
            const payload = {
                teacher: teacherId != null && teacherId !== '' ? { id: teacherId } : null,
                student: studentId != null && studentId !== '' ? { id: studentId } : null,
                userComment: message,
                eventList: events.map((e) => {
                    if (e.lessonTime === 'AFTERNOON') {
                        return {
                            ...e,
                            start: dayjs(e.start),
                            end: dayjs(e.start),
                            lessonTime: 'AFTERNOON',
                        };
                    }
                    if (e.lessonTime === 'AFTERNOON_2_HS') {
                        return {
                            ...e,
                            start: dayjs(e.start),
                            end: dayjs(e.start),
                            lessonTime: 'AFTERNOON_2_HS',
                        };
                    }
                    if (e.lessonTime === 'MORNING_2_HS') {
                        return {
                            ...e,
                            start: dayjs(e.start),
                            end: dayjs(e.start),
                            lessonTime: 'MORNING_2_HS',
                        };
                    }
                    if (e.lessonTime === 'MORNING') {
                        return {
                            ...e,
                            start: dayjs(e.start),
                            end: dayjs(e.start),
                            lessonTime: 'MORNING',
                        };
                    }
                    return {
                        ...e,
                        start: dayjs(e.start),
                        end: dayjs(e.start),
                        lessonTime: 'ALL_DAY',
                    };
                }),
                children,
                adults,
                totalPrice,
                price: totalPrice,
                type: bookingType,
                includesLaunch,
                includesEquipment,
                showPriceToTeacher,
                needTeacherInvoice,
                paymentStatus,
                internalComment,
                resort,
                bookingPaymentMethod: paymentMethod,
                currency: currency || 'ARS',
            };
            if (groupLessonConfigId != null && groupLessonConfigId !== '') {
                payload.groupLessonConfigId = Number(groupLessonConfigId);
            }
            if (groupLessonResort) {
                payload.groupLessonResort = groupLessonResort;
            }
            if (agencyId != null && agencyId !== '') {
                payload.agencyId = Number(agencyId);
            }
            appendSuggestedTeacherPayout(payload, suggestedTeacherPayoutAmount, suggestedTeacherPayoutCurrency);
            if (includesEquipment && rentalFulfillment) {
                payload.rentalFulfillment = rentalFulfillment;
                if (rentalFulfillment === 'SHIP_TO_HOTEL_OR_HOME') {
                    payload.rentalDestinationType = rentalDestinationType;
                    payload.rentalDestinationDetail = rentalDestinationDetail;
                }
            }
            const response = await axios.post(`/api/bookings/business?businessId=13`, payload);
            const created = response.data;
            // Booking succeeds even if the WhatsApp template fails.
            if (created?.id) {
                try {
                    await dispatch(sendAdminNewBookingPhoneNotification({ bookingId: created.id }));
                } catch (notifyErr) {
                    // eslint-disable-next-line no-console
                    console.warn('admin_new_booking_notification failed', notifyErr);
                }
            }
            dispatch(slice.actions.createBookingSuccess());
            return created;
        } catch (error) {
            dispatch(slice.actions.hasError(error));
            throw error;
        }
    };
}

export function createAdminBookingRentalReservation(bookingId, rentalPayload) {
    return async () => {
        try {
            const response = await axios.post('/api/rental/admin/reservations/booking', {
                bookingId,
                ...rentalPayload,
            });
            return response.data;
        } catch (error) {
            dispatch(slice.actions.hasError(error));
            throw error;
        }
    };
}

export function createAdminGearBooking(payload) {
    return async () => {
        try {
            const response = await axios.post('/api/rental/admin/reservations/gear-booking', payload);
            return response.data;
        } catch (error) {
            dispatch(slice.actions.hasError(error));
            throw error;
        }
    };
}

export function updateAdminBookingRentalReservation(reservationId, rentalPayload) {
    return async () => {
        try {
            const response = await axios.put(`/api/rental/admin/reservations/${reservationId}`, rentalPayload);
            return response.data;
        } catch (error) {
            dispatch(slice.actions.hasError(error));
            throw error;
        }
    };
}

export function createAdminBookingIntent(studentId, message, children, adults, events, totalPrice, bookingType, includesLaunch, includesEquipment, paymentStatus, paymentMethod, internalComment, resort, calendarTeacherId, groupLessonConfigId, groupLessonResort, agencyId, currency, suggestedTeacherPayoutAmount, suggestedTeacherPayoutCurrency, options) {
    return async () => {
        dispatch(slice.actions.startLoading());
        try {
            const payload = {
                userComment: message,
                eventList: events.map(e => {
                    if (e.lessonTime === 'AFTERNOON') {
                        return {
                            ...e,
                            start: dayjs(e.start),
                            end: dayjs(e.start),
                            lessonTime: 'AFTERNOON'
                        };
                    }
                    if (e.lessonTime === 'AFTERNOON_2_HS') {
                        return {
                            ...e,
                            start: dayjs(e.start),
                            end: dayjs(e.start),
                            lessonTime: 'AFTERNOON_2_HS'
                        };
                    }
                    if (e.lessonTime === 'MORNING_2_HS') {
                        return {
                            ...e,
                            start: dayjs(e.start),
                            end: dayjs(e.start),
                            lessonTime: 'MORNING_2_HS'
                        };
                    }
                    if (e.lessonTime === 'MORNING') {
                        return {
                            ...e,
                            start: dayjs(e.start),
                            end: dayjs(e.start),
                            lessonTime: 'MORNING'
                        };
                    }
                    return {
                        ...e,
                        start: dayjs(e.start),
                        end: dayjs(e.start),
                        lessonTime: 'ALL_DAY'
                    };
                }),
                children,
                adults,
                price: totalPrice,
                type: bookingType,
                includesLaunch,
                includesEquipment,
                paymentStatus,
                internalComment,
                resort,
                bookingPaymentMethod: paymentMethod,
                currency: currency || 'ARS',
            };
            if (studentId != null && studentId !== '') {
                payload.student = { id: Number(studentId) };
            }
            // Group lesson intents stay unassigned until convert; do not attach a calendar teacher.
            const hasGroupLessonProduct = groupLessonConfigId != null && groupLessonConfigId !== '';
            if (!hasGroupLessonProduct && calendarTeacherId != null && calendarTeacherId !== '') {
                payload.teacher = { id: Number(calendarTeacherId) };
            }
            if (hasGroupLessonProduct) {
                payload.groupLessonConfigId = Number(groupLessonConfigId);
            }
            if (groupLessonResort) {
                payload.groupLessonResort = groupLessonResort;
            }
            if (agencyId != null && agencyId !== '') {
                payload.agencyId = Number(agencyId);
            }
            appendSuggestedTeacherPayout(payload, suggestedTeacherPayoutAmount, suggestedTeacherPayoutCurrency);
            const response = await axios.post(`/api/admin/booking-intents?businessId=13`, payload);
            // skipSuccess: caller handles UI (e.g. broadcast follow-up) without closing via intentSuccess.
            if (!options?.skipSuccess) {
                dispatch(slice.actions.createIntentSuccess());
            }
            return response.data;
        } catch (error) {
            dispatch(slice.actions.hasError(error));
            return null;
        }
    };
}


export function bookingAndPay(teacherId, message, children, adults, events, totalPrice, formData) {
    return async () => {
        console.log({ formData })
        dispatch(slice.actions.startLoadingPayment());
        try {
            await axios.post(`/api/bookings/bookAndPay?amount=${formData.transaction_amount}&token=${formData.token}&holderEmail=${formData.payer.email}&holderIdType=${formData.payer.identification.type}&holderId=${formData.payer.identification.number}&paymentMethodId=${formData.payment_method_id}&installments=${formData.installments}`, {
                teacherId: teacherId,
                userComment: message,
                events: events.map(e => {
                    if (e.lessonTime === 'AFTERNOON') {
                        return {
                            ...e,
                            start: utcToLocalDate(new Date(e.date).setHours(14, 0, 0, 0)),
                            end: utcToLocalDate(new Date(e.date).setHours(17, 0, 0, 0)),
                            lessonTime: 'AFTERNOON'
                        }
                    }
                    if (e.lessonTime === 'MORNING') {
                        return {
                            ...e,
                            start: utcToLocalDate(new Date(e.date).setHours(10, 0, 0, 0)),
                            end: utcToLocalDate(new Date(e.date).setHours(13, 0, 0, 0)),
                            lessonTime: 'MORNING'
                        }
                    }
                    return {
                        ...e,
                        start: utcToLocalDate(new Date(e.date).setHours(10, 0, 0, 0)),
                        end: utcToLocalDate(new Date(e.date).setHours(17, 0, 0, 0)),
                    }
                }),
                children: children,
                adults: adults,
                totalPrice: totalPrice,
                payedReservation: totalPrice * 0.2,
            });
            dispatch(slice.actions.createBookingSuccess());
        } catch (error) {
            dispatch(slice.actions.onCreateBookingError(error));
        }
    };
}

export function bookingAndPayProduct(productId, message, children, adults, events, totalPrice, formData) {
    return async () => {
        console.log({ formData })
        dispatch(slice.actions.startLoadingPayment());
        try {
            await axios.post(`/api/bookings/bookAndPayProduct?amount=${formData.transaction_amount}&token=${formData.token}&holderEmail=${formData.payer.email}&holderIdType=${formData.payer.identification.type}&holderId=${formData.payer.identification.number}&paymentMethodId=${formData.payment_method_id}&installments=${formData.installments}`, {
                productId: productId,
                userComment: message,
                events: events.map(e => {
                    if (e.lessonTime === 'AFTERNOON') {
                        return {
                            ...e,
                            start: utcToLocalDate(new Date(e.date).setHours(14, 0, 0, 0)),
                            end: utcToLocalDate(new Date(e.date).setHours(17, 0, 0, 0)),
                            lessonTime: 'AFTERNOON'
                        }
                    }
                    if (e.lessonTime === 'MORNING') {
                        return {
                            ...e,
                            start: utcToLocalDate(new Date(e.date).setHours(10, 0, 0, 0)),
                            end: utcToLocalDate(new Date(e.date).setHours(13, 0, 0, 0)),
                            lessonTime: 'MORNING'
                        }
                    }
                    if (e.lessonTime === 'MORNING_2HS') {
                        return {
                            ...e,
                            start: utcToLocalDate(new Date(e.date).setHours(10, 0, 0, 0)),
                            end: utcToLocalDate(new Date(e.date).setHours(12, 0, 0, 0)),
                            lessonTime: 'MORNING_2HS'
                        }
                    }
                    if (e.lessonTime === 'AFTERNOON_2_HS') {
                        return {
                            ...e,
                            start: utcToLocalDate(new Date(e.date).setHours(14, 0, 0, 0)),
                            end: utcToLocalDate(new Date(e.date).setHours(16, 0, 0, 0)),
                            lessonTime: 'AFTERNOON_2_HS'
                        }
                    }
                    return {
                        ...e,
                        start: utcToLocalDate(new Date(e.date).setHours(10, 0, 0, 0)),
                        end: utcToLocalDate(new Date(e.date).setHours(17, 0, 0, 0)),
                    }
                }),
                children: children,
                adults: adults,
                totalPrice: totalPrice,
                payedReservation: totalPrice * 0.2,
            });
            dispatch(slice.actions.createBookingSuccess());
        } catch (error) {
            dispatch(slice.actions.onCreateBookingError(error));
        }
    };
}

export function acceptAndPay(bookingId) {
    return async () => {
        dispatch(slice.actions.startLoading());
        try {
            await axios.post(`/api/bookings/bookAndPay/accept/${bookingId}`);
            dispatch(slice.actions.acceptBookingSuccess(bookingId));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

export function setDeclined(eventId) {
    return async () => {
        dispatch(slice.actions.startLoading());
        try {
            await axios.put(`/api/events/lessons/${eventId}/decline`);
            dispatch(slice.actions.declinedLessonSuccess({ eventId }));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

export function getEventsByUserId(id) {
    return async () => {
        dispatch(slice.actions.startLoading());
        try {
            const response = await axios.get(`/api/admin/user/${id}/event?page=1&size=300`);

            const events = response.data.map(e => {
                const dateStart = new Date(e.start);
                const dateEnd = new Date(e.end);
                const utcOffset = dateStart.getTimezoneOffset() * 60000; // Get the UTC offset in milliseconds
                const adjustedDateStart = new Date(dateStart.getTime() + utcOffset);
                const adjustedDateEnd = new Date(dateEnd.getTime() + utcOffset);
                if (e?.source === 'APP' && e.eventType === "CLASS") {
                    return {
                        ...e,
                        title: e.title ?? 'Match',
                        name: 'Clase Solicitada',
                        description: e.description ?? 'Un usuario ah solicitado una clase este dia',
                        start: adjustedDateStart,
                        end: adjustedDateEnd,
                        textColor: e.textColor ?? "#FFC107",
                        type: "App class",
                        price: Number(e.price)
                    };
                }
                if (e?.source === 'PRODUCT' && e.eventType === "CLASS") {
                    let title = e.title
                    if (e.title === 'PRIVATE_FULL_DAY') {
                        title = 'Clase privada día completo'
                    }
                    if (e.title === 'PRIVATE_HALF_DAY') {
                        title = 'Clase privada medio día'
                    }

                    return {
                        ...e,
                        title: title,
                        description: 'Evento creado a partir de un producto',
                        start: adjustedDateStart,
                        end: adjustedDateEnd,
                        textColor: "#00AB55",
                        type: "App class"
                    };
                }
                return {
                    ...e,
                    start: adjustedDateStart,
                    end: adjustedDateEnd
                };
            })
            dispatch(slice.actions.getEventsSuccess(events));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

export function getEventsByTeacherId(id, month) {
    return async () => {
        dispatch(slice.actions.startLoading());
        try {
            const response = await axios.get(`/api/events/byUser/${id}?page=1&size=300&month=${month}`);

            const events = response.data.map(e => {
                const dateStart = new Date(e.start);
                const dateEnd = new Date(e.end);
                const utcOffset = dateStart.getTimezoneOffset() * 60000; // Get the UTC offset in milliseconds
                const adjustedDateStart = new Date(dateStart.getTime() + utcOffset);
                const adjustedDateEnd = new Date(dateEnd.getTime() + utcOffset);
                if (e?.source === 'APP' && e.eventType === "CLASS") {

                    return {
                        ...e,
                        title: 'Match',
                        name: 'Match',
                        description: e.description ?? 'Un usuario ah solicitado una clase este dia',
                        start: adjustedDateStart,
                        end: adjustedDateEnd,
                        textColor: e.textColor ?? "#FFC107",
                        type: "App class",
                        price: Number(e.price)
                    };
                }
                if (e?.source === 'PRODUCT' && e.eventType === "CLASS") {
                    let title = e.title
                    if (e.title === 'PRIVATE_FULL_DAY') {
                        title = 'Clase privada día completo'
                    }
                    if (e.title === 'PRIVATE_HALF_DAY') {
                        title = 'Clase privada medio día'
                    }

                    return {
                        ...e,
                        title: title,
                        description: 'Evento creado a partir de un producto',
                        start: adjustedDateStart,
                        end: adjustedDateEnd,
                        textColor: "#00AB55",
                        type: "App class"
                    };
                }
                return {
                    ...e,
                    start: adjustedDateStart,
                    end: adjustedDateEnd
                };
            })
            dispatch(slice.actions.getEventsSuccess(events));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

export function createPreference(teacherId, events) {
    return async () => {
        dispatch(slice.actions.startLoading());
        try {
            const response = await axios.post(`/api/pay/createPreference`, {
                teacherId: teacherId,
                events: events.map(e => {
                    if (e.lessonTime === 'AFTERNOON') {
                        return {
                            ...e,
                            start: utcToLocalDate(new Date(e.date).setHours(14, 0, 0, 0)),
                            end: utcToLocalDate(new Date(e.date).setHours(17, 0, 0, 0)),
                            lessonTime: 'AFTERNOON'
                        }
                    }
                    if (e.lessonTime === 'MORNING') {
                        return {
                            ...e,
                            start: utcToLocalDate(new Date(e.date).setHours(10, 0, 0, 0)),
                            end: utcToLocalDate(new Date(e.date).setHours(13, 0, 0, 0)),
                            lessonTime: 'MORNING'
                        }
                    }
                    if (e.lessonTime === 'MORNING_2HS') {
                        return {
                            ...e,
                            start: utcToLocalDate(new Date(e.date).setHours(10, 0, 0, 0)),
                            end: utcToLocalDate(new Date(e.date).setHours(12, 0, 0, 0)),
                            lessonTime: 'MORNING_2HS'
                        }
                    }
                    if (e.lessonTime === 'AFTERNOON_2HS') {
                        return {
                            ...e,
                            start: utcToLocalDate(new Date(e.date).setHours(14, 0, 0, 0)),
                            end: utcToLocalDate(new Date(e.date).setHours(16, 0, 0, 0)),
                            lessonTime: 'AFTERNOON_2HS'
                        }
                    }
                    return {
                        ...e,
                        start: utcToLocalDate(new Date(e.date).setHours(10, 0, 0, 0)),
                        end: utcToLocalDate(new Date(e.date).setHours(17, 0, 0, 0)),
                    }
                })
            });
            dispatch(slice.actions.cratePreferenceSuccess(response.data));
        } catch (error) {
            dispatch(slice.actions.hasError(error));
        }
    };
}

export function uploadInvoice(bookingId, file, teacherId, totalAmount, hours) {
    return async () => {
        dispatch(slice.actions.startLoading());
        try {
            // Step 1: Get presigned URL
            const presignedResponse = await axios.get(`/api/bookings/preSignedUrlInvoice/${bookingId}`);
            const data = presignedResponse.data;
            const presignedUrl =
                typeof data === 'string'
                    ? data
                    : data?.presignedUrl || data?.url || '';

            if (!presignedUrl) {
                throw new Error('No presigned URL');
            }

            // Step 2: Upload file to S3 using presigned URL
            const uploadResponse = await fetch(presignedUrl, {
                method: 'PUT',
                body: file,
                headers: {
                    'Content-Type': file.type,
                },
            });

            if (!uploadResponse.ok) {
                throw new Error('Failed to upload file to S3');
            }

            // Step 3: Update Redux state with invoice information
            const invoiceData = {
                url: data?.imageUrl || presignedUrl.split('?')[0],
            };
            
            dispatch(slice.actions.updateBookingWithInvoice({ 
                bookingId, 
                invoiceData 
            }));

            return { success: true };
        } catch (error) {
            dispatch(slice.actions.hasError(error));
            throw error;
        }
    };
}

export async function openTeacherInvoice(bookingId, fallbackUrl) {
    try {
        const res = await axios.get(`/api/bookings/teacherInvoiceUrl/${bookingId}`);
        const data = res.data;
        const url =
            typeof data === 'string'
                ? data
                : data?.presignedUrl || data?.url || '';
        if (url) {
            window.open(url, '_blank');
            return;
        }
    } catch (e) {
        // fall through
    }
    if (fallbackUrl) {
        window.open(fallbackUrl, '_blank');
    }
}

export function createPayout(bookingId, file, teacherId, amount) {
    return async () => {
        dispatch(slice.actions.startLoading());
        try {
            //Step 1: Get presigned URL for payout receipt
            const presignedResponse = await axios.get(`/api/payouts/preSignedUrlPayout/${bookingId}`);
            const presignedUrl = presignedResponse.data;

            //Step 2: Upload file to S3 using presigned URL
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

            // Step 3: Create payout with the uploaded file URL
            const payoutDto = {
                userId: teacherId,
                bookingIds: [bookingId],
                invoiceUrl: presignedUrl?.split('?')[0],
                amount: amount
            };

            const payoutResponse = await axios.post('/api/payouts/', payoutDto);

            // Step 4: Update Redux state with payout information
            const payoutData = {
                amount: amount,
                transferDate: new Date().toISOString(),
                receiptUrl: presignedUrl.split('?')[0]
            };
            
            dispatch(slice.actions.updateBookingWithPayout({ 
                bookingId, 
                payoutData 
            }));

            return { success: true, data: payoutResponse.data };
        } catch (error) {
            dispatch(slice.actions.hasError(error));
            throw error;
        }
    };
}


