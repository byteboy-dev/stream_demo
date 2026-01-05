/**
 * Model 页面侧边栏客户端组件
 * 
 * 职责: 包装需要 i18n 翻译的侧边栏内容
 */

'use client';

import Link from 'next/link';
import { useTranslation } from '@/lib/i18n';
import ChatRoom from '@/components/ChatRoom';
import RelatedModels from '@/components/RelatedModels';

interface ModelSidebarProps {
    username: string;
}

export default function ModelSidebar({ username }: ModelSidebarProps) {
    const { t } = useTranslation();

    return (
        <div className="space-y-4">
            {/* 聊天室 */}
            <div className="sticky top-4">
                <h2 className="text-sm font-semibold text-zinc-400 mb-2 flex items-center gap-2">
                    <span>💬</span> {t('model.liveChat')}
                </h2>
                <ChatRoom streamerUsername={username} />
            </div>

            {/* 相关推荐 */}
            <div>
                <h2 className="text-sm font-semibold text-zinc-400 mb-3 flex items-center gap-2">
                    <span>🔥</span> {t('model.hotRecommended')}
                </h2>
                <RelatedModels currentUsername={username} count={5} />

                {/* 返回首页 */}
                <Link
                    href="/"
                    className="flex items-center justify-center gap-2 mt-4 py-2 text-sm text-zinc-500 hover:text-white transition-colors"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    {t('common.browseMore')}
                </Link>
            </div>
        </div>
    );
}
