import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"
import { AlertTriangle, CheckCircle, BookOpen, ExternalLink } from "lucide-react"

export function CaseDetailContent({ case: medicalCase }) {

  const symptoms = medicalCase?.symptoms ?? [];
  const learningPoints = medicalCase?.learningPoints ?? [];
  const keywords = medicalCase?.keywords ?? [];
  const references = medicalCase?.references ?? [];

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

      {/* 참고 문헌 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ExternalLink className="h-5 w-5" />
            참고 문헌
          </CardTitle>
          <CardDescription>원본 자료 링크</CardDescription>
        </CardHeader>
        <CardContent>
          {medicalCase?.link && (
              <div className="mb-4">
                <a
                    href={medicalCase.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline text-sm flex items-center gap-1 truncate"
                >
                  <ExternalLink className="w-4 h-4" />
                  {medicalCase.link.length > 50 ? medicalCase.link.substring(0, 50) + '...' : medicalCase.link}
                </a>
              </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
