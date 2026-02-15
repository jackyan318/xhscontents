import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { parseXml, verifyPaySignature, buildSuccessXml, buildFailXml } from '@/lib/wechat-pay';
import { grantPlanBenefits } from '@/lib/credits';

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const params = parseXml(body);

    // 验证签名
    const sign = params.sign;
    if (!sign || !verifyPaySignature(params, sign)) {
      console.error('Payment notify signature verification failed');
      return new Response(buildFailXml('签名验证失败'), {
        status: 200,
        headers: { 'Content-Type': 'application/xml' },
      });
    }

    // 检查支付结果
    if (params.return_code !== 'SUCCESS' || params.result_code !== 'SUCCESS') {
      console.error('Payment failed:', params);
      return new Response(buildSuccessXml(), {
        status: 200,
        headers: { 'Content-Type': 'application/xml' },
      });
    }

    const orderNo = params.out_trade_no;
    const transactionId = params.transaction_id;

    // 查找订单
    const payment = await prisma.payment.findUnique({
      where: { orderNo },
      include: { user: true },
    });

    if (!payment) {
      console.error('Payment not found:', orderNo);
      return new Response(buildFailXml('订单不存在'), {
        status: 200,
        headers: { 'Content-Type': 'application/xml' },
      });
    }

    // 检查订单状态，避免重复处理
    if (payment.status === 'paid') {
      return new Response(buildSuccessXml(), {
        status: 200,
        headers: { 'Content-Type': 'application/xml' },
      });
    }

    // 更新订单状态
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'paid',
        transactionId,
        paidAt: new Date(),
      },
    });

    // 发放权益
    try {
      await grantPlanBenefits(payment.userId.toString(), payment.productType);
    } catch (benefitError) {
      console.error('Grant plan benefits error:', benefitError);
      // 权益发放失败，但订单已支付，需要人工处理
    }

    return new Response(buildSuccessXml(), {
      status: 200,
      headers: { 'Content-Type': 'application/xml' },
    });
  } catch (error) {
    console.error('Payment notify error:', error);
    return new Response(buildFailXml('处理失败'), {
      status: 200,
      headers: { 'Content-Type': 'application/xml' },
    });
  }
}
