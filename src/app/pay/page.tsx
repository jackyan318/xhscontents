'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Check, Loader2, Crown, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { PRICING_PLANS } from '@/types';
import { useAuthStore } from '@/stores';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || '';

type WeixinPayParams = {
  appId: string;
  timeStamp: string;
  nonceStr: string;
  package: string;
  signType: string;
  paySign: string;
};

type WeixinPayResult = {
  err_msg?: string;
};

type WeixinJSBridgeLike = {
  invoke: (
    method: 'getBrandWCPayRequest',
    params: WeixinPayParams,
    callback: (result: WeixinPayResult) => void
  ) => void;
};

declare global {
  interface Window {
    WeixinJSBridge?: WeixinJSBridgeLike;
  }
}

function waitForWeixinBridge(timeoutMs = 5000): Promise<WeixinJSBridgeLike | null> {
  if (typeof window === 'undefined') {
    return Promise.resolve(null);
  }

  if (window.WeixinJSBridge) {
    return Promise.resolve(window.WeixinJSBridge);
  }

  return new Promise((resolve) => {
    const onReady = () => {
      cleanup();
      resolve(window.WeixinJSBridge ?? null);
    };

    const cleanup = () => {
      window.clearTimeout(timer);
      document.removeEventListener('WeixinJSBridgeReady', onReady as EventListener);
    };

    document.addEventListener('WeixinJSBridgeReady', onReady as EventListener, false);
    const timer = window.setTimeout(() => {
      cleanup();
      resolve(window.WeixinJSBridge ?? null);
    }, timeoutMs);
  });
}

function PayContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const planId = searchParams.get('plan') || 'single';
  const { token, isAuthenticated, checkAuth, isLoading: authLoading } = useAuthStore();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'paying' | 'checking' | 'success' | 'failed'>('idle');
  const [orderNo, setOrderNo] = useState<string | null>(null);

  const selectedPlan = PRICING_PLANS.find((p) => p.id === planId) || PRICING_PLANS[0];

  // 检查登录状态
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // 未登录时跳转到登录页
  useEffect(() => {
    if (!authLoading && !isAuthenticated()) {
      router.push(`/login?from=/pay?plan=${planId}`);
    }
  }, [authLoading, isAuthenticated, router, planId]);

  // 轮询支付状态
  const pollPaymentStatus = async (orderNo: string) => {
    const maxAttempts = 60; // 最多轮询60次（5分钟）
    const interval = 5000; // 5秒一次

    for (let i = 0; i < maxAttempts; i++) {
      try {
        const response = await fetch(`${API_BASE}/api/payment/status?orderNo=${orderNo}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (data.success && data.data.status === 'paid') {
          setPaymentStatus('success');
          return;
        }
      } catch (err) {
        console.error('Poll payment status error:', err);
      }

      await new Promise((resolve) => setTimeout(resolve, interval));
    }

    setPaymentStatus('failed');
    setError('支付超时，请稍后在订单中查看');
  };

  const handlePay = async () => {
    if (!token) {
      router.push(`/login?from=/pay?plan=${planId}`);
      return;
    }

    setIsLoading(true);
    setError(null);
    setPaymentStatus('paying');

    try {
      // 创建支付订单
      const response = await fetch(`${API_BASE}/api/payment/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ planId }),
      });

      const data = await response.json();

      if (!data.success) {
        setError(data.error || '创建订单失败');
        setPaymentStatus('failed');
        return;
      }

      setOrderNo(data.data.orderNo);

      // 生产环境：调起微信支付
      const payParams = data.data.payParams;
      const weixinBridge = await waitForWeixinBridge();

      // 检查是否在微信环境
      if (weixinBridge) {
        // 微信 JS-SDK 支付
        weixinBridge.invoke(
          'getBrandWCPayRequest',
          {
            appId: payParams.appId,
            timeStamp: payParams.timeStamp,
            nonceStr: payParams.nonceStr,
            package: payParams.package,
            signType: payParams.signType,
            paySign: payParams.paySign,
          },
          (res) => {
            const errMsg = (res.err_msg || '').toLowerCase();

            if (errMsg.includes(':ok')) {
              // 支付成功，轮询状态
              setPaymentStatus('checking');
              void pollPaymentStatus(data.data.orderNo);
            } else if (errMsg.includes(':cancel')) {
              setPaymentStatus('failed');
              setError('你已取消支付');
            } else {
              setPaymentStatus('failed');
              setError('支付失败，请稍后重试');
            }
          }
        );
      } else {
        setPaymentStatus('failed');
        setError('请在微信内打开当前页面完成支付');
      }
    } catch (err) {
      console.error('Pay error:', err);
      setError('网络错误，请稍后重试');
      setPaymentStatus('failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || (!authLoading && !isAuthenticated())) {
    return (
      <Card>
        <CardContent className="py-16 text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto" />
          <p className="mt-4 text-muted-foreground">加载中...</p>
        </CardContent>
      </Card>
    );
  }

  // 支付成功
  if (paymentStatus === 'success') {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="h-10 w-10 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold mb-2">支付成功</h2>
          <p className="text-muted-foreground mb-6">
            {selectedPlan.id === 'single' ? '您已获得1次文案生成机会' : '会员权益已生效'}
          </p>
          <div className="space-y-3">
            <Link href="/">
              <Button className="w-full">开始使用</Button>
            </Link>
            <Link href="/history">
              <Button variant="outline" className="w-full">查看历史记录</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-pink-500 to-red-500 flex items-center justify-center">
            <Crown className="h-8 w-8 text-white" />
          </div>
        </div>
        <CardTitle className="text-2xl">确认订单</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 订单详情 */}
        <div className="p-4 rounded-lg bg-muted/50">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium">{selectedPlan.name}</span>
            {selectedPlan.popular && (
              <Badge className="bg-pink-500">最受欢迎</Badge>
            )}
          </div>
          <ul className="space-y-2 mt-4">
            {selectedPlan.features.map((feature, index) => (
              <li key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                <Check className="h-4 w-4 text-green-500" />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        {/* 价格 */}
        <div className="flex items-center justify-between py-4 border-t">
          <span className="text-muted-foreground">应付金额</span>
          <div className="text-right">
            <span className="text-3xl font-bold">¥{selectedPlan.price}</span>
            {selectedPlan.originalPrice && (
              <span className="ml-2 text-sm text-muted-foreground line-through">
                ¥{selectedPlan.originalPrice}
              </span>
            )}
          </div>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
            {error}
          </div>
        )}

        {(paymentStatus === 'paying' || paymentStatus === 'checking') && orderNo && (
          <div className="p-3 text-xs text-muted-foreground bg-muted/40 rounded-md">
            订单号：{orderNo}
          </div>
        )}

        {/* 支付按钮 */}
        <Button
          className="w-full h-12 bg-[#07C160] hover:bg-[#06AD56] text-white text-lg"
          onClick={handlePay}
          disabled={isLoading || paymentStatus === 'checking'}
        >
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
              {paymentStatus === 'paying' ? '正在创建订单...' : '正在确认支付...'}
            </>
          ) : paymentStatus === 'checking' ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
              正在确认支付结果...
            </>
          ) : (
            '微信支付'
          )}
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          支付即表示您同意我们的服务条款
        </p>

      </CardContent>
    </Card>
  );
}

export default function PayPage() {
  return (
    <div className="container max-w-md py-8">
      <div className="mb-8">
        <Link href="/pricing">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            返回定价页
          </Button>
        </Link>
      </div>

      <Suspense fallback={
        <Card>
          <CardContent className="py-16 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto" />
            <p className="mt-4 text-muted-foreground">加载中...</p>
          </CardContent>
        </Card>
      }>
        <PayContent />
      </Suspense>
    </div>
  );
}
