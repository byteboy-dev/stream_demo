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
import { useTranslation } from '@/lib/i18n';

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
    const { t } = useTranslation();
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
            video.src = src;
            video.addEventListener('loadedmetadata', () => setLoading(false));
            video.addEventListener('error', () => {
                setError('stream_error');
                setLoading(false);
            });
            return;
        }

        // 其他浏览器使用 hls.js
        if (Hls.isSupported()) {
            const hls = new Hls({
                debug: false,
                enableWorker: true,
                lowLatencyMode: true,
                backBufferLength: 60,
                maxBufferLength: 30,
                maxMaxBufferLength: 600,
                liveSyncDuration: 2,
                liveMaxLatencyDuration: 5,
                xhrSetup: (xhr) => {
                    xhr.withCredentials = false;
                },
            });

            hlsRef.current = hls;

            hls.loadSource(src);
            hls.attachMedia(video);

            hls.on(Hls.Events.MANIFEST_PARSED, () => {
                setLoading(false);
                if (autoPlay) {
                    video.play().catch(() => {
                        // 自动播放被阻止，静默处理
                    });
                }
            });

            hls.on(Hls.Events.ERROR, (event, data) => {
                if (data.fatal) {
                    switch (data.type) {
                        case Hls.ErrorTypes.NETWORK_ERROR:
                            console.error('[HLS] Network error, attempting to recover...');
                            hls.startLoad();
                            break;
                        case Hls.ErrorTypes.MEDIA_ERROR:
                            console.error('[HLS] Media error, attempting to recover...');
                            hls.recoverMediaError();
                            break;
                        default:
                            console.error('[HLS] Fatal error, destroying instance');
                            setError('fatal_error');
                            hls.destroy();
                            break;
                    }
                    // 如果尝试恢复后仍然失败，延迟设置 loading 为 false 以显示错误
                    setTimeout(() => {
                        if (hlsRef.current) setLoading(false);
                    }, 5000);
                }
            });

            return () => {
                hls.destroy();
                hlsRef.current = null;
            };
        } else {
            setError('not_supported');
            setLoading(false);
        }
    }, [src, autoPlay]);

    return (
        <div className={`relative overflow-hidden ${className}`}>
            <video
                ref={videoRef}
                poster={poster}
                autoPlay={autoPlay}
                muted={muted}
                playsInline
                controls
                className="w-full h-full object-contain bg-black transition-opacity duration-1000"
                style={{ opacity: loading ? 0.3 : 1 }}
            />

            {/* 加载状态 - Premium Overlay */}
            {loading && !error && (
                <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/80 backdrop-blur-sm transition-all duration-500">
                    <div className="flex flex-col items-center gap-4">
                        <div className="relative">
                            <div className="w-12 h-12 border-2 border-red-500/20 rounded-full" />
                            <div className="absolute top-0 w-12 h-12 border-t-2 border-red-500 rounded-full animate-spin" />
                        </div>
                        <div className="text-center">
                            <p className="text-white font-medium text-sm tracking-wide">{t('player.loadingStream')}</p>
                            <p className="text-zinc-500 text-[10px] mt-1 uppercase tracking-widest animate-pulse">Establishing Connection</p>
                        </div>
                    </div>
                </div>
            )}

            {/* 错误状态 - Elegant Error UI */}
            {error && (
                <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/95 backdrop-blur-md">
                    <div className="text-center p-8 max-w-sm">
                        <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/20">
                            <span className="text-red-500 text-3xl">!</span>
                        </div>
                        <h3 className="text-white font-bold text-lg mb-2">{t('player.streamUnavailable')}</h3>
                        <p className="text-zinc-500 text-sm leading-relaxed mb-6">{t('player.tryAgainLater')}</p>
                        <button
                            onClick={() => window.location.reload()}
                            className="px-6 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-bold rounded-lg transition-colors shadow-lg shadow-red-500/20"
                        >
                            Retry Connection
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}


