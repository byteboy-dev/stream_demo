/**
 * 观众统计组件
 * 
 * 职责：展示当前直播间的观众数、点赞数，提供分享功能
 * 
 * 实现方式：接收服务端传入的初始值，模拟实时变化
 */

'use client';

import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from '@/lib/i18n';

interface ViewerStatsProps {
    /** 初始观众数 */
    initialViewers?: number;
    /** 主播用户名（用于分享链接） */
    username: string;
}

export default function ViewerStats({
    initialViewers = 0,
    username,
}: ViewerStatsProps) {
    const { t } = useTranslation();
    const [viewers, setViewers] = useState(initialViewers);
    const [likes, setLikes] = useState(initialViewers * 3);
    const [hasLiked, setHasLiked] = useState(false);
    const [copied, setCopied] = useState(false);

    // 模拟观众数波动
    useEffect(() => {
        const interval = setInterval(() => {
            setViewers((prev) => {
                const delta = Math.floor(Math.random() * 10) - 4; // -4 到 +5
                return Math.max(1, prev + delta);
            });
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    // 点赞
    const handleLike = useCallback(() => {
        if (hasLiked) return;
        setLikes((prev) => prev + 1);
        setHasLiked(true);
    }, [hasLiked]);

    // 分享
    const handleShare = useCallback(async () => {
        const shareUrl = `${window.location.origin}/model/${username}`;

        if (navigator.share) {
            // 原生分享 API（移动端）
            try {
                await navigator.share({
                    title: `Watch ${username} Live`,
                    url: shareUrl,
                });
            } catch {
                // 用户取消分享
            }
        } else {
            // 复制链接
            try {
                await navigator.clipboard.writeText(shareUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            } catch {
                console.error('复制失败');
            }
        }
    }, [username]);

    // 格式化数字（超过 1000 显示 k）
    const formatNumber = (num: number): string => {
        if (num >= 1000) {
            return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
        }
        return num.toString();
    };

    return (
        <div className="flex items-center gap-4">
            {/* 观众数 */}
            <div className="flex items-center gap-2 text-sm">
                <span className="flex items-center gap-1.5 text-zinc-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <span className="text-white font-medium">{formatNumber(viewers)}</span>
                </span>
            </div>

            {/* 点赞 */}
            <button
                onClick={handleLike}
                disabled={hasLiked}
                className={`flex items-center gap-1.5 text-sm transition-all ${hasLiked
                    ? 'text-red-400 scale-110'
                    : 'text-zinc-400 hover:text-red-400 hover:scale-105'
                    }`}
            >
                <svg
                    className={`w-4 h-4 transition-transform ${hasLiked ? 'fill-current' : ''}`}
                    fill={hasLiked ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                <span className="font-medium">{formatNumber(likes)}</span>
            </button>

            {/* 分享 */}
            <button
                onClick={handleShare}
                className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white transition-colors"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                <span>{copied ? t('common.copied') : t('common.share')}</span>
            </button>
        </div>
    );
}
