import { Prisma, PrismaClient } from '@prisma/client';
import { prisma } from './prisma';

type DbClient = Pick<PrismaClient, 'user'> | Prisma.TransactionClient;

function getDb(client?: DbClient): DbClient {
  return client ?? prisma;
}

// 套餐权益配置
export const PLAN_BENEFITS = {
  single: { credits: 1, memberMonths: 0 },
  monthly: { credits: 999, memberMonths: 1 }, // 999 表示无限
  yearly: { credits: 999, memberMonths: 12 },
} as const;

/**
 * 添加积分
 */
export async function addCredits(userId: string, amount: number, client?: DbClient): Promise<void> {
  const db = getDb(client);
  await db.user.update({
    where: { id: BigInt(userId) },
    data: {
      credits: {
        increment: amount,
      },
    },
  });
}

/**
 * 设置会员过期时间
 */
export async function setMemberExpiry(userId: string, months: number, client?: DbClient): Promise<void> {
  const db = getDb(client);
  const now = new Date();
  // 如果当前会员未过期，从当前过期时间延长
  const user = await db.user.findUnique({
    where: { id: BigInt(userId) },
    select: { memberExpiredAt: true },
  });

  let baseDate = now;
  if (user?.memberExpiredAt && new Date(user.memberExpiredAt) > now) {
    baseDate = new Date(user.memberExpiredAt);
  }

  const newExpiry = new Date(baseDate);
  newExpiry.setMonth(newExpiry.getMonth() + months);

  await db.user.update({
    where: { id: BigInt(userId) },
    data: {
      memberExpiredAt: newExpiry,
    },
  });
}

/**
 * 消费积分
 */
export async function consumeCredit(userId: string, client?: DbClient): Promise<boolean> {
  const db = getDb(client);
  const user = await db.user.findUnique({
    where: { id: BigInt(userId) },
    select: { credits: true, memberExpiredAt: true },
  });

  if (!user) return false;

  // 检查是否是有效会员
  if (user.memberExpiredAt && new Date(user.memberExpiredAt) > new Date()) {
    // 会员无需扣积分
    return true;
  }

  // 检查积分是否足够
  const updateResult = await db.user.updateMany({
    where: {
      id: BigInt(userId),
      credits: {
        gt: 0,
      },
    },
    data: {
      credits: {
        decrement: 1,
      },
    },
  });

  return updateResult.count > 0;
}

/**
 * 检查用户使用权限
 */
export async function checkUserPermission(
  userId: string,
  client?: DbClient
): Promise<{ canUse: boolean; reason?: string; credits: number; isMember: boolean }> {
  const db = getDb(client);
  const user = await db.user.findUnique({
    where: { id: BigInt(userId) },
    select: { credits: true, memberExpiredAt: true },
  });

  if (!user) {
    return { canUse: false, reason: '用户不存在', credits: 0, isMember: false };
  }

  // 检查会员状态
  const isMember = user.memberExpiredAt ? new Date(user.memberExpiredAt) > new Date() : false;

  if (isMember) {
    return { canUse: true, credits: user.credits, isMember: true };
  }

  // 检查积分
  if (user.credits > 0) {
    return { canUse: true, credits: user.credits, isMember: false };
  }

  return { canUse: false, reason: '积分不足，请购买', credits: 0, isMember: false };
}

/**
 * 发放套餐权益
 */
export async function grantPlanBenefits(userId: string, planId: string, client?: DbClient): Promise<void> {
  const benefits = PLAN_BENEFITS[planId as keyof typeof PLAN_BENEFITS];

  if (!benefits) {
    throw new Error(`Unknown plan: ${planId}`);
  }

  // 如果是会员套餐，设置会员时间
  if (benefits.memberMonths > 0) {
    await setMemberExpiry(userId, benefits.memberMonths, client);
  }

  // 如果是单次套餐，添加积分
  if (benefits.credits > 0 && benefits.credits < 999) {
    await addCredits(userId, benefits.credits, client);
  }
}
