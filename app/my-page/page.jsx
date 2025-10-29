"use client"

import {useState, useEffect} from "react"
import {useRouter} from "next/navigation";
import {Button} from "../../components/ui/button"
import {Input} from "../../components/ui/input"
import {Label} from "../../components/ui/label"
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "../../components/ui/card"
import {Badge} from "../../components/ui/badge"
import {Tabs, TabsContent, TabsList, TabsTrigger} from "../../components/ui/tabs"
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "../../components/ui/select"
import {Textarea} from "../../components/ui/textarea"
import {Switch} from "../../components/ui/switch"
import {Separator} from "../../components/ui/separator"
import {Avatar, AvatarFallback, AvatarImage} from "../../components/ui/avatar"
import {User, Bookmark, Clock, Bell, Shield, Download, Trash2, Edit, Eye} from "lucide-react"
import {CaseCard} from "../../components/case-card"
import apiClient from "../../lib/api";

export default function MyPage() {

    const [bookmarkedCases, setBookmarkedCases] = useState([])
    const [searchHistory, setSearchHistory] = useState([])
    const [settings, setSettings] = useState({
        emailNotifications: true,
        pushNotifications: false,
        weeklyDigest: true,
        caseRecommendations: true,
    })
    // 유저 정보 가져옴
    const [user, setUser] = useState(null)
    const router = useRouter();
    const [currentBookmarkPage, setCurrentBookmarkPage] = useState(0);
    const CASES_PER_PAGE = 4; // 한 페이지당 4개씩
    const totalBookmarkPages = Math.ceil(bookmarkedCases.length / CASES_PER_PAGE);
    const startIndex = currentBookmarkPage * CASES_PER_PAGE;
    const endIndex = startIndex + CASES_PER_PAGE;

    // 현재 페이지에 표시할 사례 목록
    const casesToDisplay = bookmarkedCases.slice(startIndex, endIndex);

    // 유저 데이터 가져와서 mock 대신 사용
    useEffect(() => {
        apiClient.getUserProfile().then((data) => {
            setUser(data)
        })
    }, [])


    useEffect(() => {
        // ⭐️ user가 존재하고 ID가 있을 때만 실행
        if (user && user.id) {
            apiClient.getBookmarks()
                .then((data) => {
                    // API는 CaseDto 배열을 반환합니다.
                    setBookmarkedCases(data || []);
                    console.log("북마크 목록 로드 성공:", data.length, "건");
                })
                .catch(error => {
                    console.error("북마크 목록 로드 실패:", error);
                    // 401 오류는 무시 (로그인 안된 상태로 간주)
                });
        }
    }, [user]);

    // 마이페이지에서 유저 정보 업데이트 할 때 사용
    const handleProfileUpdate = async () => {
        // Handle profile update
        // console.log("Profile updated:", user)

        try {
            // 1. 서버에 폼 데이터 보내기
            const updatedData = await apiClient.updateProfile(user)

            // 2. 서버가 반환한 데이터로 상태 갱신
            setUser(updatedData)
            console.log("Profile updated:", updatedData)
        } catch (error) {
            console.error("Failed to update profile:", error)
        }
    }

    // 계정 삭제 기능
    const handleDeleteAccount = async () => {
        const confirmed = window.confirm("계정을 삭제하시겠습니까?");
        if (!confirmed) return;

        try {
            await apiClient.deleteAccount();
            setUser(null);           // 상태 초기화
            alert("계정이 삭제되었습니다.");
            router.push("/");         // 홈 이동
        } catch (error) {
            console.error("계정 삭제 실패:", error);
            alert("계정 삭제에 실패했습니다. 다시 시도해주세요.");
        }
    }

    // 비밀번호 변경 기능
    const [newPassword, setNewPassword] = useState("");
    const handleUpdatePassword = async () => {
        try {
            await apiClient.updateUserPassword(user.id, newPassword); // user 전체 말고 id + 비밀번호만
            alert("비밀번호가 변경되었습니다.");
            window.location.href = "/auth/login";
        } catch (error) {
            console.error("비밀번호 변경 실패:", error);
            alert("비밀번호 변경에 실패했습니다. 다시 시도해주세요.");
        }
    }

    const handleSettingsUpdate = (key, value) => {
        setSettings((prev) => ({...prev, [key]: value}))
    }

    const removeBookmark = (caseId) => {
        setBookmarkedCases((prev) => prev.filter((c) => c.id !== caseId))
    }

    const clearSearchHistory = () => {
        setSearchHistory([])
    }


    // 로그인 체크용
    useEffect(() => {
        if (user === null) return; // 아직 데이터 로딩 중이면 아무 것도 안 함

        if (!user) {
            router.push("/auth/login"); // 로그인 안 된 경우 리다이렉트
        }
    }, [user, router]);

    // 로그인 되었는지 (세션에 유저 있는지 확인)하고 이동
    if (!user) {
        return null; // 렌더링 안함
    } else
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-6xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold mb-2">마이페이지</h1>
                        <p className="text-muted-foreground">개인 정보와 학습 활동을 관리하세요</p>
                    </div>

                    <Tabs defaultValue="profile" className="w-full">
                        <div>
                            <TabsList className="grid w-full grid-cols-3">
                                <TabsTrigger value="profile">프로필</TabsTrigger>
                                <TabsTrigger value="bookmarks">북마크</TabsTrigger>
                                {/*<TabsTrigger value="history">검색 기록</TabsTrigger>*/}
                                <TabsTrigger value="settings">설정</TabsTrigger>
                            </TabsList>
                        </div>
                        {/* Profile Tab */}
                        <TabsContent value="profile" className="mt-6">
                            <div className="grid lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-2">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                <User className="h-5 w-5"/>
                                                개인 정보
                                            </CardTitle>
                                            <CardDescription>프로필 정보를 수정할 수 있습니다</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-6">
                                            <div className="flex items-center gap-6">
                                                {/*<Avatar className="h-20 w-20">*/}
                                                {/*    <AvatarImage src={user.avatar || "/placeholder.svg"}/>*/}
                                                {/*    <AvatarFallback*/}
                                                {/*        className="text-lg">{user.name.charAt(0)}</AvatarFallback>*/}
                                                {/*</Avatar>*/}
                                                {/*<div>*/}
                                                {/*    <Button variant="outline" size="sm">*/}
                                                {/*        사진 변경*/}
                                                {/*    </Button>*/}
                                                {/*    <p className="text-sm text-muted-foreground mt-1">JPG, PNG 파일만 업로드*/}
                                                {/*        가능합니다</p>*/}
                                                {/*</div>*/}
                                            </div>

                                            <div className="grid md:grid-cols-2 gap-4">
                                                <div>
                                                    <Label htmlFor="name">이름</Label>
                                                    <Input
                                                        id="name"
                                                        value={user.name}
                                                        onChange={(e) => setUser((prev) => ({
                                                            ...prev,
                                                            name: e.target.value
                                                        }))}
                                                    />
                                                </div>
                                                <div>
                                                    <Label htmlFor="email">이메일</Label>
                                                    <Input
                                                        id="email"
                                                        type="email"
                                                        value={user.email}
                                                        onChange={(e) => setUser((prev) => ({
                                                            ...prev,
                                                            email: e.target.value
                                                        }))}
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid md:grid-cols-2 gap-4">
                                                <div>
                                                    <Label htmlFor="specialty">전문분야</Label>
                                                    <Select
                                                        value={user.specialty}
                                                        onValueChange={(value) => setUser((prev) => ({
                                                            ...prev,
                                                            specialty: value
                                                        }))}
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue/>
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="내과">내과</SelectItem>
                                                            <SelectItem value="외과">외과</SelectItem>
                                                            <SelectItem value="소아과">소아과</SelectItem>
                                                            <SelectItem value="산부인과">산부인과</SelectItem>
                                                            <SelectItem value="정형외과">정형외과</SelectItem>
                                                            <SelectItem value="신경과">신경과</SelectItem>
                                                            <SelectItem value="정신건강의학과">정신건강의학과</SelectItem>
                                                            <SelectItem value="피부과">피부과</SelectItem>
                                                            <SelectItem value="안과">안과</SelectItem>
                                                            <SelectItem value="이비인후과">이비인후과</SelectItem>
                                                            <SelectItem value="병리과">병리과</SelectItem>
                                                            <SelectItem value="영상의학과">영상의학과</SelectItem>
                                                            <SelectItem value="가정의학과">가정의학과</SelectItem>
                                                            <SelectItem value="대학생">대학생</SelectItem>
                                                            <SelectItem value="대학원생">대학원생</SelectItem>
                                                            <SelectItem value="교수">교수</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div>
                                                    {/*<Label htmlFor="experience">경력</Label>*/}
                                                    {/*<Input*/}
                                                    {/*    id="experience"*/}
                                                    {/*    value={user.experience}*/}
                                                    {/*    onChange={(e) => setUser((prev) => ({*/}
                                                    {/*        ...prev,*/}
                                                    {/*        experience: e.target.value*/}
                                                    {/*    }))}*/}
                                                    {/*/>*/}
                                                </div>
                                            </div>

                                            <div>
                                                <Label htmlFor="institution">소속 기관</Label>
                                                <Input
                                                    id="institution"
                                                    value={user.institution}
                                                    onChange={(e) => setUser((prev) => ({
                                                        ...prev,
                                                        institution: e.target.value
                                                    }))}
                                                />
                                            </div>

                                            <div>
                                                <Label htmlFor="bio">자기소개</Label>
                                                <Textarea
                                                    id="bio"
                                                    value={user.bio}
                                                    onChange={(e) => setUser((prev) => ({
                                                        ...prev,
                                                        bio: e.target.value
                                                    }))}
                                                    rows={4}
                                                />
                                            </div>

                                            <Button onClick={handleProfileUpdate}>프로필 저장</Button>
                                        </CardContent>
                                    </Card>
                                </div>

                                <div>
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>학습 통계</CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm">북마크한 사례</span>
                                                <Badge variant="secondary">{bookmarkedCases.length}건</Badge>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm">검색 기록</span>
                                                <Badge variant="secondary">{searchHistory.length}건</Badge>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm">가입일</span>
                                                <span
                                                    className="text-sm text-muted-foreground">{user.createdAt?.slice(0, 10)}</span>
                                            </div>
                                            {/*<div className="flex justify-between items-center">
                                                <span className="text-sm">마지막 접속</span>
                                                <span className="text-sm text-muted-foreground">오늘</span>
                                            </div>*/}
                                        </CardContent>
                                    </Card>
                                </div>
                            </div>
                        </TabsContent>

                        {/* Bookmarks Tab */}
                        <TabsContent value="bookmarks" className="mt-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Bookmark className="h-5 w-5"/>
                                        북마크한 사례
                                    </CardTitle>
                                    <CardDescription>관심있는 사례들을 저장하고 관리하세요</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {bookmarkedCases.length > 0 ? (
                                        <>
                                            <div className="grid md:grid-cols-2 gap-6">
                                                {casesToDisplay.map((case_) => ( // ⬅️ casesToDisplay 사용
                                                    <div key={case_.id} className="relative">
                                                        <CaseCard case={case_} user={user}/>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="absolute top-2 right-2"
                                                            onClick={() => removeBookmark(case_.id)}
                                                        >
                                                            <Trash2 className="h-4 w-4"/>
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* ⭐️ 2. 페이지네이션 버튼 추가 */}
                                            {totalBookmarkPages > 1 && (
                                                <div className="flex justify-center mt-6 space-x-2">
                                                    <Button
                                                        variant="outline"
                                                        onClick={() => setCurrentBookmarkPage(currentBookmarkPage - 1)}
                                                        disabled={currentBookmarkPage === 0}
                                                    >
                                                        이전
                                                    </Button>
                                                    {/* 현재 페이지/전체 페이지 표시 */}
                                                    <span className="flex items-center text-sm font-medium">
                                {currentBookmarkPage + 1} / {totalBookmarkPages}
                            </span>
                                                    <Button
                                                        variant="outline"
                                                        onClick={() => setCurrentBookmarkPage(currentBookmarkPage + 1)}
                                                        disabled={currentBookmarkPage === totalBookmarkPages - 1}
                                                    >
                                                        다음
                                                    </Button>
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <div className="text-center py-12">
                                            <Bookmark className="h-12 w-12 text-muted-foreground mx-auto mb-4"/>
                                            <h3 className="text-lg font-medium mb-2">북마크한 사례가 없습니다</h3>
                                            <Button variant="outline" asChild>
                                                <a href="/search">사례 탐색하기</a>
                                            </Button>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* History Tab */}
                        {/*<TabsContent value="history" className="mt-6">*/}
                        {/*    <Card>*/}
                        {/*        <CardHeader>*/}
                        {/*            <div className="flex justify-between items-center">*/}
                        {/*                <div>*/}
                        {/*                    <CardTitle className="flex items-center gap-2">*/}
                        {/*                        <Clock className="h-5 w-5"/>*/}
                        {/*                        검색 기록*/}
                        {/*                    </CardTitle>*/}
                        {/*                    <CardDescription>최근 검색한 키워드들을 확인하세요</CardDescription>*/}
                        {/*                </div>*/}
                        {/*                {searchHistory.length > 0 && (*/}
                        {/*                    <Button variant="outline" size="sm" onClick={clearSearchHistory}>*/}
                        {/*                        <Trash2 className="mr-2 h-4 w-4"/>*/}
                        {/*                        전체 삭제*/}
                        {/*                    </Button>*/}
                        {/*                )}*/}
                        {/*            </div>*/}
                        {/*        </CardHeader>*/}
                        {/*        <CardContent>*/}
                        {/*            {searchHistory.length > 0 ? (*/}
                        {/*                <div className="space-y-4">*/}
                        {/*                    {searchHistory.map((item, index) => (*/}
                        {/*                        <div key={index}*/}
                        {/*                             className="flex items-center justify-between p-4 border rounded-lg">*/}
                        {/*                            <div>*/}
                        {/*                                <p className="font-medium">{item.query}</p>*/}
                        {/*                                <p className="text-sm text-muted-foreground">*/}
                        {/*                                    {item.date} • {item.results}건의 결과*/}
                        {/*                                </p>*/}
                        {/*                            </div>*/}
                        {/*                            <div className="flex gap-2">*/}
                        {/*                                <Button variant="ghost" size="sm" asChild>*/}
                        {/*                                    <a href={`/search?q=${encodeURIComponent(item.query)}`}>*/}
                        {/*                                        <Eye className="h-4 w-4"/>*/}
                        {/*                                    </a>*/}
                        {/*                                </Button>*/}
                        {/*                                <Button variant="ghost" size="sm">*/}
                        {/*                                    <Trash2 className="h-4 w-4"/>*/}
                        {/*                                </Button>*/}
                        {/*                            </div>*/}
                        {/*                        </div>*/}
                        {/*                    ))}*/}
                        {/*                </div>*/}
                        {/*            ) : (*/}
                        {/*                <div className="text-center py-12">*/}
                        {/*                    <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4"/>*/}
                        {/*                    <h3 className="text-lg font-medium mb-2">검색 기록이 없습니다</h3>*/}
                        {/*                    <p className="text-muted-foreground mb-4">사례를 검색하면 여기에 기록이 남습니다</p>*/}
                        {/*                    <Button variant="outline" asChild>*/}
                        {/*                        <a href="/search">검색하기</a>*/}
                        {/*                    </Button>*/}
                        {/*                </div>*/}
                        {/*            )}*/}
                        {/*        </CardContent>*/}
                        {/*    </Card>*/}
                        {/*</TabsContent>*/}

                        {/* Settings Tab */}
                        <TabsContent value="settings" className="mt-6">
                            <div className="space-y-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Bell className="h-5 w-5"/>
                                            알림 설정
                                        </CardTitle>
                                        <CardDescription>알림 수신 방법을 설정하세요</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <Label htmlFor="email-notifications">이메일 알림</Label>
                                                <p className="text-sm text-muted-foreground">새로운 사례와 업데이트를 이메일로 받습니다</p>
                                            </div>
                                            <Switch
                                                id="email-notifications"
                                                checked={settings.emailNotifications}
                                                onCheckedChange={(checked) => handleSettingsUpdate("emailNotifications", checked)}
                                            />
                                        </div>

                                        <Separator/>

                                        <div className="flex items-center justify-between">
                                            <div>
                                                <Label htmlFor="push-notifications">푸시 알림</Label>
                                                <p className="text-sm text-muted-foreground">브라우저 푸시 알림을 받습니다</p>
                                            </div>
                                            <Switch
                                                id="push-notifications"
                                                checked={settings.pushNotifications}
                                                onCheckedChange={(checked) => handleSettingsUpdate("pushNotifications", checked)}
                                            />
                                        </div>

                                        <Separator/>

                                        <div className="flex items-center justify-between">
                                            <div>
                                                <Label htmlFor="weekly-digest">주간 요약</Label>
                                                <p className="text-sm text-muted-foreground">매주 새로운 사례 요약을 받습니다</p>
                                            </div>
                                            <Switch
                                                id="weekly-digest"
                                                checked={settings.weeklyDigest}
                                                onCheckedChange={(checked) => handleSettingsUpdate("weeklyDigest", checked)}
                                            />
                                        </div>

                                        <Separator/>

                                        <div className="flex items-center justify-between">
                                            <div>
                                                <Label htmlFor="case-recommendations">사례 추천</Label>
                                                <p className="text-sm text-muted-foreground">관심 분야에 맞는 사례를 추천받습니다</p>
                                            </div>
                                            <Switch
                                                id="case-recommendations"
                                                checked={settings.caseRecommendations}
                                                onCheckedChange={(checked) => handleSettingsUpdate("caseRecommendations", checked)}
                                            />
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Shield className="h-5 w-5"/>
                                            계정 관리
                                        </CardTitle>
                                        <CardDescription>계정 보안과 데이터를 관리하세요</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">

                                        <div>
                                            <input
                                                type="password"
                                                placeholder="새 비밀번호 입력"
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                                className="border p-2 rounded w-full mb-2"
                                            />
                                            <Button
                                                variant="outline"
                                                className="w-full justify-start bg-transparent"
                                                onClick={handleUpdatePassword}
                                            >
                                                <Edit className="mr-2 h-4 w-4"/>
                                                비밀번호 변경
                                            </Button>
                                        </div>
                                        {/*
                                        <Button variant="outline" className="w-full justify-start bg-transparent" onClick={handleUpdatePassword}>
                                            <Edit className="mr-2 h-4 w-4"/>
                                            비밀번호 변경
                                        </Button>*/}
                                        {/*<Button variant="outline" className="w-full justify-start bg-transparent">*/}
                                        {/*    <Download className="mr-2 h-4 w-4"/>*/}
                                        {/*    데이터 내보내기*/}
                                        {/*</Button>*/}
                                        <Button variant="destructive" className="w-full justify-start"
                                                onClick={handleDeleteAccount}>
                                            <Trash2 className="mr-2 h-4 w-4"/>
                                            계정 삭제
                                        </Button>
                                    </CardContent>
                                </Card>
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        )
}
