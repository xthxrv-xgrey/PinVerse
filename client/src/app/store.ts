import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@/features/auth/state/authSlice";
import pinReducer from "@/features/pins/state/pinSlice";
import { injectStore } from "@/libs/axios";

export const store = configureStore({
  reducer: { auth: authReducer, pins: pinReducer },
});

injectStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
