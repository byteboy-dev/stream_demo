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
import { execFile } from 'child_process';
import path from 'path';

// Camsoda Browse API
const CAMSODA_API = 'https://www.camsoda.com/api/v1/browse/react';

// Python 解释器和脚本路径
const SCRIPT_PATH = path.join(process.cwd(), 'scripts/cf_proxy.py');

// Python interpreter path - prioritize venv, then env var, then system python3
const VENV_PYTHON_PATH = '/var/www/camera/.venv/bin/python3';
const getPythonPath = () => {
    // In production, use the venv Python directly
    return process.env.PYTHON_PATH || VENV_PYTHON_PATH;
};

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const genderHide = searchParams.get('gender-hide') || 'c,t,m';
    const page = searchParams.get('p') || '1';
    const targetUrl = `${CAMSODA_API}?gender-hide=${genderHide}${page !== '1' ? `&p=${page}` : ''}`;

    try {
        const pythonPath = getPythonPath();
        // 调用 Python 脚本
        const result = await new Promise<any>((resolve, reject) => {
            execFile(pythonPath, [SCRIPT_PATH, targetUrl], (error, stdout, stderr) => {
                if (error) {
                    // 回退方案：尝试直接用 python3
                    execFile('python3', [SCRIPT_PATH, targetUrl], (error2, stdout2, stderr2) => {
                        if (error2) {
                            reject(new Error(`Python execution failed: ${error.message} && ${error2.message}`));
                            return;
                        }
                        try {
                            resolve(JSON.parse(stdout2));
                        } catch (e) {
                            reject(new Error(`Failed to parse Python output: ${stdout2}`));
                        }
                    });
                    return;
                }
                try {
                    resolve(JSON.parse(stdout));
                } catch (e) {
                    reject(new Error(`Failed to parse Python output: ${stdout}`));
                }
            });
        });

        if (result.status !== 200 || result.error) {
            console.error(`[API Proxy] Upstream Error:`, result);
            return NextResponse.json(
                { error: result.error || 'Upstream API error', status: result.status },
                { status: result.status || 500 }
            );
        }

        const data = result.data;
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
        console.error('[API Proxy] Request Exception:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
