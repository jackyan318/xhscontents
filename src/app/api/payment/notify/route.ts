import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { assertWechatPayConfigured, parseXml, verifyPaySignature, buildSuccessXml, buildFailXml } from '@/lib/wechat-pay';
import { grantPlanBenefits } from '@/lib/credits';

function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value || !value.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
}

function parseTotalFeeInCents(totalFeeRaw?: string): number | null {
  if (!totalFeeRaw) return null;
  const parsed = Number.parseInt(totalFeeRaw, 10);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

export async function POST(request: NextRequest) {
  try {
    assertWechatPayConfigured();

    const body = await request.text();
    const params = parseXml(body);
    const expectedAppId = getRequiredEnv('WECHAT_APPID');
    const expectedMchId = getRequiredEnv('WECHAT_MCH_ID');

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

    if (params.appid !== expectedAppId || params.mch_id !== expectedMchId) {
      console.error('Payment notify appid/mch_id mismatch:', {
        appid: params.appid,
        mch_id: params.mch_id,
      });
      return new Response(buildFailXml('商户信息不匹配'), {
        status: 200,
        headers: { 'Content-Type': 'application/xml' },
      });
    }

    const totalFeeInCents = parseTotalFeeInCents(params.total_fee);
    if (!totalFeeInCents) {
      console.error('Payment notify invalid total_fee:', params.total_fee);
      return new Response(buildFailXml('支付金额无效'), {
        status: 200,
        headers: { 'Content-Type': 'application/xml' },
      });
    }

    const orderNo = params.out_trade_no?.trim();
    const transactionId = params.transaction_id?.trim();

    if (!orderNo || !transactionId) {
      console.error('Payment notify missing orderNo or transactionId:', params);
      return new Response(buildFailXml('参数缺失'), {
        status: 200,
        headers: { 'Content-Type': 'application/xml' },
      });
    }

    const processResult = await prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findUnique({
        where: { orderNo },
        select: {
          id: true,
          userId: true,
          productType: true,
          status: true,
          amount: true,
        },
      });

      if (!payment) {
        return 'not_found';
      }

      if (payment.status === 'paid') {
        return 'already_paid';
      }

      const expectedFeeInCents = Math.round(Number(payment.amount) * 100);
      if (expectedFeeInCents !== totalFeeInCents) {
        return 'amount_mismatch';
      }

      const updated = await tx.payment.updateMany({
        where: {
          id: payment.id,
          status: {
            not: 'paid',
          },
        },
        data: {
          status: 'paid',
          transactionId,
          paidAt: new Date(),
        },
      });

      if (updated.count === 0) {
        return 'already_paid';
      }

      await grantPlanBenefits(payment.userId.toString(), payment.productType, tx);
      return 'paid';
    });

    if (processResult === 'not_found') {
      console.error('Payment not found:', orderNo);
      return new Response(buildFailXml('订单不存在'), {
        status: 200,
        headers: { 'Content-Type': 'application/xml' },
      });
    }

    if (processResult === 'amount_mismatch') {
      console.error('Payment amount mismatch:', { orderNo, totalFeeInCents });
      return new Response(buildFailXml('支付金额不匹配'), {
        status: 200,
        headers: { 'Content-Type': 'application/xml' },
      });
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
