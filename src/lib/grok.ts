import { WritingStyle } from '@/types';
import { buildUserPrompt } from '@/prompts';

interface GrokResponse {
  title: string;
  content: string;
  tags: string[];
}

interface GrokAPIResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export async function generateContent(
  productName: string,
  productFeatures: string,
  style: WritingStyle
): Promise<GrokResponse> {
  const { systemPrompt, userPrompt } = buildUserPrompt(
    style,
    productName,
    productFeatures
  );

  const response = await fetch('https://api.x.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.GROK_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'grok-2-latest',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.8,
      max_tokens: 1000,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Grok API error: ${response.status} - ${errorText}`);
  }

  const data: GrokAPIResponse = await response.json();
  const content = data.choices[0]?.message?.content;

  if (!content) {
    throw new Error('No content generated');
  }

  // 解析JSON响应
  try {
    // 尝试提取JSON部分（处理可能的额外文本）
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const parsed = JSON.parse(jsonMatch[0]) as GrokResponse;

    // 验证必需字段
    if (!parsed.title || !parsed.content) {
      throw new Error('Missing required fields in response');
    }

    return {
      title: parsed.title,
      content: parsed.content,
      tags: parsed.tags || [],
    };
  } catch (parseError) {
    console.error('Failed to parse Grok response:', content);
    throw new Error('Failed to parse generated content');
  }
}

// 备用生成函数（使用其他AI模型）
export async function generateWithFallback(
  productName: string,
  productFeatures: string,
  style: WritingStyle
): Promise<GrokResponse> {
  try {
    return await generateContent(productName, productFeatures, style);
  } catch (error) {
    console.error('Grok API failed, trying fallback...', error);

    // 这里可以添加备用API（如DeepSeek、Claude等）
    // 目前返回一个简单的错误提示
    throw new Error(
      'AI服务暂时不可用，请稍后重试'
    );
  }
}
