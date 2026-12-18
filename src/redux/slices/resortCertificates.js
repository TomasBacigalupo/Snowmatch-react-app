import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../utils/axios';

const initialState = {
  isLoading: false,
  submissionsLoading: false,
  summaryLoading: false,
  error: null,
  requirements: [],
  submissions: [],
  summary: null,
};

export const fetchResortCertificateRequirements = createAsyncThunk(
  'resortCertificates/fetchRequirements',
  async ({ resort } = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get('/api/admin/resort-certificates', {
        params: resort ? { resort } : undefined,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        typeof error === 'string' ? error : error?.message || 'Error loading requirements'
      );
    }
  }
);

export const createResortCertificateRequirement = createAsyncThunk(
  'resortCertificates/createRequirement',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/admin/resort-certificates', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        typeof error === 'string' ? error : error?.message || 'Error creating requirement'
      );
    }
  }
);

export const updateResortCertificateRequirement = createAsyncThunk(
  'resortCertificates/updateRequirement',
  async ({ id, ...payload }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/api/admin/resort-certificates/${id}`, payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        typeof error === 'string' ? error : error?.message || 'Error updating requirement'
      );
    }
  }
);

export const fetchResortCertificateSummary = createAsyncThunk(
  'resortCertificates/fetchSummary',
  async ({ resort } = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get('/api/admin/resort-certificates/summary', {
        params: { resort },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        typeof error === 'string' ? error : error?.message || 'Error loading certificate KPIs'
      );
    }
  }
);

export const fetchInstructorCertificateSubmissions = createAsyncThunk(
  'resortCertificates/fetchSubmissions',
  async ({ resort, state } = {}, { rejectWithValue }) => {
    try {
      const params = {};
      if (resort) params.resort = resort;
      if (state) params.state = state;
      const response = await axios.get('/api/admin/instructor-certificates', { params });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        typeof error === 'string' ? error : error?.message || 'Error loading submissions'
      );
    }
  }
);

export const reviewInstructorCertificate = createAsyncThunk(
  'resortCertificates/review',
  async ({ id, state, rejectionReason }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/api/admin/instructor-certificates/${id}/review`, {
        state,
        rejectionReason,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        typeof error === 'string' ? error : error?.message || 'Error reviewing certificate'
      );
    }
  }
);

export const fetchInstructorCertificateFileUrl = createAsyncThunk(
  'resortCertificates/fileUrl',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/admin/instructor-certificates/${id}/file`);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        typeof error === 'string' ? error : error?.message || 'Error opening file'
      );
    }
  }
);

const slice = createSlice({
  name: 'resortCertificates',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchResortCertificateRequirements.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchResortCertificateRequirements.fulfilled, (state, action) => {
        state.isLoading = false;
        state.requirements = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchResortCertificateRequirements.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Error';
      })
      .addCase(fetchResortCertificateSummary.pending, (state) => {
        state.summaryLoading = true;
        state.error = null;
      })
      .addCase(fetchResortCertificateSummary.fulfilled, (state, action) => {
        state.summaryLoading = false;
        state.summary = action.payload || null;
      })
      .addCase(fetchResortCertificateSummary.rejected, (state, action) => {
        state.summaryLoading = false;
        state.error = action.payload || 'Error';
      })
      .addCase(fetchInstructorCertificateSubmissions.pending, (state) => {
        state.submissionsLoading = true;
        state.error = null;
      })
      .addCase(fetchInstructorCertificateSubmissions.fulfilled, (state, action) => {
        state.submissionsLoading = false;
        state.submissions = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchInstructorCertificateSubmissions.rejected, (state, action) => {
        state.submissionsLoading = false;
        state.error = action.payload || 'Error';
      })
      .addCase(createResortCertificateRequirement.fulfilled, (state, action) => {
        state.requirements = [...state.requirements, action.payload];
      })
      .addCase(updateResortCertificateRequirement.fulfilled, (state, action) => {
        state.requirements = state.requirements.map((r) =>
          r.id === action.payload.id ? action.payload : r
        );
      })
      .addCase(reviewInstructorCertificate.fulfilled, (state, action) => {
        state.submissions = state.submissions.map((s) =>
          s.id === action.payload.id
            ? {
                ...s,
                state: action.payload.state,
                rejectionReason: action.payload.rejectionReason,
                reviewedAt: action.payload.reviewedAt,
                reviewedBy: action.payload.reviewedBy,
              }
            : s
        );
      });
  },
});

export const { clearError } = slice.actions;
export default slice.reducer;
