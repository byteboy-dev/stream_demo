/**
 * 首页
 * 
 * 职责：从 Camsoda API 获取主播列表并展示
 */

import ModelCard from '@/components/ModelCard';
import TagFilter from '@/components/TagFilter';
import { Model, Category } from '@/types';

// API 地址 (相对路径，由 Next.js 处理)
const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

async function fetchModels(): Promise<Model[]> {
  try {
    // 服务端直接调用 Camsoda API
    const response = await fetch('https://www.camsoda.com/api/v1/browse/react?gender-hide=c,t,m', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json',
      },
      next: { revalidate: 30 }, // ISR 30 秒
    });

    if (!response.ok) {
      console.error('Camsoda API 请求失败:', response.status);
      return [];
    }

    const data = await response.json();
    const userList = data.userList || [];

    // 转换为 Model 格式
    return userList.map((p: {
      username: string;
      displayName?: string;
      id: number;
      status: string;
      connectionCount?: string;
      subjectText?: string;
      flagList?: string[];
    }) => {
      const isOnline = p.status === 'online' || p.status === 'public';

      // 解析观众数 (可能是数字或 "1.2k" 字符串)
      let viewerCount = 0;
      const conn = String(p.connectionCount || '0');
      if (conn.endsWith('k')) {
        viewerCount = Math.floor(parseFloat(conn) * 1000);
      } else {
        viewerCount = parseInt(conn, 10) || 0;
      }

      // 构建 CDN URL
      const prefix = Math.floor(p.id / 10000);
      const thumbUrl = `https://media.livemediahost.com/thumbs/${prefix}/${p.username}.webp`;

      const c1 = p.username.charAt(0) || '_';
      const c2 = p.username.charAt(1) || '_';
      const c3 = p.username.charAt(2) || '_';
      const avatarUrl = `https://avatars.livemediahost.com/media/avatars/${c1}/${c2}/${c3}/${p.username}-50.jpg`;

      return {
        username: p.username,
        displayName: p.displayName || p.username,
        avatarUrl,
        previewUrl: thumbUrl,
        isOnline,
        viewerCount,
        tags: (p.flagList || []).filter((f: string) =>
          !['spyAllowed', 'connectEnabled', 'mobileEnabled'].includes(f)
        ),
        bio: p.subjectText,
      } as Model;
    });
  } catch (error) {
    console.error('获取主播列表失败:', error);
    return [];
  }
}

// 从主播数据中提取分类
function extractCategories(models: Model[]): Category[] {
  const tagCount: Record<string, number> = {};

  models.forEach(model => {
    model.tags.forEach(tag => {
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
    .slice(0, 20); // 最多显示 20 个标签
}

export default async function HomePage() {
  const models = await fetchModels();
  const categories = extractCategories(models);
  const onlineCount = models.filter(m => m.isOnline).length;

  // 按在线状态和观众数排序
  const sortedModels = [...models].sort((a, b) => {
    if (a.isOnline && !b.isOnline) return -1;
    if (!a.isOnline && b.isOnline) return 1;
    return b.viewerCount - a.viewerCount;
  });

  return (
    <div className="space-y-6">
      {/* 分类筛选 */}
      <TagFilter categories={categories} />

      {/* 统计信息 */}
      <div className="flex items-center gap-4 text-sm text-zinc-400">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></span>
          <strong className="text-white">{onlineCount}</strong> models online
        </span>
        <span className="text-zinc-600">|</span>
        <span>Total: {models.length}</span>
      </div>

      {/* 主播网格 */}
      {models.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {sortedModels.map((model) => (
            <ModelCard key={model.username} model={model} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
          <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 12h.01M12 14h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-lg">无法加载主播列表</p>
          <p className="text-sm mt-1">请检查网络连接或稍后重试</p>
        </div>
      )}
    </div>
  );
}
