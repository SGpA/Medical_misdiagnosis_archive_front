import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "/components/ui/card"
import { Badge } from "/components/ui/badge"
import { Button } from "/components/ui/button"
import { Bookmark, Calendar, User, AlertTriangle } from "lucide-react"
import { cn } from "/lib/utils"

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

export function CaseCard({ case: medicalCase, viewMode = "grid" }) {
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
            <Button variant="ghost" size="icon" className="shrink-0">
              <Bookmark className="h-4 w-4" />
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
