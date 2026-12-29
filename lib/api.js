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

        // body 있을 때만 Content-Type 붙임 (GET 에도 붙이면 CORS preflight 때문에 요청이 2번 나감)
        const { headers: customHeaders, ...rest } = options
        const headers = { ...customHeaders }
        if (rest.body !== undefined && !Object.keys(headers).some((h) => h.toLowerCase() === "content-type")) {
            headers["Content-Type"] = "application/json"
        }
        const config = { ...rest, headers } // signal 도 rest 에 들어 있음

        // if (this.token) {
        //     config.headers.Authorization = `Bearer ${this.token}`
        // }

        try {
            const response = await fetch(url, config)

            if (!response.ok) {
                // throw new Error(`HTTP error! status: ${response.status}`)
                const errorText = await response.text();
                throw new Error(errorText || `HTTP error! status: ${response.status}`);
            }

            // const data = await response.json()
            const data = await response.json()
            return data
        } catch (error) {
            // 직접 취소한 요청은 에러 로그 안 남김
            if (error?.name !== "AbortError") {
                console.error("API request failed:", error)
            }
            throw error
        }
    }

    // 경로 : /auth/login - 로그인 창
    async login(credentials) {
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
    async getCases(params = {}) {
        const queryString = new URLSearchParams(params).toString()
        return this.request(`/cases${queryString ? `?${queryString}` : ""}`)
    }

    // 상세 사례 페이지 이동할 때 사용
    async getCaseById(id) {
        console.log(id)
        return this.request(`/cases/${id}`, {
            method: "GET",
            credentials: "include",
        })
    }

    // 검색창에서 사례 가져오기
    async searchCases(query, page, size) {

        return this.request(`/cases?query=${query}&page=${page}&size=${size}`, {
            method: "GET",
        })
    }

    
    // 사례 검색 요청 (검색·필터·페이지 이동이 전부 여기를 거침)
    // 처음 만들 때 여기서 문제가 생겨 검색 기능 전체가 안 됐던 적이 있음 → 빈 값은 쿼리에 안 넣도록 처리
    // 두 번째 인자로 { signal } 넘기면 요청 취소 가능
    async getAllCases(params = {}, { signal } = {}) {

        const queryParams = new URLSearchParams();

        for (const key in params) {
            const value = params[key];

            // 값 있는 것만 쿼리 파라미터로
            if (value !== null && value !== undefined && value !== "") {
                queryParams.append(key, value);
            }
        }

        const queryString = queryParams.toString();

        const url = `/search${queryString ? `?${queryString}` : ''}`;

        // console.log("API 요청 URL:", url);

        return this.request(url, {
            method: "GET",
            credentials: "include",
            signal,
        });
    }

    async createCase(caseData) {
        return this.request("/cases", {
            method: "POST",
            body: JSON.stringify(caseData),
        })
    }

    // async updateCase(id, caseData) {
    //     return this.request(`/cases/${id}`, {
    //         method: "PUT",
    //         body: JSON.stringify(caseData),
    //     })
    // }

    async deleteCase(id) {
        return this.request(`/cases/${id}`, {
            method: "DELETE",
            credentials: "include",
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

    // 유저 비밀번호 찾기 (비밀번호 분실)
    async resetPassword(email) {
        return this.request("/auth/forgot-password", {
            method: "POST",
            credentials: "include",
            body: JSON.stringify({ email: email })
        })
    }

    // 유저 비밀번호 변경 (비밀번호 분실)
    async changePassword(token, newPassword) {
        return this.request("/auth/reset-password", {
            method: "POST",
            credentials: "include",
            // 백엔드 DTO 필드명(token, newPassword)에 맞춤
            body: JSON.stringify({
                token: token,
                newPassword: newPassword
            })
        })
    }


    async getBookmarks() {
        return this.request("/users/bookmarks", {
            method: "GET",
            credentials: 'include',
        })
    }

    async addBookmark(caseId) {
        return this.request(`/users/bookmarks/${caseId}`, {
            method: "POST",
            credentials: 'include',
        })
    }

    async removeBookmark(caseId) {
        return this.request(`/users/bookmarks/${caseId}`, {
            method: "DELETE",
            credentials: 'include',
        })
    }

    async getSearchHistory() {
        return this.request("/users/search-history")
    }

    // ===== 커뮤니티 게시판 =====
    // 읽기는 누구나, 쓰기·수정·삭제는 로그인 필요 (세션 쿠키를 보내야 하므로 credentials: "include")

    async getPosts(page = 0, size = 20, { signal } = {}) {
        return this.request(`/posts?page=${page}&size=${size}`, { method: "GET", credentials: "include", signal })
    }

    async getPost(postId, { signal } = {}) {
        return this.request(`/posts/${postId}`, { method: "GET", credentials: "include", signal })
    }

    // postData: { title, content, caseIds: [] }
    async createPost(postData) {
        return this.request("/posts", { method: "POST", credentials: "include", body: JSON.stringify(postData) })
    }

    async updatePost(postId, postData) {
        return this.request(`/posts/${postId}`, { method: "PUT", credentials: "include", body: JSON.stringify(postData) })
    }

    async deletePost(postId) {
        return this.request(`/posts/${postId}`, { method: "DELETE", credentials: "include" })
    }

    async getComments(postId, { signal } = {}) {
        return this.request(`/posts/${postId}/comments`, { method: "GET", credentials: "include", signal })
    }

    async addComment(postId, content) {
        return this.request(`/posts/${postId}/comments`, { method: "POST", credentials: "include", body: JSON.stringify({ content }) })
    }

    async deleteComment(commentId) {
        return this.request(`/comments/${commentId}`, { method: "DELETE", credentials: "include" })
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
            method: "PATCH", // 일부분만 수정할 때 사용
            headers: {
                "Content-Type": "application/json",
            },
            credentials:"include",
            // 새 역할을 요청 본문에 담아 전송
            body: JSON.stringify({ role: role }),
        });
    }


    async getSystemStats() {
        return this.request("/admin/stats")
    }

    // 검색 시 태그 활용
    // signal 넘기면 요청 취소 가능
    async getAllUniqueTags({ signal } = {}) {
        return this.request("/tags/unique", {
            method: "GET",
            signal,
        });
    }

    // 오진 사례 수정
    async updateCaseDetails (caseId, caseData) { // caseData는 { id: '...', title: '...', ... } 형태의 객체
        // POST /admin/cases/{caseId}/modify
        return this.request(`/admin/cases/${caseId}/modify`, {
            method: "POST", // /admin/** 라서 관리자만 가능
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify(caseData), // 사례 객체 통째로 전송
        })
    }
    
    // 오진 사례 가져오기
    async importCases() {
        return this.request("/admin/cases/import", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
        })
    }

    // 진행 중인 사례 가져오기 중지
    async cancelImportCases() {
        return this.request("/admin/cases/import/cancel", {
            method: "POST",
            credentials: "include",
        })
    }

    // DB에서 사례 가져오기
    async getAdminCases(page, size) {
        const zeroBasedPage = page - 1;

        const queryString = `?page=${zeroBasedPage}&size=${size}`;

        return this.request(`/admin/cases/getCases${queryString}`, {
            method: "GET",
            credentials: "include"
        });
    }

    // 챗봇
    async sendChatMessage(prompt) {
        return this.request("/chat", {
            method: "POST",
            body: JSON.stringify({ prompt: prompt }),
            headers: { "Content-Type": "application/json" }
            // 챗봇은 permitAll이므로 credentials는 생략 가능
        });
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

// 서버가 { "message": "..." } 로 보낸 오류 문구를 꺼냄 (request() 는 응답 본문을 Error.message 에 그대로 담아 던짐)
export const getErrorMessage = (error, fallback = "요청을 처리하지 못했습니다.") => {
    try {
        const parsed = JSON.parse(error?.message)
        if (parsed?.message) return parsed.message
    } catch {
        // JSON 이 아니면 아래로
    }
    return fallback
}

export const isAuthError = (error) => {
    return error.status === 401 || error.status === 403
}

export default apiClient
