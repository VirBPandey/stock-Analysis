import { configureStore } from '@reduxjs/toolkit';
import { businessApi } from '../services/businessApi';

export const store = configureStore({
  reducer: {
    [businessApi.reducerPath]: businessApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(businessApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
