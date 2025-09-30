// Application constants and configuration

export const APP_CONFIG = {
  name: "의료오진사례 아카이브",
  description: "의료업계 종사자와 학생들을 위한 전문적인 의료오진사례 데이터베이스",
  version: "1.0.0",
  author: "Medical Archive Team",
  contact: {
    email: "contact@medical-archive.com",
    phone: "02-1234-5678",
  },
}

export const API_ENDPOINTS = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    logout: "/auth/logout",
    refresh: "/auth/refresh",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
  },
  cases: {
    list: "/cases",
    detail: "/cases/:id",
    search: "/cases/search",
    create: "/cases",
    update: "/cases/:id",
    delete: "/cases/:id",
  },
  users: {
    profile: "/user/profile",
    bookmarks: "/user/bookmarks",
    searchHistory: "/user/search-history",
    settings: "/user/settings",
  },
  admin: {
    users: "/admin/users",
    cases: "/admin/cases",
    analytics: "/admin/analytics",
    settings: "/admin/settings",
  },
}

export const MEDICAL_SPECIALTIES = [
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
  "마취통증의학과",
  "진단검사의학과",
  "핵의학과",
  "방사선종양학과",
  "재활의학과",
  "예방의학과",
  "직업환경의학과",
  "기타",
]

export const SEVERITY_LEVELS = [
  { value: "low", label: "낮음", color: "green" },
  { value: "medium", label: "보통", color: "yellow" },
  { value: "high", label: "높음", color: "orange" },
  { value: "critical", label: "심각", color: "red" },
]

export const AGE_GROUPS = ["20세 미만", "20-30세", "30-40세", "40-50세", "50-60세", "60-70세", "70세 이상"]

export const PAGINATION_SIZES = [10, 20, 50, 100]

export const LOCAL_STORAGE_KEYS = {
  authToken: "auth_token",
  userPreferences: "user_preferences",
  searchHistory: "search_history",
  bookmarks: "bookmarks",
  theme: "theme",
}

export const ROUTES = {
  home: "/",
  cases: "/cases",
  caseDetail: "/cases/:id",
  search: "/search",
  myPage: "/my-page",
  admin: "/admin",
  login: "/auth/login",
  register: "/auth/register",
  forgotPassword: "/auth/forgot-password",
}
