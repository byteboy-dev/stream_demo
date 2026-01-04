/**
 * Camsoda 主播列表 API 代理
 * 
 * 职责: 服务端代理 Camsoda API 请求，绕过浏览器 CORS 限制
 * 
 * 路由: GET /api/camsoda/browse
 */

import { NextResponse } from 'next/server';
import { CamsodaPerformer } from '@/types/camsoda';
import { toModel, buildThumbUrl, buildAvatarUrl } from '@/lib/camsoda-api';

// Camsoda Browse API
const CAMSODA_API = 'https://www.camsoda.com/api/v1/browse/react';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const genderHide = searchParams.get('gender-hide') || 'c,t,m';

    try {
        const response = await fetch(`${CAMSODA_API}?gender-hide=${genderHide}`, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'application/json',
                'Accept-Language': 'en-US,en;q=0.9',
                'Referer': 'https://www.camsoda.com/',
                'Origin': 'https://www.camsoda.com',
            },
            // 缓存 30 秒
            next: { revalidate: 30 },
        });

        if (!response.ok) {
            console.error(`[API Proxy] Camsoda 返回 ${response.status}`);
            return NextResponse.json(
                { error: 'Upstream API error', status: response.status },
                { status: response.status }
            );
        }

        const data = await response.json();
        const userList: CamsodaPerformer[] = data.userList || [];

        // 转换为统一格式
        const models = userList.map((p: CamsodaPerformer) => ({
            username: p.username,
            displayName: p.displayName || p.username,
            id: p.id,
            status: p.status,
            viewerCount: p.connectionCount,
            subjectText: p.subjectText,
            // 构建正确的 CDN URL
            thumbUrl: buildThumbUrl(p.username, p.id),
            avatarUrl: buildAvatarUrl(p.username),
            // 原始数据
            streamEdgeUrl: p.streamEdgeUrl,
            streamName: p.streamName,
            flagList: p.flagList,
        }));

        return NextResponse.json({
            success: true,
            total: models.length,
            models,
        });
    } catch (error) {
        console.error('[API Proxy] 请求异常:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
