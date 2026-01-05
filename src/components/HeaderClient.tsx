/**
 * Header 客户端组件
 * 
 * 职责: 导航栏 UI 和语言切换
 */

'use client';

import Link from 'next/link';
import { useTranslation } from '@/lib/i18n';
import SearchBar from '@/components/SearchBar';
import LanguageSwitcher from '@/components/LanguageSwitcher';

export default function HeaderClient() {
    const { t } = useTranslation();

    return (
        <header className="sticky top-0 z-50 border-b border-zinc-800 bg-[#0a0a0a]/95 backdrop-blur-sm">
            <div className="mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-4">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-white">
                        HOT<span className="text-red-500">CAMS</span>
                    </span>
                </Link>

                {/* 搜索框 - 桌面端 */}
                <div className="hidden w-80 md:block">
                    <SearchBar />
                </div>

                {/* 右侧操作区 */}
                <div className="flex items-center gap-3">
                    <Link
                        href="/categories"
                        className="hidden text-sm text-zinc-400 transition-colors hover:text-white sm:block"
                    >
                        {t('common.categories')}
                    </Link>
                    <LanguageSwitcher />
                    <button className="rounded-full bg-red-500 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-red-600">
                        {t('common.signUp')}
                    </button>
                </div>
            </div>

            {/* 搜索框 - 移动端 */}
            <div className="border-t border-zinc-800 p-3 md:hidden">
                <SearchBar />
            </div>
        </header>
    );
}
