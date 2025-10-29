import Link from "next/link"
import {Button} from "/components/ui/button"
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "/components/ui/card"
import {Badge} from "/components/ui/badge"
import {Search, BookOpen, Users, TrendingUp, Shield, Clock} from "lucide-react"

async function getLatestCases() {
    const res = await fetch(`http://localhost:8080/api/search/latest`, {
        next: { revalidate: 60 },
    });
    if (!res.ok) throw new Error("Failed to fetch cases");
    return res.json();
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
                    style={{ backgroundImage: "url('/images/medics.png')" }}
                ></div>

                {/* 그라데이션 */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-primary/5 to-background z-10"></div>

                {/* 컨텐츠 */}
                <div className="relative z-20 container mx-auto text-center">
                    <h1 className="text-4xl md:text-6xl font-bold text-balance mb-6">
                        의료오진사례 '오해'
                    </h1>
                    <p className="text-xl text-balance/80 text-balance mb-8 max-w-2xl mx-auto">
                        의료 전문가와 학생들을 위한 체계적인 오진사례 학습 플랫폼으로 더 나은 진단 능력을 기르세요
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Button size="lg" asChild>
                            <Link href="/search">
                                <Search className="mr-2 h-5 w-5" />
                                사례 탐색하기
                            </Link>
                        </Button>
                        <Button size="lg" variant="outline" asChild>
                            <Link href="/auth/register">
                                <Users className="mr-2 h-5 w-5" />
                                회원가입
                            </Link>
                        </Button>
                    </div>
                </div>
            </section>


            {/* Features Section */}
            <section className="py-20 px-4">
                <div className="grid lg:grid-cols-2 gap-12">

                    {/* 왼쪽 */}
                    <div>
                        <div className="flex justify-between items-center mb-8">
                            <div>
                                <h2 className="text-3xl font-bold mb-2">최근 등록된 사례</h2>
                                <p className="text-muted-foreground">새롭게 추가된 의료오진사례들을 확인해보세요</p>
                            </div>
                            <Button variant="outline" asChild>
                                <Link href="/search">전체 보기</Link>
                            </Button>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            {cases.map((c) => (
                                <Card key={c.id} className="hover:shadow-lg transition-shadow">
                                    <CardHeader>
                                        <div className="flex justify-between items-start mb-2">
                                            <Badge variant="secondary">{c.department}</Badge>
                                            <Badge variant="destructive">{c.risk}</Badge>
                                        </div>
                                        <CardTitle className="text-lg">{c.title}</CardTitle>
                                        <CardDescription>
                                            초기 진단: {c.initialDiagnosis} → 최종 진단: {c.finalDiagnosis}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex justify-between items-center text-sm text-muted-foreground">
                                            <span>{c.date}</span>
                                            <Button variant="ghost" size="sm" asChild>
                                                <Link href={`/search/${c.id}`}>자세히 보기</Link>
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>

                    {/* 오른쪽 */}
                    <div className="container mx-auto">
                        <div className="text-right mb-16 translate-x-[-120px]">
                            <h2 className="text-3xl font-bold mb-4">유용한 자료 바로가기</h2>
                        </div>

                        {/* 전체를 오른쪽 정렬 */}
                        <div className="flex justify-end">
                            <div className="grid grid-cols-3 justify-items-end gap-3">
                                {/* Row 1 */}
                                <Link href="https://pubmed.ncbi.nlm.nih.gov" target="_blank" className="w-42">
                                    <Card
                                        className="border hover:shadow-lg transition-colors aspect-square w-42 p-3 flex flex-col justify-  text-center">
                                        <CardHeader>
                                            <CardTitle>PubMed</CardTitle>
                                            <CardDescription>생명의학, 보건 관련 학술</CardDescription>
                                        </CardHeader>
                                    </Card>
                                </Link>

                                <Link href="https://www.cochranelibrary.com" target="_blank">
                                    <Card
                                        className="border hover:shadow-lg transition-colors aspect-square w-42 p-3 flex flex-col justify-between">
                                        <CardHeader>
                                            <CardTitle>Cochrane Library</CardTitle>
                                            <CardDescription>코크란 라이브러리</CardDescription>
                                        </CardHeader>
                                        <CardContent className="mt-auto">
                                            <Button variant="link" asChild>
                                            </Button>
                                        </CardContent>
                                    </Card>
                                </Link>

                                <Link href="https://www.sciencedirect.com" target="_blank">
                                    <Card
                                        className="border hover:shadow-lg transition-colors aspect-square w-42 p-3 flex flex-col justify-between">
                                        <CardHeader>
                                            <CardTitle>ScienceDirect</CardTitle>
                                            <CardDescription>다양한 의학/생명과학 논문</CardDescription>
                                        </CardHeader>
                                        <CardContent className="mt-auto">
                                        </CardContent>
                                    </Card>
                                </Link>

                                {/* Row 2 */}
                                <Link href="https://www.nejm.org/" target="_blank">
                                    <Card
                                        className="border hover:shadow-lg transition-colors aspect-square w-42 p-3 flex flex-col justify-between">
                                        <CardHeader>
                                            <CardTitle>NEJM</CardTitle>
                                            <CardDescription>미국 매사추세츠 의학 협회 의학저널</CardDescription>
                                        </CardHeader>
                                        <CardContent className="mt-auto">
                                        </CardContent>
                                    </Card>
                                </Link>

                                <Link href="https://medlineplus.gov" target="_blank">
                                    <Card
                                        className="border hover:shadow-lg transition-colors aspect-square w-42 p-3 flex flex-col justify-between">
                                        <CardHeader>
                                            <CardTitle>MedlinePlus</CardTitle>
                                            <CardDescription>미국 국립 의학 도서관</CardDescription>
                                        </CardHeader>
                                        <CardContent className="mt-auto">
                                            <Button variant="link" asChild>
                                                바로가기
                                            </Button>
                                        </CardContent>
                                    </Card>
                                </Link>


                                <Link href="https://www.nih.gov" target="_blank">
                                    <Card
                                        className="border hover:shadow-lg transition-colors aspect-square w-42 p-3 flex flex-col justify-between">
                                        <CardHeader>
                                            <CardTitle>NIH</CardTitle>
                                            <CardDescription>미국 국립보건원</CardDescription>
                                        </CardHeader>
                                        <CardContent className="mt-auto">
                                            <Button variant="link" asChild>
                                            </Button>
                                        </CardContent>
                                    </Card>
                                </Link>

                                {/* Row 3 */}
                                <Link href="https://www.bmj.com/" target="_blank">
                                    <Card
                                        className="border hover:shadow-lg transition-colors aspect-square w-42 p-3 flex flex-col justify-between">
                                        <CardHeader>
                                            <CardTitle>BMJ</CardTitle>
                                            <CardDescription>영국의학저널</CardDescription>
                                        </CardHeader>
                                        <CardContent className="mt-auto">
                                            <Button variant="link" asChild>

                                            </Button>
                                        </CardContent>
                                    </Card>
                                </Link>

                                <Link href="https://www.ahrq.gov/patient-safety/index.html"
                                      target="_blank">
                                    <Card
                                        className="border hover:shadow-lg transition-colors aspect-square w-42 p-3 flex flex-col justify-between">
                                        <CardHeader>
                                            <CardTitle>AHRQ</CardTitle>
                                            <CardDescription>미국 보건의료연구소</CardDescription>
                                        </CardHeader>
                                        <CardContent className="mt-auto">
                                            <Button variant="link" asChild>

                                            </Button>
                                        </CardContent>
                                    </Card></Link>

                                <Link href="https://scholar.google.com" target="_blank">
                                    <Card
                                        className="border hover:shadow-lg transition-colors aspect-square w-42 p-3 flex flex-col justify-between">
                                        <CardHeader>
                                            <CardTitle>Google Scholar</CardTitle>
                                            <CardDescription>구글 학술 검색</CardDescription>
                                        </CardHeader>
                                        <CardContent className="mt-auto">
                                            <Button variant="link" asChild>
                                            </Button>
                                        </CardContent>
                                    </Card></Link>
                            </div>

                        </div>
                    </div>
                </div>
            </section>


            {/*/!* Stats Section *!/*/}
            {/*<section className="bg-muted/50 py-20 px-4">*/}
            {/*    <div className="container mx-auto">*/}
            {/*        <div className="text-center mb-16">*/}
            {/*            <h2 className="text-3xl font-bold mb-4">플랫폼 현황</h2>*/}
            {/*            <p className="text-muted-foreground text-lg">많은 의료진들이 신뢰하는 학습 플랫폼입니다</p>*/}
            {/*        </div>*/}

            {/*        <div className="grid md:grid-cols-4 gap-8 text-center">*/}
            {/*            <div>*/}
            {/*                <div className="text-4xl font-bold text-primary mb-2">1,250+</div>*/}
            {/*                <div className="text-muted-foreground">등록된 사례</div>*/}
            {/*            </div>*/}
            {/*            <div>*/}
            {/*                <div className="text-4xl font-bold text-primary mb-2">850+</div>*/}
            {/*                <div className="text-muted-foreground">활성 사용자</div>*/}
            {/*            </div>*/}
            {/*            <div>*/}
            {/*                <div className="text-4xl font-bold text-primary mb-2">25+</div>*/}
            {/*                <div className="text-muted-foreground">전문 분야</div>*/}
            {/*            </div>*/}
            {/*            <div>*/}
            {/*                <div className="text-4xl font-bold text-primary mb-2">95%</div>*/}
            {/*                <div className="text-muted-foreground">사용자 만족도</div>*/}
            {/*            </div>*/}
            {/*        </div>*/}
            {/*    </div>*/}
            {/*</section>*/}



            {/* CTA Section */}
            <section className="bg-primary text-primary-foreground py-20 px-4">
                <div className="container mx-auto text-center">
                    <h2 className="text-3xl font-bold mb-4">지금 시작하세요</h2>
                    <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
                        의료오진사례 '오해'와 함께 더 정확한 진단 능력을 기르고 환자 안전을 향상시켜보세요
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Button size="lg" variant="secondary" asChild>
                            <Link href="/auth/register">무료 회원가입</Link>
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary bg-transparent"
                            asChild
                        >
                            <Link href="/search">사례 둘러보기</Link>
                        </Button>
                    </div>
                </div>
            </section>
        </div>
    )
}
