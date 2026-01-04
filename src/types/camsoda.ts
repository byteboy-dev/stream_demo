/**
 * Camsoda API 逆向工程 - TypeScript Interface
 * ============================================
 * 
 * 数据来源: window.__PRELOADED_STATE__.browsePage.data.userList
 * 
 * 获取方式: SSR (Server-Side Rendering) 注入，非传统 XHR/Fetch 请求
 * 主播列表在页面加载时通过 <script> 标签注入到 window.__PRELOADED_STATE__
 * 
 * 媒体资源:
 * - 缩略图: https://media.livemediahost.com/media/thumbs/...
 * - 视频预览: https://public-media.livemediahost.com/media/vthumbs/...
 * 
 * API 端点 (已确认):
 * - GET /api/v1/billing/promos?advert_id=noadvert
 */

// ============================================================================
// 主播对象 (Performer/Model)
// ============================================================================

/**
 * 主播状态类型
 * - "public": 公开直播
 * - "private": 私密直播
 * - "offline": 离线
 */
export type PerformerStatus = 'public' | 'private' | 'offline' | 'away';

/**
 * 主播状态标记
 * 来源: performer.flagList[]
 */
export type PerformerFlag =
    | 'spyAllowed'      // 允许偷窥
    | 'sodastar'        // Soda Star 认证
    | 'newModel'        // 新主播
    | 'hd'              // HD 高清
    | 'exclusive'       // 独家主播
    | 'connectEnabled'  // 支持互动
    | 'mobileEnabled'   // 移动端支持
    | string;           // 其他未知标记

/**
 * Camsoda 主播对象
 * 来源: browsePage.data.userList[n]
 */
export interface CamsodaPerformer {
    /** 唯一内部 ID */
    id: number;

    /** 用户名 (URL 路径标识符, 如 "alenarain") */
    username: string;

    /** 显示名称 (UI 上展示的名字) */
    displayName: string;

    /** 当前状态 */
    status: PerformerStatus;

    /** 当前观看人数 (字符串格式, 如 "1.2k") */
    connectionCount: string;

    /** 房间标题/状态消息 */
    subjectText: string;

    /** 
     * 实时缩略图 URL
     * 示例: https://media.livemediahost.com/media/thumbs/{username}/{timestamp}.jpg
     */
    thumbUrl: string;

    /** 
     * 离线默认头像 URL
     * 示例: https://media.livemediahost.com/media/profile_pics/{username}.jpg
     */
    offlinePictureUrl: string;

    /** 状态标记列表 */
    flagList: PerformerFlag[];

    /** 
     * 直播流边缘服务器 URL
     * 示例: wss://soda-edge-01.camsoda.com
     * 
     * 用法: 结合 streamName 构建 HLS/WebRTC 播放地址
     */
    streamEdgeUrl: string;

    /** 
     * 直播流标识符
     * 用于构建播放 URL, 通常格式: {username}_{random_id}
     */
    streamName: string;

    /** 是否为精选主播 (0 = 否, 1 = 是) */
    isFeatured: number;

    /** 是否支持 VR 直播 */
    vr: boolean;

    /** 最后在线时间 (ISO 8601 格式) */
    last_on: string;
}

// ============================================================================
// 浏览页面状态
// ============================================================================

/**
 * browsePage.data 结构
 */
export interface CamsodaBrowseData {
    /** 主播列表 */
    userList: CamsodaPerformer[];

    /** 当前分类/筛选条件 */
    category?: string;

    /** 总主播数量 */
    totalCount?: number;
}

/**
 * browsePage 完整结构
 */
export interface CamsodaBrowsePage {
    /** 主播数据 */
    data: CamsodaBrowseData;

    /** 精选节目信息 */
    featuredShow?: {
        performer?: CamsodaPerformer;
        startTime?: string;
        endTime?: string;
    };

    /** 用于获取更多数据的 API 端点 */
    fetchUrl?: string;

    /** 当前页码 */
    pageNumber?: number;
}

// ============================================================================
// 完整预加载状态
// ============================================================================

/**
 * window.__PRELOADED_STATE__ 完整结构
 */
export interface CamsodaPreloadedState {
    browsePage: CamsodaBrowsePage;
    // 其他顶层键 (按需扩展)
    user?: unknown;
    config?: unknown;
}

// ============================================================================
// 辅助函数
// ============================================================================

/**
 * 从页面 HTML 中提取预加载状态
 * 
 * @param html - 页面 HTML 源码
 * @returns 解析后的预加载状态对象
 * 
 * 使用场景: 当无法直接访问 window 对象时 (如 Node.js 爬虫)
 */
export function extractPreloadedState(html: string): CamsodaPreloadedState | null {
    const match = html.match(/window\.__PRELOADED_STATE__\s*=\s*({.*?});/s);
    if (!match) return null;

    try {
        return JSON.parse(match[1]) as CamsodaPreloadedState;
    } catch {
        return null;
    }
}

/**
 * 构建直播流播放 URL
 * 
 * @param performer - 主播对象
 * @returns HLS 播放地址 (需要进一步逆向确认完整路径)
 * 
 * TODO: 需要抓取实际播放请求确认完整 URL 格式
 */
export function buildStreamUrl(performer: CamsodaPerformer): string {
    // 注意: 这只是推测的格式，需要进一步验证
    return `${performer.streamEdgeUrl}/hls/${performer.streamName}/playlist.m3u8`;
}
