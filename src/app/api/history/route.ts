import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth-middleware';

// GET /api/history - 获取历史记录列表
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const { searchParams } = new URL(request.url);
    const rawPage = Number.parseInt(searchParams.get('page') || '1', 10);
    const rawPageSize = Number.parseInt(searchParams.get('pageSize') || '10', 10);
    const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
    const pageSize = Number.isInteger(rawPageSize) && rawPageSize > 0
      ? Math.min(rawPageSize, 50)
      : 10;
    const skip = (page - 1) * pageSize;

    // 查询总数
    const total = await prisma.generation.count({
      where: { userId: BigInt(user.id) },
    });

    // 查询列表
    const items = await prisma.generation.findMany({
      where: { userId: BigInt(user.id) },
      orderBy: { createdAt: 'desc' },
      skip,
      take: pageSize,
    });

    // 转换 BigInt
    const serializedItems = items.map((item) => ({
      id: item.id.toString(),
      userId: item.userId.toString(),
      productName: item.productName,
      productFeatures: item.productFeatures,
      style: item.style,
      generatedTitle: item.generatedTitle,
      generatedContent: item.generatedContent,
      creditsUsed: item.creditsUsed,
      createdAt: item.createdAt,
    }));

    return Response.json({
      success: true,
      data: {
        items: serializedItems,
        total,
        page,
        pageSize,
        hasMore: skip + items.length < total,
      },
    });
  } catch (error) {
    console.error('Get history error:', error);
    return Response.json(
      { success: false, error: '获取历史记录失败' },
      { status: 500 }
    );
  }
}
