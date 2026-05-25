// src/store/index.ts
import {
  configureStore,
  createSlice,
  createAsyncThunk,
  PayloadAction,
} from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────
export interface UserData {
  name: string;
  place: string;
}

export interface ValidationErrors {
  name?: string;
  place?: string;
}

interface UserState {
  user: UserData | null;
  loading: boolean;
  error: string | null;
  isLoggedIn: boolean;
}

// AsyncStorage key
const STORAGE_KEY = '@user_data';

// ─────────────────────────────────────────────────────────────────────────────
// VALIDATION HELPER
// ─────────────────────────────────────────────────────────────────────────────
export const validateUserData = (data: UserData): ValidationErrors => {
  const errors: ValidationErrors = {};

  // Name validation
  if (!data.name.trim()) {
    errors.name = 'Name is required.';
  } else if (data.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  } else if (data.name.trim().length > 50) {
    errors.name = 'Name must not exceed 50 characters.';
  } else if (!/^[a-zA-Z\s]+$/.test(data.name.trim())) {
    errors.name = 'Name can only contain letters and spaces.';
  }

  // Place validation
  if (!data.place.trim()) {
    errors.place = 'Place is required.';
  } else if (data.place.trim().length < 2) {
    errors.place = 'Place must be at least 2 characters.';
  } else if (data.place.trim().length > 100) {
    errors.place = 'Place must not exceed 100 characters.';
  }

  return errors;
};

// ─────────────────────────────────────────────────────────────────────────────
// ASYNC THUNKS
// ─────────────────────────────────────────────────────────────────────────────

// Save user to AsyncStorage + Redux
export const loginUser = createAsyncThunk<
  UserData,
  UserData,
  { rejectValue: string }
>('user/login', async (userData: UserData, { rejectWithValue }) => {
  try {
    // Validate first
    const errors = validateUserData(userData);
    if (Object.keys(errors).length > 0) {
      return rejectWithValue(Object.values(errors)[0] ?? 'Validation failed');
    }

    const cleanData: UserData = {
      name: userData.name.trim(),
      place: userData.place.trim(),
    };

    // Save to AsyncStorage
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(cleanData));
    console.log('✅ User saved to AsyncStorage:', cleanData);

    return cleanData;
  } catch (error) {
    console.error('❌ Login error:', error);
    return rejectWithValue('Failed to save user data. Please try again.');
  }
});

// Load user from AsyncStorage (called on app start)
export const loadUser = createAsyncThunk<UserData | null, void>(
  'user/load',
  async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: UserData = JSON.parse(stored);
        console.log('✅ User loaded from AsyncStorage:', parsed);
        return parsed;
      }
      return null;
    } catch (error) {
      console.error('❌ Load user error:', error);
      return null;
    }
  },
);

// Logout — clear AsyncStorage + Redux
export const logoutUser = createAsyncThunk<void, void>(
  'user/logout',
  async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      console.log('✅ User cleared from AsyncStorage');
    } catch (error) {
      console.error('❌ Logout error:', error);
    }
  },
);

// ─────────────────────────────────────────────────────────────────────────────
// SLICE
// ─────────────────────────────────────────────────────────────────────────────
const userSlice = createSlice({
  name: 'user',
  initialState: {
    user: null,
    loading: false,
    error: null,
    isLoggedIn: false,
  } as UserState,

  reducers: {
    clearError: state => {
      state.error = null;
    },
  },

  extraReducers: builder => {
    // ── loginUser ──────────────────────────────────────────────────────────
    builder
      .addCase(loginUser.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        loginUser.fulfilled,
        (state, action: PayloadAction<UserData>) => {
          state.loading = false;
          state.user = action.payload;
          state.isLoggedIn = true;
          state.error = null;
        },
      )
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Something went wrong.';
      })

      // ── loadUser ───────────────────────────────────────────────────────────
      .addCase(loadUser.pending, state => {
        state.loading = true;
      })
      .addCase(
        loadUser.fulfilled,
        (state, action: PayloadAction<UserData | null>) => {
          state.loading = false;
          state.user = action.payload;
          state.isLoggedIn = action.payload !== null;
        },
      )
      .addCase(loadUser.rejected, state => {
        state.loading = false;
      })

      // ── logoutUser ─────────────────────────────────────────────────────────
      .addCase(logoutUser.fulfilled, state => {
        state.user = null;
        state.isLoggedIn = false;
        state.error = null;
      });
  },
});

export const { clearError } = userSlice.actions;

// ─────────────────────────────────────────────────────────────────────────────
// STORE
// ─────────────────────────────────────────────────────────────────────────────
export const store = configureStore({
  reducer: {
    user: userSlice.reducer,
  },
  middleware: getDefault => getDefault({ serializableCheck: false }),
});

// Types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
