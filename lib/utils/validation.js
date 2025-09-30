// Validation utilities for forms and data

export const validation = {
  email: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  },

  password: (password) => {
    const errors= [];

    if (password.length < 8) {
      errors.push("비밀번호는 최소 8자 이상이어야 합니다")
    }

    if (!/[A-Z]/.test(password)) {
      errors.push("대문자를 포함해야 합니다")
    }

    if (!/[a-z]/.test(password)) {
      errors.push("소문자를 포함해야 합니다")
    }

    if (!/\d/.test(password)) {
      errors.push("숫자를 포함해야 합니다")
    }

    return {
      isValid: errors.length === 0,
      errors,
    }
  },

  required: (value) => {
    if (typeof value === "string") {
      return value.trim().length > 0
    }
    return value !== null && value !== undefined
  },

  minLength: (value, min) => {
    return value.length >= min
  },

  maxLength: (value, max) => {
    return value.length <= max
  },

  phoneNumber: (phone) => {
    const phoneRegex = /^[0-9]{2,3}-[0-9]{3,4}-[0-9]{4}$/
    return phoneRegex.test(phone)
  },
}

export function validateForm (data,rules) {
  const errors = {} ;
  let isValid = true;

  for (const field in rules) {
    const fieldRules = rules[field]
    const fieldErrors = []

    for (const rule of fieldRules) {
      const result = rule(data[field])
      if (typeof result === "boolean") {
        if (!result) {
          fieldErrors.push(`${field} is invalid`)
          isValid = false
        }
      } else {
        if (!result.isValid) {
          fieldErrors.push(...result.errors)
          isValid = false
        }
      }
    }

    if (fieldErrors.length > 0) {
      errors[field] = fieldErrors
    }
  }

  return { isValid, errors }
}
