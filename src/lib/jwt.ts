import jwt from 'jsonwebtoken';

const JWT_EXPIRES_IN = '2h';
const JWT_REFRESH_EXPIRES_IN = '7d';
const MIN_SECRET_LENGTH = 32;

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    throw new Error(`JWT_SECRET is missing or too short (min ${MIN_SECRET_LENGTH} chars)`);
  }
  return secret;
}

export interface TokenPayload {
  userId: string;
  tokenType: 'access' | 'refresh';
}

export interface DecodedToken extends TokenPayload {
  iat: number;
  exp: number;
}

/**
 * 生成访问令牌
 */
export function generateAccessToken(userId: string): string {
  return jwt.sign({ userId, tokenType: 'access' }, getJwtSecret(), { expiresIn: JWT_EXPIRES_IN });
}

/**
 * 生成刷新令牌
 */
export function generateRefreshToken(userId: string): string {
  return jwt.sign({ userId, tokenType: 'refresh' }, getJwtSecret(), { expiresIn: JWT_REFRESH_EXPIRES_IN });
}

/**
 * 验证令牌
 */
export function verifyToken(token: string, expectedType?: TokenPayload['tokenType']): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as DecodedToken;
    if (!decoded.userId || !decoded.tokenType) {
      return null;
    }
    if (expectedType && decoded.tokenType !== expectedType) {
      return null;
    }
    return { userId: decoded.userId, tokenType: decoded.tokenType };
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
}

/**
 * 从请求头提取令牌
 */
export function extractTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader) return null;

  // 支持 Bearer token 格式
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }

  // 支持 x-auth-token 格式
  return authHeader;
}

/**
 * 获取令牌过期时间（秒）
 */
export function getTokenExpiration(): number {
  const expiresStr = JWT_EXPIRES_IN;
  const unit = expiresStr.slice(-1);
  const value = parseInt(expiresStr.slice(0, -1));

  switch (unit) {
    case 's':
      return value;
    case 'm':
      return value * 60;
    case 'h':
      return value * 60 * 60;
    case 'd':
      return value * 60 * 60 * 24;
    default:
      return 7200; // 默认2小时
  }
}
