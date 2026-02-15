import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  // 由于使用 JWT 无状态认证，登出只需客户端清除 token
  // 如果需要实现服务端 token 黑名单，可以在这里添加逻辑

  return Response.json({
    success: true,
    message: '登出成功',
  });
}
