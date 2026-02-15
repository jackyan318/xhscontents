'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Smartphone, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/stores';

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isAuthenticated } = useAuthStore();

  // 如果已登录，跳转到来源页或首页
  useEffect(() => {
    if (isAuthenticated()) {
      const from = searchParams.get('from') || '/';
      router.replace(from);
    }
  }, [isAuthenticated, router, searchParams]);

  const handleWechatLogin = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // 开发环境：生成模拟 code
      // 生产环境：调用微信 JS-SDK 获取 code
      const code = process.env.NODE_ENV === 'development'
        ? `mock_code_${Date.now()}`
        : await getWechatCode();

      const result = await login(code);

      if (result.success) {
        const from = searchParams.get('from') || '/';
        router.push(from);
      } else {
        setError(result.error || '登录失败');
      }
    } catch (err) {
      setError('登录过程中发生错误');
      console.error('Login error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // 获取微信授权码（生产环境实现）
  const getWechatCode = async (): Promise<string> => {
    // 微信公众号网页授权
    // 需要: 在微信公众号配置授权回调域名
    const appId = process.env.NEXT_PUBLIC_WECHAT_APPID;
    const redirectUri = encodeURIComponent(window.location.origin + '/login/callback');
    const scope = 'snsapi_userinfo'; // 或 snsapi_base

    // 跳转到微信授权页面
    const authUrl = `https://open.weixin.qq.com/connect/oauth2/authorize?appid=${appId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&state=login#wechat_redirect`;

    // 返回 Promise，但实际上会跳转到微信页面
    window.location.href = authUrl;
    return new Promise(() => {}); // 永远不会 resolve，因为页面会跳转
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

      {process.env.NODE_ENV === 'development' && (
        <p className="mt-4 text-center text-xs text-muted-foreground">
          开发模式：点击登录将使用模拟账号
        </p>
      )}
    </div>
  );
}
