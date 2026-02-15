# 小红书AI文案生成 - 产品需求文档 (PRD)

> 文档版本: v1.0
> 创建日期: 2026-02-14
> 状态: 待确认

---

## 一、产品概述

### 1.1 产品定位
小红书AI文案生成是一款专为小红书博主和电商卖家设计的AI写作助手，通过先进的AI模型（Grok），一键生成爆款标题和种草描述，帮助用户快速产出高质量内容。

### 1.2 痛点分析
| 痛点 | 现状 | 解决方案 |
|-----|------|---------|
| 写作效率低 | 手动撰写文案耗时1-2小时 | AI一键生成，秒级产出 |
| 标题不吸引 | 缺乏爆款标题技巧 | 基于热门模板生成高点击标题 |
| 内容同质化 | 千篇一律的种草文案 | 多风格模板，差异化输出 |
| 关键词缺失 | 不懂SEO优化 | 自动融入高热度关键词 |
| 持续产出难 | 灵感枯竭，更新缓慢 | 批量生成，保持内容节奏 |

### 1.3 目标用户
- **小红书博主**: 个人KOL、素人博主、MCN机构达人
- **电商卖家**: 淘宝/天猫/拼多多卖家、品牌商家
- **内容运营**: 新媒体运营、品牌营销人员

### 1.4 核心价值
- ⚡ **效率提升**: 1分钟生成完整文案，效率提升100倍
- 🎯 **爆款公式**: 基于小红书算法优化，提高内容曝光
- 💰 **低成本**: Grop API低成本调用，性价比极高
- 🔄 **多风格**: 支持多种种草风格，满足不同场景

---

## 二、产品路线图

### 2.1 MVP阶段 (Phase 1) - 1周
| 功能模块 | 优先级 | 描述 |
|---------|-------|------|
| 用户登录 | P0 | 微信扫码登录 |
| 文案生成 | P0 | 输入产品信息 → 生成标题+描述 |
| 模板选择 | P0 | 3-5种主流风格模板 |
| 一键复制 | P0 | 复制生成结果到剪贴板 |
| 支付集成 | P0 | 微信支付（$1.99/次 或 $9.99/月） |

### 2.2 增强阶段 (Phase 2)
| 功能模块 | 优先级 | 描述 |
|---------|-------|------|
| 历史记录 | P1 | 保存生成历史，随时查看 |
| 批量生成 | P1 | 一次生成多个版本供选择 |
| 收藏夹 | P1 | 收藏喜欢的文案模板 |
| 关键词优化 | P1 | 自动推荐热门关键词 |
| 多语言 | P1 | 支持英文文案生成 |

### 2.3 完善阶段 (Phase 3)
| 功能模块 | 优先级 | 描述 |
|---------|-------|------|
| 图片生成 | P2 | AI生成配套封面图 |
| 数据分析 | P2 | 追踪文案发布效果 |
| API接口 | P2 | 开放API供第三方集成 |
| 团队协作 | P2 | 多人协作、权限管理 |

---

## 三、MVP原型设计说明

### 3.1 核心页面结构

```
┌─────────────────────────────────────────────────────────────┐
│                   小红书AI文案生成器                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Logo                          [登录] [升级会员]     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                    输入区域                          │   │
│  │  ┌─────────────────────────────────────────────┐    │   │
│  │  │ 产品名称: [iPhone 15 Pro Max 256G         ] │    │   │
│  │  └─────────────────────────────────────────────┘    │   │
│  │  ┌─────────────────────────────────────────────┐    │   │
│  │  │ 产品卖点: [拍夜景绝了，续航给力，手感好...  ] │    │   │
│  │  │            [                            ]   │    │   │
│  │  └─────────────────────────────────────────────┘    │   │
│  │  ┌─────────────────────────────────────────────┐    │   │
│  │  │ 风格选择: ○种草风 ○干货风 ○测评风 ○日常风   │    │   │
│  │  └─────────────────────────────────────────────┘    │   │
│  │                                                     │   │
│  │         [ ✨ 一键生成爆款文案 ]                      │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                    生成结果                          │   │
│  │  ┌─────────────────────────────────────────────┐    │   │
│  │  │ 📌 爆款标题                                  │    │   │
│  │  │ iPhone 15 Pro Max用了三个月，我后悔了...     │    │   │
│  │  │ 后悔没早点买！真的太香了😭                   │    │   │
│  │  │                                    [复制]   │    │   │
│  │  └─────────────────────────────────────────────┘    │   │
│  │  ┌─────────────────────────────────────────────┐    │   │
│  │  │ 📝 种草正文                                  │    │   │
│  │  │ 姐妹们！今天来聊聊我的新欢iPhone 15 Pro Max │    │   │
│  │  │                                             │    │   │
│  │  │ 📷 拍照真的绝了                              │    │   │
│  │  │ 夜景模式直接封神，不用修图就能发朋友圈...    │    │   │
│  │  │ ...                                         │    │   │
│  │  │                                    [复制]   │    │   │
│  │  └─────────────────────────────────────────────┘    │   │
│  │                                                     │   │
│  │         [ 🔄 换一批 ]    [ ❤️ 收藏 ]                  │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  💳 定价: 单次 $1.99  |  月卡 $9.99 (无限次)        │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 用户流程

```mermaid
flowchart LR
    A[访问网站] --> B{已登录?}
    B -->|否| C[微信扫码登录]
    B -->|是| D[输入产品信息]
    C --> D
    D --> E[选择风格]
    E --> F{有点数/会员?}
    F -->|否| G[支付购买]
    F -->|是| H[点击生成]
    G --> H
    H --> I[AI生成文案]
    I --> J[展示结果]
    J --> K{满意?}
    K -->|否| L[换一批]
    L --> I
    K -->|是| M[复制使用]
```

### 3.3 页面清单

| 页面名称 | 路由 | 功能描述 |
|---------|------|---------|
| 首页 | `/` | 文案生成主界面 |
| 登录页 | `/login` | 微信扫码登录 |
| 定价页 | `/pricing` | 会员套餐介绍 |
| 支付页 | `/pay` | 微信支付 |
| 历史记录 | `/history` | 生成历史 |
| 个人中心 | `/profile` | 用户信息、会员状态 |

---

## 四、架构设计蓝图

### 4.1 系统架构概览

```mermaid
flowchart TB
    subgraph Client["客户端"]
        WEB["Web Browser"]
    end

    subgraph Frontend["前端服务 (Vercel)"]
        NEXT["Next.js App"]
        SSR["SSR/SSG"]
    end

    subgraph API["API层"]
        ROUTES["API Routes"]
        AUTH["认证服务"]
        RATE["限流中间件"]
    end

    subgraph AI["AI服务"]
        GROK["Grok API"]
        PROMPT["Prompt模板库"]
    end

    subgraph Payment["支付服务"]
        WX["微信支付 API"]
    end

    subgraph Data["数据层"]
        POSTGRES[(PostgreSQL)]
        REDIS[(Redis)]
    end

    WEB --> Frontend
    Frontend --> API
    API --> AI
    API --> Payment
    API --> Data
```

### 4.2 文案生成核心流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant F as 前端
    participant A as API
    participant R as Redis
    participant G as Grok API
    participant D as Database

    U->>F: 输入产品信息+选择风格
    F->>A: POST /api/generate
    A->>A: 验证用户登录
    A->>D: 检查点数/会员状态
    D-->>A: 返回余额

    alt 余额不足
        A-->>F: 返回需要支付
        F-->>U: 跳转支付页面
    else 余额充足
        A->>R: 检查请求限流
        R-->>A: 通过
        A->>A: 组装Prompt模板
        A->>G: 调用Grok API
        G-->>A: 返回生成结果
        A->>A: 解析&格式化结果
        A->>D: 扣除点数/记录使用
        A->>D: 保存生成历史
        A-->>F: 返回文案结果
        F-->>U: 展示结果
    end
```

### 4.3 支付流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant F as 前端
    participant A as API
    participant W as 微信支付
    participant D as Database

    U->>F: 点击购买
    F->>A: POST /api/payments/create
    A->>D: 创建支付订单
    A->>W: 调用统一下单API
    W-->>A: 返回支付二维码/参数
    A-->>F: 返回支付信息
    F-->>U: 展示支付二维码

    U->>W: 扫码支付
    W->>A: 支付回调通知
    A->>A: 验证签名
    A->>D: 更新订单状态
    A->>D: 充值点数/开通会员
    A-->>W: 返回成功
    A->>F: WebSocket推送支付成功
    F-->>U: 显示支付成功+跳转
```

### 4.4 数据库设计

```mermaid
erDiagram
    USERS {
        bigint id PK
        string openid UK "微信openid"
        string nickname
        string avatar
        string phone
        int credits "剩余点数"
        timestamp member_expired_at "会员过期时间"
        timestamp created_at
    }

    GENERATIONS {
        bigint id PK
        bigint user_id FK
        string product_name
        text product_features
        string style
        text generated_title
        text generated_content
        int credits_used
        timestamp created_at
    }

    PAYMENTS {
        bigint id PK
        string order_no UK
        bigint user_id FK
        string product_type "single/monthly"
        decimal amount
        string status "pending/paid/failed"
        string transaction_id
        timestamp paid_at
        timestamp created_at
    }

    PROMPT_TEMPLATES {
        int id PK
        string name
        string style
        text system_prompt
        text user_prompt_template
        boolean is_active
    }

    USERS ||--o{ GENERATIONS : "创建"
    USERS ||--o{ PAYMENTS : "支付"
```

---

## 五、组件交互说明

### 5.1 项目目录结构

```
xianyudraft/
├── src/
│   ├── app/                         # Next.js App Router
│   │   ├── layout.tsx               # 根布局
│   │   ├── page.tsx                 # 首页(生成器)
│   │   ├── login/
│   │   │   └── page.tsx             # 登录页
│   │   ├── pricing/
│   │   │   └── page.tsx             # 定价页
│   │   ├── pay/
│   │   │   └── page.tsx             # 支付页
│   │   ├── history/
│   │   │   └── page.tsx             # 历史记录
│   │   ├── profile/
│   │   │   └── page.tsx             # 个人中心
│   │   └── api/                     # API路由
│   │       ├── auth/
│   │       │   └── wechat/
│   │       │       └── route.ts     # 微信登录
│   │       ├── generate/
│   │       │   └── route.ts         # 文案生成
│   │       ├── payments/
│   │       │   ├── create/
│   │       │   │   └── route.ts     # 创建订单
│   │       │   └── callback/
│   │       │       └── route.ts     # 支付回调
│   │       └── history/
│   │           └── route.ts         # 历史记录
│   │
│   ├── components/
│   │   ├── ui/                      # shadcn/ui组件
│   │   ├── GeneratorForm.tsx        # 生成表单
│   │   ├── ResultDisplay.tsx        # 结果展示
│   │   ├── StyleSelector.tsx        # 风格选择器
│   │   ├── PricingCard.tsx          # 定价卡片
│   │   ├── QRCodeModal.tsx          # 支付二维码弹窗
│   │   └── Header.tsx               # 头部导航
│   │
│   ├── lib/
│   │   ├── grok.ts                  # Grok API封装
│   │   ├── wechat.ts                # 微信API封装
│   │   ├── payment.ts               # 支付相关
│   │   └── auth.ts                  # 认证相关
│   │
│   ├── prompts/                     # Prompt模板
│   │   ├── zhongcao.ts              # 种草风
│   │   ├── ganhuo.ts                # 干货风
│   │   ├── ceping.ts                # 测评风
│   │   └── richang.ts               # 日常风
│   │
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useGenerate.ts
│   │   └── usePayment.ts
│   │
│   └── types/
│       └── index.ts                 # 类型定义
│
├── prisma/
│   └── schema.prisma                # 数据库模型
│
├── public/
│   └── ...
│
├── .env.local                       # 环境变量
├── next.config.js
├── tailwind.config.ts
├── package.json
└── README.md
```

### 5.2 模块调用关系

```mermaid
flowchart TB
    subgraph Pages["页面层"]
        HOME["首页 /"]
        LOGIN["登录 /login"]
        PAY["支付 /pay"]
        HISTORY["历史 /history"]
    end

    subgraph Components["组件层"]
        FORM["GeneratorForm"]
        RESULT["ResultDisplay"]
        STYLE["StyleSelector"]
        PRICING["PricingCard"]
        QR["QRCodeModal"]
    end

    subgraph Libs["服务层"]
        GROK["grok.ts"]
        WECHAT["wechat.ts"]
        PAYMENT["payment.ts"]
    end

    subgraph Prompts["Prompt库"]
        P1["种草风模板"]
        P2["干货风模板"]
        P3["测评风模板"]
        P4["日常风模板"]
    end

    subgraph API["API层"]
        A1["/api/generate"]
        A2["/api/auth/wechat"]
        A3["/api/payments/*"]
    end

    HOME --> FORM
    HOME --> RESULT
    FORM --> STYLE
    FORM --> A1
    A1 --> GROK
    GROK --> Prompts
    PAY --> PRICING
    PAY --> QR
    PAY --> A3
    A3 --> PAYMENT
    LOGIN --> A2
    A2 --> WECHAT
```

### 5.3 API接口设计

| 接口 | 方法 | 描述 |
|-----|------|------|
| `POST /api/auth/wechat` | POST | 微信登录 |
| `POST /api/generate` | POST | 生成文案 |
| `GET /api/history` | GET | 获取历史记录 |
| `POST /api/payments/create` | POST | 创建支付订单 |
| `POST /api/payments/callback` | POST | 支付回调 |
| `GET /api/user/profile` | GET | 用户信息 |

### 5.4 新增模块与现有模块关系

由于是全新项目，不存在现有模块。核心模块关系如下：

```
┌─────────────────────────────────────────────────────────┐
│                     用户请求入口                         │
└─────────────────────┬───────────────────────────────────┘
                      │
        ┌─────────────┼─────────────┐
        ▼             ▼             ▼
   ┌─────────┐   ┌─────────┐   ┌─────────┐
   │ 认证模块 │   │ 生成模块 │   │ 支付模块 │
   │ (Auth)  │   │(Generate)│   │(Payment)│
   └────┬────┘   └────┬────┘   └────┬────┘
        │             │             │
        │    ┌────────┴────────┐    │
        │    ▼                 ▼    │
        │  ┌──────┐       ┌──────┐  │
        │  │ Grok │       │Prompt│  │
        │  │ API  │       │ 模板 │  │
        │  └──────┘       └──────┘  │
        │                             │
        └─────────────┬───────────────┘
                      ▼
              ┌─────────────┐
              │  Database   │
              │ (PostgreSQL)│
              └─────────────┘
```

---

## 六、技术选型与风险

### 6.1 技术栈选型

| 层级 | 技术 | 版本 | 选型理由 |
|-----|------|------|---------|
| **框架** | Next.js | 14.x | App Router、SSR、API Routes、Vercel一键部署 |
| **语言** | TypeScript | 5.x | 类型安全、开发体验 |
| **样式** | Tailwind CSS | 3.x | 快速开发、响应式 |
| **UI组件** | shadcn/ui | latest | 高质量、可定制 |
| **ORM** | Prisma | 5.x | 类型安全、迁移管理 |
| **数据库** | PostgreSQL | 15.x | Supabase/Neon免费tier |
| **缓存** | Redis | - | Upstash免费tier |
| **AI** | Grok API | - | 低成本、高质量输出 |
| **支付** | 微信支付 | - | 国内用户首选 |

### 6.2 Prompt工程策略

#### 种草风格模板示例
```
System: 你是一位小红书资深博主，擅长写种草文案。
你的文案特点：情感化、口语化、使用表情符号、制造代入感。

User: 请为以下产品生成小红书种草文案：

产品名称：{product_name}
产品卖点：{product_features}

要求：
1. 生成一个吸引眼球的标题（15-20字），可以使用疑问句/感叹句/数字
2. 生成300-500字的正文
3. 正文包含：开篇引入、产品亮点、使用感受、结尾推荐
4. 使用emoji表情，增加亲和力
5. 自然融入2-3个相关话题标签

请按以下格式输出：
【标题】
...
【正文】
...
【标签】
...
```

### 6.3 成本分析

| 项目 | 成本 | 说明 |
|-----|------|------|
| Grok API | ~$0.002/次 | 每次生成约500 tokens |
| 服务器 | $0 | Vercel免费tier |
| 数据库 | $0 | Supabase免费tier |
| Redis | $0 | Upstash免费tier |
| 域名 | ~$10/年 | 可选 |

**单次生成成本**: ~$0.002
**定价**: $1.99/次
**毛利率**: ~99.9%

### 6.4 风险评估

#### 高风险 🔴

| 风险 | 影响 | 缓解措施 |
|-----|------|---------|
| **Grok API稳定性** | 服务不可用 | 多模型备份(Claude/DeepSeek)，优雅降级 |
| **微信支付资质** | 无法收款 | 使用第三方聚合支付(Ping++等)，或个人收款码 |
| **内容合规** | 账号封禁 | 敏感词过滤、内容审核API |

#### 中风险 🟡

| 风险 | 影响 | 缓解措施 |
|-----|------|---------|
| **账号滥用** | 成本失控 | 每日生成次数限制、异常检测 |
| **竞品抄袭** | 用户流失 | 持续优化Prompt、积累用户数据 |
| **微信登录限制** | 注册受阻 | 备选手机号登录、邮箱登录 |

#### 低风险 🟢

| 风险 | 影响 | 缓解措施 |
|-----|------|---------|
| SEO优化 | 流量获取 | 内容营销、小红书引流 |
| 响应速度 | 用户体验 | 流式输出、进度提示 |

### 6.5 合规要求

1. **内容审核**: 对生成的文案进行敏感词过滤
2. **用户协议**: 明确AI生成内容的使用责任
3. **隐私政策**: 遵守《个人信息保护法》
4. **支付合规**: 使用有资质的支付服务商

---

## 七、开发计划

### 7.1 MVP开发 (1周)

```
Day 1: 项目搭建
├── Next.js项目初始化
├── Tailwind + shadcn/ui配置
├── Prisma + PostgreSQL配置
└── 基础页面布局

Day 2: 认证功能
├── 微信登录集成
├── Session管理
└── 用户状态持久化

Day 3: 核心生成功能
├── Grok API集成
├── Prompt模板编写
├── 生成接口开发
└── 前端表单+结果展示

Day 4: 支付功能
├── 微信支付集成
├── 订单创建+回调
├── 会员/点数系统
└── 支付状态同步

Day 5: 完善功能
├── 历史记录
├── 一键复制
├── 风格切换
└── 响应式适配

Day 6-7: 测试+部署
├── 功能测试
├── 性能优化
├── Vercel部署
├── 域名配置
└── 上线监控
```

### 7.2 后续迭代
- Week 2: 历史记录、收藏功能
- Week 3: 批量生成、多版本
- Week 4: 数据分析、API开放

---

## 八、商业模式

### 8.1 定价策略

| 套餐 | 价格 | 包含 |
|-----|------|------|
| 单次使用 | $1.99 | 1次文案生成 |
| 月卡会员 | $9.99/月 | 无限次生成 |
| 年卡会员 | $99/年 | 无限次生成 + 优先支持 |

### 8.2 预估收益

假设：
- 日活用户: 100人
- 转化率: 10%
- 付费用户: 10人/天
- ARPU: $5 (混合)

**月收入预估**: 10 × 30 × $5 = **$1,500/月**
**年收入预估**: **$18,000/年**

---

## 九、附录

### 9.1 环境变量配置
```env
# Grok API
GROK_API_KEY=xxx
GROK_API_URL=https://api.x.ai/v1/chat/completions

# 微信登录
WECHAT_APPID=xxx
WECHAT_SECRET=xxx

# 微信支付
WECHAT_MCHID=xxx
WECHAT_PAY_KEY=xxx
WECHAT_PAY_CERT=xxx

# 数据库
DATABASE_URL=xxx

# Redis
REDIS_URL=xxx

# App
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

### 9.2 竞品分析

| 产品 | 优势 | 劣势 |
|-----|------|------|
| ChatGPT | 功能全面 | 国内访问困难、中文效果一般 |
| 文心一言 | 中文优化 | 需要注册、非专门针对小红书 |
| 小红书自带AI | 原生集成 | 功能简单、定制性差 |
| **本产品** | 专门优化、低成本、一键生成 | 新产品、品牌认知度低 |

---

> **文档状态**: ✅ 最终确认
> **下一步**: 开始项目初始化和开发工作
