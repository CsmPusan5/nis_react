import { createSlice, type Middleware, type PayloadAction } from '@reduxjs/toolkit';

const FAVORITES_STORAGE_KEY = 'team-task-tracker:favorites:v1';

interface UiState {
  favoriteUserIds: string[];
}

interface PersistedFavorites {
  version: 1;
  favoriteUserIds: string[];
}

function readFavoriteUserIds(): string[] {
  if (typeof window === 'undefined') return [];

  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      window.localStorage.removeItem(FAVORITES_STORAGE_KEY);
      return [];
    }

    const persisted = parsed as Partial<PersistedFavorites>;
    if (persisted.version !== 1 || !Array.isArray(persisted.favoriteUserIds)) {
      window.localStorage.removeItem(FAVORITES_STORAGE_KEY);
      return [];
    }

    return [...new Set(persisted.favoriteUserIds.filter(
      (id): id is string => typeof id === 'string' && id.trim().length > 0,
    ))];
  } catch {
    return [];
  }
}

const initialState: UiState = { favoriteUserIds: readFavoriteUserIds() };

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    favoriteToggled(state, action: PayloadAction<string>) {
      const id = action.payload;
      if (!id.trim()) return;

      const exists = state.favoriteUserIds.includes(id);
      state.favoriteUserIds = exists
        ? state.favoriteUserIds.filter((favoriteId) => favoriteId !== id)
        : [...state.favoriteUserIds, id];
    },
    favoriteRemoved(state, action: PayloadAction<string>) {
      state.favoriteUserIds = state.favoriteUserIds.filter((id) => id !== action.payload);
    },
  },
});

export const { favoriteToggled, favoriteRemoved } = uiSlice.actions;

export const favoritesPersistenceMiddleware: Middleware = ({ getState }) => (next) => (action) => {
  const result = next(action);

  if (favoriteToggled.match(action) || favoriteRemoved.match(action)) {
    try {
      const state = getState() as { ui: UiState };
      const payload: PersistedFavorites = {
        version: 1,
        favoriteUserIds: state.ui.favoriteUserIds,
      };
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(payload));
    } catch {
    }
  }

  return result;
};

export default uiSlice.reducer;
