import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  advanceAuthEpoch,
  getAuthEpoch,
  refreshAccessToken,
  StaleAuthError,
} from "@/libs/axios";
import { queryClient } from "@/libs/queryClient";
import { authApi, type AuthUser } from "../api/auth.api";

export type { AuthUser } from "../api/auth.api";

export interface BootstrapResult {
  accessToken: string;
  user: AuthUser;
}

export type BootstrapRejectReason = "stale" | "failed";

export const bootstrapAuth = createAsyncThunk<
  BootstrapResult,
  void,
  { rejectValue: BootstrapRejectReason }
>("auth/bootstrap", async (_, { rejectWithValue }) => {
  const epoch = getAuthEpoch();
  const isStale = () => getAuthEpoch() !== epoch;

  let accessToken: string;
  try {
    accessToken = await refreshAccessToken();
  } catch (error) {
    return rejectWithValue(error instanceof StaleAuthError ? "stale" : "failed");
  }

  if (isStale()) return rejectWithValue("stale");

  try {
    const user = await authApi.getMe(accessToken);
    if (isStale()) return rejectWithValue("stale");
    if (!user) return rejectWithValue("failed");

    return { accessToken, user };
  } catch {
    return rejectWithValue(isStale() ? "stale" : "failed");
  }
});

export const logoutUser = createAsyncThunk("auth/logout", async () => {
  try {
    await authApi.logout();
  } finally {
    advanceAuthEpoch();
    queryClient.clear();
  }
});

export const logoutAll = createAsyncThunk("auth/logoutAll", async () => {
  try {
    await authApi.logoutAll();
  } finally {
    advanceAuthEpoch();
    queryClient.clear();
  }
});
