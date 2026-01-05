'use client';

import { useState } from 'react';
import Link from 'next/link';
import VideoPlayer from '@/components/VideoPlayer';
import ViewerStats from '@/components/ViewerStats';
import GiftPanel from '@/components/GiftPanel';
import ChatRoom from '@/components/ChatRoom';
import RelatedModels from '@/components/RelatedModels';
import { useTranslation } from '@/lib/i18n';
import { useEffect } from 'react';
import { fbEvent } from '@/lib/fpixel';

interface ModelPageClientProps {
    user: any;
    isOnline: boolean;
    viewerCount: number;
    hlsUrl: string;
    thumbUrl: string;
    avatarUrl: string;
}

export default function ModelPageClient({
    user,
    isOnline,
    viewerCount,
    hlsUrl,
    thumbUrl,
    avatarUrl,
}: ModelPageClientProps) {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState<'chat' | 'info'>('chat');

    useEffect(() => {
        // 触发 ViewContent 事件
        fbEvent('ViewContent', {
            content_name: user.displayName || user.username,
            content_category: 'Model Page',
            content_ids: [user.id],
            content_type: 'product'
        });
    }, [user]);

    return (
        <div className="min-h-screen pb-20 md:pb-0">
            {/* 1. 顶部播放器区域 (Mobile Sticky / Desktop Normal) */}
            <div className="sticky top-0 z-40 bg-black md:relative md:bg-transparent -mx-4 md:mx-0">
                <div className="relative aspect-video w-full overflow-hidden bg-zinc-900 shadow-2xl md:rounded-xl">
                    <VideoPlayer
                        hlsUrl={hlsUrl}
                        poster={thumbUrl}
                        isOnline={isOnline}
                    />
                </div>
            </div>

            {/* 2. 移动端 Tab 切换 */}
            <div className="flex border-b border-zinc-800 bg-[#0a0a0a] md:hidden sticky top-[56.25vw] z-30">
                <button
                    onClick={() => setActiveTab('chat')}
                    className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'chat' ? 'text-red-500 border-b-2 border-red-500' : 'text-zinc-400'
                        }`}
                >
                    Let's Chat
                </button>
                <button
                    onClick={() => setActiveTab('info')}
                    className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'info' ? 'text-red-500 border-b-2 border-red-500' : 'text-zinc-400'
                        }`}
                >
                    Info & Gifts
                </button>
            </div>

            {/* 3. 内容区域 */}
            <div className="mt-4 md:mt-6">
                {/* Desktop 布局 (保持原样) */}
                <div className="hidden md:grid gap-4 lg:grid-cols-3 xl:grid-cols-4">
                    {/* 左侧信息 */}
                    <div className="lg:col-span-2 xl:col-span-3 space-y-4">
                        {/* 主播信息栏 */}
                        <InfoSection user={user} isOnline={isOnline} avatarUrl={avatarUrl} viewerCount={viewerCount} />

                        {/* 礼物面板 */}
                        <GiftPanel streamerUsername={user.username} />

                        {/* 标签 */}
                        <TagsSection user={user} />
                    </div>

                    {/* 右侧侧边栏 */}
                    <div className="space-y-4">
                        <div className="sticky top-4 space-y-4">
                            <div className="rounded-xl glass overflow-hidden h-[600px] flex flex-col">
                                <div className="p-3 border-b border-zinc-800 bg-zinc-900/50">
                                    <h2 className="text-sm font-semibold text-zinc-400 flex items-center gap-2">
                                        <span>💬</span> Chat Room
                                    </h2>
                                </div>
                                <ChatRoom streamerUsername={user.username} />
                            </div>

                            <div className="rounded-xl glass p-4">
                                <h2 className="text-sm font-semibold text-zinc-400 mb-3 flex items-center gap-2">
                                    <span>🔥</span> Recommended
                                </h2>
                                <RelatedModels currentUsername={user.username} count={3} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mobile 布局 (根据 Tab 切换) */}
                <div className="md:hidden px-0">
                    {activeTab === 'chat' ? (
                        <div className="h-[calc(100vh-60vw-50px)]">
                            <ChatRoom streamerUsername={user.username} />
                        </div>
                    ) : (
                        <div className="px-4 space-y-6 pb-10">
                            <InfoSection user={user} isOnline={isOnline} avatarUrl={avatarUrl} viewerCount={viewerCount} />
                            <GiftPanel streamerUsername={user.username} />
                            <TagsSection user={user} />

                            <div className="pt-4 border-t border-zinc-900">
                                <h2 className="text-sm font-semibold text-zinc-400 mb-3">You May Also Like</h2>
                                <RelatedModels currentUsername={user.username} count={4} />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// 子组件提取以复用
function InfoSection({ user, isOnline, avatarUrl, viewerCount }: any) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-zinc-900/50 p-4">
            <div className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={avatarUrl}
                    alt={user.displayName || user.username}
                    className="w-14 h-14 rounded-full object-cover ring-2 ring-red-500/50"
                />
                <div>
                    <h1 className="text-xl font-bold text-white flex items-center gap-2">
                        {user.displayName || user.username}
                        {isOnline && (
                            <span className="badge-live text-xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                                LIVE
                            </span>
                        )}
                    </h1>
                    {user.subject_text && (
                        <p className="text-sm text-zinc-400 mt-0.5 max-w-md truncate">
                            {user.subject_text}
                        </p>
                    )}
                </div>
            </div>

            <ViewerStats
                initialViewers={viewerCount}
                username={user.username}
            />
        </div>
    );
}

function TagsSection({ user }: any) {
    if (!user.tags || user.tags.length === 0) return null;
    return (
        <div className="flex flex-wrap gap-2">
            {user.tags.map((tag: string) => (
                <Link
                    key={tag}
                    href={`/category/${tag.toLowerCase().replace(/\s+/g, '-')}`}
                    className="rounded-full bg-zinc-800/50 px-3 py-1 text-sm text-zinc-400 transition-colors hover:bg-zinc-700 hover:text-white"
                >
                    #{tag}
                </Link>
            ))}
        </div>
    );
}
