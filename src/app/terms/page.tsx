import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function TermsPage() {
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
          <CardTitle className="text-2xl">服务条款</CardTitle>
          <p className="text-sm text-muted-foreground">生效日期：2026-04-19</p>
        </CardHeader>
        <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
          <p>本服务提供 AI 文案生成能力，生成内容仅供用户自行判断与使用。</p>
          <p>用户应保证输入内容合法合规，不得用于违法、侵权或违反平台规则的用途。</p>
          <p>单次付费权益到账后即视为已交付；会员权益按购买周期生效，不得恶意退款或滥用。</p>
          <p>若因上游服务故障导致暂时不可用，我们将尽力恢复服务，但不承诺绝对零中断。</p>
        </CardContent>
      </Card>
    </div>
  );
}
