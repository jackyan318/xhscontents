'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Sparkles, User, Crown } from 'lucide-react';
import { useAuthStore } from '@/stores';

export function Header() {
  const { user, isAuthenticated } = useAuthStore();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-pink-500 to-red-500">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-pink-600 to-red-600 bg-clip-text text-transparent">
            小红书文案生成
          </span>
        </Link>

        <div className="flex items-center gap-4">
          {isAuthenticated() ? (
            <>
              <Link href="/history">
                <Button variant="ghost" size="sm">
                  历史记录
                </Button>
              </Link>
              <div className="flex items-center gap-2">
                {user?.avatar && (
                  <Image
                    src={user.avatar}
                    alt={user.nickname || '用户头像'}
                    width={32}
                    height={32}
                    unoptimized
                    className="h-8 w-8 rounded-full"
                  />
                )}
                <span className="text-sm font-medium">
                  {user?.nickname || '用户'}
                </span>
              </div>
            </>
          ) : (
            <>
              <Link href="/pricing">
                <Button variant="outline" size="sm" className="gap-1">
                  <Crown className="h-4 w-4" />
                  升级会员
                </Button>
              </Link>
              <Link href="/login">
                <Button size="sm" className="gap-1">
                  <User className="h-4 w-4" />
                  登录
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
