import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import type { TimelineState } from "../../types"

const now = Date.now()
const fifteenDaysMs = 15 * 24 * 60 * 60 * 1000

const initialState: TimelineState = {
  mode: "single",
  currentTime: now,
  startTime: now,
  endTime: now,
  minTime: now - fifteenDaysMs,
  maxTime: now + fifteenDaysMs,
}

const timelineSlice = createSlice({
  name: "timeline",
  initialState,
  reducers: {
    setMode: (state, action: PayloadAction<"single" | "range">) => {
      state.mode = action.payload
      if (action.payload === "single") {
        state.startTime = state.currentTime
        state.endTime = state.currentTime
      }
    },
    setCurrentTime: (state, action: PayloadAction<number>) => {
      state.currentTime = action.payload
      if (state.mode === "single") {
        state.startTime = action.payload
        state.endTime = action.payload
      }
    },
    setTimeRange: (state, action: PayloadAction<{ start: number; end: number }>) => {
      state.startTime = action.payload.start
      state.endTime = action.payload.end
      state.currentTime = action.payload.start
    },
  },
})

export const { setMode, setCurrentTime, setTimeRange } = timelineSlice.actions
export default timelineSlice.reducer
