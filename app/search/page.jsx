"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card"
// import { Badge } from "/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select"
// import { Checkbox } from "../../components/ui/checkbox"
import { Label } from "../../components/ui/label"
import { Search, Filter, Clock, TrendingUp, ChevronLeft, ChevronRight, SortAsc } from "lucide-react"
import { CaseGrid } from "../../components/case-grid"
import { SearchSuggestions } from "../../components/search-suggestions"
import apiClient from "../../lib/api"
import { useUser } from "../../context/usercontext"

export default function SearchPage() {
    const searchParams = useSearchParams()
    const initialQuery = searchParams.get("q") || ""
    const [casePage, setCasePage] = useState(null)    // API 응답 (페이지 객체)
    const [currentPage, setCurrentPage] = useState(0) // 현재 페이지 (0-indexed)

    const [inputValue, setInputValue] = useState(initialQuery)
    const [searchQuery, setSearchQuery] = useState(initialQuery)

    const [sortBy, setSortBy] = useState("date")     // 정렬 기준
    const [isLoading, setIsLoading] = useState(true) // 첫 로드 시 true
    const [filters, setFilters] = useState({
        tagFilters: [],
    });
    const [availableTags, setAvailableTags] = useState([]); // DB 에 있는 태그 목록
    const [isTagsLoading, setIsTagsLoading] = useState(true);

    const [searchHistory, setSearchHistory] = useState([]) // 검색 기록
    const { user } = useUser() // 로그인 유저 정보

    useEffect(() => {
        // 정리할 때 요청 취소 (개발 모드에서 요청이 두 번 나가던 문제)
        const controller = new AbortController();
        const loadTags = async () => {
            setIsTagsLoading(true);
            try {
                const tags = await apiClient.getAllUniqueTags({ signal: controller.signal });
                setAvailableTags(tags || []);
            } catch (error) {
                if (error?.name === "AbortError") return; // 취소된 요청은 무시
                console.error("고유 태그 로딩 실패:", error);
                setAvailableTags([]);
            } finally {
                if (!controller.signal.aborted) setIsTagsLoading(false);
            }
        };
        loadTags();
        return () => controller.abort();
    }, []);

    useEffect(() => {
        // 조건 바뀌면 이전 요청 취소 (늦게 온 응답이 최신 결과를 덮어쓰던 문제)
        const controller = new AbortController();
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const size = 20;
                const result = await apiClient.getAllCases({
                    page: currentPage,
                    size: size,
                    query: searchQuery.trim(), // 확정된 검색어
                    sort: sortBy,
                    ...filters
                }, { signal: controller.signal });

                // console.log("API 응답 (result):", result);
                setCasePage(result);

            } catch (error) {
                if (error?.name === "AbortError") return; // 취소된 요청은 무시
                console.error("사례 데이터를 가져오는 데 실패했습니다:", error);
            } finally {
                // 취소된 요청이면 로딩 유지 (최신 요청이 아직 진행 중)
                if (!controller.signal.aborted) setIsLoading(false);
            }
        };

        fetchData(); // 함수 실행
        return () => controller.abort(); // 이전 요청 취소
    }, [currentPage, searchQuery, filters, sortBy]);

    const handleSearch = () => {
        const trimmed = inputValue.trim();
        if (!trimmed) return;

        setSearchQuery(trimmed);
        setCurrentPage(0);

        setSearchHistory(prev => {
            const updated = [trimmed, ...prev.filter(q => q !== trimmed)].slice(0, 5);
            localStorage.setItem("searchHistory", JSON.stringify(updated));

            searchHistory.forEach((item, index) => {
                console.log(index, `"${item}"`);
            });

            return updated;
        });
    }

    const handleFilterChange = (key, value) => {
        setFilters((prev) => ({...prev, [key]: value}))
        setCurrentPage(0);
    }

    const handleSortChange = (newSortBy) => {
        setSortBy(newSortBy);
        setCurrentPage(0);
    }

    const clearFilters = () => {
        setFilters({
            specialty: "", severity: "", ageGroup: "", gender: "", dateRange: "",
        })
        setInputValue("") // 입력창 비우기
        setSearchQuery("") // 검색어 비우기
        setSortBy("date")
        setCurrentPage(0)
    }

    const handlePageChange = (newPage) => {
        if (casePage && newPage >= 0 && newPage < casePage.totalPages) {
            setCurrentPage(newPage);
            window.scrollTo(0, 0);
        }
    }

    useEffect(() => {
        const saved = localStorage.getItem("searchHistory")
        if (saved) {
            setSearchHistory(JSON.parse(saved))
            console.log("searchHistory: ", searchHistory)
        }
    }, [])


    // // 사례 안나오는거 체크용
    // console.log("Rendering Check:", {
    //     isLoading,
    //     casePageExists: !!casePage,
    //     contentExists: !!(casePage && casePage.content),
    //     contentLength: (casePage && casePage.content) ? casePage.content.length : 'N/A'
    // });


    return (
        <div className="container mx-auto px-4 py-8">
            <div className="w-full mx-auto">

                {/* Search Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold mb-4">사례 탐색</h1>
                    <p className="text-muted-foreground mb-6">검색을 통해 원하는 오진 사례를 찾아보세요</p>
                </div>

                {/* Main Search Bar */}
                <div className="flex gap-4 mb-6">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground"/>
                        <Input
                            placeholder="검색어를 입력하세요... (예시 : misdiagnosis)"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                            className="pl-10 h-12"
                        />
                    </div>
                    <Button onClick={handleSearch} size="lg" disabled={isLoading}>
                        <Search className="mr-2 h-4 w-4"/>
                        {isLoading ? "검색 중..." : "검색"}
                    </Button>
                </div>

                <div className="grid lg:grid-cols-4 gap-8">
                    {/* Filters Sidebar */}
                    <div className="lg:col-span-1">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Filter className="h-5 w-5"/>
                                    검색 필터
                                </CardTitle>

                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Specialty Filter */}
                                <div>
                                    <div>
                                        <Label className="text-sm font-medium mb-3 block">관련 키워드 (다중 선택)</Label>
                                        <div className="space-y-2 p-3 border rounded-md max-h-48 overflow-y-auto">

                                            {isTagsLoading ? (
                                                <p className="text-muted-foreground text-xs text-center">태그 목록 로드 중...</p>
                                            ) : availableTags.length > 0 ? (
                                                availableTags.map((tag) => (
                                                    <div key={tag} className="flex items-center space-x-2">
                                                        <input
                                                            type="checkbox"
                                                            id={`tag-${tag}`}
                                                            className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                                            checked={filters.tagFilters?.includes(tag)}
                                                            onChange={(e) => {
                                                                // tagFilters 가 없을 수도 있어서 빈 배열로
                                                                const currentTags = filters.tagFilters ?? [];

                                                                handleFilterChange('tagFilters', e.target.checked
                                                                    ? [...currentTags, tag]
                                                                    : currentTags.filter(t => t !== tag)
                                                                );
                                                            }}
                                                        />
                                                        <Label htmlFor={`tag-${tag}`} className="text-sm cursor-pointer">{tag}</Label>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-muted-foreground text-xs text-center">사용 가능한 태그가 없습니다.</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <Button variant="ghost" size="sm" onClick={clearFilters}>
                                    필터 초기화
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Search History (원래 UI) */}
                        {searchHistory.length >= 0 && (
                            <Card className="mt-6">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Clock className="h-5 w-5"/>
                                        최근 검색
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {searchHistory.length > 0 ? (
                                        // 1. 검색 기록이 있을 때: 기존 버튼 목록 렌더링
                                        <div className="space-y-2">
                                            {searchHistory.slice(0, 5).map((query, index) => (
                                                <Button
                                                    key={index}
                                                    variant="ghost"
                                                    size="sm"
                                                    className="w-full justify-start text-left"
                                                    onClick={() => {
                                                        setInputValue(query);
                                                        setSearchQuery(query);
                                                        setCurrentPage(0);
                                                    }}
                                                >
                                                    {query}
                                                </Button>
                                            ))}
                                        </div>
                                    ) : (
                                        // 2. 검색 기록이 없을 때: "없음" 메시지 표시
                                        <p className="text-sm text-muted-foreground text-center py-4">
                                            최근 검색 기록이 없습니다.
                                        </p>
                                    )}
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Main Content */}
                    <div className="lg:col-span-3">
                        <Tabs defaultValue="results" className="w-full">
                            <TabsList className="grid w-full grid-cols-1">
                                <TabsTrigger value="results">검색 결과</TabsTrigger>
                                {/*<TabsTrigger value="suggestions">검색 도움말</TabsTrigger>*/}
                                {/*<TabsTrigger value="trending">인기 검색어</TabsTrigger>*/}
                            </TabsList>

                            {/* 1. "검색 결과" 탭 */}
                            <TabsContent value="results" className="mt-6">

                                {/* 정렬 */}
                                <div className="flex justify-between items-center mb-6">
                                    <p className="text-sm text-muted-foreground">
                                        총 {casePage ? casePage.totalElements : 0}건의 사례
                                    </p>
                                    <Select value={sortBy} onValueChange={handleSortChange}>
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
                                </div>

                                {/* 로딩 / 결과 / 결과 없음 */}
                                {isLoading ? (
                                    <div className="text-center py-12">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                                        <p className="text-muted-foreground">사례를 불러오는 중...</p>
                                    </div>
                                ) : casePage && casePage.content && casePage.content.length > 0 ? (
                                    <CaseGrid cases={casePage.content} user={user}/>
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

                                {/* 페이지네이션 */}
                                {casePage && casePage.totalPages > 1 && (
                                    <nav className="mt-8 flex justify-center">
                                        <ul className="flex items-center gap-2">
                                            <li>
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    onClick={() => handlePageChange(casePage.number - 1)}
                                                    disabled={casePage.first}
                                                >
                                                    <ChevronLeft className="h-4 w-4" />
                                                </Button>
                                            </li>
                                            {/* 숫자 버튼 (슬라이딩 윈도우) */}
                                            {(() => {
                                                const currentPage = casePage.number;
                                                const totalPages = casePage.totalPages;
                                                const maxButtonsToShow = 5;
                                                const halfWindow = Math.floor(maxButtonsToShow / 2);
                                                let startPage = Math.max(0, currentPage - halfWindow);
                                                let endPage = Math.min(totalPages - 1, startPage + maxButtonsToShow - 1);
                                                startPage = Math.max(0, endPage - maxButtonsToShow + 1);
                                                const pageNumbers = [];
                                                for (let i = startPage; i <= endPage; i++) pageNumbers.push(i);
                                                if (startPage > 0) {
                                                    if (startPage > 1) pageNumbers.unshift(-1);
                                                    pageNumbers.unshift(0);
                                                }
                                                if (endPage < totalPages - 1) {
                                                    if (endPage < totalPages - 2) pageNumbers.push(-2);
                                                    pageNumbers.push(totalPages - 1);
                                                }
                                                return pageNumbers.map((pageNumber, index) => (
                                                    <li key={`${pageNumber}-${index}`}>
                                                        {pageNumber < 0 ? (
                                                            <span className="flex h-9 w-9 items-center justify-center">...</span>
                                                        ) : (
                                                            <Button
                                                                variant={pageNumber === currentPage ? "default" : "outline"}
                                                                size="icon"
                                                                onClick={() => handlePageChange(pageNumber)}
                                                                disabled={pageNumber === currentPage}
                                                            >
                                                                {pageNumber + 1}
                                                            </Button>
                                                        )}
                                                    </li>
                                                ));
                                            })()}
                                            <li>
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    onClick={() => handlePageChange(casePage.number + 1)}
                                                    disabled={casePage.last}
                                                >
                                                    <ChevronRight className="h-4 w-4" />
                                                </Button>
                                            </li>
                                        </ul>
                                    </nav>
                                )}
                            </TabsContent>

                            {/*/!* 2. "검색 도움말" 탭 (원래 UI) *!/*/}
                            {/*<TabsContent value="suggestions" className="mt-6">*/}
                            {/*    <SearchSuggestions/>*/}
                            {/*</TabsContent>*/}

                            {/* 3. "인기 검색어" 탭 (원래 UI) */}
                            <TabsContent value="trending" className="mt-6">
                                <Card>
                                    {/* ... (인기 검색어 UI는 동일) ... */}
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </div>
        </div>
    )
}