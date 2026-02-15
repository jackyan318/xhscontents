'use client';

import { WritingStyle, STYLE_LABELS } from '@/types';
import { useGeneratorStore } from '@/stores';
import { cn } from '@/lib/utils';

const styleIcons: Record<WritingStyle, string> = {
  zhongcao: '🌱',
  ganhuo: '📚',
  ceping: '🔍',
  richang: '☀️',
};

const styleDescriptions: Record<WritingStyle, string> = {
  zhongcao: '情感化、口语化，像朋友聊天',
  ganhuo: '专业有深度，实用价值高',
  ceping: '客观中立，优缺点分析',
  richang: '轻松随性，分享生活点滴',
};

export function StyleSelector() {
  const { style, setStyle } = useGeneratorStore();

  const styles = Object.keys(STYLE_LABELS) as WritingStyle[];

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium">选择风格</label>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {styles.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStyle(s)}
            className={cn(
              'flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition-all hover:border-pink-300 hover:bg-pink-50',
              style === s
                ? 'border-pink-500 bg-pink-50 shadow-sm'
                : 'border-gray-200'
            )}
          >
            <span className="text-2xl">{styleIcons[s]}</span>
            <span className="font-medium">{STYLE_LABELS[s]}</span>
            <span className="text-xs text-muted-foreground text-center hidden sm:block">
              {styleDescriptions[s]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
