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
import apiClient from "../../lib/api"
// import type { User, MedicalCase } from "@/lib/types"

const mockCases = [
    {
        id: "1",
        title: "급성 심근경색으로 오진된 위식도역류질환",
        description: "45세 남성 환자가 흉통을 호소하여 응급실에 내원...",
        symptoms: ["흉통", "호흡곤란", "소화불량"],
        initialDiagnosis: "급성 심근경색",
        correctDiagnosis: "위식도역류질환",
        specialty: "응급의학과",
        severity: "medium",
        ageGroup: "40-50세",
        gender: "male",
        keywords: ["흉통", "심전도", "위식도역류"],
        learningPoints: [],
        references: [],
        createdAt: new Date("2024-01-15"),
        updatedAt: new Date("2024-01-15"),
        createdBy: "admin",
    },
]

export default function AdminPage() {

    // 유저 목록 불러오기
    const [users, setUsers] = useState([])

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


    const [cases, setCases] = useState(mockCases)
    const [selectedUser, setSelectedUser] = useState(null)
    const [selectedCase, setSelectedCase] = useState(null)
    const [isLoading, setIsLoading] = useState(false)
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

    const handleDeleteCase = async (caseId) => {
        if (confirm("정말로 이 사례를 삭제하시겠습니까?")) {
            setCases(cases.filter((case_) => case_.id !== caseId))
            setMessage("사례가 삭제되었습니다.")
        }
    }

    const handleUpdateUserRole = async (userId, newRole) => {
        setUsers(users.map((user) => (user.id === userId ? {...user, role: newRole, updatedAt: new Date()} : user)))
        setMessage("사용자 권한이 업데이트되었습니다.")
    }

    const handleDataExport = async () => {
        setIsLoading(true)
        // Simulate export process
        setTimeout(() => {
            setMessage("데이터 내보내기가 완료되었습니다.")
            setIsLoading(false)
        }, 2000)
    }

    const handleDataImport = async () => {
        setIsLoading(true)
        // Simulate import process
        setTimeout(() => {
            setMessage("데이터 가져오기가 완료되었습니다.")
            setIsLoading(false)
        }, 2000)
    }

    // 사례 업데이트 기능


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
                                        <p className="text-xs text-muted-foreground">+2 from last month</p>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">등록된 사례</CardTitle>
                                        <FileText className="h-4 w-4 text-muted-foreground"/>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold">{cases.length}</div>
                                        <p className="text-xs text-muted-foreground">+5 from last month</p>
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
                                        <p className="text-xs text-muted-foreground">85% of total users</p>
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
                                        <p className="text-xs text-muted-foreground">System administrators</p>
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
                                                            <TableHead>작업</TableHead>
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
                                                                        <Button variant="ghost" size="icon">
                                                                            <Edit className="h-4 w-4"/>
                                                                        </Button>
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
                                                    <CardDescription>의료오진사례를 추가, 수정, 삭제할 수 있습니다</CardDescription>
                                                </div>
                                                <Button>
                                                    <Plus className="h-4 w-4 mr-2"/>
                                                    사례 추가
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
                                                            <TableHead>전문분야</TableHead>
                                                            <TableHead>심각도</TableHead>
                                                            <TableHead>등록일</TableHead>
                                                            <TableHead>작성자</TableHead>
                                                            <TableHead>작업</TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {filteredCases.map((case_) => (
                                                            <TableRow key={case_.id}>
                                                                <TableCell
                                                                    className="font-medium max-w-xs truncate">{case_.title}</TableCell>
                                                                <TableCell>{case_.specialty}</TableCell>
                                                                <TableCell>
                                                                    <Badge
                                                                        variant={
                                                                            case_.severity === "critical"
                                                                                ? "destructive"
                                                                                : case_.severity === "high"
                                                                                    ? "default"
                                                                                    : "secondary"
                                                                        }
                                                                    >
                                                                        {case_.severity === "low"
                                                                            ? "낮음"
                                                                            : case_.severity === "medium"
                                                                                ? "보통"
                                                                                : case_.severity === "high"
                                                                                    ? "높음"
                                                                                    : "심각"}
                                                                    </Badge>
                                                                </TableCell>
                                                                <TableCell>{case_.createdAt.toLocaleDateString("ko-KR")}</TableCell>
                                                                <TableCell>{case_.createdBy}</TableCell>
                                                                <TableCell>
                                                                    <div className="flex items-center gap-2">
                                                                        <Button variant="ghost" size="icon">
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
                                    </Card>
                                </TabsContent>

                                {/* Data Management */}
                                <TabsContent value="data">
                                    <div className="space-y-6">
                                        <Card>
                                            <CardHeader>
                                                <CardTitle>데이터 가져오기/내보내기</CardTitle>
                                                <CardDescription>외부 API를 통한 데이터 동기화 및 백업</CardDescription>
                                            </CardHeader>
                                            <CardContent className="space-y-4">
                                                <div className="grid md:grid-cols-2 gap-4">
                                                    <Button onClick={handleDataExport} disabled={isLoading}
                                                            className="h-20 flex-col gap-2">
                                                        <Download className="h-6 w-6"/>
                                                        {isLoading ? "내보내는 중..." : "데이터 내보내기"}
                                                    </Button>
                                                    <Button
                                                        onClick={handleDataImport}
                                                        disabled={isLoading}
                                                        variant="outline"
                                                        className="h-20 flex-col gap-2 bg-transparent"
                                                    >
                                                        <Upload className="h-6 w-6"/>
                                                        {isLoading ? "가져오는 중..." : "데이터 가져오기"}
                                                    </Button>
                                                </div>
                                            </CardContent>
                                        </Card>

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
                                                    <Input defaultValue="의료오진사례 아카이브"/>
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
