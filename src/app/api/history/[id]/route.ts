import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, unauthorizedResponse } from '@/lib/auth-middleware';

// DELETE /api/history/[id] - 删除单条记录
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const { id } = await params;

    // 验证记录存在且属于当前用户
    const record = await prisma.generation.findUnique({
      where: { id: BigInt(id) },
    });

    if (!record) {
      return Response.json(
        { success: false, error: '记录不存在' },
        { status: 404 }
      );
    }

    if (record.userId.toString() !== user.id) {
      return Response.json(
        { success: false, error: '无权删除此记录' },
        { status: 403 }
      );
    }

    // 删除记录
    await prisma.generation.delete({
      where: { id: BigInt(id) },
    });

    return Response.json({
      success: true,
      message: '删除成功',
    });
  } catch (error) {
    console.error('Delete history error:', error);
    return Response.json(
      { success: false, error: '删除失败' },
      { status: 500 }
    );
  }
}

// GET /api/history/[id] - 获取单条记录详情
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const { id } = await params;

    const record = await prisma.generation.findUnique({
      where: { id: BigInt(id) },
    });

    if (!record) {
      return Response.json(
        { success: false, error: '记录不存在' },
        { status: 404 }
      );
    }

    if (record.userId.toString() !== user.id) {
      return Response.json(
        { success: false, error: '无权查看此记录' },
        { status: 403 }
      );
    }

    return Response.json({
      success: true,
      data: {
        id: record.id.toString(),
        userId: record.userId.toString(),
        productName: record.productName,
        productFeatures: record.productFeatures,
        style: record.style,
        generatedTitle: record.generatedTitle,
        generatedContent: record.generatedContent,
        creditsUsed: record.creditsUsed,
        createdAt: record.createdAt,
      },
    });
  } catch (error) {
    console.error('Get history detail error:', error);
    return Response.json(
      { success: false, error: '获取记录详情失败' },
      { status: 500 }
    );
  }
}
