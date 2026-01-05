/**
 * 分类筛选页
 * 
 * 职责：按标签筛选的主播列表
 */

import ModelCard from '@/components/ModelCard';
import TagFilter from '@/components/TagFilter';
import { Model, Category } from '@/types';

interface PageProps {
    params: Promise<{ tag: string }>;
}

async function fetchModels(): Promise<Model[]> {
    try {
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
        const response = await fetch(`${baseUrl}/api/camsoda/browse?gender-hide=c,t,m`, {
            headers: { 'Accept': 'application/json' },
            cache: 'no-store',
        });

        if (!response.ok) return [];

        const result = await response.json();
        if (!result.success || !result.models) return [];

        return result.models
            .filter((p: { status: string }) => p.status === 'online' || p.status === 'public')
            .map((p: {
                username: string;
                displayName?: string;
                status: string;
                viewerCount?: string;
                subjectText?: string;
                flagList?: string[];
                thumbUrl?: string;
                avatarUrl?: string;
            }) => {
                let viewerCount = 0;
                const conn = String(p.viewerCount || '0');
                if (conn.endsWith('k')) {
                    viewerCount = Math.floor(parseFloat(conn) * 1000);
                } else {
                    viewerCount = parseInt(conn, 10) || 0;
                }

                return {
                    username: p.username,
                    displayName: p.displayName || p.username,
                    avatarUrl: p.avatarUrl || '',
                    previewUrl: p.thumbUrl || '',
                    isOnline: true,
                    viewerCount,
                    tags: (p.flagList || []).filter((f: string) =>
                        !['spyAllowed', 'connectEnabled', 'mobileEnabled'].includes(f)
                    ) || [],
                    bio: p.subjectText,
                } as Model;
            });
    } catch (error) {
        console.error('Failed to fetch models:', error);
        return [];
    }
}

function extractCategories(models: Model[]): Category[] {
    const tagCount: Record<string, number> = {};
    models.forEach(model => {
        (model.tags || []).forEach(tag => {
            tagCount[tag] = (tagCount[tag] || 0) + 1;
        });
    });

    return Object.entries(tagCount)
        .map(([name, count]) => ({
            slug: name.toLowerCase().replace(/\s+/g, '-'),
            name,
            count,
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 20);
}

export default async function CategoryPage({ params }: PageProps) {
    const { tag } = await params;
    const allModels = await fetchModels();
    const categories = extractCategories(allModels);

    // 反查标签名称
    const category = categories.find(c => c.slug === tag);
    const tagName = category?.name || tag;

    // 按标签筛选主播
    const models = allModels.filter(m =>
        (m.tags || []).some(t => t.toLowerCase().replace(/\s+/g, '-') === tag)
    );

    return (
        <div className="space-y-6">
            {/* 分类筛选 */}
            <TagFilter categories={categories} activeTag={tag} />

            {/* 页面标题 */}
            <div>
                <h1 className="text-2xl font-bold text-white">{tagName}</h1>
                <p className="mt-1 text-sm text-zinc-400">
                    {models.length} models in this category
                </p>
            </div>

            {/* 主播网格 */}
            {models.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                    {models.map((model) => (
                        <ModelCard key={model.username} model={model} />
                    ))}
                </div>
            ) : (
                <div className="py-12 text-center text-zinc-500">
                    No models found in this category
                </div>
            )}
        </div>
    );
}
