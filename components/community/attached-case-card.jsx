"use client"

import { useState } from "react"
import { FileText, X } from "lucide-react"
import { Button } from "../ui/button"
import { CaseSummaryDialog } from "./case-summary-dialog"

// 글에 첨부된 사례 카드 - 누르면 요약 팝업, onRemove 가 있으면(글쓰기 화면) 제거 버튼 표시
export function AttachedCaseCard({ caseItem, onRemove }) {
    const [open, setOpen] = useState(false)

    return (
        <>
            <div className="flex items-start gap-3 rounded-lg border bg-muted/30 p-3">
                <FileText className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="flex-1 min-w-0 text-left"
                    aria-label={`첨부 사례 보기: ${caseItem.title}`}
                >
                    <p className="text-sm font-medium leading-snug line-clamp-2 hover:text-primary">
                        {caseItem.title || "제목 없음"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                        {caseItem.pubDate || "날짜 미상"} · 눌러서 요약 보기
                    </p>
                </button>
                {onRemove && (
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7 shrink-0"
                            onClick={onRemove} aria-label="첨부 사례 제거">
                        <X className="h-4 w-4" />
                    </Button>
                )}
            </div>
            <CaseSummaryDialog caseItem={caseItem} open={open} onOpenChange={setOpen} />
        </>
    )
}
