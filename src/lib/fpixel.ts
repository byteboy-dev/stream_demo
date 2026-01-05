/**
 * Facebook Pixel 事件追踪工具
 */

export const FB_PIXEL_ID = '1374500990543289';

// 触发标准事件
export const fbEvent = (name: string, options = {}) => {
    if (typeof window !== 'undefined' && (window as any).fbq) {
        (window as any).fbq('track', name, options);
    }
};

// 触发自定义事件
export const fbCustomEvent = (name: string, options = {}) => {
    if (typeof window !== 'undefined' && (window as any).fbq) {
        (window as any).fbq('trackCustom', name, options);
    }
};
