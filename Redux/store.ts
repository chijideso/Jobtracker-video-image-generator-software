import { configureStore } from '@reduxjs/toolkit';
import userReducer from './userSlice';
import { profileApi } from './api/profileapi';
import { generateApi } from './api/generateImage';
import { generateVideoApi } from './api/generateVideo';
import { apartmentApi } from './api/apartmentApi';

export const makeStore = () => {
  return configureStore({
    reducer: {
      user: userReducer,
      [generateApi.reducerPath]: generateApi.reducer,
      [profileApi.reducerPath]: profileApi.reducer,
      [generateVideoApi.reducerPath]: generateVideoApi.reducer,
      [apartmentApi.reducerPath]: apartmentApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false }).concat(
        generateApi.middleware,
        profileApi.middleware,
        generateVideoApi.middleware,
        apartmentApi.middleware),
  });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
