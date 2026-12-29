import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../utils/axios';
import { emptySchoolLessonPrice } from '../../utils/schoolLessonPrices';

const initialState = {
  isLoading: false,
  isSaving: false,
  error: null,
  byResort: {},
};

function errorMessage(error, fallback) {
  if (typeof error === 'string') return error;
  if (typeof error?.message === 'string' && error.message) return error.message;
  return fallback;
}

export const fetchSchoolLessonPrice = createAsyncThunk(
  'schoolLessonPrices/fetch',
  async ({ resort }, { rejectWithValue }) => {
    try {
      const response = await axios.get('/api/admin/school-lesson-prices', {
        params: { resort },
      });
      return response.data || emptySchoolLessonPrice(resort);
    } catch (error) {
      return rejectWithValue(
        errorMessage(error, 'Error loading school lesson prices')
      );
    }
  }
);

export const saveSchoolLessonPrice = createAsyncThunk(
  'schoolLessonPrices/save',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.put('/api/admin/school-lesson-prices', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        errorMessage(error, 'Error saving school lesson prices')
      );
    }
  }
);

const slice = createSlice({
  name: 'schoolLessonPrices',
  initialState,
  reducers: {
    clearSchoolLessonPricesError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSchoolLessonPrice.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSchoolLessonPrice.fulfilled, (state, action) => {
        state.isLoading = false;
        const row = action.payload;
        const resort = action.meta.arg?.resort || row?.resort;
        if (resort) {
          state.byResort[resort] = {
            ...emptySchoolLessonPrice(resort),
            ...row,
            resort,
          };
        }
      })
      .addCase(fetchSchoolLessonPrice.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || action.error?.message || 'Error';
      })
      .addCase(saveSchoolLessonPrice.pending, (state) => {
        state.isSaving = true;
        state.error = null;
      })
      .addCase(saveSchoolLessonPrice.fulfilled, (state, action) => {
        state.isSaving = false;
        const row = action.payload;
        if (row?.resort) {
          state.byResort[row.resort] = {
            ...emptySchoolLessonPrice(row.resort),
            ...row,
          };
        }
      })
      .addCase(saveSchoolLessonPrice.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload || action.error?.message || 'Error';
      });
  },
});

export const { clearSchoolLessonPricesError } = slice.actions;

export default slice.reducer;
