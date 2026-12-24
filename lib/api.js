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

        // ✅ [수정] 검색 API 중복 호출 문제
        //    기존: body 가 없는 GET 에도 항상 "Content-Type: application/json" 을 붙임
        //    → 브라우저가 CORS 사전 요청(OPTIONS)을 매번 먼저 보내서 요청이 2번씩 나가는 것처럼 보였고, 왕복이 1번 더 늘었음.
        //    변경: body 가 있을 때만 기본 Content-Type 을 붙임 (GET/DELETE 는 사전 요청 없이 바로 전송)
        //    또한 기존에는 ...options 가 뒤에 있어서 options.headers 를 넘기면 위에서 합친 headers 가 통째로 덮어써졌음 → 순서 정리.
        const { headers: customHeaders, ...rest } = options
        const headers = { ...customHeaders }
        if (rest.body !== undefined && !Object.keys(headers).some((h) => h.toLowerCase() === "content-type")) {
            headers["Content-Type"] = "application/json"
        }
        const config = { ...rest, headers } // rest 에 signal(요청 취소용)도 그대로 포함됨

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
            // ✅ [수정] 의도적으로 취소한 요청(AbortController)은 오류 로그를 남기지 않음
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

    
    // 시발거 진짜로 이거 땜에 지금 다 안돼
    // ✅ [수정] 두 번째 인자로 { signal } 을 받아 요청 취소 가능하게 함 (기존 호출부는 그대로 동작)
    async getAllCases(params = {}, { signal } = {}) {

        const queryParams = new URLSearchParams();

        for (const key in params) {
            const value = params[key];

            // 4. 값이 유효한 경우(null, undefined, ""가 아님)에만 쿼리 파라미터로 추가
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
        return this.request("/auth/reset-password", { // ⬅️ 두 번째 API 주소
            method: "POST",
            credentials: "include",
            // ⬅️ 백엔드 DTO 필드명(token, newPassword)에 맞게 전송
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
    // ✅ [수정] { signal } 로 요청 취소 가능
    async getAllUniqueTags({ signal } = {}) {
        return this.request("/tags/unique", {
            method: "GET",
            signal,
        });
    }

    // 오진 사례 수정
    async updateCaseDetails (caseId, caseData) { // caseData는 { id: '...', title: '...', ... } 형태의 객체
        // 🚨 백엔드 경로와 일치해야 합니다. (POST /admin/cases/modify 로 가정)
        return this.request(`/admin/cases/${caseId}/modify`, {
            method: "POST", // POST를 사용하면 /admin/** 규칙에 의해 ADMIN 권한 보호를 받습니다.
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify(caseData), // ⭐️ 사례 전체 객체를 본문에 담아 전송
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
