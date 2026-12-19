import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../utils/axios';

const DEFAULT_ASSOCIATION = 'AADIDESS';

const initialState = {
  isLoading: false,
  isSaving: false,
  isBandsLoading: false,
  isBandsSaving: false,
  error: null,
  resort: null,
  association: DEFAULT_ASSOCIATION,
  bookingType: 'default',
  hourBandId: null,
  yearBandId: null,
  rates: [],
  hourBands: [],
  yearBands: [],
};

export const fetchTeacherPayBands = createAsyncThunk(
  'teacherPayRates/fetchBands',
  async ({ resort } = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get('/api/admin/teacher-pay-bands', { params: { resort } });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        typeof error === 'string' ? error : error?.message || 'Error loading teacher pay bands'
      );
    }
  }
);

export const saveTeacherPayBands = createAsyncThunk(
  'teacherPayRates/saveBands',
  async ({ resort, hourBands, yearBands }, { rejectWithValue }) => {
    try {
      const response = await axios.put('/api/admin/teacher-pay-bands', {
        resort,
        hourBands,
        yearBands,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        typeof error === 'string' ? error : error?.message || 'Error saving teacher pay bands'
      );
    }
  }
);

export const fetchTeacherPayRates = createAsyncThunk(
  'teacherPayRates/fetch',
  async ({ resort, association, bookingType, hourBandId, yearBandId } = {}, { rejectWithValue }) => {
    try {
      const params = { resort, association: association || DEFAULT_ASSOCIATION };
      if (bookingType) params.bookingType = bookingType;
      if (hourBandId) params.hourBandId = hourBandId;
      if (yearBandId) params.yearBandId = yearBandId;
      const response = await axios.get('/api/admin/teacher-pay-rates', { params });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        typeof error === 'string' ? error : error?.message || 'Error loading teacher pay rates'
      );
    }
  }
);

export const saveTeacherPayRates = createAsyncThunk(
  'teacherPayRates/save',
  async (
    { resort, association, rates, bookingType, currency, hourBandId, yearBandId },
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.put('/api/admin/teacher-pay-rates', {
        resort,
        association: association || DEFAULT_ASSOCIATION,
        rates,
        bookingType,
        currency,
        hourBandId,
        yearBandId,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        typeof error === 'string' ? error : error?.message || 'Error saving teacher pay rates'
      );
    }
  }
);

const slice = createSlice({
  name: 'teacherPayRates',
  initialState,
  reducers: {
    clearTeacherPayRatesError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTeacherPayBands.pending, (state) => {
        state.isBandsLoading = true;
        state.error = null;
      })
      .addCase(fetchTeacherPayBands.fulfilled, (state, action) => {
        state.isBandsLoading = false;
        state.hourBands = Array.isArray(action.payload?.hourBands) ? action.payload.hourBands : [];
        state.yearBands = Array.isArray(action.payload?.yearBands) ? action.payload.yearBands : [];
      })
      .addCase(fetchTeacherPayBands.rejected, (state, action) => {
        state.isBandsLoading = false;
        state.error = action.payload || action.error?.message || 'Error';
      })
      .addCase(saveTeacherPayBands.pending, (state) => {
        state.isBandsSaving = true;
        state.error = null;
      })
      .addCase(saveTeacherPayBands.fulfilled, (state, action) => {
        state.isBandsSaving = false;
        state.hourBands = Array.isArray(action.payload?.hourBands) ? action.payload.hourBands : [];
        state.yearBands = Array.isArray(action.payload?.yearBands) ? action.payload.yearBands : [];
      })
      .addCase(saveTeacherPayBands.rejected, (state, action) => {
        state.isBandsSaving = false;
        state.error = action.payload || action.error?.message || 'Error';
      })
      .addCase(fetchTeacherPayRates.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTeacherPayRates.fulfilled, (state, action) => {
        state.isLoading = false;
        state.resort = action.payload?.resort ?? null;
        state.association = action.payload?.association || DEFAULT_ASSOCIATION;
        state.bookingType = action.payload?.bookingType || 'default';
        state.hourBandId = action.payload?.hourBandId ?? null;
        state.yearBandId = action.payload?.yearBandId ?? null;
        state.rates = Array.isArray(action.payload?.rates) ? action.payload.rates : [];
      })
      .addCase(fetchTeacherPayRates.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || action.error?.message || 'Error';
      })
      .addCase(saveTeacherPayRates.pending, (state) => {
        state.isSaving = true;
        state.error = null;
      })
      .addCase(saveTeacherPayRates.fulfilled, (state, action) => {
        state.isSaving = false;
        state.resort = action.payload?.resort ?? state.resort;
        state.association = action.payload?.association || state.association;
        state.bookingType = action.payload?.bookingType || state.bookingType;
        state.hourBandId = action.payload?.hourBandId ?? state.hourBandId;
        state.yearBandId = action.payload?.yearBandId ?? state.yearBandId;
        state.rates = Array.isArray(action.payload?.rates) ? action.payload.rates : state.rates;
      })
      .addCase(saveTeacherPayRates.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload || action.error?.message || 'Error';
      });
  },
});

export const { clearTeacherPayRatesError } = slice.actions;

export default slice.reducer;
