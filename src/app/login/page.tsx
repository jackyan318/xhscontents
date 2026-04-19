'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Smartphone, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/stores';

const WECHAT_OAUTH_STATE_KEY = 'wechat_oauth_state';

function createOAuthState(): string {
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function LoginContent() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isAuthenticated } = useAuthStore();
  const hasHandledCodeRef = useRef(false);

  // 如果已登录，跳转到来源页或首页
  useEffect(() => {
    if (isAuthenticated()) {
      const from = searchParams.get('from') || '/';
      router.replace(from);
    }
  }, [isAuthenticated, router, searchParams]);

  // 微信回跳后自动登录
  useEffect(() => {
    const code = searchParams.get('code');
    if (!code || hasHandledCodeRef.current) {
      return;
    }

    const returnedState = searchParams.get('state');
    const expectedState = window.sessionStorage.getItem(WECHAT_OAUTH_STATE_KEY);
    if (expectedState && returnedState !== expectedState) {
      setError('登录状态校验失败，请重新发起登录');
      setIsLoading(false);
      return;
    }
    window.sessionStorage.removeItem(WECHAT_OAUTH_STATE_KEY);

    hasHandledCodeRef.current = true;
    void (async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await login(code);
        if (result.success) {
          const from = searchParams.get('from') || '/';
          router.replace(from);
          return;
        }
        setError(result.error || '登录失败');
      } catch (err) {
        console.error('Wechat callback login error:', err);
        setError('微信登录失败，请重试');
      } finally {
        setIsLoading(false);
      }
    })();
  }, [login, router, searchParams]);

  const handleWechatLogin = async () => {
    setIsLoading(true);
    setError(null);

    try {
      await getWechatCode();
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录过程中发生错误');
      console.error('Login error:', err);
      setIsLoading(false);
    } finally {
      // 正常情况下会发生跳转，这里不主动复位 loading
    }
  };

  // 获取微信授权码
  const getWechatCode = async (): Promise<void> => {
    const appId = process.env.NEXT_PUBLIC_WECHAT_APPID;
    if (!appId) {
      throw new Error('微信登录未配置，请联系管理员');
    }

    const redirectUrl = new URL('/login', window.location.origin);
    const from = searchParams.get('from');
    if (from) {
      redirectUrl.searchParams.set('from', from);
    }
    const redirectUri = encodeURIComponent(redirectUrl.toString());
    const scope = 'snsapi_userinfo'; // 或 snsapi_base
    const state = createOAuthState();
    window.sessionStorage.setItem(WECHAT_OAUTH_STATE_KEY, state);

    // 跳转到微信授权页面
    const authUrl = `https://open.weixin.qq.com/connect/oauth2/authorize?appid=${appId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&state=${state}#wechat_redirect`;
    window.location.href = authUrl;
  };

  return (
    <div className="container max-w-md py-16">
      <div className="mb-8">
        <Link href="/">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            返回首页
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">登录</CardTitle>
          <p className="text-muted-foreground">
            登录后可保存生成记录和购买会员
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
              {error}
            </div>
          )}

          <Button
            className="w-full h-12 bg-[#07C160] hover:bg-[#06AD56] text-white"
            onClick={handleWechatLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <Smartphone className="mr-2 h-5 w-5" />
                微信扫码登录
              </>
            )}
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                或
              </span>
            </div>
          </div>

          <p className="text-center text-sm text-muted-foreground">
            暂不登录，<Link href="/" className="text-pink-600 hover:underline">继续体验</Link>
          </p>
        </CardContent>
      </Card>

      <p className="mt-8 text-center text-xs text-muted-foreground">
        登录即表示您同意我们的
        <Link href="/terms" className="text-pink-600 hover:underline mx-1">
          服务条款
        </Link>
        和
        <Link href="/privacy" className="text-pink-600 hover:underline mx-1">
          隐私政策
        </Link>
      </p>

    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="container max-w-md py-16">
          <Card>
            <CardContent className="py-12 text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto" />
              <p className="mt-4 text-muted-foreground">加载中...</p>
            </CardContent>
          </Card>
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
