import { createAction, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { LoadStatus, User } from './types';

interface UsersState {
  items: User[];
  status: LoadStatus;
  error: string | null;
  activeRequestId: string | null;
}

const initialState: UsersState = {
  items: [],
  status: 'idle',
  error: null,
  activeRequestId: null,
};

export const usersRequested = createAction('users/usersRequested');

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    usersLoading(state, action: PayloadAction<string>) {
      state.status = 'loading';
      state.error = null;
      state.activeRequestId = action.payload;
    },
    usersLoaded(state, action: PayloadAction<{ items: User[]; requestId: string }>) {
      if (state.activeRequestId !== action.payload.requestId) return;
      state.items = action.payload.items;
      state.status = 'succeeded';
      state.error = null;
      state.activeRequestId = null;
    },
    usersFailed(state, action: PayloadAction<{ error: string; requestId: string }>) {
      if (state.activeRequestId !== action.payload.requestId) return;
      state.status = 'failed';
      state.error = action.payload.error;
      state.activeRequestId = null;
    },
  },
});

export const { usersLoading, usersLoaded, usersFailed } = usersSlice.actions;
export default usersSlice.reducer;
