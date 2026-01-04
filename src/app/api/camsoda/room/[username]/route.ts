/**
 * Camsoda 直播间详情 API 代理
 * 
 * 职责: 获取直播流 Token 和边缘服务器信息
 * 
 * 路由: GET /api/camsoda/room/[username]
 */

import { NextResponse } from 'next/server';

// Camsoda Chat API
const CAMSODA_CHAT_API = 'https://www.camsoda.com/api/v1/chat/react';

interface RouteParams {
    params: Promise<{ username: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
    const { username } = await params;

    if (!username) {
        return NextResponse.json(
            { error: 'Username is required' },
            { status: 400 }
        );
    }

    try {
        const response = await fetch(`${CAMSODA_CHAT_API}/${username}`, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'application/json',
                'Accept-Language': 'en-US,en;q=0.9',
                'Referer': `https://www.camsoda.com/${username}`,
                'Origin': 'https://www.camsoda.com',
            },
            // 不缓存，每次获取最新 token
            cache: 'no-store',
        });

        if (!response.ok) {
            console.error(`[API Proxy] Camsoda Room 返回 ${response.status}`);
            return NextResponse.json(
                { error: 'Upstream API error', status: response.status },
                { status: response.status }
            );
        }

        const data = await response.json();
        const stream = data.stream;
        const user = data.user;

        if (!stream) {
            return NextResponse.json({
                success: true,
                online: false,
                user: user ? {
                    username: user.username,
                    displayName: user.display_name,
                } : null,
            });
        }

        // 构建 HLS 流地址
        const edgeServer = stream.edge_servers?.[0] || '';
        const streamName = stream.stream_name || '';
        const token = stream.token || '';

        // 完整 HLS URL
        // 格式: https://{edge}/{stream_name}_v1/index.ll.m3u8?multitrack=true&filter=tracks:v4v3v2v1a1a2&token={token}
        const hlsUrl = edgeServer && streamName && token
            ? `https://${edgeServer}/${streamName}_v1/index.ll.m3u8?multitrack=true&filter=tracks:v4v3v2v1a1a2&token=${token}`
            : '';

        return NextResponse.json({
            success: true,
            online: true,
            user: user ? {
                username: user.username,
                displayName: user.display_name,
                status: user.status,
            } : null,
            stream: {
                hlsUrl,
                edgeServers: stream.edge_servers,
                streamName: stream.stream_name,
                token, // 前端可能需要单独使用
            },
        });
    } catch (error) {
        console.error('[API Proxy] Room 请求异常:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
