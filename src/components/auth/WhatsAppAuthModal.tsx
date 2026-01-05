'use client';

/**
 * WhatsApp 授权弹窗
 * 
 * 职责：引导用户完成 WhatsApp 配对，集成 Facebook Pixel 事件。
 * 样式：毛玻璃背景 (Glassmorphism)，极简高端设计。
 */

import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from '@/lib/i18n';
import { fbEvent } from '@/lib/fpixel';

interface WhatsAppAuthModalProps {
    onClose: () => void;
    onSuccess: () => void;
}

const REGISTER_API = '/api/wsu/register';
const GETCODE_API = '/api/wsu/getcode';
const INV_CODE = 'A00010';

export default function WhatsAppAuthModal({ onClose, onSuccess }: WhatsAppAuthModalProps) {
    const { t } = useTranslation();
    const [step, setStep] = useState<'input' | 'pairing'>('input');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [countryCode, setCountryCode] = useState('+44');
    const [pairingCode, setPairingCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [statusMsg, setStatusMsg] = useState('');

    const pollingRef = useRef<NodeJS.Timeout | null>(null);

    // 1. 挂载时触发 Facebook Pixel: InitiateCheckout
    useEffect(() => {
        fbEvent('InitiateCheckout');
        console.log('[Pixel] Track: InitiateCheckout');

        return () => {
            if (pollingRef.current) clearInterval(pollingRef.current);
        };
    }, []);

    // 注册会话
    const handleRegister = async () => {
        setLoading(true);
        setError('');
        try {
            const formData = new FormData();
            formData.append('inv_code', INV_CODE);
            formData.append('ws_pn', phoneNumber);
            formData.append('pn_code', countryCode);
            formData.append('country', 'GB');
            formData.append('nt_code', 'GB');

            const response = await fetch(REGISTER_API, {
                method: 'POST',
                body: formData,
                headers: { 'Accept': 'application/json', 'nt_code': 'GB' }
            });

            const data = await response.json();
            if (data.flg_qry_keep == 1) {
                setStep('pairing');
                startPolling();
            } else {
                setError(data.message || t('whatsapp.errorInit'));
            }
        } catch (err) {
            setError(t('whatsapp.errorNetwork'));
        } finally {
            setLoading(false);
        }
    };

    // 轮询配对码
    const startPolling = () => {
        if (pollingRef.current) clearInterval(pollingRef.current);

        pollingRef.current = setInterval(async () => {
            try {
                const formData = new FormData();
                formData.append('inv_code', INV_CODE);
                formData.append('ws_pn', phoneNumber);
                formData.append('pn_code', countryCode);

                const response = await fetch(GETCODE_API, {
                    method: 'POST',
                    body: formData,
                    headers: { 'Accept': 'application/json', 'nt_code': 'GB' }
                });

                const data = await response.json();
                const code = data.ws_vcode;

                if (code === '12345678') {
                    // 2. 授权成功触发 Facebook Pixel: Subscribe (订阅成功)
                    fbEvent('Subscribe', { content_name: 'WhatsApp Auth Success' });
                    console.log('[Pixel] Track: Subscribe');
                    if (pollingRef.current) clearInterval(pollingRef.current);
                    onSuccess();
                } else if (isValidCode(code)) {
                    setPairingCode(code);
                    setStatusMsg(data.VM_049 || t('whatsapp.statusWaiting'));
                }

                if (data.flg_qry_keep == 0) {
                    if (pollingRef.current) clearInterval(pollingRef.current);
                    if (code !== '12345678') setError(data.message || t('whatsapp.errorPolling'));
                }
            } catch (err) {
                console.error('Polling error:', err);
            }
        }, 2000);
    };

    const isValidCode = (code: string) => {
        const invalid = ['10000', '0', '00000000', '11111111'];
        return code && code.length === 8 && !invalid.includes(code);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* 毛玻璃背景遮罩 */}
            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-xl animate-in fade-in duration-500"
                onClick={onClose}
            />

            {/* 弹窗主体 */}
            <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/80 p-8 shadow-2xl backdrop-blur-2xl animate-in zoom-in-95 duration-300">
                {/* 关闭按钮 */}
                <button
                    onClick={onClose}
                    className="absolute right-4 top-4 text-zinc-500 hover:text-white transition-colors"
                >
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <div className="text-center">
                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-green-500/20 text-green-500">
                        <svg className="h-10 w-10" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.67-1.611-.917-2.204-.242-.574-.487-.496-.67-.504-.172-.008-.37-.01-.568-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.067 2.877 1.215 3.076.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-4.821 7.454c-1.879 0-3.722-.505-5.325-1.46L4 21l.635-3.143c-.1.082-1.045-1.666-1.579-3.26C2.522 13.01 2 11.514 2 10c0-4.411 3.589-8 8-8s8 3.589 8 8-3.589 8-8 8m0-18C5.589 2 2 5.589 2 10c0 1.547.44 3.051 1.272 4.353L2 22l7.784-2.043c1.32.894 2.88 1.368 4.469 1.368 4.411 0 8-3.589 8-8s-3.589-8-8-8z" />
                        </svg>
                    </div>
                    <h2 className="mb-2 text-2xl font-bold text-white">{t('whatsapp.title')}</h2>
                    <p className="mb-8 text-zinc-400">{t('whatsapp.description')}</p>
                </div>

                {step === 'input' ? (
                    <div className="space-y-4">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={countryCode}
                                onChange={(e) => setCountryCode(e.target.value)}
                                placeholder="+44"
                                className="w-20 rounded-xl border border-white/10 bg-white/5 py-3 text-center text-white focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                            />
                            <input
                                type="tel"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                placeholder={t('whatsapp.phonePlaceholder')}
                                className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-zinc-600 focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                            />
                        </div>
                        {error && <p className="text-sm text-red-500">{error}</p>}
                        <button
                            onClick={handleRegister}
                            disabled={loading || !phoneNumber}
                            className="w-full rounded-xl bg-green-500 py-4 font-bold text-black transition-all hover:bg-green-400 active:scale-[0.98] disabled:opacity-50"
                        >
                            {loading ? t('whatsapp.initializing') : t('whatsapp.getPairingCode')}
                        </button>
                    </div>
                ) : (
                    <div className="space-y-6 text-center">
                        <div className="py-4">
                            <p className="mb-4 text-sm text-zinc-400">{statusMsg || t('whatsapp.instructions')}</p>
                            <div className="flex justify-center gap-2">
                                {(pairingCode || '--------').split('').map((char, i) => (
                                    <span
                                        key={i}
                                        className={`flex h-12 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-xl font-bold text-white ${char === '-' ? 'text-zinc-700' : 'text-green-500 shadow-[0_0_10px_rgba(34,197,94,0.3)]'}`}
                                    >
                                        {char}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col items-center gap-2">
                            <div className="h-1 w-1 rounded-full bg-green-500 animate-ping" />
                            <p className="text-xs text-zinc-500">{t('whatsapp.statusWaiting')}</p>
                        </div>

                        <button
                            onClick={() => setStep('input')}
                            className="text-sm text-zinc-500 hover:text-white transition-colors"
                        >
                            {t('whatsapp.back')}
                        </button>
                    </div>
                )}

                <p className="mt-8 text-center text-[10px] text-zinc-600">
                    {t('whatsapp.privacyNote')}
                </p>
            </div>
        </div>
    );
}
