"use client"

import TimelineSlider from "./TimelineSlider"
import { useState , useEffect } from "react"
import SidebarToggle from "./SidebarToggle"
import CollapsibleSidebar from "./CollapsableSidebar"
import dynamic from "next/dynamic"

const MapComponent = dynamic(() => import("./MapComponent"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-gray-100 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading map...</p>
      </div>
    </div>
  ),
})

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if device is mobile
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setSidebarOpen(false);
      }
    }

    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen)
  }

  return (
    <div className="w-full h-full flex flex-col bg-gray-50">
      <CollapsibleSidebar isOpen={sidebarOpen} onToggle={toggleSidebar}/>
      
      <div className="bg-white shadow-sm border-b px-6 py-4">
        <div className="flex items-center justify-between">
            <SidebarToggle isOpen={sidebarOpen} onToggle={toggleSidebar} isMobile={isMobile} />

          <div className="w-full flex flex-col items-center justify-center">
            <h1 className="text-2xl font-bold text-gray-900">Interactive Dashboard</h1>
            <p className="text-sm text-gray-600 mt-1">Visualize dynamic data over map and timeline</p>
          </div>
        </div>
      </div>

      <div className="w-full h-full p-8 flex flex-col gap-8">
        <TimelineSlider />

        <div className="w-full h-full">
          <MapComponent />
        </div>
      </div>
    </div>
  )
}