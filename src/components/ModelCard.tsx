/**
 * ModelCard 组件
 * 
 * 职责：主播卡片展示，包含预览图、在线状态、观看人数等
 * 交互：鼠标悬停缩放效果 + 边框发光
 */

'use client';

import { Model } from '@/types';
import { useRouter } from 'next/navigation';
import { useWhatsAppAuth } from '@/contexts/WhatsAppAuthContext';

interface ModelCardProps {
    model: Model;
}

export default function ModelCard({ model }: ModelCardProps) {
    const router = useRouter();
    const { requireAuth } = useWhatsAppAuth();

    const handleClick = () => {
        console.log('ModelCard clicked:', model.username);
        requireAuth(() => {
            console.log('Auth successful, navigating to:', `/model/${model.username}`);
            router.push(`/model/${model.username}`);
        });
    };

    return (
        <div
            onClick={handleClick}
            className="group block cursor-pointer"
        >
            <div className="relative overflow-hidden rounded-xl bg-zinc-900 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-1 group-hover:shadow-[0_20px_40px_-15px_rgba(255,71,87,0.3)] border border-white/5 group-hover:border-red-500/30">
                {/* 预览图 - 使用原生 img 绕过 Next.js 优化器限制 */}
                <div className="relative aspect-[4/3] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={model.previewUrl}
                        alt={model.displayName}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                        loading="lazy"
                    />

                    {/* 顶部渐变遮罩 (让文字更清晰) */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 opacity-60 group-hover:opacity-40 transition-opacity" />

                    {/* 在线状态徽章 - Premium Style */}
                    {model.isOnline && (
                        <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-red-500/90 px-2.5 py-1 text-[11px] font-bold text-white shadow-lg backdrop-blur-md border border-white/20">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                            </span>
                            LIVE
                        </div>
                    )}

                    {/* 观看人数 - Glassmorphism */}
                    {model.isOnline && model.viewerCount > 0 && (
                        <div className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-lg bg-black/40 px-2 py-1 text-[11px] font-medium text-white backdrop-blur-xl border border-white/10">
                            <svg className="h-3.5 w-3.5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            {model.viewerCount.toLocaleString()}
                        </div>
                    )}


                    {/* 离线遮罩 */}
                    {!model.isOnline && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                            <span className="rounded-full bg-zinc-700 px-3 py-1 text-sm text-zinc-300">
                                Offline
                            </span>
                        </div>
                    )}
                </div>

                {/* 信息区 */}
                <div className="p-3">
                    <h3 className="truncate font-medium text-white group-hover:text-red-400 transition-colors">
                        {model.displayName}
                    </h3>

                    {/* 标签 */}
                    <div className="mt-1.5 flex flex-wrap gap-1">
                        {(model.tags || []).slice(0, 3).map((tag) => (
                            <span
                                key={tag}
                                className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400"
                            >
                                {tag}
                            </span>
                        ))}
                        {(model.tags?.length || 0) > 3 && (
                            <span className="text-[10px] text-zinc-500">
                                +{(model.tags?.length || 0) - 3}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
