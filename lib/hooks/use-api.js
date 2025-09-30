"use client"

import { useState, useEffect } from "react"

// interface UseApiOptions {
//   immediate?: boolean
// }

// interface UseApiState<T> {
//   data: T | null
//   loading: boolean
//   error: string | null
// }

export function useApi(apiCall, deps = [], options = { immediate: true }) {
  const [state, setState] = useState({
    data: null,
    loading: false,
    error: null,
  })

  const fetchData = async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const result = await apiCall()
      setState({ data: result, loading: false, error: null })
    } catch (error) {
      setState({
        data: null,
        loading: false,
        error: error instanceof Error ? error.message : "An error occurred",
      })
    }
  }

  useEffect(() => {
    if (options.immediate) {
      fetchData()
    }
  }, deps)

  return {
    ...state,
    refetch: fetchData,
  }
}
