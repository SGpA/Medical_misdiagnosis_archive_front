"use client"

import { useState, useEffect } from "react"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select"
import { Search, Filter, Grid, List, SortAsc } from "lucide-react"
import { CaseGrid } from "../../components/case-grid"
import { CaseFilters } from "../../components/case-filters"

export default function CasesPage() {
  const [cases, setCases] = useState([])
  const [filteredCases, setFilteredCases] = useState([])
  const [searchQuery, setSearchQuery] = useState("")
  const [viewMode, setViewMode] = useState("grid")
  const [sortBy, setSortBy] = useState("date")
  const [isLoading, setIsLoading] = useState(true)
  const [filters, setFilters] = useState({
    specialty: "",
    severity: "",
    ageGroup: "",
    gender: "",
  })

  // Mock data
  // 사례 검색 -> 통해서 나오는 MOCK CASES
  useEffect(() => {
    const mockCases = [
      {
        id: 1,
        title: "급성 복통으로 내원한 65세 남성 환자",
        initialDiagnosis: "급성 위염",
        finalDiagnosis: "급성 심근경색",
        specialty: "내과",
        severity: "높음",
        age: 65,
        gender: "남성",
        date: "2024.03.15",
        description: "전형적이지 않은 심근경색 증상으로 인한 오진 사례",
        symptoms: ["복통", "소화불량", "구토", "TEST"],
        learningPoints: ["비전형적 심근경색 증상 인지", "심전도 해석의 중요성"],
      },
      {
        id: 2,
        title: "두통을 호소하는 45세 여성 환자",
        initialDiagnosis: "긴장성 두통",
        finalDiagnosis: "뇌동맥류",
        specialty: "신경과",
        severity: "매우 높음",
        age: 45,
        gender: "여성",
        date: "2024.03.10",
        description: "일반적인 두통으로 오인된 뇌동맥류 사례",
        symptoms: ["두통", "목 경직", "시야 장애"],
        learningPoints: ["두통의 감별진단", "신경학적 검사의 중요성"],
      },
      {
        id: 3,
        title: "호흡곤란을 호소하는 28세 여성 환자",
        initialDiagnosis: "천식 악화",
        finalDiagnosis: "폐색전증",
        specialty: "호흡기내과",
        severity: "높음",
        age: 28,
        gender: "여성",
        date: "2024.03.08",
        description: "젊은 여성에서 발생한 폐색전증 오진 사례",
        symptoms: ["호흡곤란", "흉통", "기침"],
        learningPoints: ["폐색전증 위험인자 평가", "D-dimer 검사의 활용"],
      },
    ]

    setTimeout(() => {
      setCases(mockCases)
      setFilteredCases(mockCases)
      setIsLoading(false)
    }, 1000)
  }, [])

  // Filter and search logic
  useEffect(() => {
    let filtered = cases

    // Apply search
    if (searchQuery) {
      filtered = filtered.filter(
        (case_) =>
          case_.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          case_.initialDiagnosis.toLowerCase().includes(searchQuery.toLowerCase()) ||
          case_.finalDiagnosis.toLowerCase().includes(searchQuery.toLowerCase()) ||
          case_.description.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    // Apply filters
    if (filters.specialty) {
      filtered = filtered.filter((case_) => case_.specialty === filters.specialty)
    }
    if (filters.severity) {
      filtered = filtered.filter((case_) => case_.severity === filters.severity)
    }
    if (filters.ageGroup) {
      const ageRanges = {
        child: [0, 12],
        teen: [13, 19],
        adult: [20, 64],
        elderly: [65, 120],
      }
      const [min, max] = ageRanges[filters.ageGroup] || [0, 120]
      filtered = filtered.filter((case_) => case_.age >= min && case_.age <= max)
    }
    if (filters.gender) {
      filtered = filtered.filter((case_) => case_.gender === filters.gender)
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "date":
          return new Date(b.date) - new Date(a.date)
        case "severity":
          const severityOrder = { "매우 높음": 4, 높음: 3, 보통: 2, 낮음: 1 }
          return severityOrder[b.severity] - severityOrder[a.severity]
        case "age":
          return b.age - a.age
        default:
          return 0
      }
    })

    setFilteredCases(filtered)
  }, [cases, searchQuery, filters, sortBy])

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters)
  }

  const clearFilters = () => {
    setFilters({
      specialty: "",
      severity: "",
      ageGroup: "",
      gender: "",
    })
    setSearchQuery("")
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">의료오진사례</h1>
          <p className="text-muted-foreground mb-6">체계적으로 분류된 의료오진사례들을 탐색하고 학습하세요</p>

          {/* Search and Controls */}
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="사례 제목, 진단명, 증상으로 검색..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex gap-2">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[140px]">
                  <SortAsc className="mr-2 h-4 w-4" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">최신순</SelectItem>
                  <SelectItem value="severity">심각도순</SelectItem>
                  <SelectItem value="age">연령순</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex border rounded-md">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <CaseFilters filters={filters} onFilterChange={handleFilterChange} onClearFilters={clearFilters} />
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Results Summary */}
            <div className="flex justify-between items-center mb-6">
              <p className="text-sm text-muted-foreground">총 {filteredCases.length}건의 사례</p>
              {(searchQuery || Object.values(filters).some((f) => f)) && (
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  <Filter className="mr-2 h-4 w-4" />
                  필터 초기화
                </Button>
              )}
            </div>

            {/* Cases Grid/List */}
            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">사례를 불러오는 중...</p>
              </div>
            ) : filteredCases.length > 0 ? (
              <CaseGrid cases={filteredCases} viewMode={viewMode} />
            ) : (
              <div className="text-center py-12">
                <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">검색 결과가 없습니다</h3>
                <p className="text-muted-foreground mb-4">검색어나 필터 조건을 변경해보세요</p>
                <Button variant="outline" onClick={clearFilters}>
                  필터 초기화
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
