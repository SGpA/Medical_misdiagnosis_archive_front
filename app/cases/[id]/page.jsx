"use client"

import {useState, useEffect} from "react"
import {useParams, useRouter} from "next/navigation" // ✅ [추가] useRouter (글쓰기 이동용)
import Link from "next/link"
import {CaseDetailContent} from "../../../components/case-detail-content"
import {useToast} from "../../../hooks/use-toast"
import {Button} from "../../../components/ui/button"
import {Badge} from "../../../components/ui/badge"
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "../../../components/ui/card"
import {Separator} from "../../../components/ui/separator"
import {ArrowLeft, Bookmark, Share2, AlertTriangle, Calendar, User, Building, CheckCircle, PenSquare} from "lucide-react"
import apiClient from "../../../lib/api";
import { useUser } from "../../../context/usercontext"

export default function CaseDetailPage() {
    const { toast } = useToast();
    const params = useParams()
    const router = useRouter() // ✅ [추가]
    const id = params.id;
    const [case_, setCase] = useState(null)
    const [isBookmarked, setIsBookmarked] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const title = case_?.title || "제목 없음";
    const description = case_?.description || "설명 없음";
    const summary = case_?.summary || "요약 정보가 없습니다.";
    const authors = case_?.authors || "작성자 미상";
    const pubDate = case_?.pubDate || '날짜 미상';
    const keywords = case_?.tags ?? [];
    const { user } = useUser()

    const initialDiagnosis = case_?.initialDiagnosis || "정보 없음";
    const correctDiagnosis = case_?.correctDiagnosis || "정보 없음";

    useEffect(() => {
        // API 호출 로직으로 교체
        if (!id) {
            setIsLoading(false);
            return;
        }
        fetchCaseDetail();

    }, [id])

    const fetchCaseDetail = async () => {
        setIsLoading(true);
        try {
            const data = await apiClient.getCaseById(id);
            console.log(data)

            setCase(data);
            setIsBookmarked(data.bookmarked || false);

        } catch (error) {
            console.error("상세 사례 로드 실패:", error);
            setCase(null); // 실패 시 null로 설정
        } finally {
            setIsLoading(false);
        }
    }



    const handleBookmark = async () => {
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

    // ✅ [추가] 커뮤니티에 이 사례를 첨부해서 글쓰기 (로그인 필요)
    const handleWritePost = () => {
        if (!user) {
            toast({
                variant: "destructive",
                title: "로그인",
                description: "글을 쓰려면 로그인이 필요합니다.",
            });
            router.push("/auth/login")
            return
        }
        router.push(`/community/new?caseId=${id}`)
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
                {/*<Header />*/}
                <div className="container mx-auto px-4 py-8">
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                        <p className="text-muted-foreground">사례를 불러오는 중...</p>
                    </div>
                </div>
                {/*<Footer />*/}
            </div>
        )
    }

    if (!case_) {
        return (
            <div className="min-h-screen bg-background">
                <div className="container mx-auto px-4 py-8">
                    <div className="text-center py-12">
                        <p className="text-muted-foreground mb-4">사례를 찾을 수 없습니다.</p>
                        <Button asChild>
                            <Link href="/search">사례 목록으로 돌아가기</Link>
                        </Button>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background">

            <main className="container mx-auto px-4 py-8">
                {/* Breadcrumb */}
                <div className="mb-6">
                    <Button variant="ghost" asChild className="mb-4">
                        <Link href="/search" className="flex items-center gap-2">
                            <ArrowLeft className="h-4 w-4"/>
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
                                {/* ✅ [수정] 버튼이 늘어나서 모바일에서는 제목 아래로 내려가도록 (sm 이상은 기존처럼 오른쪽) */}
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                    <div className="flex-1 min-w-0">
                                        {/* title 변수 사용 */}
                                        <CardTitle className="text-2xl mb-3 text-balance">{title}</CardTitle>
                                        <div className="flex flex-wrap gap-2 mb-4">
                                        </div>
                                    </div>
                                    <div className="flex gap-2 shrink-0">
                                        {/* ✅ [추가] 이 사례가 첨부된 상태로 커뮤니티 글쓰기 열기 */}
                                        <Button variant="outline" onClick={handleWritePost}>
                                            <PenSquare className="h-4 w-4 mr-1"/>
                                            이 사례로 글쓰기
                                        </Button>
                                        <Button variant="outline" size="icon" onClick={handleBookmark}>
                                            <Bookmark className={`h-4 w-4 ${isBookmarked ? "fill-current" : ""}`}/>
                                        </Button>
                                        <Button variant="outline" size="icon" onClick={handleShare}>
                                            <Share2 className="h-4 w-4"/>
                                        </Button>
                                    </div>
                                </div>

                                {/* description 변수 사용 */}
                                <CardDescription className="text-base leading-relaxed">{description}</CardDescription>
                            </CardHeader>
                        </Card>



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
                                        <p className="text-red-700">{initialDiagnosis}</p>
                                    </div>
                                    <div className="p-4 border border-green-200 bg-green-50 rounded-lg">
                                        <h4 className="font-medium text-green-800 mb-2 flex items-center gap-2">
                                            <CheckCircle className="h-4 w-4" />
                                            정확한 진단
                                        </h4>
                                        <p className="text-green-700">{correctDiagnosis}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Case Details */}
                        <CaseDetailContent case={case_}/>
                    </div>


                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Case Info */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">사례 정보</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">

                                {/* 저자 정보 */}
                                <div className="flex items-center gap-2 text-sm">
                                    <User className="h-4 w-4 text-muted-foreground"/>
                                    <span className="text-muted-foreground">저자:</span>
                                    <span>{authors}</span>
                                </div>

                                {/* 전문분야 정보 */}
                                {/*<div className="flex items-center gap-2 text-sm">*/}
                                {/*    <Building className="h-4 w-4 text-muted-foreground"/>*/}
                                {/*    <span className="text-muted-foreground">전문분야:</span>*/}
                                {/*    <span>{specialty}</span>*/}
                                {/*</div>*/}

                                {/* 발행일 정보 */}
                                <div className="flex items-center gap-2 text-sm">
                                    <Calendar className="h-4 w-4 text-muted-foreground"/>
                                    <span className="text-muted-foreground">발행일:</span>
                                    <span>{pubDate}</span>
                                </div>
                                <Separator/>

                                <div>
                                    <h4 className="font-medium mb-2">관련 키워드</h4>
                                    <div className="flex flex-wrap gap-1">
                                        {/* 관련 키워드 */}
                                        {keywords.map((keyword, index) => (
                                            <Badge key={keyword || index} variant="outline" className="text-xs">
                                                {keyword}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="border-b pb-4"> {/* 제목과 내용을 분리 */}
                                <CardTitle className="text-lg">사례 요약</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 pt-4">
                                <p className="text-foreground text-base whitespace-pre-wrap">{summary}</p>

                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>

        </div>
    )
}
