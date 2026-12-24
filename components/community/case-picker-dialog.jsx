"use client"

import { useEffect, useState } from "react"
import { Check, Plus, Search } from "lucide-react"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog"
import apiClient from "../../lib/api"

// 사례 첨부 팝업 - 기존 사례 검색 API(/api/search)를 그대로 사용
export function CasePickerDialog({ open, onOpenChange, selectedIds = [], max = 3, onSelect }) {
    const [input, setInput] = useState("")
    const [query, setQuery] = useState("")
    const [results, setResults] = useState([])
    const [total, setTotal] = useState(0)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")

    const isFull = selectedIds.length >= max

    // 팝업이 열려 있을 때만 검색 (검색어가 없으면 최신 사례)
    useEffect(() => {
        if (!open) return
        const controller = new AbortController()
        const load = async () => {
            setIsLoading(true)
            setError("")
            try {
                const page = await apiClient.getAllCases(
                    { page: 0, size: 10, query: query.trim(), sort: "date" },
                    { signal: controller.signal },
                )
                setResults(page?.content ?? [])
                setTotal(page?.totalElements ?? 0)
            } catch (e) {
                if (e?.name === "AbortError") return
                setError("사례를 불러오지 못했습니다.")
                setResults([])
            } finally {
                if (!controller.signal.aborted) setIsLoading(false)
            }
        }
        load()
        return () => controller.abort()
    }, [open, query])

    const handleSearch = (e) => {
        e.preventDefault()
        setQuery(input)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>사례 첨부</DialogTitle>
                    <DialogDescription>
                        글과 함께 볼 사례를 검색해서 선택하세요. ({selectedIds.length}/{max}개 선택됨)
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSearch} className="flex gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="질병명, 제목, 저자로 검색 (예: stroke)"
                            className="pl-9"
                            autoFocus
                        />
                    </div>
                    <Button type="submit" disabled={isLoading}>검색</Button>
                </form>

                <p className="text-xs text-muted-foreground">
                    {query.trim() ? `"${query.trim()}" 검색 결과 ${total}건` : "최근 등록된 사례"}
                    {total > results.length && ` 중 ${results.length}건 표시 · 더 구체적으로 검색해 보세요`}
                </p>

                <div className="flex-1 overflow-y-auto -mx-1 px-1 space-y-2 min-h-[12rem]">
                    {isLoading ? (
                        <p className="text-sm text-muted-foreground text-center py-10">불러오는 중...</p>
                    ) : error ? (
                        <p className="text-sm text-destructive text-center py-10">{error}</p>
                    ) : results.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-10">검색 결과가 없습니다.</p>
                    ) : (
                        results.map((c) => {
                            const selected = selectedIds.includes(c.id)
                            return (
                                <div key={c.id} className="flex items-start gap-3 rounded-lg border p-3">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium leading-snug line-clamp-2">{c.title || "제목 없음"}</p>
                                        <p className="text-xs text-muted-foreground mt-1 truncate">
                                            {c.pubDate || "날짜 미상"} · {c.authors || "작성자 미상"}
                                        </p>
                                    </div>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant={selected ? "secondary" : "outline"}
                                        disabled={selected || isFull}
                                        onClick={() => onSelect(c)}
                                        className="shrink-0"
                                    >
                                        {selected ? <><Check className="h-4 w-4 mr-1" />선택됨</> : <><Plus className="h-4 w-4 mr-1" />선택</>}
                                    </Button>
                                </div>
                            )
                        })
                    )}
                </div>

                {isFull && (
                    <p className="text-xs text-muted-foreground">최대 {max}개까지 첨부할 수 있습니다. 다른 사례를 넣으려면 기존 사례를 먼저 빼 주세요.</p>
                )}
                <div className="flex justify-end">
                    <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>완료</Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
