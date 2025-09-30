"use client"

import { useState, useEffect } from "react"
import { Badge } from "./ui/badge"
import { Card, CardContent } from "./ui/card"
import { Search, TrendingUp } from "lucide-react"

// interface SearchSuggestionsProps {
//   query: string
//   onSuggestionClick: (suggestion: string) => void
//   className?: string
// }

// Mock popular searches and suggestions
const popularSearches = ["흉통 심근경색", "뇌졸중 저혈당", "복통 충수염", "호흡곤란 천식", "두통 뇌종양", "발열 감염"]

const medicalTerms = [
  "급성 심근경색",
  "뇌졸중",
  "충수염",
  "위식도역류질환",
  "저혈당증",
  "난소낭종",
  "폐렴",
  "천식",
  "편두통",
  "갑상선기능항진증",
]

export function SearchSuggestions({ query, onSuggestionClick, className }) {
  const [suggestions, setSuggestions] = useState([])
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (query.length > 0) {
      // Filter suggestions based on query
      const filtered = medicalTerms.filter((term) => term.toLowerCase().includes(query.toLowerCase())).slice(0, 5)

      setSuggestions(filtered)
      setIsVisible(filtered.length > 0)
    } else {
      setSuggestions(popularSearches.slice(0, 6))
      setIsVisible(true)
    }
  }, [query])

  if (!isVisible) return null

  return (
    <Card className={className}>
      <CardContent className="p-4">
        <div className="space-y-3">
          {query.length === 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-muted-foreground">인기 검색어</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {popularSearches.map((search) => (
                  <Badge
                    key={search}
                    variant="outline"
                    className="cursor-pointer hover:bg-accent"
                    onClick={() => onSuggestionClick(search)}
                  >
                    {search}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {query.length > 0 && suggestions.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Search className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-muted-foreground">검색 제안</span>
              </div>
              <div className="space-y-1">
                {suggestions.map((suggestion) => (
                  <div
                    key={suggestion}
                    className="px-2 py-1 rounded cursor-pointer hover:bg-accent text-sm"
                    onClick={() => onSuggestionClick(suggestion)}
                  >
                    {suggestion}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
