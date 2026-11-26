import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';

export const selectUsers = (state: RootState) => state.users.items;
export const selectUsersStatus = (state: RootState) => state.users.status;
export const selectUsersError = (state: RootState) => state.users.error;
export const selectUserById = (state: RootState, userId: string) =>
  state.users.items.find((user) => user.id === userId);
export const selectFavoriteUserIds = (state: RootState) => state.ui.favoriteUserIds;
export const selectFavoriteCount = (state: RootState) => state.ui.favoriteUserIds.length;

export const selectFavoriteUsers = createSelector(
  [selectUsers, selectFavoriteUserIds],
  (users, favoriteIds) => users.filter((user) => favoriteIds.includes(user.id)),
);
