"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card"
import { Badge } from "/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select"
import { Checkbox } from "../../components/ui/checkbox"
import { Label } from "../../components/ui/label"
import { Search, Filter, Clock, TrendingUp } from "lucide-react"
import { CaseGrid } from "../../components/case-grid"
import { SearchSuggestions } from "../../components/search-suggestions"
import apiClient from "../../lib/api"

export default function SearchPage() {
    const searchParams = useSearchParams()
    const initialQuery = searchParams.get("q") || ""

    const [searchQuery, setSearchQuery] = useState(initialQuery)
    const [filters, setFilters] = useState({
        specialty: "",
        severity: "",
        ageGroup: "",
        gender: "",
        dateRange: "",
    })
    const [searchHistory, setSearchHistory] = useState([])
    const [isLoading, setIsLoading] = useState(false)
    const [results, setResults] = useState([])
    const [cases, setCases] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    // const [isLoading, setIsLoading] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    useEffect(() => {
        if (initialQuery) {
            handleSearch()
        }
    }, [initialQuery])

    const handleSearch = async () => {
        if (!searchQuery.trim()) return

        setIsLoading(true)

        // Add to search history
        const newHistory = [searchQuery, ...searchHistory.filter((h) => h !== searchQuery)].slice(0, 10)
        setSearchHistory(newHistory)
        localStorage.setItem("searchHistory", JSON.stringify(newHistory))

        // HEADER 검색창 통해 나오는 페이지
        // Simulate API call
        try {
            const res = await apiClient.getSearchCases()
            const data = await res.json()
            setResults(data.cases) // 여기에 DB에서 가져온 결과를 넣음
        } catch (err) {
            console.error(err)
        } finally {
            setIsLoading(false)
        }
    }

    // Load search history on mount
    useEffect(() => {
        const saved = localStorage.getItem("searchHistory")
        if (saved) {
            setSearchHistory(JSON.parse(saved))
        }
    }, [])

    const handleFilterChange = (key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value }))
    }

    const clearFilters = () => {
        setFilters({
            specialty: "",
            severity: "",
            ageGroup: "",
            gender: "",
            dateRange: "",
        })
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="max-w-6xl mx-auto">
                {/* Search Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold mb-4">고급 검색</h1>
                    <p className="text-muted-foreground mb-6">상세한 조건으로 원하는 의료오진사례를 찾아보세요</p>

                    {/* Main Search Bar */}
                    <div className="flex gap-4 mb-6">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="증상, 진단명, 키워드로 검색..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                                className="pl-10 h-12"
                            />
                        </div>
                        <Button onClick={handleSearch} size="lg" disabled={isLoading}>
                            <Search className="mr-2 h-4 w-4" />
                            {isLoading ? "검색 중..." : "검색"}
                        </Button>
                    </div>
                </div>

                <div className="grid lg:grid-cols-4 gap-8">
                    {/* Filters Sidebar */}
                    <div className="lg:col-span-1">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Filter className="h-5 w-5" />
                                    검색 필터
                                </CardTitle>
                                <Button variant="ghost" size="sm" onClick={clearFilters}>
                                    필터 초기화
                                </Button>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Specialty Filter */}
                                <div>
                                    <Label className="text-sm font-medium mb-3 block">전문분야</Label>
                                    <Select value={filters.specialty} onValueChange={(value) => handleFilterChange("specialty", value)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="전문분야 선택" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="internal">내과</SelectItem>
                                            <SelectItem value="surgery">외과</SelectItem>
                                            <SelectItem value="pediatrics">소아과</SelectItem>
                                            <SelectItem value="neurology">신경과</SelectItem>
                                            <SelectItem value="cardiology">심장내과</SelectItem>
                                            <SelectItem value="emergency">응급의학과</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Severity Filter */}
                                <div>
                                    <Label className="text-sm font-medium mb-3 block">심각도</Label>
                                    <Select value={filters.severity} onValueChange={(value) => handleFilterChange("severity", value)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="심각도 선택" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="low">낮음</SelectItem>
                                            <SelectItem value="medium">보통</SelectItem>
                                            <SelectItem value="high">높음</SelectItem>
                                            <SelectItem value="critical">매우 높음</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Age Group Filter */}
                                <div>
                                    <Label className="text-sm font-medium mb-3 block">연령대</Label>
                                    <Select value={filters.ageGroup} onValueChange={(value) => handleFilterChange("ageGroup", value)}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="연령대 선택" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="child">소아 (0-12세)</SelectItem>
                                            <SelectItem value="teen">청소년 (13-19세)</SelectItem>
                                            <SelectItem value="adult">성인 (20-64세)</SelectItem>
                                            <SelectItem value="elderly">고령 (65세 이상)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Gender Filter */}
                                <div>
                                    <Label className="text-sm font-medium mb-3 block">성별</Label>
                                    <div className="space-y-2">
                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                id="male"
                                                checked={filters.gender === "male"}
                                                onCheckedChange={(checked) => handleFilterChange("gender", checked ? "male" : "")}
                                            />
                                            <Label htmlFor="male">남성</Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                id="female"
                                                checked={filters.gender === "female"}
                                                onCheckedChange={(checked) => handleFilterChange("gender", checked ? "female" : "")}
                                            />
                                            <Label htmlFor="female">여성</Label>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Search History */}
                        {searchHistory.length > 0 && (
                            <Card className="mt-6">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Clock className="h-5 w-5" />
                                        최근 검색
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {searchHistory.slice(0, 5).map((query, index) => (
                                            <Button
                                                key={index}
                                                variant="ghost"
                                                size="sm"
                                                className="w-full justify-start text-left"
                                                onClick={() => setSearchQuery(query)}
                                            >
                                                {query}
                                            </Button>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Main Content */}
                    <div className="lg:col-span-3">
                        <Tabs defaultValue="results" className="w-full">
                            <TabsList className="grid w-full grid-cols-3">
                                <TabsTrigger value="results">검색 결과</TabsTrigger>
                                <TabsTrigger value="suggestions">검색 도움말</TabsTrigger>
                                <TabsTrigger value="trending">인기 검색어</TabsTrigger>
                            </TabsList>

                            <TabsContent value="results" className="mt-6">
                                {searchQuery && (
                                    <div className="mb-6">
                                        <p className="text-sm text-muted-foreground">
                                            "{searchQuery}"에 대한 검색 결과 {results.length}건
                                        </p>
                                    </div>
                                )}

                                {isLoading ? (
                                    <div className="text-center py-12">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                                        <p className="text-muted-foreground">검색 중...</p>
                                    </div>
                                ) : results.length > 0 ? (
                                    <CaseGrid cases={results} />
                                ) : searchQuery ? (
                                    <div className="text-center py-12">
                                        <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                        <h3 className="text-lg font-medium mb-2">검색 결과가 없습니다</h3>
                                        <p className="text-muted-foreground mb-4">다른 키워드로 검색하거나 필터를 조정해보세요</p>
                                        <Button variant="outline" onClick={clearFilters}>
                                            필터 초기화
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="text-center py-12">
                                        <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                        <h3 className="text-lg font-medium mb-2">검색어를 입력하세요</h3>
                                        <p className="text-muted-foreground">증상, 진단명, 또는 관련 키워드로 검색할 수 있습니다</p>
                                    </div>
                                )}
                            </TabsContent>

                            <TabsContent value="suggestions" className="mt-6">
                                <SearchSuggestions />
                            </TabsContent>

                            <TabsContent value="trending" className="mt-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <TrendingUp className="h-5 w-5" />
                                            인기 검색어
                                        </CardTitle>
                                        <CardDescription>최근 7일간 가장 많이 검색된 키워드입니다</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="grid gap-4">
                                            {[
                                                { rank: 1, keyword: "급성 심근경색", count: 245 },
                                                { rank: 2, keyword: "뇌졸중", count: 198 },
                                                { rank: 3, keyword: "복통", count: 156 },
                                                { rank: 4, keyword: "두통", count: 134 },
                                                { rank: 5, keyword: "흉통", count: 112 },
                                            ].map((item) => (
                                                <div key={item.rank} className="flex items-center justify-between p-3 rounded-lg border">
                                                    <div className="flex items-center gap-3">
                                                        <Badge variant="secondary">{item.rank}</Badge>
                                                        <span className="font-medium">{item.keyword}</span>
                                                    </div>
                                                    <div className="text-sm text-muted-foreground">{item.count}회 검색</div>
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </div>
        </div>
    )
}
