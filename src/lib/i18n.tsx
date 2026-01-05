/**
 * i18n 多语言系统
 * 
 * 职责: 提供 React Hook 和语言切换功能
 * 支持语言: en (English), de (Deutsch), fr (Français)
 * 
 * 使用方式:
 * const { t, locale, setLocale } = useTranslation();
 * <span>{t('common.live')}</span>
 */

'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import en from '@/locales/en';
import de from '@/locales/de';
import fr from '@/locales/fr';

// 支持的语言类型
export type Locale = 'en' | 'de' | 'fr';

// 语言配置
export const locales: Record<Locale, { name: string; flag: string }> = {
    en: { name: 'English', flag: '🇬🇧' },
    de: { name: 'Deutsch', flag: '🇩🇪' },
    fr: { name: 'Français', flag: '🇫🇷' },
};

// 翻译项类型定义 (基于英文模板，但允许任意字符串)
type DeepStringify<T> = {
    readonly [K in keyof T]: T[K] extends object
    ? DeepStringify<T[K]>
    : string;
};

type TranslationType = DeepStringify<typeof en>;

// 翻译数据
const translations: Record<Locale, TranslationType> = {
    en: en as TranslationType,
    de: de as TranslationType,
    fr: fr as TranslationType,
};

// Context
interface I18nContextType {
    locale: Locale;
    setLocale: (locale: Locale) => void;
    t: (key: string) => string;
}

const I18nContext = createContext<I18nContextType | null>(null);

// Provider 组件
export function I18nProvider({ children }: { children: ReactNode }) {
    const [locale, setLocaleState] = useState<Locale>('en');
    const [mounted, setMounted] = useState(false);

    // 初始化：从 localStorage 读取或检测浏览器语言
    useEffect(() => {
        const saved = localStorage.getItem('hotcams-locale') as Locale | null;
        if (saved && locales[saved]) {
            setLocaleState(saved);
            document.documentElement.lang = saved;
        } else {
            // 自动检测浏览器语言
            const browserLang = navigator.language.split('-')[0] as Locale;
            if (locales[browserLang]) {
                setLocaleState(browserLang);
                document.documentElement.lang = browserLang;
            }
        }
        setMounted(true);
    }, []);

    // 切换语言
    const setLocale = useCallback((newLocale: Locale) => {
        setLocaleState(newLocale);
        localStorage.setItem('hotcams-locale', newLocale);
        document.documentElement.lang = newLocale;
    }, []);

    // 翻译函数：支持嵌套 key，如 "common.live"
    const t = useCallback((key: string): string => {
        const keys = key.split('.');
        let result: unknown = translations[locale];

        for (const k of keys) {
            if (result && typeof result === 'object' && k in result) {
                result = (result as Record<string, unknown>)[k];
            } else {
                // Fallback 到英文
                result = translations.en;
                for (const fk of keys) {
                    if (result && typeof result === 'object' && fk in result) {
                        result = (result as Record<string, unknown>)[fk];
                    } else {
                        return key; // 找不到就返回 key
                    }
                }
                break;
            }
        }

        return typeof result === 'string' ? result : key;
    }, [locale]);

    // SSR 兼容：未挂载时使用默认英文
    if (!mounted) {
        return (
            <I18nContext.Provider value={{
                locale: 'en', setLocale, t: (key) => {
                    const keys = key.split('.');
                    let result: unknown = en;
                    for (const k of keys) {
                        if (result && typeof result === 'object' && k in result) {
                            result = (result as Record<string, unknown>)[k];
                        } else {
                            return key;
                        }
                    }
                    return typeof result === 'string' ? result : key;
                }
            }}>
                {children}
            </I18nContext.Provider>
        );
    }

    return (
        <I18nContext.Provider value={{ locale, setLocale, t }}>
            {children}
        </I18nContext.Provider>
    );
}

// Hook
export function useTranslation() {
    const context = useContext(I18nContext);
    if (!context) {
        throw new Error('useTranslation must be used within I18nProvider');
    }
    return context;
}
