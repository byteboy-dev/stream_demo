/**
 * Camsoda API 服务层
 * 
 * 职责：封装 Camsoda 真实 API 调用，获取主播列表和直播流信息
 * 
 * API 端点:
 * - GET /api/v1/browse/react?gender-hide=c,t,m (主播列表)
 * - GET /api/v1/chat/react/{username} (直播间详情 + 流地址)
 * 
 * 媒体 CDN:
 * - 缩略图: https://media.livemediahost.com/thumbs/{prefix}/{username}.webp
 * - 视频预览: https://public-media.livemediahost.com/media/vthumbs/{prefix}/{username}.mp4
 * - 头像: https://avatars.livemediahost.com/media/avatars/{c1}/{c2}/{c3}/{username}-50.jpg
 */

import { CamsodaPerformer, CamsodaBrowseData } from '@/types/camsoda';
import { Model } from '@/types';

// 基础 API URL (生产环境需通过代理绕过 Cloudflare)
const API_BASE = 'https://www.camsoda.com/api/v1';

/**
 * 根据用户 ID 计算 CDN 路径前缀
 * 缩略图使用 Math.floor(id / 10000)
 */
function getThumbPrefix(userId: number): number {
    return Math.floor(userId / 10000);
}

/**
 * 根据用户 ID 计算视频预览路径前缀
 * 视频使用 Math.floor(id / 1000)
 */
function getVideoPrefix(userId: number): number {
    return Math.floor(userId / 1000);
}

/**
 * 构建缩略图 URL
 */
export function buildThumbUrl(username: string, userId: number): string {
    const prefix = getThumbPrefix(userId);
    return `https://media.livemediahost.com/thumbs/${prefix}/${username}.webp`;
}

/**
 * 构建视频预览 URL (MP4)
 */
export function buildVideoPreviewUrl(username: string, userId: number): string {
    const prefix = getVideoPrefix(userId);
    return `https://public-media.livemediahost.com/media/vthumbs/${prefix}/${username}.mp4`;
}

/**
 * 构建头像 URL
 */
export function buildAvatarUrl(username: string): string {
    const c1 = username.charAt(0) || '_';
    const c2 = username.charAt(1) || '_';
    const c3 = username.charAt(2) || '_';
    return `https://avatars.livemediahost.com/media/avatars/${c1}/${c2}/${c3}/${username}-50.jpg`;
}

/**
 * 将 Camsoda 主播对象转换为通用 Model 接口
 */
export function toModel(performer: CamsodaPerformer): Model {
    const isOnline = performer.status === 'public' || performer.status === 'private';

    // 解析观众数 (可能是 "1.2k" 这样的字符串)
    let viewerCount = 0;
    const conn = performer.connectionCount;
    if (conn) {
        if (conn.endsWith('k')) {
            viewerCount = Math.floor(parseFloat(conn) * 1000);
        } else {
            viewerCount = parseInt(conn, 10) || 0;
        }
    }

    return {
        username: performer.username,
        displayName: performer.displayName || performer.username,
        avatarUrl: buildAvatarUrl(performer.username),
        previewUrl: buildThumbUrl(performer.username, performer.id),
        streamUrl: isOnline ? buildHlsUrl(performer) : undefined,
        isOnline,
        viewerCount,
        tags: performer.flagList?.filter(f =>
            !['spyAllowed', 'connectEnabled', 'mobileEnabled'].includes(f)
        ) || [],
        bio: performer.subjectText || undefined,
    };
}

/**
 * 构建 HLS 直播流 URL (需要 token)
 * 
 * 格式: https://{edge_server}/{stream_name}_v1/index.ll.m3u8?token={token}
 * 
 * 注意: 完整 URL 需要从 /api/v1/chat/react/{username} 获取 token
 */
export function buildHlsUrl(performer: CamsodaPerformer): string {
    if (!performer.streamEdgeUrl || !performer.streamName) {
        return '';
    }
    // 基础 HLS URL，实际播放时需要附加 token
    // token 需要另外请求 chat/react API 获取
    return `${performer.streamEdgeUrl}/${performer.streamName}_v1/index.ll.m3u8`;
}

/**
 * 获取主播列表
 * 
 * @param options 筛选选项
 * @returns 主播列表数据
 * 
 * 注意: 直接请求会被 Cloudflare 拦截，需要通过代理服务
 */
export async function fetchBrowseList(options?: {
    genderHide?: string; // 默认 'c,t,m' 只显示女性
}): Promise<Model[]> {
    const genderHide = options?.genderHide ?? 'c,t,m';
    const url = `${API_BASE}/browse/react?gender-hide=${genderHide}`;

    try {
        // TODO: 替换为代理服务 URL
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': 'application/json',
            },
            // Next.js ISR 缓存 60 秒
            next: { revalidate: 60 },
        });

        if (!response.ok) {
            console.error(`[Camsoda API] Browse 请求失败: ${response.status}`);
            return [];
        }

        const data: CamsodaBrowseData = await response.json();
        return (data.userList || []).map(toModel);
    } catch (error) {
        console.error('[Camsoda API] 请求异常:', error);
        return [];
    }
}

/**
 * 获取直播间详情 + 流 Token
 * 
 * @param username 主播用户名
 * @returns 直播流信息 (含 token)
 */
export async function fetchRoomInfo(username: string): Promise<{
    streamUrl: string;
    token: string;
    edgeServers: string[];
} | null> {
    const url = `${API_BASE}/chat/react/${username}`;

    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': 'application/json',
            },
            cache: 'no-store', // 不缓存，每次获取最新 token
        });

        if (!response.ok) {
            console.error(`[Camsoda API] Room 请求失败: ${response.status}`);
            return null;
        }

        const data = await response.json();
        const stream = data.stream;

        if (!stream) return null;

        // 构建完整 HLS URL (含 token)
        const edgeServer = stream.edge_servers?.[0] || '';
        const streamName = stream.stream_name || '';
        const token = stream.token || '';

        const streamUrl = edgeServer && streamName
            ? `https://${edgeServer}/${streamName}_v1/index.ll.m3u8?multitrack=true&filter=tracks:v4v3v2v1a1a2&token=${token}`
            : '';

        return {
            streamUrl,
            token,
            edgeServers: stream.edge_servers || [],
        };
    } catch (error) {
        console.error('[Camsoda API] Room 请求异常:', error);
        return null;
    }
}

/**
 * 从页面 HTML 提取预加载状态 (SSR 爬虫模式)
 * 
 * 用于直接抓取 Camsoda 页面获取主播列表
 */
export async function fetchFromPage(): Promise<Model[]> {
    try {
        const response = await fetch('https://www.camsoda.com/', {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': 'text/html',
            },
            next: { revalidate: 60 },
        });

        if (!response.ok) return [];

        const html = await response.text();

        // 提取 window.__PRELOADED_STATE__
        const match = html.match(/window\.__PRELOADED_STATE__\s*=\s*(\{[\s\S]*?\});/);
        if (!match) return [];

        const state = JSON.parse(match[1]);
        const userList = state.browsePage?.data?.userList || [];

        return userList.map((p: CamsodaPerformer) => toModel(p));
    } catch (error) {
        console.error('[Camsoda] 页面抓取异常:', error);
        return [];
    }
}
