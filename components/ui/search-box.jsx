// components/SearchBox.jsx

"use client"

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from "/components/ui/input"; // 🚨 경로 확인
import { Button } from "/components/ui/button"; // 🚨 경로 확인
import { Search } from 'lucide-react';

export function SearchBox() {
    const [searchQuery, setSearchQuery] = useState('');
    const router = useRouter();

    const handleSearchInput = (e) => {
        setSearchQuery(e.target.value);
    };

    const handleSearch = (e) => {
        e.preventDefault();
        const trimmedQuery = searchQuery.trim();

        if (trimmedQuery) {
            // ⭐️ 검색 페이지로 이동하면서 쿼리 파라미터 전달
            router.push(`/search?q=${encodeURIComponent(trimmedQuery)}`);
            setSearchQuery('');
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === "Enter") {
            handleSearch(e);
        }
    };

    return (
        <form onSubmit={handleSearch} className="relative flex max-w-lg mx-auto">
            <Search className="absolute left-4 top-4 h-5 w-5 text-muted-foreground z-10"/>
            <Input
                placeholder="키워드, 검색어로 오진 사례 검색"
                className="pl-12 h-14 text-lg w-full rounded-full shadow-lg border-2 border-primary/20 focus:border-primary"
                value={searchQuery}
                onChange={handleSearchInput}
                onKeyPress={handleKeyPress}
            />
            <Button type="submit" size="lg" className="ml-3 rounded-full px-8 text-lg hover:shadow-md">
                검색
            </Button>
        </form>
    );
}