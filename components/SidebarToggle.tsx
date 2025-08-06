"use client"

import { Button } from "@/components/ui/button"
import { Menu, ChevronLeft, ChevronRight } from "lucide-react"

interface SidebarToggleProps {
  isOpen: boolean
  onToggle: () => void
  isMobile?: boolean
}

export default function SidebarToggle({ isOpen, onToggle, isMobile = false }: SidebarToggleProps) {
  if (isMobile) {
    return (
      <Button onClick={onToggle} variant="outline" size="sm" className="md:hidden bg-transparent">
        <Menu className="w-4 h-4" />
        <span className="ml-2">Controls</span>
      </Button>
    )
  }

  return (
    <Button onClick={onToggle} variant="outline" size="sm" className="hidden md:flex items-center bg-transparent">
      {isOpen ? (
        <>
          <ChevronLeft className="w-4 h-4" />
          <span className="ml-1">Hide</span>
        </>
      ) : (
        <>
          <ChevronRight className="w-4 h-4" />
          <span className="ml-1">Show Controls</span>
        </>
      )}
    </Button>
  )
}
