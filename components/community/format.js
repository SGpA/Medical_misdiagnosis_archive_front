// 서버의 LocalDateTime 문자열("2026-12-24T21:55:20.192")을 "2026.12.24 21:55" 형태로 표시
export function formatDateTime(value) {
    if (!value) return ""
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value
    const pad = (n) => String(n).padStart(2, "0")
    return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

// 수정된 적이 있는지 (작성 직후 저장 시간 차이는 무시)
export function isEdited(createdAt, updatedAt) {
    if (!createdAt || !updatedAt) return false
    return new Date(updatedAt).getTime() - new Date(createdAt).getTime() > 1000
}
