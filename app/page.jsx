import Link from "next/link"
import {Button} from "/components/ui/button"
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "/components/ui/card"
import {Badge} from "/components/ui/badge"
import {Search, BookOpen, Users, TrendingUp, Shield, Clock} from "lucide-react"
import {SearchBox} from '../components/ui/search-box';

// ✅ [수정] 백엔드 주소 하드코딩(localhost:8080) 제거 → 환경 변수 사용
//   이 함수는 브라우저가 아니라 Next 서버(배포 시 Vercel)에서 실행되고, 빌드할 때도 한 번 호출됨.
//   - BACKEND_API_URL: 서버 전용 주소 (NEXT_PUBLIC_API_URL 이 "/api" 처럼 상대 경로일 때 필요)
//   - 백엔드가 꺼져 있어도 빌드·화면이 깨지지 않도록 실패하면 빈 목록 (60초 뒤 다시 시도)
const SERVER_API_URL =
    process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api"

async function getLatestCases() {
    try {
        const res = await fetch(`${SERVER_API_URL}/search/latest`, {
            next: {revalidate: 60},
        });
        if (!res.ok) return [];
        return await res.json();
    } catch (e) {
        console.error("최근 사례를 불러오지 못했습니다:", e?.message);
        return [];
    }
}

export default async function HomePage() {

    const cases = await getLatestCases();

    return (
        <div className="flex flex-col">
            {/* Hero Section */}
            <section className="relative py-20 px-4">
                {/* 배경 이미지 */}
                <div
                    className="absolute inset-0 bg-cover bg-center z-0 filter blur-sm opacity-35"
                    style={{backgroundImage: "url('/images/medics.png')"}}
                ></div>

                {/* 그라데이션 */}
                <div
                    className="absolute inset-0 bg-gradient-to-br from-primary/10 via-primary/5 to-background z-10"></div>

                {/* 컨텐츠 */}
                <div className="relative z-20 container mx-auto text-center">
                    <h1 className="text-4xl md:text-6xl font-bold text-balance mb-6">
                        의료오진사례 '오해'
                    </h1>
                    <div className="mb-10">
                        <SearchBox/>
                    </div>
                </div>
            </section>


            {/* 메인 요소 구성 */}
            <section className="py-16 px-4">
                <div className="container mx-auto max-w-8xl">
                    <div className="grid lg:grid-cols-3 gap-15">

                        {/* 왼쪽 */}
                        <div className="lg:col-span-2">
                            {/* 최근 등록된 사례 */}
                            <div className="flex justify-between items-center mb-8">
                                <div>
                                    <h2 className="text-3xl font-bold mb-2">최근 등록된 사례</h2>
                                    <p className="text-muted-foreground">새롭게 추가된 의료오진사례들을 확인해보세요</p>
                                </div>
                                <Button variant="outline" asChild>
                                    <Link href="/search">전체 보기</Link>
                                </Button>
                            </div>

                            <div className="grid md:grid-cols-2 gap-3">
                                {cases.map((c) => (
                                    <Card key={c.id} className="hover:shadow-lg transition-shadow flex flex-col">
                                        <CardHeader>
                                            <CardTitle className="text-lg line-clamp-2 h-14">{c.title}</CardTitle>
                                        </CardHeader>

                                        <CardContent className="flex flex-col flex-1 p-6">
                                            <div className="flex flex-wrap gap-1 mb-4"> {/* ⭐️ mb-4로 간격 추가 */}
                                                {(c.tags ?? []).slice(0, 3).map((keyword, index) => (
                                                    <Badge key={`keyword-${index}`} variant="secondary"
                                                           className="text-xs">
                                                        {keyword} {/* ⭐️ 정의된 keyword 변수 사용 */}
                                                    </Badge>
                                                ))}

                                                {/* ⭐️ 3개 이상일 때 +N 표시 (c.tags 사용) */}
                                                {(c.tags ?? []).length > 3 && (
                                                    <Badge variant="secondary" className="text-xs">
                                                        +{(c.tags.length - 3)}
                                                    </Badge>
                                                )}
                                            </div>
                                            <div
                                                className="flex justify-between items-center text-sm text-muted-foreground mt-auto pt-4 border-t">
                                                <span>{c.date}</span>
                                                <Button variant="ghost" size="sm" asChild>
                                                    <Link href={`/cases/${c.id}`}>자세히 보기</Link>
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>

                        <div>
                            <Card className="flex flex-col w-full h-full border-2">
                                <CardHeader className="border-b pb-4">
                                    <CardTitle className="text-2xl">유용한 자료실 바로가기</CardTitle>
                                </CardHeader>
                                <CardContent className="p-6 flex-1">
                                    <div className="flex justify-center">
                                        <div className="grid grid-cols-3 justify-items-end gap-3">

                                            {/* Row 1 */}
                                            <Link href="https://pubmed.ncbi.nlm.nih.gov" target="_blank">
                                                <Card
                                                    className="border hover:shadow-lg transition-colors h-34 w-34 p-3 flex flex-col justify-center text-center">
                                                    <CardHeader className="p-0">
                                                        <CardTitle>PubMed</CardTitle>
                                                        <CardDescription>생명의학, 보건 관련 학술</CardDescription>
                                                    </CardHeader>
                                                </Card>
                                            </Link>

                                            <Link href="https://www.cochranelibrary.com" target="_blank">
                                                <Card
                                                    className="border hover:shadow-lg transition-colors h-34 w-34 p-3 flex flex-col justify-center text-center">
                                                    <CardHeader className="p-0">
                                                        <CardTitle>Cochrane Library</CardTitle>
                                                        <CardDescription>코크란 라이브러리</CardDescription>
                                                    </CardHeader>
                                                </Card>
                                            </Link>

                                            <Link href="https://www.sciencedirect.com" target="_blank">
                                                <Card
                                                    className="border hover:shadow-lg transition-colors h-34 w-34 p-3 flex flex-col justify-center text-center">
                                                    <CardHeader className="p-0">
                                                        <CardTitle>ScienceDirect</CardTitle>
                                                        <CardDescription>다양한 의학/생명과학 논문</CardDescription>
                                                    </CardHeader>
                                                </Card>
                                            </Link>

                                            {/* Row 2 */}
                                            <Link href="https://www.nejm.org/" target="_blank">
                                                <Card
                                                    className="border hover:shadow-lg transition-colors h-34 w-34 p-3 flex flex-col justify-center text-center">
                                                    <CardHeader className="p-0">
                                                        <CardTitle>NEJM</CardTitle>
                                                        <CardDescription>미국 매사추세츠 의학저널</CardDescription>
                                                    </CardHeader>
                                                </Card>
                                            </Link>

                                            <Link href="https://medlineplus.gov" target="_blank">
                                                <Card
                                                    className="border hover:shadow-lg transition-colors h-34 w-34 p-3 flex flex-col justify-center text-center">
                                                    <CardHeader className="p-0">
                                                        <CardTitle>MedlinePlus</CardTitle>
                                                        <CardDescription>미국 국립 의학 도서관</CardDescription>
                                                    </CardHeader>
                                                </Card>
                                            </Link>


                                            <Link href="https://www.nih.gov" target="_blank">
                                                <Card
                                                    className="border hover:shadow-lg transition-colors h-34 w-34 p-3 flex flex-col justify-center text-center">
                                                    <CardHeader className="p-0">
                                                        <CardTitle>NIH</CardTitle>
                                                        <CardDescription>미국 국립보건원</CardDescription>
                                                    </CardHeader>
                                                </Card>
                                            </Link>

                                            {/* Row 3 */}
                                            <Link href="https://www.bmj.com/" target="_blank">
                                                <Card
                                                    className="border hover:shadow-lg transition-colors h-34 w-34 p-3 flex flex-col justify-center text-center">
                                                    <CardHeader className="p-0">
                                                        <CardTitle>BMJ</CardTitle>
                                                        <CardDescription>영국의학저널</CardDescription>
                                                    </CardHeader>
                                                </Card>
                                            </Link>

                                            <Link href="https://www.ahrq.gov/patient-safety/index.html"
                                                  target="_blank">
                                                <Card
                                                    className="border hover:shadow-lg transition-colors h-34 w-34 p-3 flex flex-col justify-center text-center">
                                                    <CardHeader className="p-0">
                                                        <CardTitle>AHRQ</CardTitle>
                                                        <CardDescription>미국 보건의료연구소</CardDescription>
                                                    </CardHeader>

                                                </Card></Link>

                                            <Link href="https://scholar.google.com" target="_blank">
                                                <Card
                                                    className="border hover:shadow-lg transition-colors h-34 w-34 p-3 flex flex-col justify-center text-center">
                                                    <CardHeader className="p-0">
                                                        <CardTitle>Google Scholar</CardTitle>
                                                        <CardDescription>구글 학술 검색</CardDescription>
                                                    </CardHeader>
                                                </Card>
                                            </Link>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}
