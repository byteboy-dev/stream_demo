/**
 * 全局布局
 * 
 * 职责：顶部导航栏 + 页面容器
 */

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import SearchBar from "@/components/SearchBar";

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
        {/* 顶部导航栏 */}
        <header className="sticky top-0 z-50 border-b border-zinc-800 bg-[#0a0a0a]/95 backdrop-blur-sm">
          <div className="mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-4">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl font-bold text-white">
                HOT<span className="text-red-500">CAMS</span>
              </span>
            </Link>

            {/* 搜索框 - 桌面端 */}
            <div className="hidden w-80 md:block">
              <SearchBar />
            </div>

            {/* 右侧操作区 */}
            <div className="flex items-center gap-4">
              <Link
                href="/categories"
                className="hidden text-sm text-zinc-400 transition-colors hover:text-white sm:block"
              >
                Categories
              </Link>
              <button className="rounded-full bg-red-500 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-red-600">
                Sign Up
              </button>
            </div>
          </div>

          {/* 搜索框 - 移动端 */}
          <div className="border-t border-zinc-800 p-3 md:hidden">
            <SearchBar />
          </div>
        </header>

        {/* 主内容区 */}
        <main className="mx-auto max-w-screen-2xl px-4 py-6">
          {children}
        </main>

        {/* 底部 */}
        <footer className="border-t border-zinc-800 py-6 text-center text-sm text-zinc-500">
          <p>© 2025 HOTCAMS. All rights reserved.</p>
        </footer>
      </body>
    </html>
  );
}
