'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Clock, Copy, Trash2, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores';
import { Generation, STYLE_LABELS } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || '';

function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  return `${days}天前`;
}

export default function HistoryPage() {
  const router = useRouter();
  const { user, token, isAuthenticated, checkAuth, isLoading: authLoading } = useAuthStore();
  const [items, setItems] = useState<Generation[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const pageSize = 10;

  // 检查登录状态
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // 未登录时跳转到登录页
  useEffect(() => {
    if (!authLoading && !isAuthenticated()) {
      router.push('/login?from=/history');
    }
  }, [authLoading, isAuthenticated, router]);

  // 获取历史记录
  const fetchHistory = useCallback(async () => {
    if (!token) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_BASE}/api/history?page=${page}&pageSize=${pageSize}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setItems(data.data.items);
        setTotal(data.data.total);
        setHasMore(data.data.hasMore);
      } else {
        setError(data.error || '获取历史记录失败');
      }
    } catch (err) {
      setError('网络错误，请稍后重试');
      console.error('Fetch history error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [token, page]);

  useEffect(() => {
    if (token) {
      fetchHistory();
    }
  }, [fetchHistory, token]);

  // 删除记录
  const handleDelete = async (id: string) => {
    if (!token || deletingId) return;

    if (!confirm('确定要删除这条记录吗？')) return;

    setDeletingId(id);

    try {
      const response = await fetch(`${API_BASE}/api/history/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.success) {
        setItems((prev) => prev.filter((item) => item.id !== id));
        setTotal((prev) => prev - 1);
      } else {
        alert(data.error || '删除失败');
      }
    } catch (err) {
      alert('网络错误，请稍后重试');
      console.error('Delete error:', err);
    } finally {
      setDeletingId(null);
    }
  };

  // 复制内容
  const handleCopy = async (item: Generation) => {
    const text = `${item.generatedTitle}\n\n${item.generatedContent}`;

    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Copy error:', err);
    }
  };

  // 分页
  const totalPages = Math.ceil(total / pageSize);

  if (authLoading || (!authLoading && !isAuthenticated())) {
    return (
      <div className="container max-w-3xl py-8 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container max-w-3xl py-8">
      <div className="mb-8">
        <Link href="/">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            返回首页
          </Button>
        </Link>
      </div>

      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">历史记录</h1>
        {total > 0 && (
          <span className="text-sm text-muted-foreground">共 {total} 条</span>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : error ? (
        <div className="text-center py-16 text-red-500">
          <p>{error}</p>
          <Button variant="outline" className="mt-4" onClick={() => fetchHistory()}>
            重试
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>暂无历史记录</p>
          <p className="text-sm mt-2">生成文案后将自动保存在这里</p>
          <Link href="/">
            <Button className="mt-4">去生成文案</Button>
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {items.map((item) => (
              <Card key={item.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary">
                          {STYLE_LABELS[item.style as keyof typeof STYLE_LABELS] || item.style}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatTime(item.createdAt)}
                        </span>
                      </div>
                      <h3 className="font-medium mb-1 truncate">{item.generatedTitle}</h3>
                      <p className="text-sm text-muted-foreground">
                        产品：{item.productName}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleCopy(item)}
                        title="复制"
                      >
                        {copiedId === item.id ? (
                          <span className="text-xs text-green-500">已复制</span>
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:text-red-600"
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                        title="删除"
                      >
                        {deletingId === item.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* 分页 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-8">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm text-muted-foreground">
                {page} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
