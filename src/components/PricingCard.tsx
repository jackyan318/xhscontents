'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Crown, Zap } from 'lucide-react';
import { PricingPlan, PRICING_PLANS } from '@/types';

interface PricingCardProps {
  plan: PricingPlan;
  onSelect: (planId: string) => void;
}

function PricingCard({ plan, onSelect }: PricingCardProps) {
  return (
    <Card
      className={`relative flex flex-col ${
        plan.popular ? 'border-pink-500 shadow-lg scale-105' : ''
      }`}
    >
      {plan.popular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge className="bg-gradient-to-r from-pink-500 to-red-500 text-white">
            最受欢迎
          </Badge>
        </div>
      )}

      <CardHeader className="text-center pb-2">
        <CardTitle className="flex items-center justify-center gap-2">
          {plan.id === 'yearly' ? (
            <Crown className="h-5 w-5 text-yellow-500" />
          ) : plan.id === 'monthly' ? (
            <Zap className="h-5 w-5 text-pink-500" />
          ) : null}
          {plan.name}
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col">
        <div className="text-center mb-6">
          <div className="flex items-baseline justify-center gap-1">
            <span className="text-4xl font-bold">¥{plan.price}</span>
            {plan.id !== 'single' && (
              <span className="text-muted-foreground">/月</span>
            )}
          </div>
          {plan.originalPrice && (
            <p className="text-sm text-muted-foreground line-through mt-1">
              原价 ¥{plan.originalPrice}
            </p>
          )}
        </div>

        <ul className="space-y-3 flex-1">
          {plan.features.map((feature, index) => (
            <li key={index} className="flex items-center gap-2">
              <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
              <span className="text-sm">{feature}</span>
            </li>
          ))}
        </ul>

        <Button
          className={`w-full mt-6 ${
            plan.popular
              ? 'bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600'
              : ''
          }`}
          variant={plan.popular ? 'default' : 'outline'}
          onClick={() => onSelect(plan.id)}
        >
          {plan.id === 'single' ? '立即购买' : '开通会员'}
        </Button>
      </CardContent>
    </Card>
  );
}

interface PricingSectionProps {
  onSelectPlan?: (planId: string) => void;
}

export function PricingSection({ onSelectPlan }: PricingSectionProps) {
  const handleSelectPlan = (planId: string) => {
    if (onSelectPlan) {
      onSelectPlan(planId);
    } else {
      // 默认跳转到支付页面
      window.location.href = `/pay?plan=${planId}`;
    }
  };

  return (
    <section className="py-16 px-4">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold mb-4">选择套餐</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          无论你是偶尔使用还是重度用户，都有适合你的方案
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        {PRICING_PLANS.map((plan) => (
          <PricingCard key={plan.id} plan={plan} onSelect={handleSelectPlan} />
        ))}
      </div>
    </section>
  );
}
