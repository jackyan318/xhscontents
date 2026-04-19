import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth-middleware';
import { assertWechatPayConfigured, generateOrderNo, createWechatPayOrder } from '@/lib/wechat-pay';
import { PRICING_PLANS } from '@/types';

function extractClientIp(request: NextRequest): string {
  const xff = request.headers.get('x-forwarded-for');
  if (xff) {
    return xff.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip')?.trim() || '127.0.0.1';
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return unauthorizedResponse();
    }
    assertWechatPayConfigured();

    const body = await request.json();
    const { planId } = body;

    // 验证套餐
    const plan = PRICING_PLANS.find((p) => p.id === planId);
    if (!plan) {
      return Response.json(
        { success: false, error: '无效的套餐' },
        { status: 400 }
      );
    }

    // 生成订单号
    const orderNo = generateOrderNo();

    // 创建订单记录
    const payment = await prisma.payment.create({
      data: {
        orderNo,
        userId: BigInt(user.id),
        productType: planId,
        amount: plan.price,
        status: 'pending',
      },
    });

    // 调用微信支付创建订单
    try {
      const payParams = await createWechatPayOrder({
        orderNo,
        amount: Math.round(plan.price * 100), // 转换为分
        description: `鲜予文案-${plan.name}`,
        openid: user.openid,
        clientIp: extractClientIp(request),
      });

      return Response.json({
        success: true,
        data: {
          orderNo,
          paymentId: payment.id.toString(),
          payParams,
        },
      });
    } catch (payError) {
      // 支付创建失败，更新订单状态
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: 'failed' },
      });

      console.error('Create wechat pay order error:', payError);
      return Response.json(
        { success: false, error: '创建支付订单失败' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Create payment error:', error);
    const message = error instanceof Error ? error.message : '创建订单失败';
    return Response.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
