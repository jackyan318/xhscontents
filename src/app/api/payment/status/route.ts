import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth-middleware';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const { searchParams } = new URL(request.url);
    const orderNo = searchParams.get('orderNo');

    if (!orderNo) {
      return Response.json(
        { success: false, error: '缺少订单号' },
        { status: 400 }
      );
    }

    // 查询订单
    const payment = await prisma.payment.findUnique({
      where: { orderNo },
    });

    if (!payment) {
      return Response.json(
        { success: false, error: '订单不存在' },
        { status: 404 }
      );
    }

    // 验证订单属于当前用户
    if (payment.userId.toString() !== user.id) {
      return Response.json(
        { success: false, error: '无权查看此订单' },
        { status: 403 }
      );
    }

    return Response.json({
      success: true,
      data: {
        orderNo: payment.orderNo,
        status: payment.status,
        amount: Number(payment.amount),
        productType: payment.productType,
        paidAt: payment.paidAt,
        createdAt: payment.createdAt,
      },
    });
  } catch (error) {
    console.error('Get payment status error:', error);
    return Response.json(
      { success: false, error: '查询订单状态失败' },
      { status: 500 }
    );
  }
}
