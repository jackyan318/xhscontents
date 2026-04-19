import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="container max-w-3xl py-8">
      <div className="mb-8">
        <Link href="/">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            返回首页
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">隐私政策</CardTitle>
          <p className="text-sm text-muted-foreground">生效日期：2026-04-19</p>
        </CardHeader>
        <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
          <p>我们仅在提供服务所必需范围内收集数据，包括账号标识、生成记录、支付订单信息。</p>
          <p>我们不会将您的文案内容出售给第三方。除法律法规要求外，不会向外部披露您的个人信息。</p>
          <p>支付过程由微信支付处理，支付敏感信息不经过本服务存储。</p>
          <p>您可以通过联系客服申请删除账号与历史记录；法律法规另有要求的除外。</p>
        </CardContent>
      </Card>
    </div>
  );
}
