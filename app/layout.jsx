import {Inter} from "next/font/google"
import "./globals.css"
import {Header} from "../components/header"
import {Footer} from "../components/footer"
import {ThemeProvider} from "../components/theme-provider"
import {Toaster} from "../components/ui/toaster"
import {ErrorBoundary} from "../components/error-boundary"
import {UserProvider} from "../context/usercontext"
import { Toaster as CustomToaster } from "../components/ui/toaster" // ⬅️ Toaster 컴포넌트 (이름 변경)
import { ToastProvider } from "../components/ui/toast"
import {ChatbotButton} from "../components/ChatbotButton";             // ⬅️ ToastProvider 컴포넌트

const inter = Inter({subsets: ["latin"]})

export const metadata = {
    icons: {
        icon: '/images/favicon-32x32.png',
    },

    title: "의료오진사례",
    description: "의료 전문가와 학생들을 위한 오진사례 학습 플랫폼",
    generator: 'v0.app'
}

export default function RootLayout({children}) {
    return (
        <html lang="ko" suppressHydrationWarning>
        <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            <ErrorBoundary>
                <UserProvider>
                    <div className="min-h-screen flex flex-col">
                        <Header/>
                        <main className="flex-1">{children}</main>
                        <Footer/>
                    </div>

                    <ToastProvider>
                        <CustomToaster/> {/* ⬅️ CustomToaster 사용 */}
                    </ToastProvider>

                    <ChatbotButton />
                </UserProvider>
            </ErrorBoundary>
        </ThemeProvider>
        </body>
        </html>
    )
}
