
"use client";

import React, { useState } from 'react';
import { Bot, X, MessageSquare } from 'lucide-react';
import { Button } from './ui/button';
import { Chatbot } from './Chatbot';
import Image from 'next/image';

export function ChatbotButton() {
    const [isOpen, setIsOpen] = useState(false);

    // 대화 목록 (챗봇 창을 닫아도 유지되게 여기서 관리)
    const [messages, setMessages] = useState([
        { id: 1, text: '안녕하세요! 무엇이든 물어보세요!', sender: 'bot' }
    ]);


    return (
        <div className="fixed bottom-6 right-6 z-50">

            {isOpen && (
                <div className="absolute right-0 bottom-0 mb-16 mr-[-0.5rem] shadow-2xl rounded-lg">
                    <Chatbot messages={messages} setMessages={setMessages} />
                </div>
            )}

            <Button
                className="w-19 h-19 rounded-full shadow-xl bg-green-500 hover:bg-green-600 transition-all p-0"
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? (
                    // 열려 있으면 X 아이콘
                    <X className="h-6 w-6 text-white" />
                ) : (
                    // 닫혀 있으면 챗봇 이미지
                    <Image
                        src="/images/chatbot2.png"
                        alt="Chatbot Icon"
                        width={100}
                        height={100}
                        className="rounded-full"
                    />
                )}
            </Button>
        </div>
    );
}