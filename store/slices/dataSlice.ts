import { createSlice, type PayloadAction, createAsyncThunk } from "@reduxjs/toolkit"
import type { DataState, DataSource } from "../../types"

const initialDataSource: DataSource = {
  id: "open-meteo",
  name: "Open-Meteo Weather",
  fields: ["temperature_2m", "relative_humidity_2m", "wind_speed_10m", "precipitation"],
  selectedField: "temperature_2m",
  colorRules: [
    { operator: "<", value: 10, color: "#3b82f6" },
    { operator: "=", value: 10, color: "#10b981" },
    { operator: ">", value: 10, color: "#f59e0b" },
  ],
}

const initialState: DataState = {
  dataSources: [initialDataSource],
  selectedDataSource: "open-meteo",
  weatherData: {},
  loading: false,
  errors: {}
}

export const fetchWeatherData = createAsyncThunk(
  "data/fetchWeatherData",
  async ({ lat, lng, startDate, endDate }: { lat: number; lng: number; startDate: string; endDate: string }) => {
    try{
      const response = await fetch(
        `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lng}&start_date=${startDate}&end_date=${endDate}&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation`,
      );
      if (!response.ok) {
        throw new Error("Failed to fetch weather data")
      }
      return response.json()
    }catch(err){
      console.log("An error occured while fetching weather data : " , err);
      throw new Error("Failed to fetch weather data!");
    }
  },
)

const dataSlice = createSlice({
  name: "data",
  initialState,
  reducers: {
    setSelectedDataSource: (state, action: PayloadAction<string>) => {
      state.selectedDataSource = action.payload
    },
    updateDataSourceField: (state, action: PayloadAction<{ id: string; field: string }>) => {
      const dataSource = state.dataSources.find((ds) => ds.id === action.payload.id)
      if (dataSource) {
        dataSource.selectedField = action.payload.field
      }
    },
    updateColorRules: (state, action: PayloadAction<{ id: string; rules: any[] }>) => {
      const dataSource = state.dataSources.find((ds) => ds.id === action.payload.id)
      if (dataSource) {
        dataSource.colorRules = action.payload.rules
      }
    },
    clearError: (state) => {
      state.errors = {};
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWeatherData.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchWeatherData.fulfilled, (state, action) => {
        state.loading = false;
        const { lat, lng } = action.meta.arg;
        const key = `${lat},${lng}`;
        const temperatures = action.payload.hourly.temperature_2m;

        if(temperatures && Array.isArray(temperatures) && temperatures[0] !== null){ 
          state.weatherData[key] = action.payload
          delete state.errors[key];
        }
      })
      .addCase(fetchWeatherData.rejected, (state, action) => {
        state.loading = false;
        const { lat, lng } = action.meta.arg;
        const key = `${lat},${lng}`;
        state.errors[key] = action.error.message || 'Failed to fetcg data!';
      })
  },
});

export const { setSelectedDataSource, updateDataSourceField, updateColorRules, clearError } = dataSlice.actions
export default dataSlice.reducer
