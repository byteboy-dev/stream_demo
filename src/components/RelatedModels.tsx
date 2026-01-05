/**
 * 相关推荐组件
 * 
 * 职责：展示与当前主播相关的其他在线主播
 * 
 * 数据来源：从首页 API 获取主播列表，排除当前主播，随机选择展示
 * 
 * 注意：组件采用客户端渲染，支持点击跳转
 */

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/lib/i18n';

interface RelatedModel {
    username: string;
    displayName: string;
    thumbUrl: string;
    viewerCount: number;
    isOnline: boolean;
}

interface RelatedModelsProps {
    /** 当前主播用户名，用于排除 */
    currentUsername: string;
    /** 显示数量 */
    count?: number;
}

/**
 * 根据用户 ID 计算 CDN 路径前缀
 */
function getThumbPrefix(userId: number): number {
    return Math.floor(userId / 10000);
}

export default function RelatedModels({
    currentUsername,
    count = 5,
}: RelatedModelsProps) {
    const { t } = useTranslation();
    const [models, setModels] = useState<RelatedModel[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchRelated() {
            try {
                // 从 Camsoda API 获取主播列表
                const res = await fetch('/api/camsoda/browse');
                if (!res.ok) throw new Error('Failed to fetch');

                const data = await res.json();
                const userList = data.userList || [];

                // 过滤并转换数据
                const filtered = userList
                    .filter((p: { username: string; status: string }) =>
                        p.username !== currentUsername &&
                        (p.status === 'online' || p.status === 'public')
                    )
                    .slice(0, 20) // 取前 20 个在线主播
                    .map((p: {
                        username: string;
                        displayName?: string;
                        id: number;
                        connectionCount?: string;
                        status: string;
                    }) => {
                        // 解析观众数
                        let viewerCount = 0;
                        const conn = String(p.connectionCount || '0');
                        if (conn.endsWith('k')) {
                            viewerCount = Math.floor(parseFloat(conn) * 1000);
                        } else {
                            viewerCount = parseInt(conn, 10) || 0;
                        }

                        const prefix = getThumbPrefix(p.id);
                        return {
                            username: p.username,
                            displayName: p.displayName || p.username,
                            thumbUrl: `https://media.livemediahost.com/thumbs/${prefix}/${p.username}.webp`,
                            viewerCount,
                            isOnline: true,
                        };
                    });

                // 随机打乱后取指定数量
                const shuffled = filtered.sort(() => Math.random() - 0.5);
                setModels(shuffled.slice(0, count));
            } catch (error) {
                console.error('[RelatedModels] 获取失败:', error);
            } finally {
                setLoading(false);
            }
        }

        fetchRelated();
    }, [currentUsername, count]);

    if (loading) {
        return (
            <div className="space-y-3">
                {Array.from({ length: count }).map((_, i) => (
                    <div key={i} className="flex gap-3 animate-pulse">
                        <div className="w-24 h-16 rounded-lg skeleton" />
                        <div className="flex-1 space-y-2">
                            <div className="h-4 w-3/4 rounded skeleton" />
                            <div className="h-3 w-1/2 rounded skeleton" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (models.length === 0) {
        return (
            <div className="text-center py-8 text-zinc-500">
                <p>{t('common.noRecommendations')}</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {models.map((model) => (
                <Link
                    key={model.username}
                    href={`/model/${model.username}`}
                    className="flex gap-3 p-2 rounded-lg transition-all hover:bg-zinc-800/50 group"
                >
                    {/* 缩略图 */}
                    <div className="relative w-24 h-16 rounded-lg overflow-hidden bg-zinc-800 flex-shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={model.thumbUrl}
                            alt={model.displayName}
                            className="w-full h-full object-cover transition-transform group-hover:scale-105"
                        />
                        {/* 在线标识 */}
                        <div className="absolute top-1 left-1 flex items-center gap-1 bg-red-500/90 px-1.5 py-0.5 rounded text-[10px] font-bold text-white">
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                            LIVE
                        </div>
                    </div>

                    {/* 信息 */}
                    <div className="flex-1 min-w-0">
                        <p className="font-medium text-white truncate group-hover:text-red-400 transition-colors">
                            {model.displayName}
                        </p>
                        <p className="text-xs text-zinc-500 mt-1">
                            <span className="text-zinc-400">{model.viewerCount.toLocaleString()}</span> {t('common.viewers')}
                        </p>
                    </div>
                </Link>
            ))}
        </div>
    );
}
