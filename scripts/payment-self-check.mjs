import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

const DEFAULT_NOTIFY_URL = 'http://127.0.0.1:3000/api/payment/notify';
const CHECK_PLAN_ID = 'single';
const CHECK_PLAN_AMOUNT = '1.99';
const CHECK_PLAN_TOTAL_FEE = 199;

const prisma = new PrismaClient();

function loadEnvFiles() {
  const cwd = process.cwd();
  const candidates = ['.env.local', '.env'];

  for (const filename of candidates) {
    const filePath = path.join(cwd, filename);
    if (fs.existsSync(filePath)) {
      dotenv.config({ path: filePath, override: false });
    }
  }
}

function getRequiredEnv(name) {
  const value = process.env[name];
  if (!value || !value.trim()) {
    throw new Error(`缺少环境变量: ${name}`);
  }
  return value.trim();
}

function generateSign(params, payKey) {
  const stringA = Object.keys(params)
    .sort()
    .filter((key) => key !== 'sign' && params[key] !== '' && params[key] !== undefined)
    .map((key) => `${key}=${params[key]}`)
    .join('&');

  const stringSignTemp = `${stringA}&key=${payKey}`;
  return crypto.createHash('md5').update(stringSignTemp).digest('hex').toUpperCase();
}

function buildXml(params) {
  let xml = '<xml>';
  for (const [key, value] of Object.entries(params)) {
    xml += `<${key}><![CDATA[${value}]]></${key}>`;
  }
  xml += '</xml>';
  return xml;
}

function parseXmlTag(xml, tag) {
  const regex = new RegExp(`<${tag}>(?:<!\\[CDATA\\[(.*?)\\]\\]>|([^<]*))<\\/${tag}>`);
  const match = xml.match(regex);
  if (!match) return '';
  return (match[1] ?? match[2] ?? '').trim();
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function randomHex(length = 8) {
  return crypto.randomBytes(Math.ceil(length / 2)).toString('hex').slice(0, length).toUpperCase();
}

function generateOrderNo(prefix, index) {
  return `${prefix}${index}${randomHex(6)}`;
}

function buildNotifyPayload({
  orderNo,
  openid,
  appId,
  mchId,
  totalFee,
  transactionId,
  payKey,
}) {
  const payload = {
    return_code: 'SUCCESS',
    return_msg: 'OK',
    appid: appId,
    mch_id: mchId,
    nonce_str: randomHex(16),
    result_code: 'SUCCESS',
    out_trade_no: orderNo,
    total_fee: String(totalFee),
    transaction_id: transactionId,
    openid,
    trade_type: 'JSAPI',
    bank_type: 'OTHERS',
    cash_fee: String(totalFee),
    time_end: new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14),
  };

  return {
    ...payload,
    sign: generateSign(payload, payKey),
  };
}

async function sendNotify(notifyUrl, payload) {
  let response;
  try {
    response = await fetch(notifyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/xml',
      },
      body: buildXml(payload),
    });
  } catch (error) {
    throw new Error(
      `无法访问回调地址 ${notifyUrl}，请先启动服务并确认地址可访问。原始错误: ${error instanceof Error ? error.message : String(error)}`
    );
  }

  const text = await response.text();
  return {
    status: response.status,
    body: text,
    returnCode: parseXmlTag(text, 'return_code'),
    returnMsg: parseXmlTag(text, 'return_msg'),
  };
}

async function createCheckUser(openid) {
  return prisma.user.create({
    data: {
      openid,
      nickname: '支付回调自检用户',
      avatar: '',
      credits: 0,
    },
  });
}

async function createPendingOrder({ orderNo, userId }) {
  return prisma.payment.create({
    data: {
      orderNo,
      userId,
      productType: CHECK_PLAN_ID,
      amount: CHECK_PLAN_AMOUNT,
      status: 'pending',
    },
  });
}

async function getPayment(orderNo) {
  return prisma.payment.findUnique({
    where: { orderNo },
    select: {
      orderNo: true,
      status: true,
      transactionId: true,
      paidAt: true,
      amount: true,
    },
  });
}

async function getUserCredits(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { credits: true },
  });
  return user?.credits ?? 0;
}

async function cleanupData(prefix) {
  await prisma.payment.deleteMany({
    where: {
      orderNo: {
        startsWith: prefix,
      },
    },
  });

  await prisma.user.deleteMany({
    where: {
      openid: {
        startsWith: prefix.toLowerCase(),
      },
    },
  });
}

async function ensureDatabaseReady() {
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(
      `数据库不可用，请确认 DATABASE_URL 指向可访问的 PostgreSQL。原始错误: ${message}`
    );
  }
}

async function run() {
  loadEnvFiles();

  const appId = getRequiredEnv('WECHAT_APPID');
  const mchId = getRequiredEnv('WECHAT_MCH_ID');
  const payKey = getRequiredEnv('WECHAT_PAY_KEY');
  getRequiredEnv('DATABASE_URL');

  const notifyUrl = (process.env.PAYMENT_SELF_CHECK_NOTIFY_URL || DEFAULT_NOTIFY_URL).trim();
  const runTag = `PAYCHK${Date.now().toString(36).toUpperCase()}`;
  const userOpenid = `${runTag.toLowerCase()}_${randomHex(6)}`;

  const results = [];
  let user = null;
  let creditsAfterFirstSuccess = 0;
  let shouldCleanup = false;

  const runCase = async (name, fn) => {
    try {
      const detail = await fn();
      results.push({ name, ok: true, detail });
    } catch (error) {
      results.push({
        name,
        ok: false,
        detail: error instanceof Error ? error.message : String(error),
      });
    }
  };

  console.log('== 支付回调自检开始 ==');
  console.log(`回调地址: ${notifyUrl}`);
  console.log(`运行标识: ${runTag}`);

  try {
    await ensureDatabaseReady();
    user = await createCheckUser(userOpenid);
    shouldCleanup = true;
    const userId = user.id;

    await runCase('验签+金额一致: 回调成功并发放权益', async () => {
      const beforeCredits = await getUserCredits(userId);
      const orderNo = generateOrderNo(runTag, 1);
      await createPendingOrder({ orderNo, userId });

      const payload = buildNotifyPayload({
        orderNo,
        openid: userOpenid,
        appId,
        mchId,
        totalFee: CHECK_PLAN_TOTAL_FEE,
        transactionId: `TX${runTag}A`,
        payKey,
      });

      const response = await sendNotify(notifyUrl, payload);
      assert(response.returnCode === 'SUCCESS', `期望 SUCCESS，实际 ${response.returnCode || '空'}`);

      const payment = await getPayment(orderNo);
      assert(payment, '订单不存在');
      assert(payment.status === 'paid', `订单状态应为 paid，实际 ${payment.status}`);
      assert(payment.transactionId === `TX${runTag}A`, 'transaction_id 未正确写入');

      const afterCredits = await getUserCredits(userId);
      assert(afterCredits === beforeCredits + 1, `积分应增加 1，实际 ${beforeCredits} -> ${afterCredits}`);
      creditsAfterFirstSuccess = afterCredits;

      return `订单 ${orderNo} 成功，积分 ${beforeCredits} -> ${afterCredits}`;
    });

    await runCase('幂等重放: 同订单重复回调不重复发放', async () => {
      const orderNo = generateOrderNo(runTag, 2);
      await createPendingOrder({ orderNo, userId });

      const payload = buildNotifyPayload({
        orderNo,
        openid: userOpenid,
        appId,
        mchId,
        totalFee: CHECK_PLAN_TOTAL_FEE,
        transactionId: `TX${runTag}B`,
        payKey,
      });

      const first = await sendNotify(notifyUrl, payload);
      assert(first.returnCode === 'SUCCESS', `首次回调应成功，实际 ${first.returnCode || '空'}`);

      const creditsAfterFirst = await getUserCredits(userId);
      const second = await sendNotify(notifyUrl, payload);
      assert(second.returnCode === 'SUCCESS', `二次回调应返回 SUCCESS，实际 ${second.returnCode || '空'}`);

      const creditsAfterSecond = await getUserCredits(userId);
      assert(
        creditsAfterSecond === creditsAfterFirst,
        `幂等失败，积分被重复发放: ${creditsAfterFirst} -> ${creditsAfterSecond}`
      );

      return `订单 ${orderNo} 重放后积分保持 ${creditsAfterSecond}`;
    });

    await runCase('金额校验: total_fee 不匹配必须拒绝', async () => {
      const orderNo = generateOrderNo(runTag, 3);
      await createPendingOrder({ orderNo, userId });
      const beforeCredits = await getUserCredits(userId);

      const payload = buildNotifyPayload({
        orderNo,
        openid: userOpenid,
        appId,
        mchId,
        totalFee: 1,
        transactionId: `TX${runTag}C`,
        payKey,
      });

      const response = await sendNotify(notifyUrl, payload);
      assert(response.returnCode === 'FAIL', `金额不匹配应 FAIL，实际 ${response.returnCode || '空'}`);

      const payment = await getPayment(orderNo);
      assert(payment, '订单不存在');
      assert(payment.status === 'pending', `金额不匹配后订单应保持 pending，实际 ${payment.status}`);

      const afterCredits = await getUserCredits(userId);
      assert(afterCredits === beforeCredits, `金额不匹配不应发放权益，积分 ${beforeCredits} -> ${afterCredits}`);

      return `订单 ${orderNo} 被拒绝，积分保持 ${afterCredits}`;
    });

    await runCase('验签失败: sign 错误必须拒绝', async () => {
      const orderNo = generateOrderNo(runTag, 4);
      await createPendingOrder({ orderNo, userId });
      const beforeCredits = await getUserCredits(userId);

      const payload = buildNotifyPayload({
        orderNo,
        openid: userOpenid,
        appId,
        mchId,
        totalFee: CHECK_PLAN_TOTAL_FEE,
        transactionId: `TX${runTag}D`,
        payKey,
      });
      payload.sign = 'INVALIDSIGNATURE';

      const response = await sendNotify(notifyUrl, payload);
      assert(response.returnCode === 'FAIL', `验签失败应 FAIL，实际 ${response.returnCode || '空'}`);

      const payment = await getPayment(orderNo);
      assert(payment, '订单不存在');
      assert(payment.status === 'pending', `验签失败后订单应保持 pending，实际 ${payment.status}`);

      const afterCredits = await getUserCredits(userId);
      assert(afterCredits === beforeCredits, `验签失败不应发放权益，积分 ${beforeCredits} -> ${afterCredits}`);

      return `订单 ${orderNo} 被拒绝，积分保持 ${afterCredits}`;
    });

    await runCase('商户校验: appid/mch_id 不匹配必须拒绝', async () => {
      const orderNo = generateOrderNo(runTag, 5);
      await createPendingOrder({ orderNo, userId });
      const beforeCredits = await getUserCredits(userId);

      const payload = buildNotifyPayload({
        orderNo,
        openid: userOpenid,
        appId: `${appId}_WRONG`,
        mchId,
        totalFee: CHECK_PLAN_TOTAL_FEE,
        transactionId: `TX${runTag}E`,
        payKey,
      });

      const response = await sendNotify(notifyUrl, payload);
      assert(response.returnCode === 'FAIL', `商户信息不匹配应 FAIL，实际 ${response.returnCode || '空'}`);

      const payment = await getPayment(orderNo);
      assert(payment, '订单不存在');
      assert(payment.status === 'pending', `商户信息不匹配后订单应保持 pending，实际 ${payment.status}`);

      const afterCredits = await getUserCredits(userId);
      assert(afterCredits === beforeCredits, `商户信息不匹配不应发放权益，积分 ${beforeCredits} -> ${afterCredits}`);

      return `订单 ${orderNo} 被拒绝，积分保持 ${afterCredits}`;
    });
  } finally {
    if (shouldCleanup) {
      try {
        await cleanupData(runTag);
      } catch (cleanupError) {
        console.error('清理测试数据失败:', cleanupError);
      }
    }
    await prisma.$disconnect();
  }

  console.log('\n== 支付回调自检结果 ==');
  for (const item of results) {
    console.log(`${item.ok ? 'PASS' : 'FAIL'} - ${item.name}`);
    console.log(`  ${item.detail}`);
  }

  const failedCount = results.filter((item) => !item.ok).length;
  if (failedCount > 0) {
    console.error(`\n支付回调自检失败: ${failedCount}/${results.length} 项未通过`);
    process.exitCode = 1;
  } else {
    console.log(`\n支付回调自检通过: ${results.length}/${results.length} 项全部通过`);
  }

  if (creditsAfterFirstSuccess < 1) {
    process.exitCode = 1;
  }
}

run().catch((error) => {
  console.error('支付回调自检脚本执行失败:', error);
  process.exit(1);
});
