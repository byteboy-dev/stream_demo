
import { execFile } from 'child_process';
import path from 'path';

// Camsoda Profile Page URL (Source of Truth)
const CAMSODA_BASE_URL = 'https://www.camsoda.com';

// Python 解释器和脚本路径
const SCRIPT_PATH = path.join(process.cwd(), 'scripts/cf_proxy.py');

// 优先使用环境变量中的 PYTHON_PATH，否则使用 python3
const getPythonPath = () => {
    return process.env.PYTHON_PATH || 'python3';
};

export interface RoomData {
    success: boolean;
    online: boolean;
    user: {
        username: string;
        displayName?: string;
        status?: string;
        avatarUrl?: string;
        thumbUrl?: string;
        subject_text?: string;
        tags?: string[];
        connection_count?: any;
        id?: number;
    } | null;
    stream: {
        hlsUrl: string;
        edgeServers?: string[];
        streamName?: string;
        token?: string;
        private?: boolean;
        viewer_count?: any;
    } | null;
    error?: string;
}

export async function getCamsodaRoom(username: string): Promise<RoomData> {
    if (!username) {
        return { success: false, online: false, user: null, stream: null, error: 'Username is required' };
    }

    try {
        const targetUrl = `${CAMSODA_BASE_URL}/${username}`;
        const pythonPath = getPythonPath();

        // 调用 Python 脚本
        const result = await new Promise<any>((resolve, reject) => {
            // 注意：在 Mac/Linux 环境下，如果 .venv 不存在，尝试使用系统 python3
            const cmd = pythonPath;
            execFile(cmd, [SCRIPT_PATH, targetUrl], (error, stdout, stderr) => {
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
            console.error(`[Camsoda Service] Camsoda Room Error:`, result);
            return {
                success: false,
                online: false,
                user: null,
                stream: null,
                error: result.error || 'Upstream API error'
            };
        }

        const html = result.data;

        // 更加稳健的正则表达式，支持不同格式的空格和引号
        const stateMatch = html.match(/window\.__PRELOADED_STATE__\s*=\s*([\s\S]*?);\s*<\/script>/) ||
            html.match(/window\.__PRELOADED_STATE__\s*=\s*([\s\S]*?)\s*<\/script>/);

        if (!stateMatch || !stateMatch[1]) {
            console.error('[Camsoda Service] Failed to extract state from HTML');
            // 记录部分 HTML 以供调试 (截取 script 标签附近)
            const debugIdx = html.indexOf('__PRELOADED_STATE__');
            if (debugIdx !== -1) {
                console.log('[DEBUG] Snippet:', html.substring(debugIdx, debugIdx + 200));
            }
            return { success: false, online: false, user: null, stream: null, error: 'Failed to extract stream state' };
        }

        let state;
        try {
            // 清理可能存在的末尾分号或多余空白
            let jsonStr = stateMatch[1].trim();
            if (jsonStr.endsWith(';')) jsonStr = jsonStr.slice(0, -1);
            state = JSON.parse(jsonStr);
        } catch (e) {
            console.error('[Camsoda Service] JSON Parse Error:', e);
            return { success: false, online: false, user: null, stream: null, error: 'Invalid stream state data' };
        }

        // 数据路径: state.chatRoom.roomByUsername.[username]
        const usernameLower = username.toLowerCase();
        const roomData = state.chatRoom?.roomByUsername?.[usernameLower];

        if (!roomData) {
            // 兜底逻辑：尝试从 appState 或其他路径获取
            console.warn(`[Camsoda Service] Room data not found for ${usernameLower} in chatRoom`);
            return {
                success: true,
                online: false,
                user: null,
                stream: null,
                error: 'Room not found'
            };
        }

        const streamRaw = roomData.stream;
        const userRaw = roomData.user;

        // Map User Data
        const user = userRaw ? {
            username: userRaw.username,
            displayName: userRaw.display_name,
            status: userRaw.status,
            subject_text: userRaw.subject_text,
            tags: userRaw.tags,
            connection_count: userRaw.connection_count,
            id: userRaw.id
        } : null;

        // 检查 stream 对象是否存在且必须有 stream_name
        if (!streamRaw || !streamRaw.stream_name) {
            return {
                success: true,
                online: false,
                user: user,
                stream: null
            };
        }

        // 构建 HLS 流地址
        const edgeServer = streamRaw.edge_servers?.[0] || '';
        let streamName = streamRaw.stream_name || '';
        const token = streamRaw.token || '';

        // Camsoda HLS 约定通常需要 _v1 后缀
        if (streamName && !streamName.endsWith('_v1')) {
            streamName += '_v1';
        }

        const hlsUrl = edgeServer && streamName && token
            ? `https://${edgeServer}/${streamName}/index.ll.m3u8?multitrack=true&filter=tracks:v4v3v2v1a1a2&token=${token}`
            : '';

        return {
            success: true,
            online: true,
            user: user,
            stream: {
                hlsUrl,
                edgeServers: streamRaw.edge_servers,
                streamName: streamRaw.stream_name,
                token,
                private: streamRaw.private_server_ip ? true : false,
                viewer_count: streamRaw.viewer_count
            },
        };

    } catch (error) {
        console.error('[Camsoda Service] Exception:', error);
        return { success: false, online: false, user: null, stream: null, error: 'Internal server error' };
    }
}

