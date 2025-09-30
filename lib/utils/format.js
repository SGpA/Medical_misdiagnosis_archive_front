// Formatting utilities for dates, numbers, and text

export const format = {
  date: (date, locale = "ko-KR") => {
    const d = typeof date === "string" ? new Date(date) : date
    return d.toLocaleDateString(locale)
  },

  dateTime: (date, locale = "ko-KR") => {
    const d = typeof date === "string" ? new Date(date) : date
    return d.toLocaleString(locale)
  },

  relativeTime: (date) => {
    const d = typeof date === "string" ? new Date(date) : date
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000)

    if (diffInSeconds < 60) {
      return "방금 전"
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60)
      return `${minutes}분 전`
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600)
      return `${hours}시간 전`
    } else if (diffInSeconds < 2592000) {
      const days = Math.floor(diffInSeconds / 86400)
      return `${days}일 전`
    } else {
      return format.date(d)
    }
  },

  truncate: (text, maxLength)  => {
    if (text.length <= maxLength) return text
    return text.slice(0, maxLength) + "..."
  },

  capitalize: (text) => {
    return text.charAt(0).toUpperCase() + text.slice(1)
  },

  number: (num, locale = "ko-KR") => {
    return num.toLocaleString(locale)
  },

  currency: (amount, currency = "KRW", locale = "ko-KR") => {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
    }).format(amount)
  },

  fileSize: (bytes) => {
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"]
    if (bytes === 0) return "0 Bytes"
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + " " + sizes[i]
  },
}
