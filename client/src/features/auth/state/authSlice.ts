import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import {
  bootstrapAuth,
  logoutAll,
  logoutUser,
  type AuthUser,
} from "./authAction";

export type User = AuthUser;

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isLoading: true,
};

const clearedState = (): AuthState => ({
  user: null,
  accessToken: null,
  isLoading: false,
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAccessToken: (state, action: PayloadAction<string>) => {
      state.accessToken = action.payload;
    },
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.isLoading = false;
    },
    clearAuth: () => clearedState(),
  },
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapAuth.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(bootstrapAuth.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isLoading = false;
      })
      .addCase(bootstrapAuth.rejected, (_state, action) => {
        if (action.payload === "stale") return;
        return clearedState();
      })
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logoutUser.fulfilled, () => clearedState())
      .addCase(logoutUser.rejected, () => clearedState())
      .addCase(logoutAll.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logoutAll.fulfilled, () => clearedState())
      .addCase(logoutAll.rejected, () => clearedState());
  },
});

export const { setAccessToken, setUser, clearAuth } = authSlice.actions;
export default authSlice.reducer;
