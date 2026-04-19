import crypto from 'crypto';

type WechatPayConfig = {
  mchId: string;
  payKey: string;
  appId: string;
  notifyUrl: string;
};

function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value || !value.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
}

function getWechatPayConfig(): WechatPayConfig {
  return {
    mchId: getRequiredEnv('WECHAT_MCH_ID'),
    payKey: getRequiredEnv('WECHAT_PAY_KEY'),
    appId: getRequiredEnv('WECHAT_APPID'),
    notifyUrl: getRequiredEnv('WECHAT_PAY_NOTIFY_URL'),
  };
}

export function assertWechatPayConfigured(): void {
  getWechatPayConfig();
}

/**
 * 生成唯一订单号
 */
export function generateOrderNo(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `XY${timestamp}${random}`;
}

/**
 * 生成签名
 */
function generateSign(params: Record<string, string | number>, payKey: string): string {
  // 按字典序排序
  const sortedKeys = Object.keys(params).sort();
  const stringA = sortedKeys
    .filter((key) => key !== 'sign' && params[key] !== '' && params[key] !== undefined)
    .map((key) => `${key}=${params[key]}`)
    .join('&');

  // 拼接 API 密钥
  const stringSignTemp = `${stringA}&key=${payKey}`;

  // MD5 签名
  return crypto.createHash('md5').update(stringSignTemp).digest('hex').toUpperCase();
}

/**
 * 创建微信支付订单（JSAPI - 公众号支付）
 */
export async function createWechatPayOrder(params: {
  orderNo: string;
  amount: number; // 单位：分
  description: string;
  openid: string;
  clientIp?: string;
}): Promise<{ prepayId: string; appId: string; timeStamp: string; nonceStr: string; package: string; signType: string; paySign: string }> {
  const { orderNo, amount, description, openid, clientIp } = params;
  const config = getWechatPayConfig();

  if (!orderNo || !description || !openid) {
    throw new Error('Invalid payment params');
  }
  if (!Number.isInteger(amount) || amount <= 0) {
    throw new Error('Amount must be a positive integer in cents');
  }

  const nonceStr = crypto.randomBytes(16).toString('hex');
  const timeStamp = Math.floor(Date.now() / 1000).toString();
  const requestIp = clientIp?.trim() || '127.0.0.1';

  // 统一下单请求参数
  const unifiedOrderParams: Record<string, string | number> = {
    appid: config.appId,
    mch_id: config.mchId,
    nonce_str: nonceStr,
    body: description,
    out_trade_no: orderNo,
    total_fee: amount,
    spbill_create_ip: requestIp,
    notify_url: config.notifyUrl,
    trade_type: 'JSAPI',
    openid: openid,
  };

  // 生成签名
  unifiedOrderParams.sign = generateSign(unifiedOrderParams, config.payKey);

  // 构建 XML 请求
  const xmlData = buildXml(unifiedOrderParams);

  try {
    const response = await fetch('https://api.mch.weixin.qq.com/pay/unifiedorder', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/xml',
      },
      body: xmlData,
    });

    if (!response.ok) {
      throw new Error(`Wechat pay request failed: ${response.status} ${response.statusText}`);
    }

    const responseText = await response.text();
    const result = parseXml(responseText);

    if (result.return_code !== 'SUCCESS' || result.result_code !== 'SUCCESS') {
      console.error('Wechat pay order failed:', result);
      throw new Error(result.return_msg || '创建支付订单失败');
    }

    // 生成前端调起支付的参数
    const payParams: Record<string, string | number> = {
      appId: config.appId,
      timeStamp,
      nonceStr,
      package: `prepay_id=${result.prepay_id}`,
      signType: 'MD5',
    };
    payParams.paySign = generateSign(payParams, config.payKey);

    return {
      prepayId: result.prepay_id,
      appId: config.appId,
      timeStamp,
      nonceStr,
      package: `prepay_id=${result.prepay_id}`,
      signType: 'MD5',
      paySign: payParams.paySign as string,
    };
  } catch (error) {
    console.error('Create wechat pay order error:', error);
    throw error;
  }
}

/**
 * 验证支付回调签名
 */
export function verifyPaySignature(params: Record<string, string>, sign: string): boolean {
  const config = getWechatPayConfig();
  const payload = { ...params };
  delete payload.sign;
  const calculatedSign = generateSign(payload, config.payKey);
  return calculatedSign === sign;
}

/**
 * 解析 XML
 */
export function parseXml(xml: string): Record<string, string> {
  const result: Record<string, string> = {};
  const content = xml.replace(/^\s*<xml>/, '').replace(/<\/xml>\s*$/, '');
  const regex = /<(\w+)>(?:<!\[CDATA\[(.*?)\]\]>|([^<]*))<\/\1>/g;
  let match;

  while ((match = regex.exec(content)) !== null) {
    const key = match[1];
    const value = match[2] ?? match[3] ?? '';
    result[key] = value.trim();
  }

  return result;
}

/**
 * 构建 XML
 */
function buildXml(params: Record<string, string | number>): string {
  let xml = '<xml>';
  for (const [key, value] of Object.entries(params)) {
    xml += `<${key}><![CDATA[${value}]]></${key}>`;
  }
  xml += '</xml>';
  return xml;
}

/**
 * 构建成功响应 XML
 */
export function buildSuccessXml(): string {
  return '<xml><return_code><![CDATA[SUCCESS]]></return_code><return_msg><![CDATA[OK]]></return_msg></xml>';
}

/**
 * 构建失败响应 XML
 */
export function buildFailXml(message: string = 'FAIL'): string {
  return `<xml><return_code><![CDATA[FAIL]]></return_code><return_msg><![CDATA[${message}]]></return_msg></xml>`;
}
