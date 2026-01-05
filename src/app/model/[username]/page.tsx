/**
 * 主播详情页 / 直播间
 * 
 * 职责：展示直播播放器 + 聊天室 + 礼物面板 + 相关推荐
 * 
 * 布局：
 * - 桌面端：左右分栏（左侧播放器+主播信息，右侧聊天室+推荐）
 * - 移动端：垂直堆叠
 * 
 * 数据来源: Camsoda API /api/v1/chat/react/{username}
 */

import { notFound } from 'next/navigation';
import { getCamsodaRoom } from '@/lib/camsoda';
import ModelPageClient from './ModelPageClient';

interface PageProps {
    params: Promise<{ username: string }>;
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

// 解析观众数
function parseViewerCount(conn: string | number | undefined): number {
    if (!conn) return 0;
    const str = String(conn);
    if (str.endsWith('k')) {
        return Math.floor(parseFloat(str) * 1000);
    }
    return parseInt(str, 10) || 0;
}

export default async function ModelPage({ params }: PageProps) {
    const { username } = await params;
    const roomData = await getCamsodaRoom(username);

    if (!roomData || !roomData.success || !roomData.user) {
        // Option: Show custom error or redirect
        // For now, if no user, 404
        if (!roomData.user) notFound();
    }

    const { user, stream } = roomData;
    const isOnline = roomData.online; // Use the online flag from service
    const viewerCount = parseViewerCount(user!.connection_count || stream?.viewer_count);

    // HLS URL is already built by the service
    const hlsUrl = stream?.hlsUrl || '';

    const avatarUrl = buildAvatarUrl(username);
    const thumbUrl = user.id ? buildThumbUrl(username, user.id) : '';

    return (
        <ModelPageClient
            user={user}
            isOnline={isOnline}
            viewerCount={viewerCount}
            hlsUrl={hlsUrl}
            thumbUrl={thumbUrl}
            avatarUrl={avatarUrl}
        />
    );
}

export const dynamic = 'force-dynamic';
