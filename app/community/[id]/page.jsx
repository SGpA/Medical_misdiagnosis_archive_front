"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, MessageSquare, Pencil, Trash2 } from "lucide-react"
import { Button } from "../../../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card"
import { Separator } from "../../../components/ui/separator"
import { Textarea } from "../../../components/ui/textarea"
import { useToast } from "../../../hooks/use-toast"
import { useUser } from "../../../context/usercontext"
import apiClient, { getErrorMessage } from "../../../lib/api"
import { AttachedCaseCard } from "../../../components/community/attached-case-card"
import { formatDateTime, isEdited } from "../../../components/community/format"

const COMMENT_MAX = 1000

// 커뮤니티 글 상세 + 댓글
export default function PostDetailPage() {
    const { id } = useParams()
    const router = useRouter()
    const { toast } = useToast()
    const { user } = useUser()

    const [post, setPost] = useState(null)
    const [comments, setComments] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [notFound, setNotFound] = useState(false)
    const [commentText, setCommentText] = useState("")
    const [isPosting, setIsPosting] = useState(false)

    const isAdmin = user?.role === "ADMIN"
    const isAuthor = !!user && post?.authorId === user.id

    useEffect(() => {
        if (!id) return
        const controller = new AbortController()
        const load = async () => {
            setIsLoading(true)
            try {
                const [p, c] = await Promise.all([
                    apiClient.getPost(id, { signal: controller.signal }),
                    apiClient.getComments(id, { signal: controller.signal }),
                ])
                setPost(p)
                setComments(c ?? [])
            } catch (e) {
                if (e?.name === "AbortError") return
                setNotFound(true)
            } finally {
                if (!controller.signal.aborted) setIsLoading(false)
            }
        }
        load()
        return () => controller.abort()
    }, [id])

    const handleDeletePost = async () => {
        if (!confirm("이 글을 삭제할까요? 댓글도 함께 삭제됩니다.")) return
        try {
            await apiClient.deletePost(id)
            toast({ title: "삭제 완료", description: "글이 삭제되었습니다." })
            router.push("/community")
        } catch (e) {
            toast({ variant: "destructive", title: "삭제 실패", description: getErrorMessage(e) })
        }
    }

    const handleAddComment = async (e) => {
        e.preventDefault()
        if (!commentText.trim()) return
        setIsPosting(true)
        try {
            const created = await apiClient.addComment(id, commentText.trim())
            setComments((prev) => [...prev, created])
            setPost((prev) => ({ ...prev, commentCount: (prev?.commentCount ?? 0) + 1 }))
            setCommentText("")
        } catch (e) {
            toast({ variant: "destructive", title: "댓글 등록 실패", description: getErrorMessage(e) })
        } finally {
            setIsPosting(false)
        }
    }

    const handleDeleteComment = async (commentId) => {
        if (!confirm("이 댓글을 삭제할까요?")) return
        try {
            await apiClient.deleteComment(commentId)
            setComments((prev) => prev.filter((c) => c.id !== commentId))
            setPost((prev) => ({ ...prev, commentCount: Math.max(0, (prev?.commentCount ?? 1) - 1) }))
        } catch (e) {
            toast({ variant: "destructive", title: "댓글 삭제 실패", description: getErrorMessage(e) })
        }
    }

    if (isLoading) {
        return (
            <div className="container mx-auto px-4 py-12 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">글을 불러오는 중...</p>
            </div>
        )
    }

    if (notFound || !post) {
        return (
            <div className="container mx-auto px-4 py-12 text-center">
                <p className="text-muted-foreground mb-4">글을 찾을 수 없습니다. 삭제되었을 수 있습니다.</p>
                <Button asChild><Link href="/community">목록으로</Link></Button>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-3xl space-y-6">
            <Button variant="ghost" asChild>
                <Link href="/community" className="flex items-center gap-2">
                    <ArrowLeft className="h-4 w-4" /> 목록으로
                </Link>
            </Button>

            <Card>
                <CardHeader className="space-y-3">
                    <CardTitle className="text-2xl leading-snug break-words">{post.title}</CardTitle>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
                            <span className="font-medium text-foreground">{post.authorName}</span>
                            <span>{formatDateTime(post.createdAt)}</span>
                            {isEdited(post.createdAt, post.updatedAt) && <span>(수정됨)</span>}
                        </div>
                        {(isAuthor || isAdmin) && (
                            <div className="flex gap-1">
                                {isAuthor && (
                                    <Button variant="ghost" size="sm" asChild>
                                        <Link href={`/community/${post.id}/edit`}><Pencil className="h-4 w-4 mr-1" />수정</Link>
                                    </Button>
                                )}
                                <Button variant="ghost" size="sm" className="text-destructive" onClick={handleDeletePost}>
                                    <Trash2 className="h-4 w-4 mr-1" />삭제
                                </Button>
                            </div>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <p className="whitespace-pre-wrap leading-relaxed break-words">{post.content}</p>

                    {post.cases?.length > 0 && (
                        <div className="space-y-2">
                            <p className="text-sm font-medium">첨부 사례</p>
                            <div className="grid gap-2">
                                {post.cases.map((c) => <AttachedCaseCard key={c.id} caseItem={c} />)}
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <MessageSquare className="h-5 w-5" /> 댓글 {comments.length}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {comments.length === 0 ? (
                        <p className="text-sm text-muted-foreground">첫 댓글을 남겨 보세요.</p>
                    ) : (
                        <ul className="space-y-4">
                            {comments.map((c, i) => (
                                <li key={c.id}>
                                    {i > 0 && <Separator className="mb-4" />}
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="text-sm">
                                                <span className="font-medium">{c.authorName}</span>
                                                {c.authorId === post.authorId && <span className="ml-1 text-xs text-primary">작성자</span>}
                                                <span className="ml-2 text-xs text-muted-foreground">{formatDateTime(c.createdAt)}</span>
                                            </p>
                                            <p className="text-sm mt-1 whitespace-pre-wrap break-words">{c.content}</p>
                                        </div>
                                        {user && (c.authorId === user.id || isAdmin) && (
                                            <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0"
                                                    onClick={() => handleDeleteComment(c.id)} aria-label="댓글 삭제">
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}

                    <Separator />

                    {user ? (
                        <form onSubmit={handleAddComment} className="space-y-2">
                            <Textarea
                                value={commentText}
                                onChange={(e) => setCommentText(e.target.value)}
                                maxLength={COMMENT_MAX}
                                placeholder="의견을 남겨 주세요"
                                className="min-h-20"
                            />
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-muted-foreground">{commentText.length}/{COMMENT_MAX}</span>
                                <Button type="submit" size="sm" disabled={isPosting || !commentText.trim()}>
                                    {isPosting ? "등록 중..." : "댓글 등록"}
                                </Button>
                            </div>
                        </form>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            댓글을 쓰려면 <Link href="/auth/login" className="text-primary underline">로그인</Link>하세요.
                        </p>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
