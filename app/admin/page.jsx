"use client"

import {useState, useEffect} from "react"
import {AuthGuard} from "../../components/auth-guard"
import {AuthProvider} from "../../hooks/use-auth"
import {Button} from "../../components/ui/button"
import {Input} from "../../components/ui/input"
import {Label} from "../../components/ui/label"
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "../../components/ui/card"
import {Tabs, TabsContent, TabsList, TabsTrigger} from "../../components/ui/tabs"
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "../../components/ui/table"
import {Badge} from "../../components/ui/badge"
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "../../components/ui/select"
import {Alert, AlertDescription} from "../../components/ui/alert"
import {
    Users,
    FileText,
    Download,
    Upload,
    Settings,
    TrendingUp,
    Plus,
    Edit,
    Trash2,
    Search,
    Filter,
} from "lucide-react"
import {useToast} from '/hooks/use-toast'
import {Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationLink, PaginationNext, PaginationEllipsis } from '../../components/ui/pagination'
import apiClient from "../../lib/api"
import {useRouter} from "next/navigation";



export default function AdminPage() {

    // 유저 목록 불러오기
    const [users, setUsers] = useState([])
    const { toast } = useToast();
    const [isModalOpen, setIsModalOpen] = useState(false); // 수정 모달의 열림/닫힘 상태
    const [editingCase, setEditingCase] = useState(null);   // 현재 수정 중인 사례 데이터
    const router = useRouter();

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const data = await apiClient.getUsers()

                const usersWithDates = data.map(user => ({
                    ...user,
                    createdAt: new Date(user.createdAt),
                    updatedAt: new Date(user.updatedAt),
                }))
                setUsers(usersWithDates)

                //setUsers(data)   // 받아온 데이터로 상태 업데이트
            } catch (error) {
                console.error("유저 목록 불러오기 실패:", error)
            }
        }

        fetchUsers()
    }, [])


    const [cases, setCases] = useState([])
    const [currentPage, setCurrentPage] = useState(1); // 현재 페이지 상태
    const [totalPages, setTotalPages] = useState(1);   // ⭐️ 총 페이지 수
    const [isLoadingMore, setIsLoadingMore] = useState(false); // '더 보기' 로딩 상태
    const [hasMore, setHasMore] = useState(true); // 더 불러올 데이터가 있는지 여부
    const [selectedUser, setSelectedUser] = useState(null)
    const [selectedCase, setSelectedCase] = useState(null)
    const [isLoading, setIsLoading] = useState(false)
    const [isImporting, setIsImporting] = useState(false) // 외부 API 가져오기 진행 상태
    const [message, setMessage] = useState("")
    const [userSearchQuery, setUserSearchQuery] = useState("")
    const [caseSearchQuery, setCaseSearchQuery] = useState("")

    const filteredUsers = users.filter(
        (user) =>
            user.name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
            (user.specialty && user.specialty.toLowerCase().includes(userSearchQuery.toLowerCase())),
    )

    const filteredCases = cases.filter(
        (case_) =>
            case_.title.toLowerCase().includes(caseSearchQuery.toLowerCase()) ||
            case_.specialty.toLowerCase().includes(caseSearchQuery.toLowerCase()),
    )

    // 유저 삭제 버튼 기능
    const handleDeleteUser = async (userId) => {
        if (confirm("정말로 이 사용자를 삭제하시겠습니까?")) {
            setUsers(users.filter((user) => user.id !== userId))
            setMessage("사용자가 삭제되었습니다.")

            try {
                await apiClient.deleteUser();
                alert("계정이 삭제되었습니다.");
            } catch (error) {
                console.error("계정 삭제 실패:", error);
                alert("계정 삭제에 실패했습니다. 다시 시도해주세요.");
            }
        }
    }


    // 사례 업데이트 및 삭제
    const handleUpdateCase = (caseId) => {

        // 1. ID에 해당하는 사례 데이터를 현재 목록(state)에서 찾습니다. (이 로직은 유지)
        const caseToEdit = cases.find(c => c.id === caseId);

        if (caseToEdit) {
            router.push(`/admin/cases/${caseId}/modify`);

        } else {
            console.error("수정할 사례 ID를 찾을 수 없습니다:", caseId);
            // 🚨 토스트 알림으로 사용자에게 즉시 피드백
            toast({
                variant: "destructive",
                title: "오류",
                description: `ID ${caseId}를 가진 사례를 찾을 수 없습니다.`,
            });
        }
    }

    const handleDeleteCase = async (caseId) => {
        if (confirm("정말로 이 사례를 삭제하시겠습니까?")) {
            try {
                await apiClient.deleteCase(caseId);
                setCases(cases.filter((case_) => case_.id !== caseId));

                setMessage("사례가 삭제되었습니다.");

                // 5. 메시지 자동 제거 (선택 사항)
                setTimeout(() => setMessage(''), 3000);

            } catch (error) {
                console.error("사례 삭제 실패:", error);
                setMessage("사례 삭제에 실패했습니다.");
                setTimeout(() => setMessage(''), 3000);
            }
        }
    }

    // 유저 권한 업데이트
    const handleUpdateUserRole = async (userId, newRole) => {
        const previousUsers = users; // 롤백을 위해 이전 상태 저장

        // 1. ⭐️ UI를 즉시 업데이트하여 반응성을 높임 (Optimistic Update)
        setUsers(users.map((user) => (user.id === userId ? {...user, role: newRole, updatedAt: new Date()} : user)))
        setMessage(`사용자 권한이 ${newRole}로 업데이트되는 중...`)

        try {
            // 2. ⭐️ API 호출: 새 역할과 사용자 ID를 전송
            // 🚨 백엔드에 PATCH /api/admin/users/{userId}/role 엔드포인트가 필요합니다.
            await apiClient.updateUserRole(userId, newRole);
            const successMessage = `사용자 권한이 ${newRole}로 성공적으로 업데이트되었습니다.`;
            setMessage(successMessage);

            toast({
                variant: "default", // 기본 또는 "success" (있는 경우)
                title: "권한 업데이트 성공",
                description: successMessage,
            });
        } catch (error) {
            console.error("사용자 권한 업데이트 실패:", error);

            // 4. 롤백: API 실패 시 이전 상태로 되돌림
            setUsers(previousUsers);
            const detailedError = error.message || "알 수 없는 서버 오류";
            const errorMessage = `오류: 권한 업데이트에 실패했습니다. (${detailedError})`;

            toast({
                variant: "destructive", // 빨간색 스타일 (오류)
                title: "권한 업데이트 실패",
                description: errorMessage,
            });
        }
    }

    // API 통해 오진 사례 가져옴
    const handleDataImport = async () => {
        setIsImporting(true)
        setMessage("데이터를 가져오는 중입니다...")

        try {
            const result = await apiClient.importCases();
            const count = result?.savedCount ?? 0;
            setMessage(`데이터 가져오기가 완료되었습니다. (${count}건 추가)`)
            fetchCases();
        } catch (error) {
            console.error("데이터 가져오기 실패:", error);
            setMessage(`데이터 가져오기에 실패했습니다. (${error.message || "서버 오류"})`)
        } finally {
            setIsImporting(false)
            setTimeout(() => setMessage(''), 5000);
        }
    }

    // 진행 중인 가져오기 중지
    const handleCancelImport = async () => {
        try {
            const result = await apiClient.cancelImportCases();
            setMessage(result?.message || "중지 요청을 보냈습니다.")
        } catch (error) {
            console.error("가져오기 중지 실패:", error);
            setMessage("가져오기 중지 요청에 실패했습니다.")
        }
    }

    // '새로고침' 버튼 통해 사례 불러오기
    useEffect(() => {
        // API 호출 시 page 인자를 사용하지 않으므로, fetchCases()로 호출합니다.
        fetchCases();
    }, [currentPage]);

    // 사례 불러오는 페이지
    const fetchCases = async (page, isInitialLoad = false) => {
        const limit = 30;
        setIsLoading(true);

        // ⭐️ API 호출 시 현재 페이지와 고정된 limit(30)을 사용합니다.
        try {
            // limit을 30으로 설정하고, 현재 페이지를 전송합니다.
            // const response = await apiClient.getAdminCases(`?page=${currentPage}&limit=30`);
            const response = await apiClient.getAdminCases(currentPage, limit);
            console.log(response);

            // API 응답 구조: { cases: [...], totalPages: N }
            const { cases, totalPages } = response;

            const mappedCases = cases.map((c) => ({
                id: c.id,
                title: c.title,
                specialty: c.specialty || "-",
                severity: c.severity || "-",
                createdAt: c.createdAt ? new Date(c.createdAt) : null,
                author: c.author || "-",
            }));

            // ⭐️ 핵심: 기존 데이터를 덮어씁니다 (무한 스크롤 아님)
            setCases(mappedCases);

            // ⭐️ 총 페이지 수를 업데이트합니다.
            setTotalPages(totalPages);

        } catch (error) {
            console.error("오진 사례 불러오기 실패:", error);
        } finally {
            setIsLoading(false);
            // 무한 스크롤 관련 isLoadingMore, setHasMore 로직은 제거합니다.
        }
    }

    // const handleLoadMore = () => {
    //     const nextPage = currentPage + 1;
    //     setCurrentPage(nextPage);
    //     fetchCases(nextPage);
    // };

    const maxButtonsToShow = 5; // ⭐️ 한 번에 보여줄 최대 버튼 개수 (현재 페이지 포함)
    let startPage = Math.max(1, currentPage - Math.floor(maxButtonsToShow / 2));
    let endPage = Math.min(totalPages, startPage + maxButtonsToShow - 1);

// 끝 지점이 총 페이지 수보다 작을 경우, 시작 지점을 다시 조정하여 5개를 확보
    if (endPage - startPage < maxButtonsToShow - 1) {
        startPage = Math.max(1, endPage - maxButtonsToShow + 1);
    }

// 렌더링할 페이지 번호 배열 생성
    const pageNumbers = [];
    for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i);
    }

    return (
        <AuthProvider>
            <AuthGuard requireAuth requireAdmin>
                <div className="min-h-screen bg-background">
                    {/*  <Header/> */}

                    <main className="container mx-auto px-4 py-8">
                        <div className="max-w-7xl mx-auto">
                            {/* Page Header */}
                            <div className="mb-8">
                                <h1 className="text-3xl font-bold mb-2">관리자 대시보드</h1>
                                <p className="text-muted-foreground">시스템 관리 및 사용자 관리</p>
                            </div>

                            {message && (
                                <Alert className="mb-6">
                                    <AlertDescription>{message}</AlertDescription>
                                </Alert>
                            )}

                            {/* Stats Cards */}
                            <div className="grid md:grid-cols-4 gap-6 mb-8">
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">전체 사용자</CardTitle>
                                        <Users className="h-4 w-4 text-muted-foreground"/>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold">{users.length}</div>
                                        <p className="text-xs text-muted-foreground">가입된 전체 사용자 수</p>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">등록된 사례</CardTitle>
                                        <FileText className="h-4 w-4 text-muted-foreground"/>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold">0</div>
                                        <p className="text-xs text-muted-foreground">등록된 전체 사례 수</p>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">활성 사용자</CardTitle>
                                        <TrendingUp className="h-4 w-4 text-muted-foreground"/>
                                    </CardHeader>
                                    <CardContent>
                                        <div
                                            className="text-2xl font-bold">{users.filter((u) => u.role === "USER").length}</div>
                                        <p className="text-xs text-muted-foreground">사용자 수</p>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">관리자</CardTitle>
                                        <Settings className="h-4 w-4 text-muted-foreground"/>
                                    </CardHeader>
                                    <CardContent>
                                        <div
                                            className="text-2xl font-bold">{users.filter((u) => u.role === "ADMIN").length}</div>
                                        <p className="text-xs text-muted-foreground">관리자 수</p>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Main Content */}
                            <Tabs defaultValue="users" className="space-y-6">
                                <TabsList className="grid w-full grid-cols-4">
                                    <TabsTrigger value="users">사용자 관리</TabsTrigger>
                                    <TabsTrigger value="cases">사례 관리</TabsTrigger>
                                    <TabsTrigger value="data">데이터 관리</TabsTrigger>
                                    <TabsTrigger value="settings">시스템 설정</TabsTrigger>
                                </TabsList>

                                {/* Users Management */}
                                <TabsContent value="users">
                                    <Card>
                                        <CardHeader>
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <CardTitle>사용자 관리</CardTitle>
                                                    <CardDescription>등록된 사용자들을 관리하고 권한을 설정하세요</CardDescription>
                                                </div>
                                                <Button>
                                                    <Plus className="h-4 w-4 mr-2"/>
                                                    사용자 추가
                                                </Button>
                                            </div>
                                        </CardHeader>
                                        <CardContent>
                                            {/* Search */}
                                            <div className="flex items-center gap-2 mb-6">
                                                <div className="relative flex-1">
                                                    <Search
                                                        className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground"/>
                                                    <Input
                                                        placeholder="사용자 검색..."
                                                        value={userSearchQuery}
                                                        onChange={(e) => setUserSearchQuery(e.target.value)}
                                                        className="pl-10"
                                                    />
                                                </div>
                                                <Button variant="outline">
                                                    <Filter className="h-4 w-4"/>
                                                </Button>
                                            </div>

                                            {/* Users Table */}
                                            <div className="rounded-md border">
                                                <Table>
                                                    <TableHeader>
                                                        <TableRow>
                                                            <TableHead>이름</TableHead>
                                                            <TableHead>이메일</TableHead>
                                                            <TableHead>전문분야</TableHead>
                                                            <TableHead>소속기관</TableHead>
                                                            <TableHead>권한</TableHead>
                                                            <TableHead>가입일</TableHead>
                                                            <TableHead>관리</TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {filteredUsers.map((user) => (
                                                            <TableRow key={user.id}>
                                                                <TableCell
                                                                    className="font-medium">{user.name}</TableCell>
                                                                <TableCell>{user.email}</TableCell>
                                                                <TableCell>{user.specialty || "-"}</TableCell>
                                                                <TableCell>{user.institution || "-"}</TableCell>
                                                                <TableCell>
                                                                    <Select
                                                                        value={user.role}
                                                                        onValueChange={(value) => handleUpdateUserRole(user.id, value)}
                                                                    >
                                                                        <SelectTrigger className="w-24">
                                                                            <SelectValue/>
                                                                        </SelectTrigger>
                                                                        <SelectContent>
                                                                            <SelectItem value="USER">사용자</SelectItem>
                                                                            <SelectItem value="ADMIN">관리자</SelectItem>
                                                                        </SelectContent>
                                                                    </Select>
                                                                </TableCell>
                                                                <TableCell>{user.createdAt.toLocaleDateString("ko-KR")}</TableCell>
                                                                <TableCell>
                                                                    <div className="flex items-center gap-2">
                                                                        {/* 윺저 삭제 버튼 */}
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => handleDeleteUser(user.id)}
                                                                            className="text-destructive hover:text-destructive"
                                                                        >
                                                                            <Trash2 className="h-4 w-4"/>
                                                                        </Button>
                                                                    </div>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </TabsContent>

                                {/* Cases Management */}
                                <TabsContent value="cases">
                                    <Card>
                                        <CardHeader>
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <CardTitle>사례 관리</CardTitle>
                                                    <CardDescription>의료오진사례를 수정, 삭제할 수 있습니다</CardDescription>
                                                </div>
                                                <Button onClick={fetchCases}>
                                                    새로 고침
                                                </Button>
                                            </div>
                                        </CardHeader>
                                        <CardContent>
                                            {/* Search */}
                                            <div className="flex items-center gap-2 mb-6">
                                                <div className="relative flex-1">
                                                    <Search
                                                        className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground"/>
                                                    <Input
                                                        placeholder="사례 검색..."
                                                        value={caseSearchQuery}
                                                        onChange={(e) => setCaseSearchQuery(e.target.value)}
                                                        className="pl-10"
                                                    />
                                                </div>
                                                <Button variant="outline">
                                                    <Filter className="h-4 w-4"/>
                                                </Button>
                                            </div>

                                            {/* Cases Table */}
                                            <div className="rounded-md border">
                                                <Table>
                                                    <TableHeader>
                                                        <TableRow>
                                                            <TableHead>제목</TableHead>
                                                            {/*<TableHead>전문분야</TableHead>*/}
                                                            {/*<TableHead>심각도</TableHead>*/}
                                                            <TableHead>등록일</TableHead>
                                                            <TableHead>등록자</TableHead>
                                                            <TableHead>수정 및 제거</TableHead>
                                                        </TableRow>
                                                    </TableHeader>


                                                    {/* 사례 관리 창 정보 목록 */}
                                                    <TableBody>
                                                        {filteredCases.map((case_) => (
                                                            <TableRow key={case_.id}>
                                                                <TableCell
                                                                    className="font-medium max-w-xs truncate">{case_.title}</TableCell>

                                                                {/* 등록일 */}
                                                                <TableCell>{case_.createdAt ? case_.createdAt.toLocaleDateString("ko-KR") : '-'}</TableCell>

                                                                {/* 등록자 */}
                                                                <TableCell>admin</TableCell>
                                                                
                                                                {/* 사례 수정 및 제거*/}
                                                                <TableCell>
                                                                    <div className="flex items-center gap-2">
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => handleUpdateCase(case_.id)}
                                                                        >
                                                                            <Edit className="h-4 w-4"/>
                                                                        </Button>

                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => handleDeleteCase(case_.id)}
                                                                            className="text-destructive hover:text-destructive"
                                                                        >
                                                                            <Trash2 className="h-4 w-4"/>
                                                                        </Button>
                                                                    </div>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                        </CardContent>
                                        <div className="flex justify-center mt-6">
                                            {/* Pagination 컴포넌트를 사용하고 핸들러를 연결합니다. */}
                                            <Pagination>
                                                <PaginationContent>
                                                    {/* 이전 페이지 버튼 */}
                                                    <PaginationItem>
                                                        <PaginationPrevious
                                                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                                            disabled={currentPage === 1}
                                                        />
                                                    </PaginationItem>

                                                    {startPage > 1 && (
                                                        <PaginationItem>
                                                            <PaginationLink onClick={() => setCurrentPage(1)} isActive={currentPage === 1}>
                                                                1
                                                            </PaginationLink>
                                                        </PaginationItem>
                                                    )}
                                                    {startPage > 2 && (
                                                        <PaginationItem>
                                                            <PaginationEllipsis />
                                                        </PaginationItem>
                                                    )}
                                                    {/* ⭐️ 계산된 페이지 번호 목록 */}
                                                    {pageNumbers.map(pageNumber => (
                                                        <PaginationItem key={pageNumber}>
                                                            <PaginationLink
                                                                onClick={() => setCurrentPage(pageNumber)}
                                                                isActive={currentPage === pageNumber}
                                                            >
                                                                {pageNumber}
                                                            </PaginationLink>
                                                        </PaginationItem>
                                                    ))}

                                                    {endPage < totalPages - 1 && (
                                                        <PaginationItem>
                                                            <PaginationEllipsis />
                                                        </PaginationItem>
                                                    )}
                                                    {endPage < totalPages && (
                                                        <PaginationItem>
                                                            <PaginationLink
                                                                onClick={() => setCurrentPage(totalPages)}
                                                                isActive={currentPage === totalPages}
                                                            >
                                                                {totalPages}
                                                            </PaginationLink>
                                                        </PaginationItem>
                                                    )}

                                                    {/* 다음 페이지 버튼 */}
                                                    <PaginationItem>
                                                        <PaginationNext
                                                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                                            disabled={currentPage === totalPages}
                                                        />
                                                    </PaginationItem>
                                                </PaginationContent>
                                            </Pagination>
                                        </div>
                                        {/*<div className="text-center mt-8">*/}
                                            {/* 더 불러올 데이터가 있을 때만 버튼을 보여줍니다. */}
                                            {/*{hasMore && (*/}
                                            {/*    <Button onClick={handleLoadMore} disabled={isLoadingMore}>*/}
                                            {/*        {isLoadingMore ? "불러오는 중..." : "더 보기"}*/}
                                            {/*    </Button>*/}
                                            {/*)}*/}
                                            {/*{!hasMore && cases.length > 0 && (*/}
                                            {/*    <p className="text-muted-foreground">모든 사례를 불러왔습니다.</p>*/}
                                            {/*)}*/}
                                        {/*</div>*/}
                                    </Card>
                                </TabsContent>

                                {/* Data Management */}
                                <TabsContent value="data">
                                    <div className="space-y-6">
                                        <Card>
                                            <CardHeader>
                                                <CardTitle>사례 업데이트</CardTitle>
                                                <CardDescription>외부 API를 통한 데이터 동기화</CardDescription>
                                            </CardHeader>
                                            <CardContent className="space-y-4">
                                                <div className="grid md:grid-cols-1 gap-4">
                                                    <Button onClick={handleDataImport} disabled={isImporting}
                                                            className="h-20 flex-col gap-2">
                                                        <Download className="h-6 w-6"/>
                                                        {isImporting ? "가져오는 중..." : "데이터 가져오기"}
                                                    </Button>
                                                    {isImporting && (
                                                        <Button onClick={handleCancelImport} variant="destructive">
                                                            가져오기 중지
                                                        </Button>
                                                    )}
                                                    {/*<Button*/}
                                                    {/*    onClick={handleDataImport}*/}
                                                    {/*    disabled={isLoading}*/}
                                                    {/*    variant="outline"*/}
                                                    {/*    className="h-20 flex-col gap-2 bg-transparent"*/}
                                                    {/*>*/}
                                                    {/*    <Upload className="h-6 w-6"/>*/}
                                                    {/*    {isLoading ? "가져오는 중..." : "데이터 가져오기"}*/}
                                                    {/*</Button>*/}
                                                </div>
                                            </CardContent>
                                        </Card>

                                        {/*
                                        <Card>
                                            <CardHeader>
                                                <CardTitle>외부 API 연동</CardTitle>
                                                <CardDescription>의료 데이터베이스와의 연동 설정</CardDescription>
                                            </CardHeader>
                                            <CardContent className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label>API 엔드포인트</Label>
                                                    <Input placeholder="https://api.medical-database.com/cases"/>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>API 키</Label>
                                                    <Input type="password" placeholder="API 키를 입력하세요"/>
                                                </div>
                                                <Button>연동 설정 저장</Button>
                                            </CardContent>
                                        </Card>
                                        */}
                                    </div>
                                </TabsContent>

                                {/* System Settings */}
                                <TabsContent value="settings">
                                    <div className="space-y-6">
                                        <Card>
                                            <CardHeader>
                                                <CardTitle>시스템 설정</CardTitle>
                                                <CardDescription>전체 시스템 구성 및 보안 설정</CardDescription>
                                            </CardHeader>
                                            <CardContent className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label>사이트 제목</Label>
                                                    <Input defaultValue="의료오진사례 '오해'"/>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>관리자 이메일</Label>
                                                    <Input defaultValue="admin@medical-archive.com"/>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>최대 업로드 크기 (MB)</Label>
                                                    <Input type="number" defaultValue="10"/>
                                                </div>
                                                <Button>설정 저장</Button>
                                            </CardContent>
                                        </Card>

                                        <Card>
                                            <CardHeader>
                                                <CardTitle>보안 설정</CardTitle>
                                                <CardDescription>사용자 인증 및 접근 제어 설정</CardDescription>
                                            </CardHeader>
                                            <CardContent className="space-y-4">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <Label>이중 인증 필수</Label>
                                                        <p className="text-sm text-muted-foreground">모든 사용자에게 2FA 요구</p>
                                                    </div>
                                                    <Button variant="outline">활성화</Button>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <Label>세션 타임아웃</Label>
                                                        <p className="text-sm text-muted-foreground">비활성 시간 후 자동
                                                            로그아웃</p>
                                                    </div>
                                                    <Select defaultValue="30">
                                                        <SelectTrigger className="w-32">
                                                            <SelectValue/>
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="15">15분</SelectItem>
                                                            <SelectItem value="30">30분</SelectItem>
                                                            <SelectItem value="60">1시간</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <Button>보안 설정 저장</Button>
                                            </CardContent>
                                        </Card>
                                    </div>
                                </TabsContent>
                            </Tabs>
                        </div>
                    </main>

                    {/*<Footer/>*/}
                </div>
            </AuthGuard>
        </AuthProvider>
    )
}
