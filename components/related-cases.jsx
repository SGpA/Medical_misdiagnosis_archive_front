"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"
import { Badge } from "./ui/badge"
import { Button } from "./ui/button"
import { ArrowRight } from "lucide-react"
// import { MedicalCase } from "@/lib/types"

// interface RelatedCasesProps {
//   currentCaseId: string
//   specialty: string
// }

// Mock related cases
const mockRelatedCases = [
  {
    id: "2",
    title: "뇌졸중으로 오진된 저혈당증",
    description: "72세 여성 환자가 의식저하와 편마비 증상으로 응급실 내원...",
    symptoms: ["의식저하", "편마비", "언어장애"],
    initialDiagnosis: "뇌졸중",
    correctDiagnosis: "저혈당증",
    specialty: "신경과",
    severity: "high",
    ageGroup: "70세 이상",
    gender: "female",
    keywords: ["의식저하", "편마비", "저혈당"],
    learningPoints: [],
    references: [],
    createdAt: new Date("2024-01-10"),
    updatedAt: new Date("2024-01-10"),
    createdBy: "admin",
  },
  {
    id: "3",
    title: "충수염으로 오진된 난소낭종 파열",
    description: "28세 여성 환자가 우하복부 통증으로 응급실 내원...",
    symptoms: ["우하복부 통증", "구토", "발열"],
    initialDiagnosis: "급성 충수염",
    correctDiagnosis: "난소낭종 파열",
    specialty: "외과",
    severity: "medium",
    ageGroup: "20-30세",
    gender: "female",
    keywords: ["복통", "충수염", "난소낭종"],
    learningPoints: [],
    references: [],
    createdAt: new Date("2024-01-05"),
    updatedAt: new Date("2024-01-05"),
    createdBy: "admin",
  },
]

export function RelatedCases({ currentCaseId, specialty }) {
  const [relatedCases, setRelatedCases] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate API call to get related cases
    setTimeout(() => {
      const filtered = mockRelatedCases.filter((case_) => case_.id !== currentCaseId)
      setRelatedCases(filtered.slice(0, 3))
      setIsLoading(false)
    }, 500)
  }, [currentCaseId, specialty])

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>관련 사례</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
            <p className="text-sm text-muted-foreground">관련 사례를 불러오는 중...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (relatedCases.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>관련 사례</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">관련된 사례가 없습니다.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>관련 사례</CardTitle>
        <CardDescription>비슷한 증상이나 진단과 관련된 다른 사례들</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {relatedCases.map((case_) => (
            <div key={case_.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h4 className="font-medium mb-2 line-clamp-2">
                    <Link href={`/cases/${case_.id}`} className="hover:text-primary">
                      {case_.title}
                    </Link>
                  </h4>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{case_.description}</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="text-xs">
                      {case_.specialty}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      {case_.ageGroup} {case_.gender === "male" ? "남성" : "여성"}
                    </Badge>
                  </div>
                </div>
                <Button variant="ghost" size="icon" asChild>
                  <Link href={`/cases/${case_.id}`}>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 text-center">
          <Button variant="outline" asChild>
            <Link href={`/cases?specialty=${encodeURIComponent(specialty)}`}>{specialty} 사례 더 보기</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
