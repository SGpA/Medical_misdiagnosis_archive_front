"use client"

import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card"
import { useToast } from "../../../hooks/use-toast"
import { useUser } from "../../../context/usercontext"
import apiClient from "../../../lib/api"
import { PostForm } from "../../../components/community/post-form"

// 글쓰기 - /community/new?caseId=... 로 들어오면 해당 사례가 첨부된 상태로 시작 ([이 사례로 글쓰기] 버튼)
export default function NewPostPage() {
    // useSearchParams 를 쓰는 컴포넌트는 Suspense 로 감싸야 운영 빌드가 됨
    return (
        <Suspense fallback={null}>
            <NewPostContent />
        </Suspense>
    )
}

function NewPostContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const caseId = searchParams.get("caseId")
    const { toast } = useToast()
    const { user } = useUser()
    const [initialCases, setInitialCases] = useState(caseId ? null : []) // null = 첨부 사례 불러오는 중

    // 로그인하지 않았으면 로그인 화면으로
    useEffect(() => {
        if (!user) {
            toast({ variant: "destructive", title: "로그인", description: "글을 쓰려면 로그인이 필요합니다." })
            router.replace("/auth/login")
        }
    }, [user])

    // [이 사례로 글쓰기]로 들어온 경우 사례 정보를 미리 불러옴
    useEffect(() => {
        if (!caseId) return
        const controller = new AbortController()
        apiClient.getCaseById(caseId)
            .then((c) => { if (!controller.signal.aborted) setInitialCases(c?.id ? [c] : []) })
            .catch(() => { if (!controller.signal.aborted) setInitialCases([]) }) // 사례를 못 찾으면 첨부 없이 시작
        return () => controller.abort()
    }, [caseId])

    if (!user) return null

    const handleSubmit = async (data) => {
        const created = await apiClient.createPost(data)
        toast({ title: "등록 완료", description: "글이 등록되었습니다." })
        router.push(`/community/${created.id}`)
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-3xl">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl">글쓰기</CardTitle>
                </CardHeader>
                <CardContent>
                    {initialCases === null ? (
                        <p className="text-muted-foreground py-8 text-center">첨부할 사례를 불러오는 중...</p>
                    ) : (
                        <PostForm
                            initial={{ cases: initialCases }}
                            submitLabel="등록"
                            onSubmit={handleSubmit}
                            onCancel={() => router.back()}
                        />
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
