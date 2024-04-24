import { configureStore } from "@reduxjs/toolkit";
import storage from "redux-persist/lib/storage";
import {
  persistReducer,
  persistStore,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";
import { apiSlice } from "../services/apiSlice";
import { projectsSlice } from "../slice/projectsSlice";
import { competitionsSlice } from "../slice/competitionsSlice";

const persistConfig = {
  key: "user",
  storage,
};

const persistedReducerProjects = persistReducer(persistConfig, projectsSlice.reducer);
const persistedReducerCompetitions = persistReducer(persistConfig, competitionsSlice.reducer);

export const store = configureStore({
  reducer: {
    projects: projectsSlice?.reducer,
    competitions: competitionsSlice?.reducer,
    [apiSlice.reducerPath]: apiSlice.reducer,
  },
  // middleware: (getDefaultMiddleware) =>
  //   getDefaultMiddleware({
  //     serializableCheck: {
  //       ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
  //     },
  //   }).concat(apiSlice.middleware),
});

// export const Persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
