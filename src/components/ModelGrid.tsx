'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import ModelCard from './ModelCard';
import { Model } from '@/types';
import { useTranslation } from '@/lib/i18n';

interface ModelGridProps {
    initialModels: Model[];
}

export default function ModelGrid({ initialModels }: ModelGridProps) {
    const { t } = useTranslation();
    const [models, setModels] = useState<Model[]>(initialModels);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    // 哨兵元素 Ref，用于 Intersection Observer 监听
    const sentinelRef = useRef<HTMLDivElement>(null);
    // 防止重复触发的锁
    const loadingRef = useRef(false);

    const loadMore = useCallback(async () => {
        // 使用 ref 防止并发请求
        if (loadingRef.current || !hasMore) return;

        loadingRef.current = true;
        setLoading(true);
        const nextPage = page + 1;

        try {
            const response = await fetch(`/api/camsoda/browse?p=${nextPage}`);
            const data = await response.json();

            if (data.success && data.models && data.models.length > 0) {
                // 去重合并
                const existingUsernames = new Set(models.map(m => m.username));
                const newModels = data.models.filter((m: Model) => !existingUsernames.has(m.username));

                if (newModels.length === 0 && data.models.length > 0) {
                    // 如果这页全是重复的，继续加载下一页码
                    setPage(nextPage);
                    loadingRef.current = false;
                    setLoading(false);
                    // 延迟触发避免栈溢出
                    setTimeout(() => loadMore(), 100);
                    return;
                }

                setModels(prev => [...prev, ...newModels]);
                setPage(nextPage);

                // 如果返回的数量明显变少，可能没更多了
                if (data.models.length < 20) {
                    setHasMore(false);
                }
            } else {
                setHasMore(false);
            }
        } catch (error) {
            console.error('Failed to load more models:', error);
        } finally {
            loadingRef.current = false;
            setLoading(false);
        }
    }, [page, hasMore, models]);

    // Intersection Observer 自动加载逻辑
    useEffect(() => {
        const sentinel = sentinelRef.current;
        if (!sentinel) return;

        const observer = new IntersectionObserver(
            (entries) => {
                // 当哨兵元素进入视口且未在加载中时触发
                if (entries[0].isIntersecting && !loadingRef.current && hasMore) {
                    loadMore();
                }
            },
            {
                // 提前 200px 触发，提升用户体验
                rootMargin: '0px 0px 200px 0px',
                threshold: 0.1,
            }
        );

        observer.observe(sentinel);

        return () => {
            observer.disconnect();
        };
    }, [loadMore, hasMore]);

    // 按在线状态和观众数排序
    const sortedModels = [...models].sort((a, b) => {
        if (a.isOnline && !b.isOnline) return -1;
        if (!a.isOnline && b.isOnline) return 1;
        return b.viewerCount - a.viewerCount;
    });

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {sortedModels.map((model) => (
                    <ModelCard key={model.username} model={model} />
                ))}
            </div>

            {/* 哨兵元素：滚动到此处时自动加载下一页 */}
            <div ref={sentinelRef} className="h-1" aria-hidden="true" />

            {hasMore && (
                <div className="flex justify-center py-8">
                    {loading ? (
                        // 加载中状态：显示动画
                        <div className="flex items-center gap-3 text-zinc-400">
                            <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            <span className="text-sm">{t('common.loading')}</span>
                        </div>
                    ) : (
                        // 备用手动按钮（自动加载失败时可用）
                        <button
                            onClick={loadMore}
                            className="group relative flex items-center gap-2 overflow-hidden rounded-full bg-zinc-900 px-8 py-3.5 text-sm font-semibold text-white transition-all hover:bg-zinc-800 border border-white/5 hover:border-red-500/30"
                        >
                            <span className="relative z-10">{t('common.browseMore')}</span>
                            <svg className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-red-600/0 via-red-600/5 to-red-600/0 opacity-0 transition-opacity group-hover:opacity-100" />
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
