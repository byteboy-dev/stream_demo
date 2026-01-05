/**
 * Mock 数据层
 * 
 * 职责：开发阶段提供模拟数据，后续替换为真实 API 调用
 * 注意：图片使用 picsum.photos 随机图片服务
 */

import { Model, Category } from '@/types';

// 标签池
const TAG_POOL = [
    'Asian', 'Latina', 'Ebony', 'Blonde', 'Brunette', 'Redhead',
    'Teen 18+', 'MILF', 'Mature', 'BBW', 'Petite', 'Curvy',
    'Big Boobs', 'Small Boobs', 'Big Ass', 'Tattoos', 'Piercing',
    'Hairy', 'Shaved', 'Squirt', 'Anal', 'Toys', 'Lovense',
    'Couples', 'Lesbian', 'Trans', 'Fetish', 'BDSM', 'Feet'
];

// 随机获取标签
const getRandomTags = (count: number): string[] => {
    const shuffled = [...TAG_POOL].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
};

// 生成随机主播数据
const generateMockModel = (index: number): Model => {
    const names = [
        'SophieSweet', 'MilaKunis', 'EmmaStone', 'LunaBelle', 'ScarletRose',
        'AvaAngel', 'MiaMoore', 'ChloeCharm', 'LilyLove', 'RubyRed',
        'JadeJoy', 'VioletVixen', 'IvyIce', 'HollyHot', 'GigiGlow',
        'ZoeyZen', 'AriaAce', 'BellaBabe', 'CandyCane', 'DaisyDoll',
        'EvaEden', 'FionaFire', 'GraceGold', 'HazelHaze', 'IslaInk'
    ];

    const locations = [
        'Colombia', 'Romania', 'USA', 'Russia', 'Ukraine', 'Japan',
        'Philippines', 'Brazil', 'Spain', 'Italy', 'Germany', 'UK'
    ];

    const username = names[index % names.length] + (index > 24 ? index.toString() : '');
    const isOnline = Math.random() > 0.3; // 70% 在线率

    return {
        username: username.toLowerCase(),
        displayName: names[index % names.length],
        avatarUrl: `https://i.pravatar.cc/100?u=${username}`,
        previewUrl: `https://loremflickr.com/400/300/girl,portrait?lock=${index}`,
        streamUrl: isOnline ? `https://example.com/stream/${username}/playlist.m3u8` : undefined,
        isOnline,
        viewerCount: isOnline ? Math.floor(Math.random() * 5000) + 100 : 0,
        tags: getRandomTags(Math.floor(Math.random() * 5) + 2),
        age: Math.floor(Math.random() * 20) + 18,
        location: locations[Math.floor(Math.random() * locations.length)],
        bio: `Hey there! I'm ${names[index % names.length]} 💕 Welcome to my room!`
    };
};

// 生成主播列表
export const mockModels: Model[] = Array.from({ length: 50 }, (_, i) => generateMockModel(i));

// 在线主播（优先显示）
export const getOnlineModels = (): Model[] => {
    return [...mockModels]
        .filter(m => m.isOnline)
        .sort((a, b) => b.viewerCount - a.viewerCount);
};

// 所有主播（在线优先）
export const getAllModels = (): Model[] => {
    return [...mockModels].sort((a, b) => {
        if (a.isOnline && !b.isOnline) return -1;
        if (!a.isOnline && b.isOnline) return 1;
        return b.viewerCount - a.viewerCount;
    });
};

// 按用户名获取主播
export const getModelByUsername = (username: string): Model | undefined => {
    return mockModels.find(m => m.username === username.toLowerCase());
};

// 按标签筛选
export const getModelsByTag = (tag: string): Model[] => {
    return getAllModels().filter(m =>
        m.tags?.some(t => t.toLowerCase() === tag.toLowerCase())
    );
};

// 分类统计
export const getCategories = (): Category[] => {
    const tagCount: Record<string, number> = {};

    mockModels.forEach(model => {
        model.tags?.forEach(tag => {
            tagCount[tag] = (tagCount[tag] || 0) + 1;
        });
    });

    return Object.entries(tagCount)
        .map(([name, count]) => ({
            slug: name.toLowerCase().replace(/\s+/g, '-'),
            name,
            count
        }))
        .sort((a, b) => b.count - a.count);
};
