"use client"

import { useSelector, useDispatch } from "react-redux"
import Slider from "rc-slider"
import type { RootState, AppDispatch } from "@/store"
import { setMode, setCurrentTime, setTimeRange } from "@/store/slices/timelineSlice"
import "rc-slider/assets/index.css"

export default function TimelineSlider() {
  const dispatch = useDispatch<AppDispatch>()
  const { mode, currentTime, startTime, endTime, minTime, maxTime } = useSelector((state: RootState) => state.timeline);
  const { polygons } = useSelector((state : RootState) => state.map);

  const formatDateTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const formatDateTimeShort = (timestamp: number) => {
    return new Date(timestamp).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
    })
  }

  const handleModeToggle = () => {
    dispatch(setMode(mode === "single" ? "range" : "single"))
  }

  const handleSingleSliderChange = (value: number | number[]) => {
    if (typeof value === "number") {
      dispatch(setCurrentTime(value))
    }
  }

  const handleRangeSliderChange = (value: number | number[]) => {
    if (Array.isArray(value) && value.length === 2) {
      dispatch(setTimeRange({ start: value[0], end: value[1] }))
    }
  }

  const createMarks = () => {
    const marks: { [key: number]: string } = {}
    const now = Date.now()
    const oneDayMs = 24 * 60 * 60 * 1000

    marks[minTime] = formatDateTimeShort(minTime)
    marks[now - 7 * oneDayMs] = "-7d"
    marks[now] = "Today"
    marks[now + 7 * oneDayMs] = "+7d"
    marks[maxTime] = formatDateTimeShort(maxTime)

    return marks
  }

  return (
    <div className="p-6 w-full bg-white border-b">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Timeline Control</h3>
            <p className="text-sm text-gray-600 mt-1">
              {mode === "single" ? "Single time selection" : "Time range selection"}
            </p>
          </div>
          <button
            onClick={handleModeToggle}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              mode === "range"
                ? "bg-orange-500 text-white hover:bg-orange-600"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200 border"
            }`}
          >
            {mode === "single" ? "Switch to Range" : "Switch to Single"}
          </button>
        </div>

        <div className="relative mb-6 py-6">
          <div className="timeline-slider-container">
            {mode === "single" ? (
              <Slider
                min={minTime}
                max={maxTime}
                step={3600000} // 1 hour in milliseconds
                value={currentTime}
                onChange={handleSingleSliderChange}
                marks={createMarks()}
                included={false}
                trackStyle={{ backgroundColor: "#f97316", height: 8 }}
                railStyle={{ backgroundColor: "#d1d5db", height: 8 }}
                handleStyle={{
                  borderColor: "#f97316",
                  backgroundColor: "#ffffff",
                  width: 24,
                  height: 24,
                  marginTop: -8,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                  border: "3px solid #f97316",
                }}
                dotStyle={{
                  borderColor: "#d1d5db",
                  backgroundColor: "#f9fafb",
                  display: "none",
                }}
                activeDotStyle={{
                  borderColor: "#f97316",
                  backgroundColor: "#f97316",
                  display: "none",
                }}
              />
            ) : (
              <Slider
                range
                min={minTime}
                max={maxTime}
                step={3600000} // 1 hour in milliseconds
                value={[startTime, endTime]}
                onChange={handleRangeSliderChange}
                marks={createMarks()}
                trackStyle={[{ backgroundColor: "#f97316", height: 8 }]}
                railStyle={{ backgroundColor: "#d1d5db", height: 8 }}
                handleStyle={[
                  {
                    borderColor: "#f97316",
                    backgroundColor: "#ffffff",
                    width: 24,
                    height: 24,
                    marginTop: -8,
                    boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                    border: "3px solid #f97316",
                  },
                  {
                    borderColor: "#f97316",
                    backgroundColor: "#ffffff",
                    width: 24,
                    height: 24,
                    marginTop: -8,
                    boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                    border: "3px solid #f97316",
                  },
                ]}
                dotStyle={{
                  borderColor: "#d1d5db",
                  backgroundColor: "#f9fafb",
                  display: "none",
                }}
                activeDotStyle={{
                  borderColor: "#f97316",
                  backgroundColor: "#f97316",
                  display: "none",
                }}
              />
            )}
          </div>

          {mode === "single" ? (
            <div
              className="absolute -top-0 transform -translate-x-1/2 pointer-events-none"
              style={{
                left: `${((currentTime - minTime) / (maxTime - minTime)) * 100}%`,
              }}
            >
              <div className="bg-orange-50 border border-orange-200 rounded-lg px-3 py-2 shadow-sm">
                <div className="text-xs font-medium text-gray-700 whitespace-nowrap">{formatDateTime(currentTime)}</div>
              </div>
            </div>
          ) : (
            <>
              <div
                className="absolute -top-0 transform -translate-x-1/2 pointer-events-none"
                style={{
                  left: `${((startTime - minTime) / (maxTime - minTime)) * 100}%`,
                }}
              >
                <div className="bg-orange-50 border border-orange-200 rounded-lg px-3 py-2 shadow-sm">
                  <div className="text-xs font-medium text-gray-700 whitespace-nowrap">{formatDateTime(startTime)}</div>
                </div>
              </div>
              <div
                className="absolute -top-0 transform -translate-x-1/2 pointer-events-none"
                style={{
                  left: `${((endTime - minTime) / (maxTime - minTime)) * 100}%`,
                }}
              >
                <div className="bg-orange-50 border border-orange-200 rounded-lg px-3 py-2 shadow-sm">
                  <div className="text-xs font-medium text-gray-700 whitespace-nowrap">{formatDateTime(endTime)}</div>
                </div>
              </div>
            </>
          )}
        </div>

        {mode === "range" && (
          <div className="text-center mb-2">
            <span className="text-sm text-gray-600">
              Duration: {Math.round((endTime - startTime) / (1000 * 60 * 60))} hours
            </span>
          </div>
        )}

        {
          (endTime > Date.now() && polygons.length > 0) && (
            <div className="w-full text-sm text-pink-500 text-center">
                The Open-Meto API only provides historic data and thus the request fails when the selected time is in future.
            </div>
          )
        }
      </div>
    </div>
  )
}
