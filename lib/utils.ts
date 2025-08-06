import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date): string {
  return date.toISOString().split("T")[0]
}

export function calculatePolygonColor(value: number, rules: any[]): string {
  for (const rule of rules) {
    const { operator, value: threshold, color } = rule

    switch (operator) {
      case "<":
        if (value < threshold) return color
        break
      case "<=":
        if (value <= threshold) return color
        break
      case "=":
        if (value === threshold) return color
        break
      case ">=":
        if (value >= threshold) return color
        break
      case ">":
        if (value > threshold) return color
        break
    }
  }

  return "#3b82f6" // Default color
}



// function to validate coordinates
export function validateCoordinates(lat: number, lng: number): { isValid: boolean; error?: string } {
  if (lat < -90 || lat > 90) {
    return { isValid: false, error: `Latitude must be between -90 and 90 degrees. Given: ${lat}` }
  }
  
  if (lng < -180 || lng > 180) {
    return { isValid: false, error: `Longitude must be between -180 and 180 degrees. Given: ${lng}` }
  }
  
  return { isValid: true }
}