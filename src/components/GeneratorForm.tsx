'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Sparkles, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useGeneratorStore, useAuthStore } from '@/stores';
import { StyleSelector } from './StyleSelector';
import { GenerateResponse } from '@/types';

export function GeneratorForm() {
  const router = useRouter();
  const {
    productName,
    productFeatures,
    style,
    setProductName,
    setProductFeatures,
    setIsGenerating,
    setResult,
    setError,
    isGenerating,
  } = useGeneratorStore();

  const { isAuthenticated } = useAuthStore();

  const handleGenerate = async () => {
    if (!isAuthenticated()) {
      router.push('/login?from=/');
      return;
    }

    if (!productName.trim()) {
      setError('请输入产品名称');
      return;
    }

    if (!productFeatures.trim()) {
      setError('请输入产品卖点');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productName: productName.trim(),
          productFeatures: productFeatures.trim(),
          style,
        }),
      });

      const data: GenerateResponse = await response.json();

      if (response.status === 401) {
        setError('登录状态已过期，请重新登录');
        return;
      }

      if (response.status === 402) {
        setError(data.error || '积分不足，请购买套餐后继续');
        return;
      }

      if (data.success && data.data) {
        setResult(data.data);
      } else {
        setError(data.error || '生成失败，请重试');
      }
    } catch {
      setError('网络错误，请检查网络连接');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label htmlFor="productName" className="text-sm font-medium">
          产品名称
        </label>
        <Input
          id="productName"
          placeholder="例如：iPhone 15 Pro Max 256G"
          value={productName}
          onChange={(e) => setProductName(e.target.value)}
          className="h-12"
          maxLength={100}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="productFeatures" className="text-sm font-medium">
          产品卖点
        </label>
        <Textarea
          id="productFeatures"
          placeholder="例如：拍夜景绝了，续航给力，手感好，钛金属边框很有质感..."
          value={productFeatures}
          onChange={(e) => setProductFeatures(e.target.value)}
          className="min-h-[100px] resize-none"
          maxLength={500}
        />
        <p className="text-xs text-muted-foreground text-right">
          {productFeatures.length}/500
        </p>
      </div>

      <StyleSelector />

      <Button
        onClick={handleGenerate}
        disabled={isGenerating || !productName.trim() || !productFeatures.trim()}
        className="w-full h-12 text-lg font-medium bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600"
        size="lg"
      >
        {isGenerating ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            AI正在创作中...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-5 w-5" />
            一键生成爆款文案
          </>
        )}
      </Button>

      {!isAuthenticated() && (
        <p className="text-center text-sm text-muted-foreground">
          登录后可保存生成记录和购买会员
        </p>
      )}
    </div>
  );
}
