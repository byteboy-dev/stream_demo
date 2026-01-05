/**
 * 语言切换组件
 * 
 * 职责: 下拉选择器，允许用户切换语言
 */

'use client';

import { useState, useRef, useEffect } from 'react';
import { useTranslation, locales, Locale } from '@/lib/i18n';

export default function LanguageSwitcher() {
    const { locale, setLocale } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // 点击外部关闭
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const currentLocale = locales[locale];

    return (
        <div ref={dropdownRef} className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-1.5 px-2 py-1 text-sm text-zinc-400 hover:text-white transition-colors rounded-md hover:bg-zinc-800"
                aria-label="Select language"
            >
                <span>{currentLocale.flag}</span>
                <span className="hidden sm:inline">{currentLocale.name}</span>
                <svg
                    className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-1 py-1 w-36 rounded-lg bg-zinc-800 border border-zinc-700 shadow-xl z-50">
                    {(Object.keys(locales) as Locale[]).map((loc) => (
                        <button
                            key={loc}
                            onClick={() => {
                                setLocale(loc);
                                setIsOpen(false);
                            }}
                            className={`w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors ${locale === loc
                                    ? 'text-red-400 bg-zinc-700/50'
                                    : 'text-zinc-300 hover:text-white hover:bg-zinc-700/50'
                                }`}
                        >
                            <span>{locales[loc].flag}</span>
                            <span>{locales[loc].name}</span>
                            {locale === loc && (
                                <svg className="w-4 h-4 ml-auto" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                            )}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
