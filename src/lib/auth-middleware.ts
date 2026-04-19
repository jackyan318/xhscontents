import { NextRequest } from 'next/server';
import { prisma } from './prisma';
import { verifyToken, extractTokenFromHeader } from './jwt';

/**
 * 从请求中获取当前用户
 */
export async function getCurrentUser(request: NextRequest) {
  // 尝试从 Authorization header 获取
  let token = extractTokenFromHeader(request.headers.get('Authorization'));

  // 尝试从 x-auth-token header 获取
  if (!token) {
    token = request.headers.get('x-auth-token');
  }

  if (!token) {
    return null;
  }

  const payload = verifyToken(token, 'access');
  if (!payload) {
    return null;
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: BigInt(payload.userId) },
    });

    if (!user) {
      return null;
    }

    // 转换 BigInt 为字符串以便序列化
    return {
      id: user.id.toString(),
      openid: user.openid,
      nickname: user.nickname,
      avatar: user.avatar,
      phone: user.phone,
      credits: user.credits,
      memberExpiredAt: user.memberExpiredAt,
      createdAt: user.createdAt,
    };
  } catch (error) {
    console.error('Get current user error:', error);
    return null;
  }
}

/**
 * 认证错误响应
 */
export function unauthorizedResponse(message: string = '未登录或登录已过期') {
  return Response.json(
    { success: false, error: message },
    { status: 401 }
  );
}

/**
 * 高阶函数：为 API handler 添加认证
 */
export function withAuth<T>(
  handler: (request: NextRequest, user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>) => Promise<T>
) {
  return async (request: NextRequest) => {
    const user = await getCurrentUser(request);

    if (!user) {
      return unauthorizedResponse();
    }

    return handler(request, user);
  };
}
