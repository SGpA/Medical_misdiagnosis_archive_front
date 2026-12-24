"use client"

import Link from "next/link"
import { AlertTriangle, Calendar, CheckCircle, User } from "lucide-react"
import { Button } from "../ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog"

// 첨부 사례 요약 팝업 (글 상세·글쓰기에서 사례 카드를 누르면 표시)
export function CaseSummaryDialog({ caseItem, open, onOpenChange }) {
    if (!caseItem) return null

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="leading-snug pr-6">{caseItem.title || "제목 없음"}</DialogTitle>
                    <DialogDescription asChild>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                            <span className="flex items-center gap-1 min-w-0">
                                <User className="h-3 w-3 shrink-0" />
                                <span className="truncate max-w-[24rem]">{caseItem.authors || "작성자 미상"}</span>
                            </span>
                            <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3 shrink-0" />
                                {caseItem.pubDate || "날짜 미상"}
                            </span>
                        </div>
                    </DialogDescription>
                </DialogHeader>

                <div className="grid sm:grid-cols-2 gap-3">
                    <div className="p-3 border border-red-200 bg-red-50 rounded-lg">
                        <p className="text-xs font-medium text-red-800 mb-1 flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" /> 초기 진단 (오진)
                        </p>
                        <p className="text-sm text-red-700">{caseItem.initialDiagnosis || "정보 없음"}</p>
                    </div>
                    <div className="p-3 border border-green-200 bg-green-50 rounded-lg">
                        <p className="text-xs font-medium text-green-800 mb-1 flex items-center gap-1">
                            <CheckCircle className="h-3 w-3" /> 정확한 진단
                        </p>
                        <p className="text-sm text-green-700">{caseItem.correctDiagnosis || "정보 없음"}</p>
                    </div>
                </div>

                <div>
                    <p className="text-sm font-medium mb-1">초록</p>
                    <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                        {caseItem.description || "초록 정보가 없습니다."}
                    </p>
                </div>

                <DialogFooter>
                    <Button asChild>
                        <Link href={`/cases/${caseItem.id}`}>사례 상세 보기</Link>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
