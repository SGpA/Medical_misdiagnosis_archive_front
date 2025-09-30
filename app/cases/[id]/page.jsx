"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Header } from "../../../components/header"
import { Footer } from "../../../components/footer"
import { CaseDetailContent } from "../../../components/case-detail-content"
import { RelatedCases } from "../../../components/related-cases"
import { Button } from "../../../components/ui/button"
import { Badge } from "../../../components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card"
import { Separator } from "../../../components/ui/separator"
import { ArrowLeft, Bookmark, Share2, AlertTriangle, Calendar, User, Building } from "lucide-react"
// import { MedicalCase } from "@/lib/types"

// Mock data - same as in cases page
const mockCase = {
  id: "1",
  title: "급성 심근경색으로 오진된 위식도역류질환",
  description:
    "45세 남성 환자가 흉통을 호소하여 응급실에 내원하였습니다. 환자는 30분 전부터 시작된 심한 흉통과 함께 호흡곤란, 식은땀을 호소했습니다. 초기 심전도 검사에서 ST분절 변화가 관찰되어 급성 심근경색으로 진단하고 응급 심도자술을 준비했으나, 추가 검사 결과 위식도역류질환으로 확인되었습니다.",
  symptoms: ["흉통", "호흡곤란", "소화불량", "식은땀", "구토"],
  initialDiagnosis: "급성 심근경색",
  correctDiagnosis: "위식도역류질환 (GERD)",
  specialty: "응급의학과",
  severity: "medium",
  ageGroup: "40-50세",
  gender: "male",
  keywords: ["흉통", "심전도", "위식도역류", "ST분절", "감별진단"],
  learningPoints: [
    "흉통의 감별진단에서 위식도역류질환의 중요성",
    "심전도 변화가 항상 심근경색을 의미하지 않음",
    "환자의 병력 청취와 신체검사의 중요성",
    "추가 검사를 통한 정확한 진단의 필요성",
  ],
  references: [
    "Korean Journal of Emergency Medicine, 2023, Vol.34, No.2",
    "대한응급의학회 진료지침, 2023",
    "Gastroesophageal Reflux Disease Guidelines, Korean Society of Gastroenterology",
  ],
  createdAt: new Date("2024-01-15"),
  updatedAt: new Date("2024-01-15"),
  createdBy: "admin",
}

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

export default function CaseDetailPage() {
  const params = useParams()
  const [case_, setCase] = useState<MedicalCase | null>(null)
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setCase(mockCase)
      setIsLoading(false)
    }, 500)
  }, [params.id])

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked)
    // API call to add/remove bookmark
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: case_?.title,
        text: case_?.description,
        url: window.location.href,
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      alert("링크가 클립보드에 복사되었습니다.")
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">사례를 불러오는 중...</p>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  if (!case_) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">사례를 찾을 수 없습니다.</p>
            <Button asChild>
              <Link href="/cases">사례 목록으로 돌아가기</Link>
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Button variant="ghost" asChild className="mb-4">
            <Link href="/cases" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              사례 목록으로 돌아가기
            </Link>
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Case Header */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle className="text-2xl mb-3 text-balance">{case_.title}</CardTitle>
                    <div className="flex flex-wrap gap-2 mb-4">
                      <Badge variant="outline">{case_.specialty}</Badge>
                      <Badge className={severityColors[case_.severity]}>
                        <AlertTriangle className="w-3 h-3 mr-1" />
                        {severityLabels[case_.severity]}
                      </Badge>
                      {case_.keywords.slice(0, 3).map((keyword) => (
                        <Badge key={keyword} variant="secondary">
                          {keyword}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="icon" onClick={handleBookmark}>
                      <Bookmark className={`h-4 w-4 ${isBookmarked ? "fill-current" : ""}`} />
                    </Button>
                    <Button variant="outline" size="icon" onClick={handleShare}>
                      <Share2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <CardDescription className="text-base leading-relaxed">{case_.description}</CardDescription>
              </CardHeader>
            </Card>

            {/* Case Details */}
            <CaseDetailContent case={case_} />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Case Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">사례 정보</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">환자:</span>
                  <span>
                    {case_.ageGroup} {case_.gender === "male" ? "남성" : "여성"}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Building className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">전문분야:</span>
                  <span>{case_.specialty}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">등록일:</span>
                  <span>{case_.createdAt.toLocaleDateString("ko-KR")}</span>
                </div>
                <Separator />
                <div>
                  <h4 className="font-medium mb-2">주요 증상</h4>
                  <div className="flex flex-wrap gap-1">
                    {case_.symptoms.map((symptom) => (
                      <Badge key={symptom} variant="outline" className="text-xs">
                        {symptom}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">빠른 작업</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  유사한 사례 찾기
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  전문분야별 사례 보기
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  학습 노트에 추가
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Related Cases */}
        <div className="mt-12">
          <RelatedCases currentCaseId={case_.id} specialty={case_.specialty} />
        </div>
      </main>

      <Footer />
    </div>
  )
}
