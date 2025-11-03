// components/ChatbotButton.jsx (최종 수정)

"use client";

import React, { useState } from 'react';
import { Bot, X, MessageSquare } from 'lucide-react';
import { Button } from './ui/button';
import { Chatbot } from './Chatbot';
import Image from 'next/image';

export function ChatbotButton() {
    const [isOpen, setIsOpen] = useState(false);

    // ⭐️ 1. 대화 목록 상태 선언 (초기화)
    const [messages, setMessages] = useState([
        { id: 1, text: '안녕하세요! 무엇이든 물어보세요!', sender: 'bot' }
    ]);

    // 이 상태가 닫혀도 유지되어야 합니다.

    return (
        <div className="fixed bottom-6 right-6 z-50">

            {isOpen && (
                <div className="absolute right-0 bottom-0 mb-16 mr-[-0.5rem] shadow-2xl rounded-lg">
                    {/* ⭐️ 2. Chatbot 컴포넌트에 messages와 setMessages 함수를 정확히 전달 ⭐️ */}
                    <Chatbot messages={messages} setMessages={setMessages} />
                </div>
            )}

            <Button
                className="w-19 h-19 rounded-full shadow-xl bg-green-500 hover:bg-green-600 transition-all p-0" // ⭐️ 버튼 배경색을 초록색으로 변경
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? (
                    // ⭐️ 열려 있으면 X 아이콘 표시
                    <X className="h-6 w-6 text-white" />
                ) : (
                    // ⭐️ 닫혀 있으면 챗봇 이미지 표시
                    <Image
                        src="/images/chatbot2.png" // ⭐️ 이미지 경로를 public 폴더 기준으로 설정
                        alt="Chatbot Icon"
                        width={100} // 버튼 크기에 맞춰 적절히 조정
                        height={100} // 버튼 크기에 맞춰 적절히 조정
                        className="rounded-full" // 이미지를 둥글게 표시
                    />
                )}
            </Button>
        </div>
    );
}