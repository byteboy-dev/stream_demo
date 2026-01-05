'use client';

/**
 * WhatsApp 授权上下文
 * 
 * 职责：管理用户是否已通过 WhatsApp 授权的状态，并控制授权弹窗的显示。
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import WhatsAppAuthModal from '@/components/auth/WhatsAppAuthModal';

interface WhatsAppAuthContextType {
    isAuthorized: boolean;
    setAuthorized: (val: boolean) => void;
    requireAuth: (onSuccess: () => void) => void;
}

const WhatsAppAuthContext = createContext<WhatsAppAuthContextType | undefined>(undefined);

export function WhatsAppAuthProvider({ children }: { children: React.ReactNode }) {
    const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
    const [showModal, setShowModal] = useState<boolean>(false);
    const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

    useEffect(() => {
        // 从本地存储加载状态
        const saved = localStorage.getItem('wa_authorized');
        if (saved === 'true') {
            setIsAuthorized(true);
        }
    }, []);

    const setAuthorized = useCallback((val: boolean) => {
        setIsAuthorized(val);
        if (val) {
            localStorage.setItem('wa_authorized', 'true');
            // 如果有挂起的动作，执行它
            if (pendingAction) {
                pendingAction();
                setPendingAction(null);
            }
            setShowModal(false);
        } else {
            localStorage.removeItem('wa_authorized');
        }
    }, [pendingAction]);

    const requireAuth = useCallback((onSuccess: () => void) => {
        if (isAuthorized) {
            // 如果已授权，直接执行回调
            onSuccess();
        } else {
            // 如果未授权，保存回调并显示弹窗
            setPendingAction(() => onSuccess);
            setShowModal(true);
        }
    }, [isAuthorized]);

    return (
        <WhatsAppAuthContext.Provider value={{ isAuthorized, setAuthorized, requireAuth }}>
            {children}
            {showModal && (
                <WhatsAppAuthModal
                    onClose={() => setShowModal(false)}
                    onSuccess={() => setAuthorized(true)}
                />
            )}
        </WhatsAppAuthContext.Provider>
    );
}

export function useWhatsAppAuth() {
    const context = useContext(WhatsAppAuthContext);
    if (context === undefined) {
        throw new Error('useWhatsAppAuth must be used within a WhatsAppAuthProvider');
    }
    return context;
}
