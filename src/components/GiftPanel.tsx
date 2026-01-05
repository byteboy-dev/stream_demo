/**
 * 礼物面板组件
 * 
 * 职责：展示可发送的礼物列表，处理点击动画效果
 * 
 * 实现方式：纯 UI，无真实支付逻辑
 */

'use client';

import { useState, useCallback } from 'react';
import { useTranslation } from '@/lib/i18n';

interface Gift {
    id: string;
    emoji: string;
    name: string;
    price: number;
    color: string;
}

// 礼物列表
const GIFTS: Gift[] = [
    { id: 'heart', emoji: '❤️', name: 'Love', price: 10, color: '#ff4757' },
    { id: 'rose', emoji: '🌹', name: 'Rose', price: 25, color: '#ff6b81' },
    { id: 'kiss', emoji: '💋', name: 'Kiss', price: 50, color: '#ff4757' },
    { id: 'diamond', emoji: '💎', name: 'Diamond', price: 100, color: '#45b7d1' },
    { id: 'crown', emoji: '👑', name: 'Crown', price: 200, color: '#f7dc6f' },
    { id: 'rocket', emoji: '🚀', name: 'Rocket', price: 500, color: '#82e0aa' },
    { id: 'fire', emoji: '🔥', name: 'Fire', price: 75, color: '#ff7f50' },
    { id: 'star', emoji: '⭐', name: 'Star', price: 30, color: '#f1c40f' },
];

interface FloatingEmoji {
    id: string;
    x: number;
    emoji: string;
}

interface GiftPanelProps {
    /** 主播用户名 */
    streamerUsername: string;
}

export default function GiftPanel({ streamerUsername }: GiftPanelProps) {
    const { t } = useTranslation();
    const [selectedGift, setSelectedGift] = useState<Gift | null>(null);
    const [floatingEmojis, setFloatingEmojis] = useState<FloatingEmoji[]>([]);

    // 发送礼物动画
    const sendGift = useCallback((gift: Gift) => {
        // 创建飘动动画
        const newEmojis: FloatingEmoji[] = Array.from({ length: 5 }).map((_, i) => ({
            id: `${Date.now()}-${i}`,
            x: 20 + Math.random() * 60, // 20% - 80% 的水平位置
            emoji: gift.emoji,
        }));

        setFloatingEmojis((prev) => [...prev, ...newEmojis]);

        // 3 秒后移除
        setTimeout(() => {
            setFloatingEmojis((prev) =>
                prev.filter((e) => !newEmojis.some((ne) => ne.id === e.id))
            );
        }, 3000);

        // TODO: 实际发送礼物逻辑
        console.log(`[GiftPanel] Sent ${gift.name} to ${streamerUsername}`);
    }, [streamerUsername]);

    // 构建发送按钮文案
    const getButtonText = () => {
        if (!selectedGift) return t('gifts.selectGift');
        return t('gifts.sendGift')
            .replace('{emoji}', selectedGift.emoji)
            .replace('{price}', String(selectedGift.price));
    };

    return (
        <div className="relative">
            {/* 飘动动画层 */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
                {floatingEmojis.map((fe) => (
                    <div
                        key={fe.id}
                        className="absolute text-4xl animate-float-up"
                        style={{
                            left: `${fe.x}%`,
                            bottom: '20%',
                            animation: 'floatUp 3s ease-out forwards',
                        }}
                    >
                        {fe.emoji}
                    </div>
                ))}
            </div>

            {/* 礼物面板 */}
            <div className="rounded-xl glass p-4">
                <h3 className="text-sm font-semibold text-zinc-400 mb-3 flex items-center gap-2">
                    <span>🎁</span>
                    {t('gifts.title')}
                </h3>

                {/* 礼物网格 */}
                <div className="grid grid-cols-4 gap-2">
                    {GIFTS.map((gift) => (
                        <button
                            key={gift.id}
                            onClick={() => setSelectedGift(gift)}
                            className={`relative flex flex-col items-center p-2 rounded-lg transition-all ${selectedGift?.id === gift.id
                                ? 'bg-zinc-700 ring-2 ring-red-500'
                                : 'bg-zinc-800/50 hover:bg-zinc-700/50'
                                }`}
                        >
                            <span className="text-2xl mb-1">{gift.emoji}</span>
                            <span className="text-[10px] text-zinc-400">{gift.name}</span>
                            <span
                                className="text-[10px] font-bold mt-0.5"
                                style={{ color: gift.color }}
                            >
                                {gift.price} 💰
                            </span>
                        </button>
                    ))}
                </div>

                {/* 发送按钮 */}
                <button
                    onClick={() => selectedGift && sendGift(selectedGift)}
                    disabled={!selectedGift}
                    className="w-full mt-4 py-2.5 rounded-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                    {getButtonText()}
                </button>
            </div>

            {/* 飘动动画 CSS */}
            <style jsx>{`
                @keyframes floatUp {
                    0% {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                    100% {
                        opacity: 0;
                        transform: translateY(-300px) scale(1.5);
                    }
                }
            `}</style>
        </div>
    );
}
