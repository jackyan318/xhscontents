// 用户相关类型
export interface User {
  id: string;
  openid: string;
  nickname: string | null;
  avatar: string | null;
  phone: string | null;
  credits: number;
  memberExpiredAt: Date | null;
  createdAt: Date;
}

// 生成记录类型
export interface Generation {
  id: string;
  userId: string;
  productName: string;
  productFeatures: string;
  style: string;
  generatedTitle: string;
  generatedContent: string;
  creditsUsed: number;
  createdAt: Date;
}

// 支付订单类型
export interface Payment {
  id: string;
  orderNo: string;
  userId: string;
  productType: 'single' | 'monthly' | 'yearly';
  amount: number;
  status: 'pending' | 'paid' | 'failed';
  transactionId: string | null;
  paidAt: Date | null;
  createdAt: Date;
}

// 文案风格类型
export type WritingStyle = 'zhongcao' | 'ganhuo' | 'ceping' | 'richang';

export const STYLE_LABELS: Record<WritingStyle, string> = {
  zhongcao: '种草风',
  ganhuo: '干货风',
  ceping: '测评风',
  richang: '日常风',
};

// 生成请求类型
export interface GenerateRequest {
  productName: string;
  productFeatures: string;
  style: WritingStyle;
}

// 生成响应类型
export interface GenerateResponse {
  success: boolean;
  data?: {
    title: string;
    content: string;
    tags: string[];
  };
  error?: string;
  creditsRemaining?: number;
}

// 定价套餐类型
export interface PricingPlan {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  features: string[];
  popular?: boolean;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'single',
    name: '单次使用',
    price: 1.99,
    features: ['1次文案生成', '4种风格可选', '一键复制'],
  },
  {
    id: 'monthly',
    name: '月卡会员',
    price: 9.99,
    originalPrice: 19.99,
    features: ['无限次生成', '4种风格可选', '历史记录', '优先支持'],
    popular: true,
  },
  {
    id: 'yearly',
    name: '年卡会员',
    price: 99,
    originalPrice: 199,
    features: ['无限次生成', '所有功能解锁', 'API接口', '专属客服'],
  },
];
