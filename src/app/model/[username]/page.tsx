/**
 * 主播详情页
 * 
 * 职责：展示主播详细信息 + 直播播放器 + 相关推荐
 * 
 * 数据来源: /api/camsoda/room/[username]
 */

import Link from 'next/link';
import { notFound } from 'next/navigation';
import VideoPlayer from '@/components/VideoPlayer';

interface PageProps {
    params: Promise<{ username: string }>;
}

// 获取主播房间信息
async function fetchRoomInfo(username: string) {
    try {
        const response = await fetch(`https://www.camsoda.com/api/v1/chat/react/${username}`, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': 'application/json',
            },
            cache: 'no-store', // 不缓存，每次获取最新 token
        });

        if (!response.ok) {
            console.error(`Room API 错误: ${response.status}`);
            return null;
        }

        return await response.json();
    } catch (error) {
        console.error('获取房间信息失败:', error);
        return null;
    }
}

// 构建 CDN URL
function buildThumbUrl(username: string, userId: number): string {
    const prefix = Math.floor(userId / 10000);
    return `https://media.livemediahost.com/thumbs/${prefix}/${username}.webp`;
}

function buildAvatarUrl(username: string): string {
    const c1 = username.charAt(0) || '_';
    const c2 = username.charAt(1) || '_';
    const c3 = username.charAt(2) || '_';
    return `https://avatars.livemediahost.com/media/avatars/${c1}/${c2}/${c3}/${username}-50.jpg`;
}

export default async function ModelPage({ params }: PageProps) {
    const { username } = await params;
    const roomData = await fetchRoomInfo(username);

    // 主播不存在或 API 失败
    if (!roomData || !roomData.user) {
        notFound();
    }

    const user = roomData.user;
    const stream = roomData.stream;
    const isOnline = user.status === 'online' || user.status === 'public';

    // 构建 HLS URL
    let hlsUrl = '';
    if (stream && stream.edge_servers?.length && stream.stream_name && stream.token) {
        const edge = stream.edge_servers[0];
        hlsUrl = `https://${edge}/${stream.stream_name}_v1/index.ll.m3u8?multitrack=true&filter=tracks:v4v3v2v1a1a2&token=${stream.token}`;
    }

    // 构建图片 URL
    const avatarUrl = buildAvatarUrl(username);
    const thumbUrl = user.id ? buildThumbUrl(username, user.id) : '';

    return (
        <div className="grid gap-6 lg:grid-cols-3">
            {/* 左侧：播放器 + 信息 */}
            <div className="lg:col-span-2 space-y-4">
                {/* 播放器区域 */}
                <div className="relative aspect-video overflow-hidden rounded-lg bg-zinc-900">
                    <VideoPlayer
                        hlsUrl={hlsUrl}
                        poster={thumbUrl}
                        isOnline={isOnline}
                    />
                </div>

                {/* HLS 流地址显示 (调试用) */}
                {hlsUrl && (
                    <div className="rounded-lg bg-zinc-800/50 p-3 text-xs">
                        <p className="text-zinc-500 mb-1">HLS Stream URL:</p>
                        <code className="text-zinc-400 break-all">{hlsUrl}</code>
                    </div>
                )}

                {/* 主播信息卡 */}
                <div className="rounded-lg bg-zinc-900 p-6">
                    <div className="flex items-start gap-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={avatarUrl}
                            alt={user.display_name || username}
                            className="w-20 h-20 rounded-full object-cover"
                        />
                        <div className="flex-1">
                            <h1 className="text-2xl font-bold text-white">{user.display_name || username}</h1>
                            <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-zinc-400">
                                <span className={`flex items-center gap-1.5 ${isOnline ? 'text-green-400' : 'text-zinc-500'}`}>
                                    <span className={`h-2 w-2 rounded-full ${isOnline ? 'bg-green-400 animate-pulse' : 'bg-zinc-600'}`}></span>
                                    {isOnline ? 'Online' : 'Offline'}
                                </span>
                                {user.age && (
                                    <>
                                        <span>•</span>
                                        <span>{user.age} years</span>
                                    </>
                                )}
                                {user.location && (
                                    <>
                                        <span>•</span>
                                        <span>📍 {user.location}</span>
                                    </>
                                )}
                            </div>
                            {user.subject_text && (
                                <p className="mt-3 text-zinc-300">{user.subject_text}</p>
                            )}
                        </div>
                    </div>

                    {/* 标签 */}
                    {user.tags && user.tags.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                            {user.tags.map((tag: string) => (
                                <Link
                                    key={tag}
                                    href={`/category/${tag.toLowerCase().replace(/\s+/g, '-')}`}
                                    className="rounded-full bg-zinc-800 px-3 py-1 text-sm text-zinc-400 transition-colors hover:bg-zinc-700 hover:text-white"
                                >
                                    {tag}
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* 右侧：相关推荐占位 */}
            <div className="space-y-4">
                <h2 className="text-lg font-semibold text-white">Similar Models</h2>
                <div className="rounded-lg bg-zinc-900 p-6 text-center text-zinc-500">
                    <p>相关推荐功能开发中...</p>
                    <Link href="/" className="mt-4 inline-block text-red-400 hover:text-red-300">
                        ← 返回首页
                    </Link>
                </div>
            </div>
        </div>
    );
}

// 动态生成，不预生成静态页面
export const dynamic = 'force-dynamic';
