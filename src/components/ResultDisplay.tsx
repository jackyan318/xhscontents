'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Copy,
  RefreshCw,
  Heart,
  Check,
  Share2,
} from 'lucide-react';
import { useGeneratorStore } from '@/stores';

export function ResultDisplay() {
  const { result, error, isGenerating, reset } = useGeneratorStore();
  const [copiedTitle, setCopiedTitle] = useState(false);
  const [copiedContent, setCopiedContent] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);
  const isAuthError = !!error && (error.includes('未登录') || error.includes('登录') || error.includes('认证'));
  const isPaymentError = !!error && (error.includes('积分不足') || error.includes('请购买') || error.includes('权益'));

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="pt-6">
          <p className="text-red-600 text-center">{error}</p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <Button
              variant="outline"
              onClick={reset}
            >
              重新输入
            </Button>
            {isAuthError && (
              <Link href="/login?from=/">
                <Button>去登录</Button>
              </Link>
            )}
            {isPaymentError && (
              <Link href="/pricing">
                <Button>去购买套餐</Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!result) {
    return null;
  }

  const copyToClipboard = async (text: string, type: 'title' | 'content' | 'all') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'title') {
        setCopiedTitle(true);
        setTimeout(() => setCopiedTitle(false), 2000);
      } else if (type === 'content') {
        setCopiedContent(true);
        setTimeout(() => setCopiedContent(false), 2000);
      } else {
        setCopiedAll(true);
        setTimeout(() => setCopiedAll(false), 2000);
      }
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  const handleCopyAll = () => {
    const fullText = `${result.title}\n\n${result.content}\n\n${result.tags.map(t => `#${t}`).join(' ')}`;
    copyToClipboard(fullText, 'all');
  };

  const fullContent = `${result.title}\n\n${result.content}`;

  return (
    <div className="space-y-4">
      {/* 标题卡片 */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              📌 爆款标题
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => copyToClipboard(result.title, 'title')}
              className="h-8"
            >
              {copiedTitle ? (
                <Check className="h-4 w-4 text-green-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span className="ml-1">{copiedTitle ? '已复制' : '复制'}</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-lg font-medium leading-relaxed">{result.title}</p>
        </CardContent>
      </Card>

      {/* 正文卡片 */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              📝 种草正文
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => copyToClipboard(fullContent, 'content')}
              className="h-8"
            >
              {copiedContent ? (
                <Check className="h-4 w-4 text-green-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span className="ml-1">{copiedContent ? '已复制' : '复制'}</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="whitespace-pre-wrap text-sm leading-relaxed">
            {result.content}
          </div>

          {/* 标签 */}
          {result.tags && result.tags.length > 0 && (
            <>
              <Separator className="my-4" />
              <div className="flex flex-wrap gap-2">
                {result.tags.map((tag, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="bg-pink-100 text-pink-700 hover:bg-pink-200"
                  >
                    #{tag}
                  </Badge>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* 操作按钮 */}
      <div className="flex flex-wrap gap-3 justify-center">
        <Button
          variant="outline"
          className="gap-2"
          onClick={reset}
          disabled={isGenerating}
        >
          <RefreshCw className="h-4 w-4" />
          换一批
        </Button>

        <Button
          className="gap-2 bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600"
          onClick={handleCopyAll}
        >
          {copiedAll ? (
            <Check className="h-4 w-4" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
          {copiedAll ? '已复制全部' : '复制全部'}
        </Button>

        <Button variant="outline" className="gap-2">
          <Heart className="h-4 w-4" />
          收藏
        </Button>

        <Button variant="outline" className="gap-2">
          <Share2 className="h-4 w-4" />
          分享
        </Button>
      </div>
    </div>
  );
}
