/**
 * HLS 播放器组件
 * 
 * 职责: 使用 hls.js 播放 Camsoda HLS 直播流
 * 
 * 注意: 
 * - Safari 原生支持 HLS，无需 hls.js
 * - 其他浏览器需要 hls.js 转封装
 */

'use client';

import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';

interface HlsPlayerProps {
    src: string;
    poster?: string;
    autoPlay?: boolean;
    muted?: boolean;
    className?: string;
}

export default function HlsPlayer({
    src,
    poster,
    autoPlay = true,
    muted = true,
    className = '',
}: HlsPlayerProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const hlsRef = useRef<Hls | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const video = videoRef.current;
        if (!video || !src) return;

        setLoading(true);
        setError(null);

        // Safari 原生支持 HLS
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
            console.log('[HlsPlayer] 使用原生 HLS 支持 (Safari)');
            video.src = src;
            video.addEventListener('loadedmetadata', () => setLoading(false));
            video.addEventListener('error', () => {
                setError('视频加载失败 - 可能是 CORS 或网络问题');
                setLoading(false);
            });
            return;
        }

        // 其他浏览器使用 hls.js
        if (Hls.isSupported()) {
            console.log('[HlsPlayer] 使用 hls.js');

            const hls = new Hls({
                debug: true, // 开发调试用
                enableWorker: true,
                lowLatencyMode: true,
                // 绕过某些 CORS 限制的尝试
                xhrSetup: (xhr, url) => {
                    xhr.withCredentials = false;
                },
            });

            hlsRef.current = hls;

            hls.loadSource(src);
            hls.attachMedia(video);

            hls.on(Hls.Events.MANIFEST_PARSED, () => {
                console.log('[HlsPlayer] Manifest 解析成功');
                setLoading(false);
                if (autoPlay) {
                    video.play().catch(e => {
                        console.warn('[HlsPlayer] 自动播放被阻止:', e);
                    });
                }
            });

            hls.on(Hls.Events.ERROR, (event, data) => {
                console.error('[HlsPlayer] HLS 错误:', data);

                if (data.fatal) {
                    switch (data.type) {
                        case Hls.ErrorTypes.NETWORK_ERROR:
                            setError(`网络错误: ${data.details} - 可能需要代理`);
                            // 尝试恢复
                            hls.startLoad();
                            break;
                        case Hls.ErrorTypes.MEDIA_ERROR:
                            setError('媒体解码错误');
                            hls.recoverMediaError();
                            break;
                        default:
                            setError(`致命错误: ${data.details}`);
                            hls.destroy();
                            break;
                    }
                    setLoading(false);
                }
            });

            return () => {
                hls.destroy();
                hlsRef.current = null;
            };
        } else {
            setError('浏览器不支持 HLS 播放');
            setLoading(false);
        }
    }, [src, autoPlay]);

    return (
        <div className={`relative ${className}`}>
            <video
                ref={videoRef}
                poster={poster}
                autoPlay={autoPlay}
                muted={muted}
                playsInline
                controls
                className="w-full h-full object-contain bg-black"
            />

            {/* 加载状态 */}
            {loading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                    <div className="flex flex-col items-center gap-3">
                        <div className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
                        <p className="text-zinc-400 text-sm">加载直播流...</p>
                    </div>
                </div>
            )}

            {/* 错误状态 */}
            {error && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/90">
                    <div className="text-center p-4 max-w-md">
                        <div className="text-red-500 text-4xl mb-3">⚠️</div>
                        <p className="text-white font-medium mb-2">播放失败</p>
                        <p className="text-zinc-400 text-sm mb-4">{error}</p>
                        <p className="text-zinc-500 text-xs">
                            HLS URL: <code className="break-all">{src.substring(0, 80)}...</code>
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
