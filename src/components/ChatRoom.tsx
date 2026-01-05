/**
 * 聊天室组件
 * 
 * 职责：模拟直播间聊天室 UI
 * 
 * 实现方式：纯前端 Mock，使用随机生成的假消息
 * 
 * 后续扩展：可对接 WebSocket 实现真实聊天
 */

'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useTranslation } from '@/lib/i18n';

/** 单条聊天消息 */
interface ChatMessage {
    id: string;
    username: string;
    message: string;
    color: string;
    timestamp: number;
    type: 'chat' | 'tip' | 'system';
}

interface ChatRoomProps {
    /** 主播用户名 */
    streamerUsername: string;
}

// Mock 用户名池
const MOCK_USERNAMES = [
    'fan_2024', 'cool_guy', 'princess_x', 'night_owl', 'lucky777',
    'diamond_lover', 'silent_watcher', 'happy_guy', 'star_hunter', 'viewer_88',
    'sunshine', 'mystery_fan', 'top_supporter', 'new_member', 'golden_eagle',
];

// Mock 消息池
const MOCK_MESSAGES = [
    'hey beautiful! 💕', 'love your show!', '🔥🔥🔥', 'hi from China!',
    'you look amazing today', 'keep it up!', 'wow!!!', 'love you ❤️',
    'first time here', 'great vibes', 'hello everyone', '😍😍😍',
    'best stream ever', 'hi baby', 'omg so pretty', 'sending love',
    'lets gooo!', 'amazing!', 'hello from Japan', 'greetings!',
];

// 用户名颜色池
const USERNAME_COLORS = [
    '#ff6b6b', '#4ecdc4', '#45b7d1', '#f7dc6f', '#bb8fce',
    '#85c1e9', '#82e0aa', '#f8c471', '#d7bde2', '#aed6f1',
];

/**
 * 生成随机 Mock 消息
 */
function generateMockMessage(): ChatMessage {
    const username = MOCK_USERNAMES[Math.floor(Math.random() * MOCK_USERNAMES.length)];
    const message = MOCK_MESSAGES[Math.floor(Math.random() * MOCK_MESSAGES.length)];
    const color = USERNAME_COLORS[Math.floor(Math.random() * USERNAME_COLORS.length)];

    // 10% 概率生成打赏消息
    const isTip = Math.random() < 0.1;

    return {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        username,
        message: isTip ? `💎 tipped ${Math.floor(Math.random() * 50 + 10)} tokens!` : message,
        color,
        timestamp: Date.now(),
        type: isTip ? 'tip' : 'chat',
    };
}

export default function ChatRoom({ streamerUsername }: ChatRoomProps) {
    const { t } = useTranslation();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputValue, setInputValue] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // 自动滚动到底部
    const scrollToBottom = useCallback(() => {
        if (containerRef.current) {
            containerRef.current.scrollTop = containerRef.current.scrollHeight;
        }
    }, []);

    // 添加消息
    const addMessage = useCallback((msg: ChatMessage) => {
        setMessages((prev) => {
            // 保留最近 100 条
            const updated = [...prev, msg].slice(-100);
            return updated;
        });
    }, []);

    // 初始化 + 定时生成 Mock 消息
    useEffect(() => {
        // 初始系统消息
        const welcomeMsg = t('chat.welcome').replace('{username}', streamerUsername);
        addMessage({
            id: 'welcome',
            username: 'System',
            message: welcomeMsg,
            color: '#888',
            timestamp: Date.now(),
            type: 'system',
        });

        // 每隔 2-5 秒生成一条 Mock 消息
        const interval = setInterval(() => {
            addMessage(generateMockMessage());
        }, 2000 + Math.random() * 3000);

        return () => clearInterval(interval);
    }, [streamerUsername, addMessage, t]);

    // 消息更新时滚动
    useEffect(() => {
        scrollToBottom();
    }, [messages, scrollToBottom]);

    // 发送消息
    const handleSend = () => {
        if (!inputValue.trim()) return;

        addMessage({
            id: `user-${Date.now()}`,
            username: 'You',
            message: inputValue.trim(),
            color: '#ff4757',
            timestamp: Date.now(),
            type: 'chat',
        });

        setInputValue('');
    };

    // 回车发送
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="flex flex-col h-full rounded-lg overflow-hidden glass">
            {/* 消息列表 */}
            <div
                ref={containerRef}
                className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-hide"
                style={{ maxHeight: '400px' }}
            >
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`text-sm leading-relaxed ${msg.type === 'tip' ? 'bg-yellow-500/10 p-2 rounded-lg border border-yellow-500/30' :
                            msg.type === 'system' ? 'text-center text-zinc-500 italic text-xs' : ''
                            }`}
                    >
                        {msg.type === 'system' ? (
                            <span>{msg.message}</span>
                        ) : (
                            <>
                                <span
                                    className="font-semibold mr-1.5"
                                    style={{ color: msg.color }}
                                >
                                    {msg.username}:
                                </span>
                                <span className="text-zinc-300">{msg.message}</span>
                            </>
                        )}
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* 输入区域 */}
            <div className="p-3 border-t border-zinc-800">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={t('chat.placeholder')}
                        className="flex-1 bg-zinc-800/50 border border-zinc-700 rounded-full px-4 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-red-500/50 transition-colors"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!inputValue.trim()}
                        className="px-4 py-2 rounded-full bg-gradient-to-r from-red-500 to-pink-500 text-white text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-red-500/30 transition-all"
                    >
                        {t('chat.send')}
                    </button>
                </div>
            </div>
        </div>
    );
}
