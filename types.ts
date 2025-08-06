export interface TimelineState {
  mode: "single" | "range"
  currentTime: number
  startTime: number
  endTime: number
  minTime: number
  maxTime: number
}

export interface Polygon {
  id: string
  points: [number, number][]
  dataSource: string
  color: string
  name: string
  centroid: [number, number]
  error : string | null
}

export interface MapState {
  center: [number, number]
  zoom: number
  polygons: Polygon[]
  isDrawing: boolean
  currentPolygon: [number, number][]
}

export interface ColorRule {
  operator: "<" | ">" | "<=" | ">=" | "="
  value: number
  color: string
}

export interface DataSource {
  id: string
  name: string
  fields: string[]
  selectedField: string
  colorRules: ColorRule[]
}

export interface DataState {
  dataSources: DataSource[]
  selectedDataSource: string
  weatherData: Record<string, any>
  loading: boolean
  errors: Record<string , string>
}
