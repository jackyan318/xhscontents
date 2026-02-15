import { NextRequest } from 'next/server';
import { verifyToken, generateAccessToken, generateRefreshToken } from '@/lib/jwt';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { refreshToken } = body;

    if (!refreshToken) {
      return Response.json(
        { success: false, error: '缺少刷新令牌' },
        { status: 400 }
      );
    }

    // 验证刷新令牌
    const payload = verifyToken(refreshToken);
    if (!payload) {
      return Response.json(
        { success: false, error: '刷新令牌无效或已过期' },
        { status: 401 }
      );
    }

    // 生成新的令牌
    const newToken = generateAccessToken(payload.userId);
    const newRefreshToken = generateRefreshToken(payload.userId);

    return Response.json({
      success: true,
      data: {
        token: newToken,
        refreshToken: newRefreshToken,
      },
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    return Response.json(
      { success: false, error: '刷新令牌失败' },
      { status: 500 }
    );
  }
}
