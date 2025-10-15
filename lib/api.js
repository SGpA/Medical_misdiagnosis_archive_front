// API configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api"

// API client class
class ApiClient {
    constructor(baseURL = API_BASE_URL) {
        this.baseURL = baseURL
        this.token = null
    }

    setAuthToken(token) {
        this.token = token
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`
        const config = {
            headers: {
                "Content-Type": "application/json",
                ...options.headers,
            },
            ...options,
        }

        if (this.token) {
            config.headers.Authorization = `Bearer ${this.token}`
        }

        try {
            const response = await fetch(url, config)

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }

            const data = await response.json()
            return data
        } catch (error) {
            console.error("API request failed:", error)
            throw error
        }
    }

    // 경로 : /auth/login - 로그인 창
    async login(credentials) {
        // return this.request("/auth/login", {
        // method: "POST",
        // body: JSON.stringify(credentials),
        // })
        return this.request("/auth/login", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(credentials),
            credentials: "include" // 세션 쿠키 받으려면 필수
        })
    }

    async register(userData) {
        return this.request("/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(userData),
        })
    }

    async logout() {
        return this.request("/auth/logout", {
            method: "POST",
            credentials: "include" // 세션 쿠키 포함
        })
    }

    // 마이페이지, 로그인 등 정보 가져올 때 사용
    async getUserProfile() {
        return this.request("/users/profile", {
            method: "GET",
            credentials: "include" // 세션 쿠키 포함
        })
    }

    async refreshToken() {
        return this.request("/auth/refresh", {
            method: "POST",
        })
    }

    // Case endpoints

    // DB에서 사례 가져오기
    async getSearchCases(params = "") {
        return this.request()
    }


    async getCases(params = {}) {
        const queryString = new URLSearchParams(params).toString()
        return this.request(`/cases${queryString ? `?${queryString}` : ""}`)
    }

    async getCaseById(id) {
        return this.request(`/cases/${id}`)
    }

    async searchCases(query, filters = {}) {
        return this.request("/cases/search", {
            method: "POST",
            body: JSON.stringify({query, filters}),
        })
    }

    async createCase(caseData) {
        return this.request("/cases", {
            method: "POST",
            body: JSON.stringify(caseData),
        })
    }

    async updateCase(id, caseData) {
        return this.request(`/cases/${id}`, {
            method: "PUT",
            body: JSON.stringify(caseData),
        })
    }

    async deleteCase(id) {
        return this.request(`/cases/${id}`, {
            method: "DELETE",
        })
    }

    // User endpoints
    async getProfile() {
        return this.request("/users/profile", {
            method: "GET",
            credentials: "include", // 쿠키 보내기
        })
    }

    // 마이페이지 정보 업데이트
    async updateProfile(profileData) {
        return this.request("/users/profile", {
            method: "PUT",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(profileData), // 사용자가 바꾼 정보
            credentials: "include"          // 세션 쿠키 포함
        })
    }

    // 유저 계정 삭제
    async deleteAccount() {
        return this.request("/users/profile", {
            method: "DELETE",
            credentials: "include"          // 세션 쿠키 포함
        })
    }

    // 유저 비밀번호 변경
    async updateUserPassword(userId, newPassword) {
        return this.request(`/users/${userId}/password`, {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "text/plain"
            },
            body: newPassword  // 백엔드에서 @RequestBody String newPassword 받음
        });
    }


    async getBookmarks() {
        return this.request("/users/bookmarks")
    }

    async addBookmark(caseId) {
        return this.request("/users/bookmarks", {
            method: "POST",
            body: JSON.stringify({caseId}),
        })
    }

    async removeBookmark(caseId) {
        return this.request(`/users/bookmarks/${caseId}`, {
            method: "DELETE",
        })
    }

    async getSearchHistory() {
        return this.request("/users/search-history")
    }

    // ========================================================================
    // [ADMIN] 기능
    // 유저 목록 가져오기
    async getUsers(params = {}) {
        const queryString = new URLSearchParams(params).toString()
        return this.request(`/admin/users${queryString ? `?${queryString}` : ""}`, {
            method: "GET",
            credentials: "include"
        })
    }

    // 유저 삭제 버튼 기능
    async deleteUser(userId) {
        return this.request(`/admin/users/${userId}`, {
            method: "DELETE",
            credentials: "include"          // 세션 쿠키 포함
        })
    }

    async updateUserRole(userId, role) {
        return this.request(`/admin/users/${userId}/role`, {
            method: "PUT",
            body: JSON.stringify({role}),
        })
    }


    async getSystemStats() {
        return this.request("/admin/stats")
    }

    
    // 오진 사례 가져오기
    async importCases() {
        return this.request("/admin/cases/import", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
        })
    }

    // DB에서 사례 가져오기
    async getAdminCases(params = "") {
        return this.request(`/admin/cases/getCases${params}`)
    }
}

// Create and export API client instance
export const apiClient = new ApiClient()

export {ApiClient}

// Utility functions
export const handleApiError = (error) => {
    if (error.response) {
        // Server responded with error status
        return {
            message: error.response.data?.message || "Server error occurred",
            status: error.response.status,
        }
    } else if (error.request) {
        // Request was made but no response received
        return {
            message: "Network error - please check your connection",
            status: 0,
        }
    } else {
        // Something else happened
        return {
            message: error.message || "An unexpected error occurred",
            status: -1,
        }
    }
}

export const isAuthError = (error) => {
    return error.status === 401 || error.status === 403
}

// Mock data for development
export const mockCases = [
    {
        id: 1,
        title: "급성 복통으로 내원한 65세 남성 환자",
        initialDiagnosis: "급성 위염",
        finalDiagnosis: "급성 심근경색",
        specialty: "내과",
        severity: "높음",
        age: 65,
        gender: "남성",
        date: "2024.03.15",
        description: "전형적이지 않은 심근경색 증상으로 인한 오진 사례",
        symptoms: ["복통", "소화불량", "구토"],
        learningPoints: ["비전형적 심근경색 증상 인지", "심전도 해석의 중요성"],
        tags: ["심근경색", "복통", "오진"],
        createdAt: "2024-03-15T09:00:00Z",
        updatedAt: "2024-03-15T09:00:00Z",
    },
    {
        id: 2,
        title: "두통을 호소하는 45세 여성 환자",
        initialDiagnosis: "긴장성 두통",
        finalDiagnosis: "뇌동맥류",
        specialty: "신경과",
        severity: "매우 높음",
        age: 45,
        gender: "여성",
        date: "2024.03.10",
        description: "일반적인 두통으로 오인된 뇌동맥류 사례",
        symptoms: ["두통", "목 경직", "시야 장애"],
        learningPoints: ["두통의 감별진단", "신경학적 검사의 중요성"],
        tags: ["뇌동맥류", "두통", "신경과"],
        createdAt: "2024-03-10T14:30:00Z",
        updatedAt: "2024-03-10T14:30:00Z",
    },
]

export default apiClient
