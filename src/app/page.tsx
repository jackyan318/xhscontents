'use client';

import { GeneratorForm } from '@/components/GeneratorForm';
import { ResultDisplay } from '@/components/ResultDisplay';
import { PricingSection } from '@/components/PricingCard';
import { useGeneratorStore } from '@/stores';
import { Sparkles, Zap, Shield, Clock } from 'lucide-react';

export default function Home() {
  const { result, error } = useGeneratorStore();

  const features = [
    {
      icon: <Sparkles className="h-6 w-6" />,
      title: '一键生成',
      description: '输入产品信息，AI秒级生成爆款文案',
    },
    {
      icon: <Zap className="h-6 w-6" />,
      title: '效率提升100倍',
      description: '告别繁琐写作，专注内容运营',
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: '爆款公式',
      description: '基于小红书算法优化，提高曝光率',
    },
    {
      icon: <Clock className="h-6 w-6" />,
      title: '4种风格',
      description: '种草风、干货风、测评风、日常风',
    },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="py-16 px-4 bg-gradient-to-b from-pink-50 to-background">
        <div className="container max-w-4xl">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-pink-600 to-red-600 bg-clip-text text-transparent">
              小红书AI文案生成
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              一键生成爆款标题和种草描述，效率提升100倍
            </p>
          </div>

          {/* Generator Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Input Form */}
            <div className="bg-card rounded-2xl border p-6 shadow-sm">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                ✍️ 输入产品信息
              </h2>
              <GeneratorForm />
            </div>

            {/* Result Display */}
            <div className="bg-card rounded-2xl border p-6 shadow-sm">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                🎯 生成结果
              </h2>
              {result || error ? (
                <ResultDisplay />
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Sparkles className="h-8 w-8" />
                  </div>
                  <p>填写产品信息后，点击生成</p>
                  <p className="text-sm mt-1">AI将为你创作爆款文案</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4">
        <div className="container max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">为什么选择我们？</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="flex flex-col items-center text-center p-6 rounded-xl bg-card border hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="bg-muted/30">
        <PricingSection />
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-gradient-to-b from-background to-pink-50">
        <div className="container max-w-2xl text-center">
          <h2 className="text-3xl font-bold mb-4">开始创作你的爆款文案</h2>
          <p className="text-muted-foreground mb-8">
            无需注册，立即体验AI文案生成的魔力
          </p>
          <a
            href="#"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-pink-500 to-red-500 text-white font-medium hover:from-pink-600 hover:to-red-600 transition-colors"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <Sparkles className="h-5 w-5" />
            立即体验
          </a>
        </div>
      </section>
    </div>
  );
}
