// src/components/Chatbot.jsx
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from './ui/card'; // Card 컴포넌트 추가
import apiClient from '../lib/api';
import { Send, Bot } from 'lucide-react'; // 아이콘 추가

export function Chatbot({ messages = [], setMessages }) { // ✅ messages 기본값 할당 (안전)
    const [prompt, setPrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // ⬇️⬇️⬇️ ⭐️ 1. 스크롤 관리를 위한 Ref 추가 ⭐️ ⬇️⬇️⬇️
    const messagesEndRef = useRef(null);

    // ⬇️⬇️⬇️ ⭐️ 2. 메시지 추가 시 스크롤 이동 함수 ⭐️ ⬇️⬇️⬇️
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // ⬇️⬇️⬇️ ⭐️ 3. 메시지 상태 변경 시 스크롤 ⬇️⬇️⬇️
    useEffect(() => {
        scrollToBottom();
    }, [messages]); // messages 배열이 업데이트될 때마다 스크롤

    const handleSend = async (e) => {
        e.preventDefault();
        const userMessage = prompt.trim();
        // ⭐️ 4. setMessages 함수가 없으면 경고 후 종료 (방어적 코드)
        if (!userMessage || isLoading || typeof setMessages !== 'function') {
            console.error("setMessages 함수가 유효하지 않습니다.");
            return;
        }

        setIsLoading(true);

        // 1. 사용자 메시지를 목록에 추가
        const newMessageId = Date.now();
        setMessages(prev => [...prev, { id: newMessageId, text: userMessage, sender: 'user' }]);
        setPrompt('');

        try {
            const result = await apiClient.sendChatMessage(userMessage);

            // 2. 챗봇 응답을 목록에 추가
            setMessages(prev => [...prev, { id: newMessageId + 1, text: result.response, sender: 'bot' }]);

        } catch (error) {
            setMessages(prev => [...prev, { id: Date.now(), text: '통신 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.', sender: 'bot', error: true }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="w-80 max-w-xs mx-auto bg-white">
            <CardHeader className="flex flex-row items-center justify-between p-4 border-b">
                <CardTitle className="text-lg flex items-center gap-2">
                    <Bot className="h-5 w-5 text-primary" /> AI 닥터 챗봇
                </CardTitle>
            </CardHeader>
            <CardContent className="p-4">

                {/* 메시지 출력 영역 */}
                <div className="h-64 overflow-y-auto mb-4 space-y-3">
                    {messages.map(msg => (
                        <div
                            key={msg.id}
                            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div className={`p-2 rounded-lg max-w-[80%] text-sm ${
                                msg.sender === 'user'
                                    ? 'bg-primary text-primary-foreground'
                                    : msg.error ? 'bg-red-100 text-red-700' : 'bg-gray-100 dark:bg-gray-700'
                            }`}>
                                {msg.text}
                            </div>
                        </div>
                    ))}
                    {/* ⭐️ 5. 스크롤 위치를 잡아줄 빈 div */}
                    <div ref={messagesEndRef} />

                    {isLoading && (
                        <div className="flex justify-start">
                            <p className="text-xs text-muted-foreground animate-pulse">응답 생성 중...</p>
                        </div>
                    )}
                </div>

                {/* 입력 폼 */}
                <form onSubmit={handleSend} className="flex gap-2">
                    <Input
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="질문을 입력하세요..."
                        disabled={isLoading}
                    />
                    <Button type="submit" disabled={isLoading} size="icon">
                        <Send className="h-4 w-4" />
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}