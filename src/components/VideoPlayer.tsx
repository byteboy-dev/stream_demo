/**
 * 视频播放器包装组件 (客户端)
 * 
 * 职责: 在客户端渲染 HLS 播放器，供服务端组件使用
 */

'use client';

import HlsPlayer from './HlsPlayer';
import { useTranslation } from '@/lib/i18n';

interface VideoPlayerProps {
    hlsUrl: string;
    poster?: string;
    isOnline: boolean;
}

export default function VideoPlayer({ hlsUrl, poster, isOnline }: VideoPlayerProps) {
    const { t } = useTranslation();

    if (!isOnline || !hlsUrl) {
        return (
            <div className="relative w-full h-full">
                {poster && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={poster}
                        alt="Stream preview"
                        className="w-full h-full object-cover"
                    />
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                    <div className="text-center">
                        <span className="text-lg font-medium text-zinc-400">{t('player.currentlyOffline')}</span>
                        <p className="mt-2 text-sm text-zinc-500">{t('player.checkBackLater')}</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full h-full">
            <HlsPlayer
                src={hlsUrl}
                poster={poster}
                autoPlay={true}
                muted={true}
                className="w-full h-full"
            />

            {/* 直播标识 */}
            <div className="absolute top-4 left-4 flex items-center gap-2 rounded-full bg-red-500/90 px-3 py-1 text-sm font-medium text-white shadow-lg backdrop-blur-sm z-10">
                <span className="h-2 w-2 animate-pulse rounded-full bg-white"></span>
                {t('common.live')}
            </div>
        </div>
    );
}
