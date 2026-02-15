'use client';

import { PricingSection } from '@/components/PricingCard';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function PricingPage() {
  return (
    <div className="container max-w-6xl py-8">
      <div className="mb-8">
        <Link href="/">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            返回首页
          </Button>
        </Link>
      </div>

      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">选择适合你的套餐</h1>
        <p className="text-xl text-muted-foreground">
          灵活的定价方案，满足不同需求
        </p>
      </div>

      <PricingSection />

      <div className="mt-16 text-center">
        <h3 className="text-xl font-semibold mb-4">常见问题</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left max-w-3xl mx-auto">
          <div className="p-4 rounded-lg bg-muted/50">
            <h4 className="font-medium mb-2">月卡会员可以无限次使用吗？</h4>
            <p className="text-sm text-muted-foreground">
              是的，月卡会员在有效期内可以无限次生成文案，不限制次数。
            </p>
          </div>
          <div className="p-4 rounded-lg bg-muted/50">
            <h4 className="font-medium mb-2">生成的内容可以商用吗？</h4>
            <p className="text-sm text-muted-foreground">
              可以。生成的文案完全归您所有，可用于任何商业用途。
            </p>
          </div>
          <div className="p-4 rounded-lg bg-muted/50">
            <h4 className="font-medium mb-2">支持哪些支付方式？</h4>
            <p className="text-sm text-muted-foreground">
              目前支持微信支付，后续将支持支付宝和信用卡。
            </p>
          </div>
          <div className="p-4 rounded-lg bg-muted/50">
            <h4 className="font-medium mb-2">不满意可以退款吗？</h4>
            <p className="text-sm text-muted-foreground">
              单次购买不支持退款。月卡/年卡会员支持7天内无理由退款。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
