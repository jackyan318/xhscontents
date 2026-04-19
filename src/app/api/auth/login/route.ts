import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyWechatLogin } from '@/lib/auth';
import { generateAccessToken, generateRefreshToken } from '@/lib/jwt';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code } = body;

    if (!code) {
      return Response.json(
        { success: false, error: '缺少授权码' },
        { status: 400 }
      );
    }

    // 验证微信登录
    const wechatUser = await verifyWechatLogin(code);
    if (!wechatUser) {
      return Response.json(
        { success: false, error: '微信登录验证失败' },
        { status: 401 }
      );
    }

    // 查找或创建用户
    let user = await prisma.user.findUnique({
      where: { openid: wechatUser.openid },
    });

    if (!user) {
      // 创建新用户，赠送3次免费体验
      user = await prisma.user.create({
        data: {
          openid: wechatUser.openid,
          nickname: wechatUser.nickname,
          avatar: wechatUser.avatar,
          credits: 3, // 新用户赠送3次
        },
      });
    } else {
      // 更新用户信息
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          nickname: wechatUser.nickname,
          avatar: wechatUser.avatar,
        },
      });
    }

    // 生成令牌
    const userId = user.id.toString();
    const token = generateAccessToken(userId);
    const refreshToken = generateRefreshToken(userId);

    // 返回用户信息和令牌
    return Response.json({
      success: true,
      data: {
        user: {
          id: userId,
          openid: user.openid,
          nickname: user.nickname,
          avatar: user.avatar,
          phone: user.phone,
          credits: user.credits,
          memberExpiredAt: user.memberExpiredAt,
          createdAt: user.createdAt,
        },
        token,
        refreshToken,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    const message = error instanceof Error ? error.message : '登录失败，请稍后重试';
    return Response.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
