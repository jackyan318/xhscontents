import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateWithFallback } from '@/lib/grok';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth-middleware';
import { checkUserPermission, consumeCredit } from '@/lib/credits';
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
    if (!user) {
      return unauthorizedResponse();
    }

    // 限流检查
    if (!checkRateLimit(user.id)) {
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

    // 先检查权限，避免无权益时浪费 AI 额度
    const permission = await checkUserPermission(user.id);
    if (!permission.canUse) {
      return Response.json(
        {
          success: false,
          error: permission.reason || '积分不足，请购买',
          creditsRemaining: permission.credits,
        } as GenerateResponse,
        { status: 402 }
      );
    }

    // 调用AI生成
    const result = await generateWithFallback(
      productName.trim(),
      productFeatures.trim(),
      style || 'zhongcao'
    );

    let creditsRemaining: number | undefined;
    try {
      await prisma.$transaction(async (tx) => {
        const latestPermission = await checkUserPermission(user.id, tx);
        if (!latestPermission.canUse) {
          throw new Error(latestPermission.reason || '积分不足，请购买');
        }

        let creditsUsed = 0;
        if (!latestPermission.isMember) {
          const consumed = await consumeCredit(user.id, tx);
          if (!consumed) {
            throw new Error('积分不足，请购买');
          }
          creditsUsed = 1;
        }

        await tx.generation.create({
          data: {
            userId: BigInt(user.id),
            productName: productName.trim(),
            productFeatures: productFeatures.trim(),
            style: style || 'zhongcao',
            generatedTitle: result.title,
            generatedContent: result.content,
            creditsUsed,
          },
        });

        const updatedUser = await tx.user.findUnique({
          where: { id: BigInt(user.id) },
          select: { credits: true },
        });
        creditsRemaining = updatedUser?.credits;
      });
    } catch (dbError) {
      const message = dbError instanceof Error ? dbError.message : '生成记录保存失败';
      if (message.includes('积分不足')) {
        return Response.json(
          {
            success: false,
            error: message,
          } as GenerateResponse,
          { status: 402 }
        );
      }
      console.error('Failed to save generation record:', dbError);
      return Response.json(
        {
          success: false,
          error: '生成成功但写入记录失败，请稍后重试',
        } as GenerateResponse,
        { status: 500 }
      );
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
