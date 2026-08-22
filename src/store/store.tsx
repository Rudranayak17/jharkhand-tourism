import { configureStore } from "@reduxjs/toolkit";
import { apiSlice } from "./initalState";

import authReducer from "./reducer/auth";
export const RAZORPAY_API_KEY = import.meta.env.VITE_RAZORPAY_API_KEY;
// Use same host as API so local uploads resolve against local backend
export const IMAGE_URL = (
  import.meta.env.DEV
    ? ""
    : String(import.meta.env.VITE_API_SERVER || "http://localhost:4000")
).replace(/\/$/, "");

/** Local `/uploads/...` or full Cloudinary https URL */
export function mediaUrl(path?: string | null): string {
  if (!path) return "";
  const p = String(path);
  if (/^https?:\/\//i.test(p) || p.startsWith("data:")) return p;
  return `${IMAGE_URL}${p.startsWith("/") ? p : `/${p}`}`;
} 
export const store = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    auth: authReducer,

    // otp: otpReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(apiSlice.middleware),
});

export type RootState = ReturnType<typeof store.getState>;

export type AppDispatch = typeof store.dispatch;
