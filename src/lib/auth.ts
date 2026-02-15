import { NextRequest, NextResponse } from 'next/server';
import { useAuthStore } from '@/stores';

// 简单的session验证（基于token）
// 生产环境应该使用JWT或其他安全的session管理方式

const TOKEN_HEADER = 'x-auth-token';

export function getTokenFromRequest(req: NextRequest): string | null {
  return req.headers.get(TOKEN_HEADER);
}

export function createAuthResponse(
  data: unknown,
  status: number = 200
): NextResponse {
  return NextResponse.json(data, { status });
}

export function createErrorResponse(
  message: string,
  status: number = 400
): NextResponse {
  return NextResponse.json({ success: false, error: message }, { status });
}

// 模拟的微信登录验证
// 生产环境需要调用微信API验证
export async function verifyWechatLogin(
  code: string
): Promise<{ openid: string; nickname: string; avatar: string } | null> {
  // TODO: 实现真实的微信登录验证
  // 这里返回模拟数据用于开发
  if (process.env.NODE_ENV === 'development') {
    return {
      openid: `mock_openid_${Date.now()}`,
      nickname: '测试用户',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaohongshu',
    };
  }

  // 生产环境调用微信API
  const response = await fetch(
    `https://api.weixin.qq.com/sns/jscode2session?appid=${process.env.WECHAT_APPID}&secret=${process.env.WECHAT_SECRET}&js_code=${code}&grant_type=authorization_code`
  );

  const data = await response.json();

  if (data.errcode) {
    console.error('Wechat login error:', data);
    return null;
  }

  return {
    openid: data.openid,
    nickname: '微信用户',
    avatar: '',
  };
}
