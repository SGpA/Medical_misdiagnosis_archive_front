"use client"

import { Button } from "./ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import { Badge } from "./ui/badge"
import { X, Filter } from "lucide-react"
// import { SearchFilters } from "@/lib/types"
import { useState } from "react"

// interface CaseFiltersProps {
//   filters: SearchFilters
//   onFiltersChange: (filters: SearchFilters) => void
// }

const specialties = [
  "내과",
  "외과",
  "소아과",
  "산부인과",
  "정형외과",
  "신경과",
  "정신건강의학과",
  "피부과",
  "안과",
  "이비인후과",
  "영상의학과",
  "병리과",
  "응급의학과",
  "가정의학과",
]

const severityOptions = [
  { value: "low", label: "낮음" },
  { value: "medium", label: "보통" },
  { value: "high", label: "높음" },
  { value: "critical", label: "심각" },
]

const ageGroups = ["20세 미만", "20-30세", "30-40세", "40-50세", "50-60세", "60-70세", "70세 이상"]

const genderOptions = [
  { value: "male", label: "남성" },
  { value: "female", label: "여성" },
]

export function CaseFilters({ filters, onFiltersChange }) {
  const [showFilters, setShowFilters] = useState(false)

  const updateFilter = (key, value) => {
    onFiltersChange({
      ...filters,
      [key]: value,
    })
  }

  const clearFilters = () => {
    onFiltersChange({})
  }

  const activeFiltersCount = Object.values(filters).filter(Boolean).length

  return (
    <div className="space-y-4">
      {/* Filter Toggle */}
      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="gap-2">
          <Filter className="h-4 w-4" />
          필터 {activeFiltersCount > 0 && `(${activeFiltersCount})`}
        </Button>
        {activeFiltersCount > 0 && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            전체 초기화
          </Button>
        )}
      </div>

      {/* Active Filters */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap gap-2">
          {filters.specialty && (
            <Badge variant="secondary" className="gap-1">
              전문분야: {filters.specialty}
              <X className="h-3 w-3 cursor-pointer" onClick={() => updateFilter("specialty", undefined)} />
            </Badge>
          )}
          {filters.severity && (
            <Badge variant="secondary" className="gap-1">
              심각도: {severityOptions.find((s) => s.value === filters.severity)?.label}
              <X className="h-3 w-3 cursor-pointer" onClick={() => updateFilter("severity", undefined)} />
            </Badge>
          )}
          {filters.ageGroup && (
            <Badge variant="secondary" className="gap-1">
              연령대: {filters.ageGroup}
              <X className="h-3 w-3 cursor-pointer" onClick={() => updateFilter("ageGroup", undefined)} />
            </Badge>
          )}
          {filters.gender && (
            <Badge variant="secondary" className="gap-1">
              성별: {genderOptions.find((g) => g.value === filters.gender)?.label}
              <X className="h-3 w-3 cursor-pointer" onClick={() => updateFilter("gender", undefined)} />
            </Badge>
          )}
        </div>
      )}

      {/* Filter Controls */}
      {showFilters && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 border rounded-lg bg-muted/50">
          <div>
            <label className="text-sm font-medium mb-2 block">전문분야</label>
            <Select
              value={filters.specialty || "all"}
              onValueChange={(value) => updateFilter("specialty", value === "all" ? undefined : value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="전체" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체</SelectItem>
                {specialties.map((specialty) => (
                  <SelectItem key={specialty} value={specialty}>
                    {specialty}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">심각도</label>
            <Select
              value={filters.severity || "all"}
              onValueChange={(value) => updateFilter("severity", value === "all" ? undefined : value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="전체" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체</SelectItem>
                {severityOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">연령대</label>
            <Select
              value={filters.ageGroup || "all"}
              onValueChange={(value) => updateFilter("ageGroup", value === "all" ? undefined : value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="전체" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체</SelectItem>
                {ageGroups.map((ageGroup) => (
                  <SelectItem key={ageGroup} value={ageGroup}>
                    {ageGroup}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">성별</label>
            <Select
              value={filters.gender || "all"}
              onValueChange={(value) => updateFilter("gender", value === "all" ? undefined : value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="전체" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체</SelectItem>
                {genderOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}
    </div>
  )
}
