import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"
import { Badge } from "./ui/badge"
import { AlertTriangle, CheckCircle, BookOpen, ExternalLink } from "lucide-react"
// import { MedicalCase } from "../lib/types"

// interface CaseDetailContentProps {
//   case: MedicalCase
// }

export function CaseDetailContent({ case: medicalCase }) {


  const symptoms = medicalCase?.symptoms ?? [];
  const learningPoints = medicalCase?.learningPoints ?? [];
  const keywords = medicalCase?.keywords ?? [];
  const references = medicalCase?.references ?? [];

  return (
    <div className="space-y-6">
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
