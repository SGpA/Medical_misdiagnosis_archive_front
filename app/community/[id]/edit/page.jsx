"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { Button } from "../../../../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../../../../components/ui/card"
import { useToast } from "../../../../hooks/use-toast"
import { useUser } from "../../../../context/usercontext"
import apiClient from "../../../../lib/api"
import { PostForm } from "../../../../components/community/post-form"

// 글 수정 (작성자 본인만 - 서버에서도 한 번 더 검사)
export default function EditPostPage() {
    const { id } = useParams()
    const router = useRouter()
    const { toast } = useToast()
    const { user } = useUser()
    const [post, setPost] = useState(null)
    const [status, setStatus] = useState("loading") // loading | ready | notFound

    useEffect(() => {
        if (!user) {
            router.replace("/auth/login")
            return
        }
        const controller = new AbortController()
        apiClient.getPost(id, { signal: controller.signal })
            .then((p) => { setPost(p); setStatus("ready") })
            .catch((e) => { if (e?.name !== "AbortError") setStatus("notFound") })
        return () => controller.abort()
    }, [id, user])

    if (!user) return null

    if (status === "loading") {
        return <p className="container mx-auto px-4 py-12 text-center text-muted-foreground">글을 불러오는 중...</p>
    }

    if (status === "notFound" || !post) {
        return (
            <div className="container mx-auto px-4 py-12 text-center">
                <p className="text-muted-foreground mb-4">글을 찾을 수 없습니다.</p>
                <Button asChild><Link href="/community">목록으로</Link></Button>
            </div>
        )
    }

    if (post.authorId !== user.id) {
        return (
            <div className="container mx-auto px-4 py-12 text-center">
                <p className="text-muted-foreground mb-4">본인이 작성한 글만 수정할 수 있습니다.</p>
                <Button asChild><Link href={`/community/${post.id}`}>글로 돌아가기</Link></Button>
            </div>
        )
    }

    const handleSubmit = async (data) => {
        await apiClient.updatePost(id, data)
        toast({ title: "수정 완료", description: "글이 수정되었습니다." })
        router.push(`/community/${id}`)
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-3xl">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl">글 수정</CardTitle>
                </CardHeader>
                <CardContent>
                    <PostForm
                        initial={{ title: post.title, content: post.content, cases: post.cases ?? [] }}
                        submitLabel="수정"
                        onSubmit={handleSubmit}
                        onCancel={() => router.push(`/community/${id}`)}
                    />
                </CardContent>
            </Card>
        </div>
    )
}
