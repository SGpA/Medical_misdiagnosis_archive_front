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

  const title = medicalCase?.title || "제목 없음"
  const description = medicalCase?.description || "설명 없음"
  const specialty = medicalCase?.specialty || "전문과목 미정"
  const severity = medicalCase?.severity || "low"
  const id = medicalCase?.id || "unknown"

  // 작성자, 관련 질병/키워드, 등록일
  const authors = medicalCase?.authors || "작성자 미상"
  const keywords = medicalCase?.tags ?? []
  const pubDate = medicalCase?.pubDate || '날짜 미상'

  const [isBookmarked, setIsBookmarked] = useState(medicalCase?.bookmarked || false)

  const handleBookmarkClick = async () => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "로그인",
        description: "로그인 필요", 
      });
      return
    }

    const previousState = isBookmarked;
    setIsBookmarked(!previousState);

    try {
      if (previousState) {
        await apiClient.removeBookmark(id);
        toast({
          variant: "default",
          title: "북마크 삭제 완료",
          description: "사례가 목록에서 제거되었습니다.",
        });
      } else {
        await apiClient.addBookmark(id);
        toast({
          variant: "default",
          title: "북마크 저장 완료",
          description: "사례가 북마크 목록에 추가되었습니다.",
        });
      }

      // 실패 처리
    } catch (error) {
      console.error("북마크 처리 오류:", error);
      // 롤백
      setIsBookmarked(previousState);

      // 에러 토스트 (백엔드 메시지)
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

            {/* 관련 키워드 */}
            <div className="mt-4">
              <div className="text-sm text-muted-foreground mb-1">관련 키워드</div>
              <div className="flex flex-wrap gap-1">
                {keywords.slice(0, 3).map((keyword, index) => (
                    <Badge key={`keyword-${index}`} variant="secondary" className="text-xs text-white">
                      {keyword}
                    </Badge>
                ))}
                {keywords.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{keywords.length - 3}
                    </Badge>
                )}
              </div>
            </div>

            {/* Meta Info */}
            <div className="text-xs text-muted-foreground pt-2 border-t mt-4 space-y-1">

              {/* 작성자 (길면 말줄임) */}
              <div className="flex items-center gap-1 min-w-0">
                <User className="w-3 h-3 shrink-0" />
                <span className="truncate">{authors}</span>
              </div>

              {/* 발행일 + 자세히 보기 */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3 shrink-0" />
                  {pubDate}
                </div>

                {/* Link 안에 button 이 중첩되지 않게 asChild 사용 */}
                <Button variant="ghost" size="sm" asChild>
                  <Link href={`/cases/${id}`}>자세히 보기</Link>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </div>
    </Card>
  )
}
