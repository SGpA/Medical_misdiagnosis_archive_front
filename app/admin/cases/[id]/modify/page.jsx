"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Header } from "../../../../../components/header"
import { Footer } from "../../../../../components/footer"
import { Button } from "../../../../../components/ui/button"
import { Input } from "../../../../../components/ui/input" // ⭐️ Input 컴포넌트 사용
import { Textarea } from "../../../../../components/ui/textarea" // ⭐️ Textarea 컴포넌트 사용
import { Label } from "../../../../../components/ui/label" // ⭐️ Label 컴포넌트 사용
import { Badge } from "../../../../../components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../../../components/ui/card"
import { Separator } from "../../../../../components/ui/separator"
import { ArrowLeft, Edit, Save, Trash2, Calendar, User, Building } from "lucide-react"
import apiClient from "../../../../../lib/api";

export default function CaseAdminEditPage() {
  const [originalCase, setOriginalCase] = useState(null)
  const [editData, setEditData] = useState(null)

  const case_ = editData;
  const title = case_?.title || "";
  const description = case_?.description || "";
  const specialty = case_?.specialty || "";
  const severity = case_?.severity || "low";
  const authors = case_?.authors || "";
  const pubDate = case_?.pubDate || '';
  const summary = case_?.summary || "";

  const params = useParams()
  const router = useRouter()
  const caseId = params.id;



  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  const initialDiagnosis = case_?.initialDiagnosis || ""; // 초기 진단
  const correctDiagnosis = case_?.correctDiagnosis || ""; // 정확한 진단

  // --- ⬇️ 데이터 로딩 useEffect ⬇️ ---
  useEffect(() => {
    if (!caseId) {
      setIsLoading(false);
      return;
    }
    const fetchCaseDetail = async () => {
      setIsLoading(true);
      try {
        const data = await apiClient.getCaseById(caseId); // ⬅️ API 호출
        setOriginalCase(data);
        setEditData(data); // ⭐️ 수정 데이터에 초기 API 값 설정
      } catch (error) {
        console.error("상세 사례 로드 실패:", error);
        setOriginalCase(null);
      } finally {
        setIsLoading(false);
      }
    }
    fetchCaseDetail();
  }, [caseId])


  // --- ⬇️ 핸들러: 폼 입력 변경 ⬇️ ---
  const handleInputChange = (field, value) => {
    setEditData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // --- ⬇️ 핸들러: 저장 (Save) ⬇️ ---
  const handleSave = async () => {
    if (!editData) return;
    setIsSaving(true);
    try {
      // 1. API 호출 (PUT /api/cases/{id})
      await apiClient.updateCaseDetails(caseId, editData);

      alert("사례가 성공적으로 수정되었습니다.");

      // 2. 관리 페이지로 리다이렉트 (예: /admin/cases)
      router.back();

    } catch (error) {
      console.error("사례 수정 실패:", error);
      alert(`사례 수정에 실패했습니다: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  // --- ⬇️ 렌더링 준비 ⬇️ ---
  if (isLoading || !editData) {
    return (
        <div className="min-h-screen bg-background text-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">데이터 로드 중...</p>
        </div>
    );
  }




  // --- ⬇️ JSX (UI) 렌더링 ⬇️ ---
  return (
      <div className="min-h-screen bg-background">

        <main className="container mx-auto px-4 py-8">
          <div className="mb-6 flex justify-between items-center">
            <Button variant="ghost" asChild>
              <Link href="/admin" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                관리 페이지로 돌아가기
              </Link>
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? "저장 중..." : "수정 내용 저장"}
            </Button>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">

              {/* ⭐️ Case Header (수정 가능 필드) */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl mb-3 text-balance">사례 수정</CardTitle>

                  <div>
                    <Label htmlFor="title" className="text-sm">제목</Label>
                    <Input
                        id="title"
                        value={title}
                        onChange={(e) => handleInputChange('title', e.target.value)}
                        className="text-lg font-bold"
                    />
                  </div>
                </CardHeader>

                <CardContent>
                  {/* 2-1. 제목 필드 */}


                  {/* 2-2. 개요 필드 */}
                  <div>
                    <Label htmlFor="description" className="text-sm">개요</Label>
                    <Textarea
                        id="description"
                        value={description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        rows={4}
                    />
                  </div>

                  {/* 2-3. 사례 내용 요약 필드 */}
                  <div>
                    <Label htmlFor="summary" className="text-sm">사례 내용 요약</Label>
                    <Textarea
                        id="summary"
                        value={summary}
                        onChange={(e) => handleInputChange('summary', e.target.value)}
                        rows={2}
                    />
                  </div>
                </CardContent>

              </Card>
            </div>

            {/* Sidebar (수정 가능 필드) */}
            <div className="space-y-6">
              {/* Case Info */}
              <Card>
                <CardHeader><CardTitle className="text-lg">사례 메타 정보</CardTitle></CardHeader>
                <CardContent className="space-y-4">

                  {/* 저자 수정 */}
                  <Label htmlFor="authors">저자</Label>
                  <Input
                      id="authors"
                      value={authors}
                      onChange={(e) => handleInputChange('authors', e.target.value)}
                  />

                  {/* 관련 키워드 수정 */}
                  <Label htmlFor="tags">관련 키워드 / 증상 (쉼표(,)로 구분)</Label>
                  <Textarea
                      id="tags"
                      value={(case_?.tags ?? []).join(', ')}
                      onChange={(e) =>
                          handleInputChange('tags', e.target.value.split(',').map(s => s.trim()).filter(s => s))
                      }
                      rows={4}
                      placeholder="예: 흉통, 호흡곤란, 응급의학과, 심근경색"
                  />

                  {/* 발행일 수정 */}
                  <Label htmlFor="pubDate">발행일</Label>
                  <Input
                      id="pubDate"
                      value={pubDate}
                      onChange={(e) => handleInputChange('pubDate', e.target.value)}
                  />

                  {/* ⭐️ 기타 필드 (severity, keywords 등)도 이 방식으로 구현 가능 */}

                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Edit className="h-5 w-5"/>
                    진단 정보 수정
                  </CardTitle>
                  <CardDescription>환자의 초기 오진과 최종 진단명을 입력하세요.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">

                    {/* 2-1. 초기 진단 (오진) 입력 */}
                    <div>
                      <Label htmlFor="initialDiagnosis">초기 진단 (오진)</Label>
                      <Input
                          id="initialDiagnosis"
                          value={initialDiagnosis}
                          onChange={(e) => handleInputChange('initialDiagnosis', e.target.value)}
                          className="border-red-400"
                          placeholder="예: 급성 위염"
                      />
                    </div>

                    {/* 2-2. 정확한 진단 입력 */}
                    <div>
                      <Label htmlFor="correctDiagnosis">정확한 진단</Label>
                      <Input
                          id="correctDiagnosis"
                          value={correctDiagnosis}
                          onChange={(e) => handleInputChange('correctDiagnosis', e.target.value)}
                          className="border-green-400"
                          placeholder="예: 급성 심근경색"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>

      </div>
  );
}