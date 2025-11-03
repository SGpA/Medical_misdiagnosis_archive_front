"use client"

import Link from "next/link"
import { Stethoscope } from "lucide-react"
import { useUser } from "../context/usercontext"
import {useRouter} from "next/navigation"; // ✅ Context 추가

export function Footer() {

  const router = useRouter()
  // 유저 정보 가져오는 코드
  const { user, setUser, loading } = useUser();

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


  return (
    <footer className="bg-muted border-t">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Logo and Description */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center space-x-2 mb-4">
              <Stethoscope className="h-6 w-6 text-primary" />
              <span className="text-lg font-bold">의료오진사례 아카이브</span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed">
              의료업계 종사자, 대학생, 교수님들을 위한 의료 오진 사례 모음 데이터베이스입니다.<br/>
              학습용으로 활용 가능합니다.<br/>
              관리자 문의 : batsal1012@naver.com<br/>
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">빠른 링크</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/search" className="text-muted-foreground hover:text-foreground">
                  전체 사례
                </Link>
              </li>
              <li>
                <Link href="/" className="text-muted-foreground hover:text-foreground">
                  홈페이지
                </Link>
              </li>
              <li>
                <Link href="/my-page"  onClick={handleMypageClick} className="text-muted-foreground hover:text-foreground">
                  마이페이지
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-muted-foreground hover:text-foreground">
                  관리자
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold mb-4">지원</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="text-muted-foreground hover:text-foreground">
                  도움말
                </Link>
              </li>
              <li>
                <Link href="/" className="text-muted-foreground hover:text-foreground">
                  문의하기
                </Link>
              </li>
              <li>
                <Link href="/" className="text-muted-foreground hover:text-foreground">
                  개인정보처리방침
                </Link>
              </li>
              <li>
                <Link href="/" className="text-muted-foreground hover:text-foreground">
                  이용약관
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2025 의료 오진 사례 '오해'. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
