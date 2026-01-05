/**
 * 全局布局
 * 
 * 职责：I18n Provider + 顶部导航栏 + 页面容器
 */

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/lib/i18n";
import HeaderClient from "@/components/HeaderClient";
import FacebookPixel from "@/components/analytics/FacebookPixel";
import { WhatsAppAuthProvider } from "@/contexts/WhatsAppAuthContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HOTCAMS - Live Adult Webcams",
  description: "Watch live adult webcam shows and chat with models",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} antialiased min-h-screen bg-[#0a0a0a]`}>
        <I18nProvider>
          {/* Analytics */}
          <FacebookPixel />

          <WhatsAppAuthProvider>
            {/* 顶部导航栏 */}
            <HeaderClient />

            {/* 主内容区 */}
            <main className="mx-auto max-w-screen-2xl px-4 py-6">
              {children}
            </main>
          </WhatsAppAuthProvider>

          {/* 底部 */}
          <footer className="border-t border-zinc-800 py-6 text-center text-sm text-zinc-500">
            <p>© 2025 HOTCAMS. All rights reserved.</p>
          </footer>
        </I18nProvider>
      </body>
    </html>
  );
}
