"use client"

import { useState, useEffect } from "react"
import { useSelector, useDispatch } from "react-redux"
import type { RootState, AppDispatch } from "@/store"
import { updateDataSourceField, updateColorRules } from "@/store/slices/dataSlice"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Trash2, Plus, X } from "lucide-react"

interface CollapsibleSidebarProps {
  isOpen: boolean
  onToggle: () => void
}

export default function CollapsibleSidebar({ isOpen, onToggle }: CollapsibleSidebarProps) {
  const dispatch = useDispatch<AppDispatch>()
  const { dataSources, selectedDataSource, loading } = useSelector((state: RootState) => state.data)
  const { polygons } = useSelector((state: RootState) => state.map)
  const [isMobile, setIsMobile] = useState(false)

  const currentDataSource = dataSources.find((ds) => ds.id === selectedDataSource)

  // Check if device is mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }

    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  const handleFieldChange = (field: string) => {
    if (currentDataSource) {
      dispatch(updateDataSourceField({ id: currentDataSource.id, field }))
    }
  }

  const handleColorRuleChange = (index: number, key: string, value: any) => {
    if (currentDataSource) {
      const newRules = [...currentDataSource.colorRules]
      newRules[index] = { ...newRules[index], [key]: value }
      dispatch(updateColorRules({ id: currentDataSource.id, rules: newRules }))
    }
  }

  const addColorRule = () => {
    if (currentDataSource) {
      const newRules = [...currentDataSource.colorRules, { operator: "<" as const, value: 0, color: "#3b82f6" }]
      dispatch(updateColorRules({ id: currentDataSource.id, rules: newRules }))
    }
  }

  const removeColorRule = (index: number) => {
    if (currentDataSource) {
      const newRules = currentDataSource.colorRules.filter((_, i) => i !== index)
      dispatch(updateColorRules({ id: currentDataSource.id, rules: newRules }))
    }
  }

  const sidebarContent = (
    <div className="p-4 z-50 space-y-4 h-full overflow-y-auto">
      {/* Header with close button for mobile */}
      {isMobile && (
        <div className="flex items-center justify-between pb-2 border-b">
          <h2 className="text-lg font-semibold">Dashboard Controls</h2>
          <Button onClick={onToggle} variant="ghost" size="sm">
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}

      <Card>
        <CardHeader className="px-3">
          <CardTitle className="text-lg">Data Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 px-3">
          <div>
            <Label htmlFor="field-select">Data Field</Label>
            <Select value={currentDataSource?.selectedField} onValueChange={handleFieldChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select field" />
              </SelectTrigger>
              <SelectContent>
                {currentDataSource?.fields.map((field) => (
                  <SelectItem key={field} value={field}>
                    {field.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Color Rules</Label>
              <Button onClick={addColorRule} size="sm" variant="outline">
                <Plus className="w-4 h-4 mr-1" />
                Add Rule
              </Button>
            </div>

            <div className="space-y-3">
              {currentDataSource?.colorRules.map((rule, index) => (
                <div key={index} className="flex justify-between p-2 border rounded">
                  <div className="flex items-center justify-between space-x-2">
                    <Select
                      value={rule.operator}
                      onValueChange={(value) => handleColorRuleChange(index, "operator", value)}
                    >
                      <SelectTrigger className="w-16">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="<">{"<"}</SelectItem>
                        <SelectItem value="<=">{"<="}</SelectItem>
                        <SelectItem value="=">=</SelectItem>
                        <SelectItem value=">=">{">="}</SelectItem>
                        <SelectItem value=">">{">"}</SelectItem>
                      </SelectContent>
                    </Select>

                    <Input
                      type="number"
                      value={rule.value}
                      onChange={(e) => handleColorRuleChange(index, "value", Number.parseFloat(e.target.value))}
                      className="w-16"
                    />

                  </div>

                  <div className="flex items-center justify-between space-x-2">
                    <input
                      type="color"
                      value={rule.color}
                      onChange={(e) => handleColorRuleChange(index, "color", e.target.value)}
                      className="w-8 h-8 rounded border cursor-pointer"
                    />

                    <Button
                      onClick={() => removeColorRule(index)}
                      size="sm"
                      variant="ghost"
                      className="p-1 hover:bg-red-100"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Polygons ({polygons.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {polygons.length === 0 ? (
            <p className="text-sm text-gray-500">No polygons created yet</p>
          ) : (
            <div className="space-y-2">
              {polygons.map((polygon) => (
                <div key={polygon.id} className="p-2 border rounded">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 rounded-full border" style={{ backgroundColor: polygon.color }} />
                      <span className="text-sm font-medium">{polygon.name}</span>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Points: {polygon.points.length} | Center: {polygon.centroid[0].toFixed(3)},{" "}
                    {polygon.centroid[1].toFixed(3)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {loading && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <span className="text-sm">Loading weather data...</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black bg-opacity-50 z-40" onClick={onToggle} />}
      <div
        className={`fixed top-0 left-0 h-full w-80 bg-white shadow-xl transform transition-transform duration-300 ease-in-out z-50 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </div>
    </>
  )
}
