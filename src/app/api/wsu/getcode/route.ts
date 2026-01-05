/**
 * WhatsApp 获取验证码 API 代理
 * 对应后端: /globuniondb/api/wsu_gvc_dt
 */

import { NextRequest, NextResponse } from 'next/server';

// 方案 E: Nginx 反向代理 (直连 IP:80 绕过 Cloudflare)
const API_ENDPOINT = 'http://35.154.163.240/globuniondb/api/wsu_gvc_dt/';

export async function POST(request: NextRequest) {
    try {
        const body = await request.formData();

        // 转换为 Node.js 原生 FormData (兼容 multipart/form-data)
        const formData = new FormData();
        body.forEach((value, key) => {
            formData.append(key, value);
        });

        console.log('[WSU GetCode] 发起请求:', API_ENDPOINT);

        const response = await fetch(API_ENDPOINT, {
            method: 'POST',
            body: formData, // fetch 会自动设置 multipart/form-data 和 boundary
            headers: {
                'Accept': 'application/json',
                'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15',
                'Host': 'www.greatwork.top', // 伪装域名头，让 Nginx 识别为 www.greatwork.top
            },
        });

        const text = await response.text();
        console.log('[WSU GetCode] 响应状态:', response.status);
        console.log('[WSU GetCode] 响应内容:', text);

        // 尝试解析 JSON
        let data;
        try {
            data = JSON.parse(text);
        } catch {
            data = { raw: text };
        }

        return NextResponse.json(data, { status: response.status });
    } catch (error) {
        console.error('[WSU GetCode] 错误:', error);
        return NextResponse.json(
            { error: 'API 请求失败', details: String(error) },
            { status: 500 }
        );
    }
}
