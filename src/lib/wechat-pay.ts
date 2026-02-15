import crypto from 'crypto';

// 微信支付配置
const MCH_ID = process.env.WECHAT_MCH_ID || '';
const PAY_KEY = process.env.WECHAT_PAY_KEY || '';
const APP_ID = process.env.WECHAT_APPID || '';
const NOTIFY_URL = process.env.WECHAT_PAY_NOTIFY_URL || '';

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
function generateSign(params: Record<string, string | number>): string {
  // 按字典序排序
  const sortedKeys = Object.keys(params).sort();
  const stringA = sortedKeys
    .filter((key) => params[key] !== '' && params[key] !== undefined)
    .map((key) => `${key}=${params[key]}`)
    .join('&');

  // 拼接 API 密钥
  const stringSignTemp = `${stringA}&key=${PAY_KEY}`;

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
}): Promise<{ prepayId: string; appId: string; timeStamp: string; nonceStr: string; package: string; signType: string; paySign: string }> {
  const { orderNo, amount, description, openid } = params;

  const nonceStr = crypto.randomBytes(16).toString('hex');
  const timeStamp = Math.floor(Date.now() / 1000).toString();

  // 统一下单请求参数
  const unifiedOrderParams: Record<string, string | number> = {
    appid: APP_ID,
    mch_id: MCH_ID,
    nonce_str: nonceStr,
    body: description,
    out_trade_no: orderNo,
    total_fee: amount,
    spbill_create_ip: '127.0.0.1', // 客户端 IP，生产环境应获取真实 IP
    notify_url: NOTIFY_URL,
    trade_type: 'JSAPI',
    openid: openid,
  };

  // 生成签名
  unifiedOrderParams.sign = generateSign(unifiedOrderParams);

  // 构建 XML 请求
  const xmlData = buildXml(unifiedOrderParams);

  // 开发环境返回模拟数据
  if (process.env.NODE_ENV === 'development') {
    console.log('[Dev Mode] Mock payment order created:', orderNo);
    return {
      prepayId: `mock_prepay_id_${Date.now()}`,
      appId: APP_ID,
      timeStamp,
      nonceStr,
      package: `prepay_id=mock_prepay_id_${Date.now()}`,
      signType: 'MD5',
      paySign: 'MOCK_PAY_SIGN',
    };
  }

  // 生产环境调用微信支付 API
  try {
    const response = await fetch('https://api.mch.weixin.qq.com/pay/unifiedorder', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/xml',
      },
      body: xmlData,
    });

    const responseText = await response.text();
    const result = parseXml(responseText);

    if (result.return_code !== 'SUCCESS' || result.result_code !== 'SUCCESS') {
      console.error('Wechat pay order failed:', result);
      throw new Error(result.return_msg || '创建支付订单失败');
    }

    // 生成前端调起支付的参数
    const payParams: Record<string, string | number> = {
      appId: APP_ID,
      timeStamp,
      nonceStr,
      package: `prepay_id=${result.prepay_id}`,
      signType: 'MD5',
    };
    payParams.paySign = generateSign(payParams);

    return {
      prepayId: result.prepay_id,
      appId: APP_ID,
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
  const calculatedSign = generateSign(params);
  return calculatedSign === sign;
}

/**
 * 解析 XML
 */
export function parseXml(xml: string): Record<string, string> {
  const result: Record<string, string> = {};
  const regex = /<(\w+)>(?:<!\[CDATA\[(.*?)\]\]>|(.*?))<\/\1>/g;
  let match;

  while ((match = regex.exec(xml)) !== null) {
    const key = match[1];
    const value = match[2] || match[3] || '';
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
    if (typeof value === 'string' && /[<>&'"]/.test(value)) {
      xml += `<${key}><![CDATA[${value}]]></${key}>`;
    } else {
      xml += `<${key}>${value}</${key}>`;
    }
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
