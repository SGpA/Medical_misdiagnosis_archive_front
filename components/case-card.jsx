import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "/components/ui/card"
import { Badge } from "/components/ui/badge"
import { Button } from "/components/ui/button"
import { Bookmark, Calendar, User, AlertTriangle } from "lucide-react"
import { cn } from "/lib/utils"
import apiClient from "../lib/api"
import {useEffect, useState} from "react";
import { toast } from "../hooks/use-toast"

const severityColors = {
  low: "bg-green-100 text-green-800 border-green-200",
  medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
  high: "bg-orange-100 text-orange-800 border-orange-200",
  critical: "bg-red-100 text-red-800 border-red-200",
}

const severityLabels = {
  low: "낮음",
  medium: "보통",
  high: "높음",
  critical: "심각",
}

export function CaseCard({ case: medicalCase, viewMode = "grid", user }) {
  const isListView = viewMode === "list"

  const symptoms = medicalCase?.symptoms || []
  const title = medicalCase?.title || "제목 없음"
  const description = medicalCase?.description || "설명 없음"
  const specialty = medicalCase?.specialty || "전문과목 미정"
  const severity = medicalCase?.severity || "low"
  const initialDiagnosis = medicalCase?.initialDiagnosis || "초기 진단 없음"
  const correctDiagnosis = medicalCase?.correctDiagnosis || "정확한 진단 없음"
  const ageGroup = medicalCase?.ageGroup || "연령대 미정"
  const gender = medicalCase?.gender || "성별 미정"
  const createdAt = medicalCase?.createdAt || new Date()
  const id = medicalCase?.id || "unknown"

  const [isBookmarked, setIsBookmarked] = useState(medicalCase?.bookmarked || false)

  const handleBookmarkClick = async () => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "로그인",
        description: "로그인 필요", // ⬅️ 이 토스트는 실행됩니다.
      });
      return
    }

    const previousState = isBookmarked;
    setIsBookmarked(!previousState); // ⬅️ UI는 즉시 바뀜

    try {
      if (previousState) {
        // 3-A. 삭제 로직 실행
        await apiClient.removeBookmark(id);
        // 4-A. 성공 토스트 (삭제)
        toast({
          variant: "default",
          title: "북마크 삭제 완료",
          description: "사례가 목록에서 제거되었습니다.",
        });
      } else {
        // 3-B. 추가 로직 실행
        await apiClient.addBookmark(id);
        // 4-B. 성공 토스트 (추가)
        toast({
          variant: "default",
          title: "북마크 저장 완료",
          description: "사례가 북마크 목록에 추가되었습니다.",
        });
      }

      // 5. API 실패 시 처리
    } catch (error) {
      console.error("북마크 처리 오류:", error);
      // 5-A. UI 상태를 원래대로 되돌림 (롤백)
      setIsBookmarked(previousState);

      // 5-B. 에러 토스트 (백엔드 메시지 사용)
      toast({
        variant: "destructive",
        title: "오류 발생",
        description: error.message || "북마크 처리 중 서버 오류가 발생했습니다.",
      });
    }
  }

  return (
    <Card className={cn("hover:shadow-md transition-shadow", isListView && "flex flex-row")}>
      <div className={cn("flex-1", isListView && "flex")}>
        <CardHeader className={cn(isListView && "flex-1")}>
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <CardTitle className="text-lg leading-tight mb-2">
                <Link href={`/cases/${id}`} className="hover:text-primary">
                  {title}
                </Link>
              </CardTitle>
              <div className="flex flex-wrap gap-2 mb-2">
                <Badge variant="outline">{specialty}</Badge>
                <Badge className={severityColors[severity] || severityColors.low}>
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  {severityLabels[severity] || severityLabels.low}
                </Badge>
              </div>
            </div>
            
            {/* 북마크 버튼 */}
            <Button variant="ghost" size="icon" className="shrink-0" onClick={handleBookmarkClick}>
              <Bookmark className={`h-4 w-4 ${isBookmarked ? "fill-current" : ""}`} />
            </Button>
          </div>
          <CardDescription className="line-clamp-2">{description}</CardDescription>
        </CardHeader>

        <CardContent className={cn(isListView && "flex-1")}>
          <div className="space-y-3">
            {/* Diagnosis Info */}
            <div className="space-y-1">
              <div className="text-sm">
                <span className="text-muted-foreground">초기 진단:</span>{" "}
                <span className="text-red-600">{initialDiagnosis}</span>
              </div>
              <div className="text-sm">
                <span className="text-muted-foreground">정확한 진단:</span>{" "}
                <span className="text-green-600">{correctDiagnosis}</span>
              </div>
            </div>

            {/* Symptoms */}
            <div>
              <div className="text-sm text-muted-foreground mb-1">주요 증상</div>
              <div className="flex flex-wrap gap-1">
                {symptoms.slice(0, 3).map((symptom, index) => (
                  <Badge key={`${symptom}-${index}`} variant="secondary" className="text-xs">
                    {symptom}
                  </Badge>
                ))}
                {symptoms.length > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{symptoms.length - 3}
                  </Badge>
                )}
              </div>
            </div>

            {/* Meta Info */}
            <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  {ageGroup} {gender === "male" ? "남성" : gender === "female" ? "여성" : gender}
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {createdAt instanceof Date
                    ? createdAt.toLocaleDateString("ko-KR")
                    : new Date(createdAt).toLocaleDateString("ko-KR")}
                </div>
              </div>
              <Link href={`/cases/${id}`}>
                <Button variant="ghost" size="sm">
                  자세히 보기
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </div>
    </Card>
  )
}
