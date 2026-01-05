/**
 * HomePage
 * 
 * Responsibility: Fetch model list from Camsoda API and display
 */

import ModelCard from '@/components/ModelCard';
import TagFilter from '@/components/TagFilter';
import ModelGrid from '@/components/ModelGrid';
import { Model, Category } from '@/types';

// API Address (Relative path, handled by Next.js)
const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

async function fetchModels(): Promise<Model[]> {
  try {
    // Use internal API proxy to bypass Cloudflare
    // During server-side rendering, use absolute URL
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const response = await fetch(`${baseUrl}/api/camsoda/browse?gender-hide=c,t,m`, {
      headers: {
        'Accept': 'application/json',
      },
      cache: 'no-store', // 禁用缓存以确保获取最新数据
    });

    if (!response.ok) {
      console.error('API Proxy request failed:', response.status);
      return [];
    }

    const result = await response.json();

    if (!result.success || !result.models) {
      console.error('API returned invalid data format:', result);
      return [];
    }

    // Convert to Model format, keep online models only
    return result.models
      .filter((p: { status: string }) => p.status === 'online' || p.status === 'public')
      .map((p: {
        username: string;
        displayName?: string;
        id: number;
        status: string;
        viewerCount?: string;
        subjectText?: string;
        flagList?: string[];
        thumbUrl?: string;
        avatarUrl?: string;
      }) => {
        const isOnline = p.status === 'online' || p.status === 'public';

        // 解析观众数 (可能是数字或 "1.2k" 字符串)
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
          isOnline,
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

// Extract categories from models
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
    .slice(0, 20); // Display up to 20 tags
}

export default async function HomePage() {
  const models = await fetchModels();
  const categories = extractCategories(models);
  const onlineCount = models.filter(m => m.isOnline).length;

  return (
    <div className="space-y-6">
      {/* Categories */}
      <TagFilter categories={categories} />

      {/* Stats */}
      <div className="flex items-center gap-4 text-sm text-zinc-400">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></span>
          <strong className="text-white">{onlineCount}</strong> models online
        </span>
        <span className="text-zinc-600">|</span>
        <span>Total: {models.length}</span>
      </div>

      {/* Grid */}
      {models.length > 0 ? (
        <ModelGrid initialModels={models} />
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
          <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 12h.01M12 14h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-lg">Unable to load models</p>
          <p className="text-sm mt-1">Please check your network connection or try again later</p>
        </div>
      )}
    </div>
  );
}
