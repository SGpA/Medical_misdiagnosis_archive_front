import Link from "next/link"
import { Button } from "/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "/components/ui/card"
import { Badge } from "/components/ui/badge"
import { Search, BookOpen, Users, TrendingUp, Shield, Clock } from "lucide-react"

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-primary/5 to-background py-20 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-balance mb-6">의료오진사례 아카이브</h1>
          <p className="text-xl text-muted-foreground text-balance mb-8 max-w-2xl mx-auto">
            의료 전문가와 학생들을 위한 체계적인 오진사례 학습 플랫폼으로 더 나은 진단 능력을 기르세요
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link href="/cases">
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
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">주요 기능</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              의료진의 학습과 연구를 위한 포괄적인 도구들을 제공합니다
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <Search className="h-12 w-12 text-primary mb-4" />
                <CardTitle>고급 검색</CardTitle>
                <CardDescription>증상, 진단, 전문분야별로 정확한 사례를 빠르게 찾아보세요</CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <BookOpen className="h-12 w-12 text-primary mb-4" />
                <CardTitle>상세 분석</CardTitle>
                <CardDescription>각 사례의 진단 과정과 오진 원인을 체계적으로 분석합니다</CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <Users className="h-12 w-12 text-primary mb-4" />
                <CardTitle>전문가 네트워크</CardTitle>
                <CardDescription>의료진들과 경험을 공유하고 함께 학습할 수 있습니다</CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <Shield className="h-12 w-12 text-primary mb-4" />
                <CardTitle>검증된 자료</CardTitle>
                <CardDescription>의료 전문가들이 검토한 신뢰할 수 있는 사례들만 제공합니다</CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <Clock className="h-12 w-12 text-primary mb-4" />
                <CardTitle>지속적 업데이트</CardTitle>
                <CardDescription>최신 의료 동향과 새로운 사례들을 정기적으로 업데이트합니다</CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <TrendingUp className="h-12 w-12 text-primary mb-4" />
                <CardTitle>학습 추적</CardTitle>
                <CardDescription>개인의 학습 진도와 관심 분야를 체계적으로 관리합니다</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-muted/50 py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">플랫폼 현황</h2>
            <p className="text-muted-foreground text-lg">많은 의료진들이 신뢰하는 학습 플랫폼입니다</p>
          </div>

          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">1,250+</div>
              <div className="text-muted-foreground">등록된 사례</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">850+</div>
              <div className="text-muted-foreground">활성 사용자</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">25+</div>
              <div className="text-muted-foreground">전문 분야</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">95%</div>
              <div className="text-muted-foreground">사용자 만족도</div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Cases Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl font-bold mb-4">최근 등록된 사례</h2>
              <p className="text-muted-foreground">새롭게 추가된 의료오진사례들을 확인해보세요</p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/cases">전체 보기</Link>
            </Button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="secondary">내과</Badge>
                    <Badge variant="destructive">높음</Badge>
                  </div>
                  <CardTitle className="text-lg">급성 복통으로 내원한 65세 남성 환자</CardTitle>
                  <CardDescription>초기 진단: 급성 위염 → 최종 진단: 급성 심근경색</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center text-sm text-muted-foreground">
                    <span>2024.03.15</span>
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/cases/${i}`}>자세히 보기</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary text-primary-foreground py-20 px-4">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">지금 시작하세요</h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            의료오진사례 아카이브와 함께 더 정확한 진단 능력을 기르고 환자 안전을 향상시켜보세요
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
              <Link href="/cases">사례 둘러보기</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
