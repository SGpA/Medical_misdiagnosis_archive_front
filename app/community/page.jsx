"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronLeft, ChevronRight, FileText, MessageSquare, PenSquare } from "lucide-react"
import { Button } from "../../components/ui/button"
import { Card, CardContent } from "../../components/ui/card"
import { useToast } from "../../hooks/use-toast"
import { useUser } from "../../context/usercontext"
import apiClient from "../../lib/api"
import { formatDateTime } from "../../components/community/format"

const PAGE_SIZE = 20

// 커뮤니티 게시판 - 글 목록
export default function CommunityPage() {
    const router = useRouter()
    const { toast } = useToast()
    const { user } = useUser()
    const [page, setPage] = useState(0)
    const [postPage, setPostPage] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        const controller = new AbortController()
        const load = async () => {
            setIsLoading(true)
            setError("")
            try {
                setPostPage(await apiClient.getPosts(page, PAGE_SIZE, { signal: controller.signal }))
            } catch (e) {
                if (e?.name === "AbortError") return
                setError("게시글을 불러오지 못했습니다.")
            } finally {
                if (!controller.signal.aborted) setIsLoading(false)
            }
        }
        load()
        return () => controller.abort()
    }, [page])

    const handleWrite = () => {
        if (!user) {
            toast({ variant: "destructive", title: "로그인", description: "글을 쓰려면 로그인이 필요합니다." })
            router.push("/auth/login")
            return
        }
        router.push("/community/new")
    }

    const goToPage = (p) => {
        setPage(p)
        window.scrollTo(0, 0)
    }

    const posts = postPage?.content ?? []
    const totalPages = postPage?.totalPages ?? 0

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-3xl font-bold mb-2">커뮤니티</h1>
                    <p className="text-muted-foreground">오진 사례에 대한 의견과 경험을 나눠 보세요</p>
                </div>
                <Button onClick={handleWrite}>
                    <PenSquare className="h-4 w-4 mr-2" />
                    글쓰기
                </Button>
            </div>

            <p className="text-sm text-muted-foreground mb-3">총 {postPage?.totalElements ?? 0}개의 글</p>

            {isLoading ? (
                <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">게시글을 불러오는 중...</p>
                </div>
            ) : error ? (
                <p className="text-center py-12 text-destructive">{error}</p>
            ) : posts.length === 0 ? (
                <Card>
                    <CardContent className="py-12 text-center">
                        <MessageSquare className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                        <p className="font-medium mb-1">아직 글이 없습니다</p>
                        <p className="text-sm text-muted-foreground mb-4">첫 번째 글을 남겨 보세요.</p>
                        <Button variant="outline" onClick={handleWrite}>글쓰기</Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-3">
                    {posts.map((post) => (
                        <Link key={post.id} href={`/community/${post.id}`} className="block">
                            <Card className="hover:shadow-md transition-shadow">
                                <CardContent className="py-4 space-y-2">
                                    <h2 className="font-semibold leading-snug line-clamp-1">{post.title}</h2>
                                    <p className="text-sm text-muted-foreground line-clamp-2 whitespace-pre-line">{post.content}</p>
                                    {post.cases?.length > 0 && (
                                        <div className="flex flex-wrap gap-2">
                                            {post.cases.map((c) => (
                                                <span key={c.id} className="inline-flex items-center gap-1 max-w-full rounded-md bg-muted px-2 py-1 text-xs">
                                                    <FileText className="h-3 w-3 shrink-0 text-primary" />
                                                    <span className="truncate max-w-[16rem]">{c.title}</span>
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                                        <span>{post.authorName}</span>
                                        <span>{formatDateTime(post.createdAt)}</span>
                                        <span className="flex items-center gap-1">
                                            <MessageSquare className="h-3 w-3" /> {post.commentCount}
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}

            {totalPages > 1 && (
                <nav className="mt-8 flex justify-center items-center gap-2" aria-label="페이지 이동">
                    <Button variant="outline" size="icon" onClick={() => goToPage(page - 1)} disabled={page === 0} aria-label="이전 페이지">
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    {pageWindow(page, totalPages).map((p) => (
                        <Button key={p} variant={p === page ? "default" : "outline"} size="icon"
                                onClick={() => goToPage(p)} disabled={p === page}>
                            {p + 1}
                        </Button>
                    ))}
                    <Button variant="outline" size="icon" onClick={() => goToPage(page + 1)} disabled={page >= totalPages - 1} aria-label="다음 페이지">
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </nav>
            )}
        </div>
    )
}

// 현재 페이지 기준 최대 5개의 페이지 번호
function pageWindow(current, total, size = 5) {
    let start = Math.max(0, current - Math.floor(size / 2))
    const end = Math.min(total - 1, start + size - 1)
    start = Math.max(0, end - size + 1)
    return Array.from({ length: end - start + 1 }, (_, i) => start + i)
}
