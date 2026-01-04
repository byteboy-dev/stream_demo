/**
 * ModelCard 组件
 * 
 * 职责：主播卡片展示，包含预览图、在线状态、观看人数等
 * 交互：鼠标悬停缩放效果 + 边框发光
 */

'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Model } from '@/types';

interface ModelCardProps {
    model: Model;
}

export default function ModelCard({ model }: ModelCardProps) {
    return (
        <Link href={`/model/${model.username}`} className="group block">
            <div className="relative overflow-hidden rounded-lg bg-zinc-900 transition-all duration-300 ease-out group-hover:scale-[1.02] group-hover:shadow-[0_0_20px_rgba(255,71,87,0.3)]">
                {/* 预览图 - 使用原生 img 绕过 Next.js 优化器限制 */}
                <div className="relative aspect-[4/3] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={model.previewUrl}
                        alt={model.displayName}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        loading="lazy"
                    />

                    {/* 在线状态徽章 */}
                    {model.isOnline && (
                        <div className="absolute top-2 left-2 flex items-center gap-1.5 rounded-full bg-red-500 px-2 py-0.5 text-xs font-medium text-white shadow-lg">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white"></span>
                            LIVE
                        </div>
                    )}

                    {/* 观看人数 */}
                    {model.isOnline && model.viewerCount > 0 && (
                        <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded bg-black/70 px-2 py-0.5 text-xs text-white backdrop-blur-sm">
                            <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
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
                        {model.tags.slice(0, 3).map((tag) => (
                            <span
                                key={tag}
                                className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400"
                            >
                                {tag}
                            </span>
                        ))}
                        {model.tags.length > 3 && (
                            <span className="text-[10px] text-zinc-500">
                                +{model.tags.length - 3}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </Link>
    );
}
