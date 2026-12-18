import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../utils/axios';

const initialState = {
  isLoading: false,
  isSaving: false,
  error: null,
  resort: null,
  bookingType: 'default',
  rates: [],
};

export const fetchTeacherPayRates = createAsyncThunk(
  'teacherPayRates/fetch',
  async ({ resort, bookingType } = {}, { rejectWithValue }) => {
    try {
      const params = { resort };
      if (bookingType) params.bookingType = bookingType;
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
  async ({ resort, rates, bookingType, currency }, { rejectWithValue }) => {
    try {
      const response = await axios.put('/api/admin/teacher-pay-rates', {
        resort,
        rates,
        bookingType,
        currency,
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
      .addCase(fetchTeacherPayRates.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTeacherPayRates.fulfilled, (state, action) => {
        state.isLoading = false;
        state.resort = action.payload?.resort ?? null;
        state.bookingType = action.payload?.bookingType || 'default';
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
        state.bookingType = action.payload?.bookingType || state.bookingType;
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
