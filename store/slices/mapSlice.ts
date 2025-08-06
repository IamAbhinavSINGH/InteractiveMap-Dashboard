import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import type { MapState, Polygon } from "../../types"
import { v4 as uuidv4 } from 'uuid';

const initialState: MapState = {
  center: [28.703285, 77.491030], 
  zoom: 8,
  polygons: [],
  isDrawing: false,
  currentPolygon: [],
}

const mapSlice = createSlice({
  name: "map",
  initialState,
  reducers: {
    setCenter: (state, action: PayloadAction<[number, number]>) => {
      state.center = action.payload
    },
    setZoom: (state, action: PayloadAction<number>) => {
      state.zoom = action.payload
    },
    startDrawing: (state) => {
      state.isDrawing = true
      state.currentPolygon = []
    },
    addPoint: (state, action: PayloadAction<[number, number]>) => {
      if (state.currentPolygon.length < 12) {
        state.currentPolygon.push(action.payload)
      }
    },
    finishPolygon: (state, action: PayloadAction<{ dataSource: string; name: string }>) => {
      if (state.currentPolygon.length >= 3) {
        const centroid = calculateCentroid(state.currentPolygon);

        const newPolygon: Polygon = {
          id: uuidv4(),
          points: [...state.currentPolygon],
          dataSource: action.payload.dataSource,
          color: "#3b82f6",
          name: action.payload.name,
          centroid,
          error : null
        }
        
        state.polygons.push(newPolygon);
      }
      state.isDrawing = false;
      state.currentPolygon = [];
    },
    cancelDrawing: (state) => {
      state.isDrawing = false;
      state.currentPolygon = [];
    },
    deletePolygon: (state, action: PayloadAction<string>) => {
      state.polygons = state.polygons.filter((p) => p.id !== action.payload);
    },
    updatePolygonColor: (state, action: PayloadAction<{ id: string; color: string }>) => {
      const polygon = state.polygons.find((p) => p.id === action.payload.id)
      if (polygon) {
        polygon.color = action.payload.color
      }
    },
    updatePolygonError : (state , action : PayloadAction<{id : string; isError : boolean; error : string}>) => {
      const polygon = state.polygons.find((p) => p.id === action.payload.id);

      if(polygon){
        if(!action.payload.isError) polygon.error = null;
        else polygon.error = action.payload.error;
      }
    }
  },
})

function calculateCentroid(points: [number, number][]): [number, number] {
  if (points.length === 0) return [0, 0]

  // Calculate latitude centroid (simple average since latitude doesn't wrap)
  const lat = points.reduce((sum, point) => sum + point[0], 0) / points.length

  // Calculate longitude centroid with proper handling of the International Date Line
  const lng = calculateLongitudeCentroid(points.map(point => point[1]))

  // Ensure the final coordinates are within valid ranges
  const normalizedLat = Math.max(-90, Math.min(90, lat))
  const normalizedLng = normalizeLongitude(lng)

  return [normalizedLat, normalizedLng]
}

function calculateLongitudeCentroid(longitudes: number[]): number {
  if (longitudes.length === 0) return 0

  // Convert longitudes to radians and then to unit vectors
  const vectors = longitudes.map(lng => {
    const radians = (lng * Math.PI) / 180
    return {
      x: Math.cos(radians),
      y: Math.sin(radians)
    }
  })

  // Calculate the average of the unit vectors
  const avgX = vectors.reduce((sum, v) => sum + v.x, 0) / vectors.length
  const avgY = vectors.reduce((sum, v) => sum + v.y, 0) / vectors.length

  // Convert back to longitude in degrees
  const avgRadians = Math.atan2(avgY, avgX)
  const avgLongitude = (avgRadians * 180) / Math.PI

  return avgLongitude
}

function normalizeLongitude(lng: number): number {
  // Normalize longitude to be within -180 to 180 degrees
  while (lng > 180) {
    lng -= 360
  }
  while (lng < -180) {
    lng += 360
  }
  return lng
}

export const {
  setCenter,
  setZoom,
  startDrawing,
  addPoint,
  finishPolygon,
  cancelDrawing,
  deletePolygon,
  updatePolygonColor,
  updatePolygonError
} = mapSlice.actions
export default mapSlice.reducer
