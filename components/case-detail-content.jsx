import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"
import { Badge } from "./ui/badge"
import { AlertTriangle, CheckCircle, BookOpen, ExternalLink } from "lucide-react"
// import { MedicalCase } from "../lib/types"

// interface CaseDetailContentProps {
//   case: MedicalCase
// }

export function CaseDetailContent({ case: medicalCase }) {
  return (
    <div className="space-y-6">
      {/* Diagnosis Comparison */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            진단 비교
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 border border-red-200 bg-red-50 rounded-lg">
              <h4 className="font-medium text-red-800 mb-2 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                초기 진단 (오진)
              </h4>
              <p className="text-red-700">{medicalCase.initialDiagnosis}</p>
            </div>
            <div className="p-4 border border-green-200 bg-green-50 rounded-lg">
              <h4 className="font-medium text-green-800 mb-2 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                정확한 진단
              </h4>
              <p className="text-green-700">{medicalCase.correctDiagnosis}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Symptoms */}
      <Card>
        <CardHeader>
          <CardTitle>주요 증상</CardTitle>
          <CardDescription>환자가 호소한 증상들</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {medicalCase.symptoms.map((symptom) => (
              <Badge key={symptom} variant="outline" className="text-sm">
                {symptom}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Learning Points */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            학습 포인트
          </CardTitle>
          <CardDescription>이 사례에서 배울 수 있는 중요한 교훈들</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {medicalCase.learningPoints.map((point, index) => (
              <li key={index} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-xs font-medium text-primary">{index + 1}</span>
                </div>
                <p className="text-sm leading-relaxed">{point}</p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Keywords */}
      <Card>
        <CardHeader>
          <CardTitle>관련 키워드</CardTitle>
          <CardDescription>이 사례와 관련된 의학 용어들</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {medicalCase.keywords.map((keyword) => (
              <Badge key={keyword} variant="secondary">
                {keyword}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* References */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ExternalLink className="h-5 w-5" />
            참고 문헌
          </CardTitle>
          <CardDescription>관련 학술 자료 및 가이드라인</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {medicalCase.references.map((reference, index) => (
              <li key={index} className="text-sm text-muted-foreground">
                {index + 1}. {reference}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
