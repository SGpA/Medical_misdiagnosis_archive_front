"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation";
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select"
import { Search, Filter, Grid, List, SortAsc, ChevronLeft, ChevronRight } from "lucide-react" //  페이지네이션 아이콘
import { CaseGrid } from "../../components/case-grid"
import { CaseFilters } from "../../components/case-filters"
import apiClient from "../../lib/api"
import { useUser } from "../../context/usercontext"

export default function CasesPage() {
  const searchParams = useSearchParams()
  const initialQuery = searchParams.get("q") || ""

  // 서버 페이지네이션용 State
  const [casePage, setCasePage] = useState(null)
  const [currentPage, setCurrentPage] = useState(0) // 현재 페이지 (0부터 시작)

  // searchQuery의 초기값으로 initialQuery 사용
  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [viewMode, setViewMode] = useState("grid")
  const [sortBy, setSortBy] = useState("date")
  const [isLoading, setIsLoading] = useState(true)
  const [filters, setFilters] = useState({
    specialty: "",
    severity: "",
    ageGroup: "",
    gender: "",
  })

  // 유저 정보
  const { user, setUser } = useUser();

  // 모든 상태 변경을 감지하여 API를 호출하는 단일 useEffect
  useEffect(() => {
    // ✅ [수정] 검색 API 중복 호출 문제 - search/page.jsx 와 동일하게 이전 요청 취소 추가
    //    이 페이지는 검색어를 한 글자 입력할 때마다 요청하므로, 늦게 도착한 이전 응답이 최신 결과를 덮어쓸 수 있었음.
    const controller = new AbortController();
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const size = 20; // 한 페이지에 20개

        const result = await apiClient.getAllCases({
          page: currentPage,
          size: size,
          query: searchQuery.trim(),
          sort: sortBy,
          ...filters   // specialty, severity, ageGroup, gender
        }, { signal: controller.signal }); // ✅ [수정] 취소 신호 전달
        console.log("API 응답 (result):", result);

        setCasePage(result);
      } catch (error) {
        if (error?.name === "AbortError") return; // ✅ [수정] 취소된 요청은 무시
        console.error("사례 데이터를 가져오는 데 실패했습니다:", error);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false); // ✅ [수정]
      }
    };

    fetchData(); // 함수 실행
    return () => controller.abort(); // ✅ [수정] 정리: 진행 중인 이전 요청 취소
  }, [currentPage, searchQuery, filters, sortBy]); // 모든 조건이 바뀔 때마다 재호출


  // 모든 핸들러가 페이지를 0으로 리셋하도록 변경

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setCurrentPage(0); // 필터 변경 시 0페이지부터 다시 검색
  }

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(0); // 검색어 변경 시 0페이지부터
  }

  const handleSortChange = (newSortBy) => {
    setSortBy(newSortBy);
    setCurrentPage(0); // 정렬 변경 시 0페이지부터
  }

  const clearFilters = () => {
    setFilters({
      specialty: "",
      severity: "",
      ageGroup: "",
      gender: "",
    })
    setSearchQuery("")
    setSortBy("date") // 정렬도 초기화
    setCurrentPage(0) // 0페이지로
  }

  // 페이지 변경 핸들러
  const handlePageChange = (newPage) => {
    // 0 미만, 혹은 전체 페이지 수보다 크면 무시
    if (casePage && newPage >= 0 && newPage < casePage.totalPages) {
      setCurrentPage(newPage);
      window.scrollTo(0, 0); // (선택) 페이지 변경 시 상단으로 스크롤
    }
  }


  return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header (동일) ... */}

          {/* Search and Controls */}
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                  placeholder="사례 제목, 진단명, 증상으로 검색..."
                  value={searchQuery}
                  onChange={handleSearchChange} // 수정된 핸들러 연결
                  className="pl-10"
              />
            </div>

            <div className="flex gap-2">
              {/* onValueChange에 수정된 핸들러 연결 */}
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
              {/* ... (ViewMode 버튼) ... */}
            </div>
          </div>
          {/* ... (Grid/List 버튼) ... */}

          <div className="grid lg:grid-cols-4 gap-8">
            {/* Filters Sidebar (동일) */}
            <div className="lg:col-span-1">
              <CaseFilters filters={filters} onFilterChange={handleFilterChange} onClearFilters={clearFilters} />
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              {/* Results Summary */}
              <div className="flex justify-between items-center mb-6">
                {/* casePage.totalElements 사용 (null 체크 필수) */}
                <p className="text-sm text-muted-foreground">
                  총 {casePage ? casePage.totalElements : 0}건의 사례
                </p>
                {/* ... (필터 초기화 버튼) ... */}
              </div>

              {/* Cases Grid/List */}
              {isLoading ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">사례를 불러오는 중...</p>
                  </div>
              ) : casePage && casePage.content && casePage.content.length > 0 ? (
                  <CaseGrid cases={casePage.content} viewMode={viewMode} user={user}/> // 유저 정보도 넘김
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

              {/* 페이지네이션 UI (슬라이딩 윈도우 적용) */}
              {casePage && casePage.totalPages > 1 && (
                  <nav className="mt-8 flex justify-center">
                    <ul className="flex items-center gap-2">
                      {/* '이전' 버튼 (<) */}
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

                      {/* 숫자 버튼 로직 */}
                      {(() => {
                        // 1. 필요한 변수 정의
                        const currentPage = casePage.number; // 현재 페이지 (0-indexed)
                        const totalPages = casePage.totalPages;
                        const maxButtonsToShow = 5; // 한 번에 보여줄 최대 버튼 수 (홀수 권장)
                        const halfWindow = Math.floor(maxButtonsToShow / 2);

                        // 2. 윈도우의 시작(startPage)과 끝(endPage) 계산
                        let startPage = Math.max(0, currentPage - halfWindow);
                        let endPage = Math.min(totalPages - 1, startPage + maxButtonsToShow - 1);

                        // 3. 끝 보정: endPage가 totalPages에 닿으면 startPage를 다시 계산
                        startPage = Math.max(0, endPage - maxButtonsToShow + 1);

                        // 4. 페이지 숫자 배열 생성
                        const pageNumbers = [];
                        for (let i = startPage; i <= endPage; i++) {
                          pageNumbers.push(i);
                        }

                        // (선택) '...' 버튼 로직 (첫/마지막 페이지로 점프)
                        // '...' (시작)
                        if (startPage > 0) {
                          if (startPage > 1) { // 1페이지와 2칸 이상 차이날 때
                            pageNumbers.unshift(-1); // -1을 '...' 식별자로 사용
                          }
                          pageNumbers.unshift(0); // '1' 버튼 추가
                        }

                        // '...' (끝)
                        if (endPage < totalPages - 1) {
                          if (endPage < totalPages - 2) { // 마지막 페이지와 2칸 이상 차이날 때
                            pageNumbers.push(-2); // -2를 '...' 식별자로 사용
                          }
                          pageNumbers.push(totalPages - 1); // 마지막 페이지 버튼 추가
                        }

                        // 5. 버튼 렌더링
                        return pageNumbers.map((pageNumber, index) => (
                            <li key={`${pageNumber}-${index}`}>
                              {pageNumber === -1 || pageNumber === -2 ? (
                                  // '...' 버튼
                                  <span className="flex h-9 w-9 items-center justify-center">...</span>
                              ) : (
                                  // 실제 페이지 버튼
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
                      {/* === 숫자 버튼 로직 끝 === */}

                      {/* '다음' 버튼 (>) */}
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

            </div>
          </div>
        </div>
      </div>
  )
}