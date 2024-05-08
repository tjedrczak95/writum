import { configureStore } from '@reduxjs/toolkit'
import { apiSlice } from 'src/redux/services/apiSlice'
import { competitionsSlice } from 'src/redux/slice/competitionsSlice'
import { gptSettingsSlice } from 'src/redux/slice/gptSettingsSlice'
import { historySlice } from 'src/redux/slice/historySlice'
import { projectsSlice } from 'src/redux/slice/projectsSlice'
import { userSlice } from 'src/redux/slice/userSlice'

export const makeStore = () => {
  return configureStore({
    reducer: {
        projects: projectsSlice?.reducer,
        competitions: competitionsSlice?.reducer,
        gptSettings: gptSettingsSlice?.reducer,
        history: historySlice?.reducer,
        user: userSlice?.reducer,
        [apiSlice.reducerPath]: apiSlice.reducer,
    }
  })
}

// Infer the type of makeStore
export type AppStore = ReturnType<typeof makeStore>
// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']