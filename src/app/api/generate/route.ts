import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateWithFallback } from '@/lib/grok';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth-middleware';
import { WritingStyle, GenerateResponse } from '@/types';

// 简单的内存限流（生产环境应使用Redis）
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT = 10; // 每分钟最多10次
const RATE_WINDOW = 60 * 1000; // 1分钟

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(userId);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(userId, { count: 1, resetTime: now + RATE_WINDOW });
    return true;
  }

  if (record.count >= RATE_LIMIT) {
    return false;
  }

  record.count++;
  return true;
}

export async function POST(request: NextRequest) {
  try {
    // 验证用户登录状态
    const user = await getCurrentUser(request);

    // 开发环境允许未登录用户测试
    const isDev = process.env.NODE_ENV === 'development';
    const userId = user?.id || (isDev ? 'dev-user' : null);

    if (!userId) {
      return unauthorizedResponse();
    }

    // 限流检查
    if (!checkRateLimit(userId)) {
      return Response.json(
        {
          success: false,
          error: '请求太频繁，请稍后再试',
        } as GenerateResponse,
        { status: 429 }
      );
    }

    const body = await request.json();
    const { productName, productFeatures, style } = body as {
      productName: string;
      productFeatures: string;
      style: WritingStyle;
    };

    // 参数验证
    if (!productName || !productName.trim()) {
      return Response.json(
        { success: false, error: '请输入产品名称' } as GenerateResponse,
        { status: 400 }
      );
    }

    if (!productFeatures || !productFeatures.trim()) {
      return Response.json(
        { success: false, error: '请输入产品卖点' } as GenerateResponse,
        { status: 400 }
      );
    }

    // 调用AI生成
    const result = await generateWithFallback(
      productName.trim(),
      productFeatures.trim(),
      style || 'zhongcao'
    );

    // 保存生成记录（仅登录用户）
    if (user) {
      try {
        await prisma.generation.create({
          data: {
            userId: BigInt(user.id),
            productName: productName.trim(),
            productFeatures: productFeatures.trim(),
            style: style || 'zhongcao',
            generatedTitle: result.title,
            generatedContent: result.content,
            creditsUsed: 1,
          },
        });
      } catch (dbError) {
        console.error('Failed to save generation record:', dbError);
        // 不影响返回结果
      }
    }

    // 计算剩余点数
    let creditsRemaining: number | undefined;
    if (user) {
      const updatedUser = await prisma.user.findUnique({
        where: { id: BigInt(user.id) },
        select: { credits: true },
      });
      creditsRemaining = updatedUser?.credits;
    }

    return Response.json({
      success: true,
      data: result,
      creditsRemaining,
    } as GenerateResponse);
  } catch (error) {
    console.error('Generate API error:', error);
    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : '生成失败，请重试',
      } as GenerateResponse,
      { status: 500 }
    );
  }
}
