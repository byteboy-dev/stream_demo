/**
 * Camsoda 直播间详情 API 代理
 * 
 * 职责: 获取直播流 Token 和边缘服务器信息
 * 
 * 路由: GET /api/camsoda/room/[username]
 */

import { NextResponse } from 'next/server';
import { getCamsodaRoom } from '@/lib/camsoda';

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

    const roomData = await getCamsodaRoom(username);

    if (roomData.error) {
        // If it's a "Room not found" logic error but technically success=true from service (handled inside),
        // we might want 404. But here roomData.error usually comes from catch blocks or critical logic.
        // Let's check online status.
        return NextResponse.json(
            { error: roomData.error, online: false },
            { status: roomData.error === 'Room not found' ? 404 : 500 }
        );
    }

    return NextResponse.json(roomData);
}
