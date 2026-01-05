/**
 * HOTCAMS 核心类型定义
 * 
 * 职责：定义所有业务实体的 TypeScript 接口
 * 依赖：无
 * 注意：后续对接真实 API 时，需根据实际响应结构调整字段
 */

// 主播模型
export interface Model {
    username: string;
    displayName: string;
    avatarUrl: string;
    previewUrl: string;      // 缩略图/预览动图 URL
    streamUrl?: string;      // HLS 直播流地址
    isOnline: boolean;
    viewerCount: number;
    tags?: string[];         // 标签数组，可能为空
    age?: number;
    location?: string;
    bio?: string;
}

// 分类标签
export interface Category {
    slug: string;
    name: string;
    count: number;
}

// API 响应通用结构
export interface ApiResponse<T> {
    success: boolean;
    data: T;
    pagination?: Pagination;
}

export interface Pagination {
    page: number;
    pageSize: number;
    total: number;
}
