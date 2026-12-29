"use client"

import { useState } from "react"
import { Paperclip, ShieldAlert } from "lucide-react"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
import { Textarea } from "../ui/textarea"
import { Alert, AlertDescription } from "../ui/alert"
import { AttachedCaseCard } from "./attached-case-card"
import { CasePickerDialog } from "./case-picker-dialog"
import { getErrorMessage } from "../../lib/api"

const MAX_CASES = 3
const TITLE_MAX = 100
const CONTENT_MAX = 5000

// 글쓰기·수정 공용 폼
// initial: { title, content, cases: [{ id, title, ... }] }
// onSubmit({ title, content, caseIds }) 은 Promise 반환 (실패해서 throw 하면 폼 내용 유지)
export function PostForm({ initial = {}, submitLabel = "등록", onSubmit, onCancel }) {
    const [title, setTitle] = useState(initial.title ?? "")
    const [content, setContent] = useState(initial.content ?? "")
    const [cases, setCases] = useState(initial.cases ?? [])
    const [pickerOpen, setPickerOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState("")

    const addCase = (c) => {
        setCases((prev) => (prev.length >= MAX_CASES || prev.some((p) => p.id === c.id) ? prev : [...prev, c]))
    }
    const removeCase = (id) => setCases((prev) => prev.filter((c) => c.id !== id))

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!title.trim()) return setError("제목을 입력해 주세요.")
        if (!content.trim()) return setError("내용을 입력해 주세요.")
        setError("")
        setIsSubmitting(true)
        try {
            await onSubmit({ title: title.trim(), content: content.trim(), caseIds: cases.map((c) => c.id) })
        } catch (err) {
            setError(getErrorMessage(err, "저장하지 못했습니다. 잠시 후 다시 시도해 주세요."))
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <Alert>
                <ShieldAlert className="h-4 w-4" />
                <AlertDescription>
                    환자를 식별할 수 있는 정보(이름, 병원명, 진료 날짜, 사진 등)는 쓰지 마세요.
                </AlertDescription>
            </Alert>

            <div className="space-y-2">
                <Label htmlFor="post-title">제목</Label>
                <Input
                    id="post-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={TITLE_MAX}
                    placeholder="제목을 입력하세요"
                />
            </div>

            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <Label htmlFor="post-content">내용</Label>
                    <span className="text-xs text-muted-foreground">{content.length}/{CONTENT_MAX}</span>
                </div>
                <Textarea
                    id="post-content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    maxLength={CONTENT_MAX}
                    placeholder="사례에 대한 의견이나 질문, 경험을 나눠 주세요"
                    className="min-h-60"
                />
            </div>

            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <Label>첨부 사례 ({cases.length}/{MAX_CASES})</Label>
                    <Button type="button" variant="outline" size="sm" onClick={() => setPickerOpen(true)}
                            disabled={cases.length >= MAX_CASES}>
                        <Paperclip className="h-4 w-4 mr-1" />
                        사례 첨부
                    </Button>
                </div>
                {cases.length === 0 ? (
                    <p className="text-sm text-muted-foreground rounded-lg border border-dashed p-4 text-center">
                        첨부한 사례가 없습니다. 사례를 첨부하면 읽는 사람이 바로 요약을 볼 수 있습니다.
                    </p>
                ) : (
                    <div className="grid gap-2">
                        {cases.map((c) => (
                            <AttachedCaseCard key={c.id} caseItem={c} onRemove={() => removeCase(c.id)} />
                        ))}
                    </div>
                )}
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <div className="flex justify-end gap-2">
                {onCancel && <Button type="button" variant="ghost" onClick={onCancel} disabled={isSubmitting}>취소</Button>}
                <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "저장 중..." : submitLabel}</Button>
            </div>

            <CasePickerDialog
                open={pickerOpen}
                onOpenChange={setPickerOpen}
                selectedIds={cases.map((c) => c.id)}
                max={MAX_CASES}
                onSelect={addCase}
            />
        </form>
    )
}
