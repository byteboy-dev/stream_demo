/**
 * TagFilter 组件
 * 
 * 职责：分类标签横向滚动列表
 */

'use client';

import Link from 'next/link';
import { Category } from '@/types';

interface TagFilterProps {
    categories: Category[];
    activeTag?: string;
}

export default function TagFilter({ categories, activeTag }: TagFilterProps) {
    return (
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <Link
                href="/"
                className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${!activeTag
                        ? 'bg-red-500 text-white'
                        : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white'
                    }`}
            >
                All
            </Link>
            {categories.slice(0, 15).map((cat) => (
                <Link
                    key={cat.slug}
                    href={`/category/${cat.slug}`}
                    className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${activeTag === cat.slug
                            ? 'bg-red-500 text-white'
                            : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white'
                        }`}
                >
                    {cat.name}
                    <span className="ml-1 text-xs opacity-70">({cat.count})</span>
                </Link>
            ))}
        </div>
    );
}
