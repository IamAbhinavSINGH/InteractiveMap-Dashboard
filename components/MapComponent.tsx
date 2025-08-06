"use client"

import { useEffect, useState , useRef } from "react"
import { useSelector, useDispatch } from "react-redux"
import type { RootState, AppDispatch } from "@/store"
import {
  setCenter,
  startDrawing,
  addPoint,
  finishPolygon,
  cancelDrawing,
  deletePolygon,
  updatePolygonColor,
} from "@/store/slices/mapSlice"
import { fetchWeatherData } from "@/store/slices/dataSlice"
import { calculatePolygonColor } from "@/lib/utils"
import { Trash2, RotateCcw, AlertCircle } from "lucide-react"
import "leaflet/dist/leaflet.css"
import L from "leaflet"
import dynamic from "next/dynamic"

delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
})

// Dynamically import all Leaflet components with SSR disabled
const MapContainer = dynamic(() => import("react-leaflet").then((mod) => mod.MapContainer), { ssr: false })
const TileLayer = dynamic(() => import("react-leaflet").then((mod) => mod.TileLayer), { ssr: false })
const Polygon = dynamic(() => import("react-leaflet").then((mod) => mod.Polygon), { ssr: false })

const MapEvents = dynamic(
  () =>
    Promise.resolve(() => {
      const { useMapEvents } = require("react-leaflet")
      const { useDispatch, useSelector } = require("react-redux")

      const dispatch = useDispatch()
      const { isDrawing, currentPolygon } = useSelector((state: RootState) => state.map)

      useMapEvents({
        click: (e: any) => {
          if (isDrawing && currentPolygon.length < 12) {
            dispatch(addPoint([e.latlng.lat, e.latlng.lng]))
          }
        },
      })

      return null
    }),
  { ssr: false },
);


const MapController = dynamic(
  () =>
    Promise.resolve(() => {
      const { useMap } = require("react-leaflet")
      const { useDispatch, useSelector } = require("react-redux")

      const map = useMap()
      const dispatch = useDispatch()
      const { center } = useSelector((state: RootState) => state.map)

      const resetView = () => {
        map.setView(center, 10)
        dispatch(setCenter(center))
      }

      return (
        <div className="absolute top-4 left-4 z-[1000] space-y-2">
          <button
            onClick={resetView}
            className="flex items-center px-3 py-2 bg-white text-gray-700 hover:bg-gray-50 rounded-md shadow-sm border text-sm font-medium"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset View
          </button>
        </div>
      )
    }),
  { ssr: false },
)

function PolygonDrawer() {
  const dispatch = useDispatch<AppDispatch>()
  const { isDrawing, currentPolygon, polygons } = useSelector((state: RootState) => state.map)
  const { selectedDataSource } = useSelector((state: RootState) => state.data)
  const [polygonName, setPolygonName] = useState("")

  const handleStartDrawing = () => {
    dispatch(startDrawing())
    setPolygonName(`Polygon ${polygons.length + 1}`)
  }

  const handleFinishPolygon = () => {
    if (currentPolygon.length >= 3) {
      dispatch(
        finishPolygon({
          dataSource: selectedDataSource,
          name: polygonName || `Polygon ${polygons.length + 1}`,
        }),
      )
      setPolygonName("")
    }
  }

  const handleCancelDrawing = () => {
    dispatch(cancelDrawing())
    setPolygonName("")
  }

  return (
    <div className={`absolute top-4 right-4 z-[1000]`}>
      <div className="p-4 space-y-3 min-w-[200px] bg-white rounded-lg border shadow-sm">
        {!isDrawing ? (
          <button
            onClick={handleStartDrawing}
            className="w-full px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-md text-sm font-medium"
          >
            Draw Polygon
          </button>
        ) : (
          <div className="space-y-2">
            <input
              type="text"
              value={polygonName}
              onChange={(e) => setPolygonName(e.target.value)}
              placeholder="Polygon name"
              className="w-full px-2 py-1 border rounded text-sm"
            />
            <div className="text-xs text-gray-600">Points: {currentPolygon.length}/12 (min: 3)</div>
            <div className="flex space-x-2">
              <button
                onClick={handleFinishPolygon}
                disabled={currentPolygon.length < 3}
                className="flex-1 px-3 py-2 bg-green-600 text-white hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-md text-sm font-medium"
              >
                Finish
              </button>
              <button
                onClick={handleCancelDrawing}
                className="flex-1 px-3 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 border rounded-md text-sm font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function PolygonList() {
  const dispatch = useDispatch<AppDispatch>()
  const { polygons } = useSelector((state: RootState) => state.map)

  if (polygons.length === 0) return null

  return (
    <div className="absolute bottom-4 left-4 z-[1000]">
      <div className="p-3 max-w-xs bg-white rounded-lg border shadow-sm">
        <h4 className="font-semibold text-sm mb-2">Polygons ({polygons.length})</h4>
        <div className="space-y-1 max-h-32 overflow-y-auto">
          {polygons.map((polygon) => (
            <div key={polygon.id} className="flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full border" style={{ backgroundColor: polygon.color }} />
                <span className="truncate">{polygon.name}</span>
                {polygon.error && (
                  <span title={polygon.error || ''}>
                    <AlertCircle className="w-3 h-3 text-red-500" />
                  </span>
                )}
              </div>
              <button
                onClick={() => dispatch(deletePolygon(polygon.id))}
                className="h-6 w-6 p-0 hover:bg-red-100 rounded flex items-center justify-center"
              >
                <Trash2 className="w-3 h-3 text-red-600" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function MapLoading() {
  return (
    <div className="relative h-full w-full bg-gray-100 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading map...</p>
      </div>
    </div>
  )
}


export default function MapComponent() {
  const dispatch = useDispatch<AppDispatch>();
  const { center, polygons, currentPolygon, isDrawing } = useSelector((state: RootState) => state.map);
  const { startTime, endTime } = useSelector((state: RootState) => state.timeline);
  const { weatherData, dataSources, selectedDataSource, errors } = useSelector((state: RootState) => state.data);
  const [isClient, setIsClient] = useState(false);

  const fetchDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const DEBOUNCE_DELAY = 500; // 500ms delay after user stops sliding

  // Ensure we're on the client side before rendering the map
  useEffect(() => {
    setIsClient(true)

    const initializeLeaflet = async () => {
      if (typeof window !== "undefined") {
        const L = await import("leaflet")

        // Fix for default markers in react-leaflet
        delete (L.Icon.Default.prototype as any)._getIconUrl
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
          iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
          shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
        })
      }
    }

    initializeLeaflet()
  }, []);

  useEffect(() => {
     // Clear any pending fetch
    if (fetchDebounceRef.current) {
      clearTimeout(fetchDebounceRef.current);
    }


    // Schedule the fetch after DEBOUNCE_DELAY
    fetchDebounceRef.current = setTimeout(() => {
      (async () => {
        for (const polygon of polygons) {
          const [lat, lng] = polygon.centroid;
          const startDate = new Date(startTime).toISOString().split("T")[0];
          const endDate = new Date(endTime).toISOString().split("T")[0];

          try {
            await dispatch(fetchWeatherData({ lat, lng, startDate, endDate }));
          } catch (error) {
            console.error(`Failed to fetch weather data for polygon ${polygon.id}:`, error);
          }
        }
      })();
    }, DEBOUNCE_DELAY);

    // Cleanup on unmount 
    return () => {
      if (fetchDebounceRef.current) {
        clearTimeout(fetchDebounceRef.current);
      }
    };
  }, [polygons, startTime, endTime, selectedDataSource, dataSources, dispatch]);

  // Update polygon colors based on selected field and weather data
  useEffect(() => {
    const updatePolygonColors = () => {
      const currentDataSource = dataSources.find((ds) => ds.id === selectedDataSource)
      if (!currentDataSource) return

      const selectedField = currentDataSource.selectedField
      const colorRules = currentDataSource.colorRules

      for (const polygon of polygons) {
        const [lat, lng] = polygon.centroid
        const key = `${lat},${lng}`
        const currentWeatherData = weatherData[key]

        if (!currentWeatherData?.hourly) {
          // Mark polygon as having an error
          continue
        }

        // Get the data for the selected field
        const fieldData = currentWeatherData.hourly[selectedField]

        if (!fieldData || !Array.isArray(fieldData)) {
          continue
        }

        // Calculate average value for the selected field within the time range
        const startHour = Math.floor((startTime - new Date(startTime).setHours(0, 0, 0, 0)) / (1000 * 60 * 60))
        const endHour = Math.floor((endTime - new Date(endTime).setHours(0, 0, 0, 0)) / (1000 * 60 * 60))

        const relevantData = fieldData.slice(Math.max(0, startHour), Math.min(fieldData.length, endHour + 1))

        if (relevantData.length === 0) {
          continue
        }

        // Calculate average value
        const avgValue =
          relevantData.reduce((sum: number, value: number) => sum + (value || 0), 0) / relevantData.length

        // Determine color based on rules
        const newColor = calculatePolygonColor(avgValue, colorRules)

        dispatch(updatePolygonColor({ id: polygon.id, color: newColor }))
      }
    }

    if (Object.keys(weatherData).length > 0) {
      updatePolygonColors()
    }
  }, [weatherData, selectedDataSource, dataSources, polygons, startTime, endTime, dispatch]);


  if (!isClient) {
    return <MapLoading />
  }

  return (
    <div className={`relative z-10 h-screen max-h-[600px] w-full`}>
      <MapContainer
        center={center}
        zoom={10}
        className={`h-full z-10 w-full ${isDrawing ? "polygon-drawing cursor-pointer" : "cursor-pointer"}`}
        zoomControl={false}
        scrollWheelZoom={true}
      >
        <TileLayer
          url="https://tiles.stadiamaps.com/tiles/alidade_satellite/{z}/{x}/{y}@2x.jpg"
        />

        <MapEvents />
        <MapController />

        {polygons.map((polygon) => (
          <Polygon
            key={polygon.id}
            positions={polygon.points}
            pathOptions={{
              color: polygon.color,
              fillColor: polygon.color,
              fillOpacity: 0.3,
              weight: 2,
            }}
          />
        ))}

        {isDrawing && currentPolygon.length >= 2 && (
          <Polygon
            positions={currentPolygon}
            pathOptions={{
              color: "#ef4444",
              fillColor: "#ef4444",
              fillOpacity: 0.2,
              weight: 2,
              dashArray: "5, 5",
            }}
          />
        )}
      </MapContainer>

      <PolygonDrawer />
      <PolygonList />

      {polygons && polygons.length > 0 && (errors !== null) && (
        <div className="absolute top-4 left-1/2 flex flex-col gap-1 transform -translate-x-1/2 z-[1000]">
          {
            polygons.map((polygon) => {
              const [lat , lang] = polygon.centroid;
              const key = `${lat},${lang}`;
              if(!errors[key]) return null;

              return (
                 <div key={key} className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md shadow-sm">
                  <div className="flex items-center">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    <span className="text-sm">{`Failed to fetch data for ${polygon.name}`}</span>
                  </div>
                </div>
              )
            })
          }
        </div>
      )}
    </div>
  )
}
