"use client"

import {useState} from "react"
import {useRouter} from "next/navigation"
import Link from "next/link"
import {Button} from "./ui/button"
import {Input} from "./ui/input"
import {
    NavigationMenu,
    // NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    // NavigationMenuTrigger,
} from "./ui/navigation-menu"
import {Search, Menu, X, Stethoscope} from "lucide-react"
import apiClient from "../lib/api"
import { useUser } from "../context/usercontext" // ✅ Context 추가

export function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const router = useRouter()

    // 유저 정보 가져오는 코드
    const { user, setUser } = useUser();
    // console.log("Header user:", user);
    // if (loading) return null;

    const handleSearch = (e) => {
        e.preventDefault()

        const page = 0;
        const size = 10;

        if (searchQuery.trim()) {
            //router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
            router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}&page=${page}&size=${size}`)
            setSearchQuery("")
        }
    }

    const handleSearchInput = (e) => {
        setSearchQuery(e.target.value)
    }

    const handleKeyPress = (e) => {
        if (e.key === "Enter") {
            handleSearch(e)
        }
    }

    // 마이페이지 불러오는 코드
    const handleMypageClick = (e) => {
        e.preventDefault(); // 기본 Link 이동 막기
        if (!user) {
            alert("로그인이 필요합니다.");
            router.push("/auth/login");
            return;
        }
        router.push("/my-page");
    };

    // 사례 검색 불러오는 코드
    const handleCasesClick = (e) => {
        e.preventDefault(); // 기본 Link 이동 막기
        router.push("/search");
    };


    // 로그아웃 버튼 클릭시
    const handleLogout = async () => {
        await apiClient.logout();
        setUser(null)
        router.push("/")
    }


    return (
        <header
            className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto px-4">
                <div className="flex h-16 items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="flex items-center space-x-2">
                        <Stethoscope className="h-8 w-8 text-primary"/>
                        <span className="text-xl font-bold">의료오진사례</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <NavigationMenu className="hidden md:flex">
                        <NavigationMenuList>
                            <NavigationMenuItem>
                                <NavigationMenuLink asChild>
                                    <Link
                                        href="/search"
                                        // onClick={handleCasesClick}
                                        className="group inline-flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none disabled:pointer-events-none disabled:opacity-50"
                                    >
                                    사례 검색
                                    </Link>
                                </NavigationMenuLink>
                                {/*<NavigationMenuTrigger></NavigationMenuTrigger>*/}
                                {/*<NavigationMenuContent>*/}
                                {/*    <div className="grid gap-3 p-6 w-[400px]">*/}
                                {/*        <NavigationMenuLink asChild>*/}
                                {/*            <Link*/}
                                {/*                href="/cases"*/}
                                {/*                className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"*/}
                                {/*            >*/}
                                {/*                <div className="text-sm font-medium leading-none">전체 사례</div>*/}
                                {/*                <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">*/}
                                {/*                    모든 의료오진사례를 검색하고 탐색하세요*/}
                                {/*                </p>*/}
                                {/*            </Link>*/}
                                {/*        </NavigationMenuLink>*/}
                                {/*        /!*<NavigationMenuLink asChild>*!/*/}
                                {/*        /!*    <Link*!/*/}
                                {/*        /!*        href="/search"*!/*/}
                                {/*        /!*        className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"*!/*/}
                                {/*        /!*    >*!/*/}
                                {/*        /!*        <div className="text-sm font-medium leading-none">고급 검색</div>*!/*/}
                                {/*        /!*        <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">*!/*/}
                                {/*        /!*            상세한 필터로 원하는 사례를 찾아보세요*!/*/}
                                {/*        /!*        </p>*!/*/}
                                {/*        /!*    </Link>*!/*/}
                                {/*        /!*</NavigationMenuLink>*!/*/}
                                {/*    </div>*/}
                                {/*</NavigationMenuContent>*/}
                            </NavigationMenuItem>

                            <NavigationMenuItem>
                                <NavigationMenuLink asChild>
                                    <Link
                                        href="/my-page"
                                        onClick={handleMypageClick}
                                        className="group inline-flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none disabled:pointer-events-none disabled:opacity-50"
                                    >
                                        마이페이지
                                    </Link>
                                </NavigationMenuLink>
                            </NavigationMenuItem>
                        </NavigationMenuList>
                    </NavigationMenu>

                    {/* Search Bar */}
                    <div className="hidden md:flex items-center space-x-2 flex-1 max-w-sm mx-4">
                        <form onSubmit={handleSearch} className="relative flex-1">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground"/>
                            <Input
                                placeholder="검색어를 입력하세요"
                                className="pl-8"
                                value={searchQuery}
                                onChange={handleSearchInput}
                                onKeyPress={handleKeyPress}
                            />
                        </form>
                    </div>

                    {/* 로그인 시 '로그아웃' 버튼과 '로그인 정보' 뜨게 함 */}
                    <div className="hidden md:flex items-center space-x-2">
                        {user ? (
                            <>
                                <span className="text-sm font-medium">{user.name}님 환영합니다</span>

                                {user.role === "ADMIN" && (
                                    <Button variant="ghost" asChild>
                                        <Link href="/admin">관리자 페이지</Link>
                                    </Button>
                                )}

                                <Button variant="ghost" onClick={handleLogout}>
                                    로그아웃
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button variant="ghost" asChild>
                                    <Link href="/auth/login">로그인</Link>
                                </Button>
                                <Button asChild>
                                    <Link href="/auth/register">회원가입</Link>
                                </Button>
                            </>
                        )}
                    </div>


                    {/* Mobile Menu Button */}
                    <Button variant="ghost" size="icon" className="md:hidden"
                            onClick={() => setIsMenuOpen(!isMenuOpen)}>
                        {isMenuOpen ? <X className="h-6 w-6"/> : <Menu className="h-6 w-6"/>}
                    </Button>
                </div>

                {/* Mobile Menu */}
                {isMenuOpen && (
                    <div className="md:hidden border-t py-4">
                        <div className="flex flex-col space-y-4">
                            <form onSubmit={handleSearch} className="relative">
                                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground"/>
                                <Input
                                    placeholder="사례 검색..."
                                    className="pl-8"
                                    value={searchQuery}
                                    onChange={handleSearchInput}
                                    onKeyPress={handleKeyPress}
                                />
                            </form>
                            <Link href="/cases" className="text-sm font-medium">
                                전체 사례
                            </Link>
                            <Link href="/search" className="text-sm font-medium">
                                고급 검색
                            </Link>
                            <Link href="/my-page" className="text-sm font-medium">
                                마이페이지
                            </Link>
                            <div className="flex space-x-2 pt-4">
                                <Button variant="ghost" asChild className="flex-1">
                                    <Link href="/auth/login">로그인</Link>
                                </Button>
                                <Button asChild className="flex-1">
                                    <Link href="/auth/register">회원가입</Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </header>
    )
}
