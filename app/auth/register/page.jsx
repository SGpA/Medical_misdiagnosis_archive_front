"use client"

import React from "react"

import {useState} from "react"
import Link from "next/link"
import {Button} from "../../../components/ui/button"
import {Input} from "../../../components/ui/input"
import {Label} from "../../../components/ui/label"
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "../../../components/ui/card"
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "../../../components/ui/select"
import {Alert, AlertDescription} from "../../../components/ui/alert"
import {Checkbox} from "../../../components/ui/checkbox"
import {Stethoscope, Eye, EyeOff} from "lucide-react"
import apiClient from "../../../lib/api"

const specialties = [
    "내과",
    "외과",
    "소아과",
    "산부인과",
    "정형외과",
    "신경과",
    "정신건강의학과",
    "피부과",
    "안과",
    "이비인후과",
    "영상의학과",
    "병리과",
    "응급의학과",
    "가정의학과",
    "대학생",
    "대학원생",
    "교수"
]

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        specialty: "",
        institution: "",
        role: "user",
    })
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")
    const [agreedToTerms, setAgreedToTerms] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        console.log("handleSubmit 호출됨");
        setIsLoading(true)
        setError("")

        if (formData.password !== formData.confirmPassword) {
            setError("비밀번호가 일치하지 않습니다.")
            setIsLoading(false)
            return
        }

        if (!agreedToTerms) {
            setError("이용약관에 동의해주세요.")
            setIsLoading(false)
            return
        }

        try {
            const response = await apiClient.register({
                name: formData.name,
                email: formData.email,
                password: formData.password,
                specialty: formData.specialty,
                institution: formData.institution,
                role: formData.role,
            });
            // Handle successful registration
            console.log(response); // 콘솔에 성공 메시지 출력
            alert("회원가입이 완료되었습니다. 로그인 페이지로 이동합니다.")
            window.location.href = "/auth/login"
        } catch (err) {
            console.error(err);
            setError("회원가입에 실패했습니다. 다시 시도해주세요.")
        } finally {
            setIsLoading(false)
        }
    }

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        })
    }

    const handleSelectChange = (name, value) => {
        setFormData({
            ...formData,
            [name]: value,
        })
    }

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link href="/" className="inline-flex items-center space-x-2">
                        <Stethoscope className="h-8 w-8 text-primary"/>
                        <span className="text-2xl font-bold">의료오진사례</span>
                    </Link>
                </div>

                <Card>
                    <CardHeader className="text-center">
                        <CardTitle className="text-2xl">회원가입</CardTitle>
                        <CardDescription>새 계정을 만들어 의료사례 아카이브를 이용하세요</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {error && (
                                <Alert variant="destructive">
                                    <AlertDescription>{error}</AlertDescription>
                                </Alert>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="name">이름</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    type="text"
                                    placeholder="홍길동"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email">이메일</Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="your@email.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="specialty">직업구분</Label>
                                <Select onValueChange={(value) => handleSelectChange("specialty", value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="전문분야를 선택하세요"/>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {specialties.map((specialty) => (
                                            <SelectItem key={specialty} value={specialty}>
                                                {specialty}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="institution">소속기관</Label>
                                <Input
                                    id="institution"
                                    name="institution"
                                    type="text"
                                    placeholder="순천향대학교"
                                    value={formData.institution}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password">비밀번호</Label>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="비밀번호를 입력하세요"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">비밀번호 확인</Label>
                                <div className="relative">
                                    <Input
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="비밀번호를 다시 입력하세요"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        required
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    >
                                        {showConfirmPassword ? <EyeOff className="h-4 w-4"/> :
                                            <Eye className="h-4 w-4"/>}
                                    </Button>
                                </div>
                            </div>

                            <div className="flex items-center space-x-2">
                                {/*<Checkbox id="terms" checked={agreedToTerms} onCheckedChange={setAgreedToTerms}/>*/}
                                {/*<Label htmlFor="terms" className="text-sm">*/}
                                {/*    <Link href="/terms" className="text-primary hover:underline">*/}
                                {/*        이용약관*/}
                                {/*    </Link>*/}
                                {/*    과{" "}*/}
                                {/*    <Link href="/privacy" className="text-primary hover:underline">*/}
                                {/*        개인정보처리방침*/}
                                {/*    </Link>*/}
                                {/*    에 동의합니다*/}
                                {/*</Label>*/}
                            </div>

                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? "가입 중..." : "회원가입"}
                            </Button>
                        </form>

                        <div className="mt-6 text-center">
                            <div className="text-sm text-muted-foreground">
                                이미 계정이 있으신가요?{" "}
                                <Link href="/auth/login" className="text-primary hover:underline">
                                    로그인
                                </Link>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
