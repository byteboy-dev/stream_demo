/**
 * 分类筛选页
 * 
 * 职责：按标签筛选的主播列表
 */

import { notFound } from 'next/navigation';
import ModelCard from '@/components/ModelCard';
import TagFilter from '@/components/TagFilter';
import { getModelsByTag, getCategories } from '@/lib/mock-data';

interface PageProps {
    params: Promise<{ tag: string }>;
}

export default async function CategoryPage({ params }: PageProps) {
    const { tag } = await params;
    const categories = getCategories();

    // 反查标签名称
    const category = categories.find(c => c.slug === tag);
    if (!category) {
        notFound();
    }

    const models = getModelsByTag(category.name);

    return (
        <div className="space-y-6">
            {/* 分类筛选 */}
            <TagFilter categories={categories} activeTag={tag} />

            {/* 页面标题 */}
            <div>
                <h1 className="text-2xl font-bold text-white">{category.name}</h1>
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

// 生成静态参数
export async function generateStaticParams() {
    const categories = getCategories();
    return categories.map((cat) => ({
        tag: cat.slug,
    }));
}
