import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "小红书AI文案生成 - 一键生成爆款种草文案",
  description: "专为小红书博主和电商卖家设计的AI写作助手，一键生成爆款标题和种草描述，效率提升100倍",
  keywords: ["小红书", "文案生成", "AI写作", "种草文案", "爆款标题"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-background`}
      >
        <Header />
        <main className="flex-1">
          {children}
        </main>
        <footer className="border-t py-8 text-center text-sm text-muted-foreground">
          <p>© 2024 小红书AI文案生成. All rights reserved.</p>
          <p className="mt-2">
            <a href="/pricing" className="hover:text-foreground">定价</a>
            {" · "}
            <a href="/privacy" className="hover:text-foreground">隐私政策</a>
            {" · "}
            <a href="/terms" className="hover:text-foreground">服务条款</a>
          </p>
        </footer>
      </body>
    </html>
  );
}
