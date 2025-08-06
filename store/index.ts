import { configureStore } from "@reduxjs/toolkit"
import timelineReducer from "./slices/timelineSlice"
import mapReducer from "./slices/mapSlice"
import dataReducer from "./slices/dataSlice"

export const store = configureStore({
  reducer: {
    timeline: timelineReducer,
    map: mapReducer,
    data: dataReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
