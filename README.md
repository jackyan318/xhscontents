# 小红书 AI 文案生成（可收费 MVP）

基于 Next.js + Prisma + WeChat OAuth + WeChat Pay 的中文文案生成产品。  
目标场景是「先体验、后付费」，支持单次付费和会员套餐。

## 核心功能

- AI 文案生成（种草风 / 干货风 / 测评风 / 日常风）
- 微信登录（OAuth 回调登录）
- 微信支付（下单、支付回调、订单轮询）
- 权益系统（积分 / 会员有效期）
- 历史记录（分页查看、删除、复制）

## 技术栈

- Next.js (App Router)
- React 19
- Prisma + PostgreSQL
- Zustand
- 微信 OAuth / 微信支付（JSAPI）
- Grok API（生成文案）

## 本地启动

1. 安装依赖

```bash
npm install
```

2. 配置环境变量

```bash
cp .env.example .env.local
```

Windows PowerShell 可用：

```powershell
Copy-Item .env.example .env.local
```

3. 初始化数据库

```bash
npx prisma migrate dev --name init
npx prisma generate
```

4. 启动开发环境

```bash
npm run dev
```

5. 构建验证

```bash
npm run lint
npm run build
```

## 环境变量说明

参考 [`.env.example`](/D:/VIBECODING/xianyudraft/.env.example)：

- `DATABASE_URL`：PostgreSQL 连接串
- `NEXT_PUBLIC_API_BASE`：前端 API 基地址（同域名可留空）
- `WECHAT_APPID`：公众号 AppID
- `WECHAT_SECRET`：公众号 AppSecret
- `NEXT_PUBLIC_WECHAT_APPID`：前端使用的公众号 AppID（通常等于 `WECHAT_APPID`）
- `WECHAT_MCH_ID`：微信支付商户号
- `WECHAT_PAY_KEY`：API 密钥（V2）
- `WECHAT_PAY_NOTIFY_URL`：支付回调地址（必须是公网可访问 HTTPS）
- `PAYMENT_SELF_CHECK_NOTIFY_URL`：支付回调自检脚本目标地址（默认本地 `http://127.0.0.1:3000/api/payment/notify`）
- `JWT_SECRET`：JWT 密钥（至少 32 位）
- `GROK_API_KEY`：Grok API Key

## 微信配置要求

### 1) 微信登录（公众号 OAuth）

- 授权回调域名要与站点域名一致
- 回调地址为 `/login`（前端接收 `code` 后调用后端登录接口）
- 当前实现使用 `snsapi_userinfo`，可获取昵称和头像

### 2) 微信支付（JSAPI）

- 商户号与 API Key 已在环境变量配置
- 支付回调地址指向 `/api/payment/notify`
- 回调中已校验签名、`appid`、`mch_id`、支付金额和订单幂等

## API 概览

- 认证
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- 生成
- `POST /api/generate`
- 历史
- `GET /api/history`
- `GET /api/history/:id`
- `DELETE /api/history/:id`
- 支付
- `POST /api/payment/create`
- `GET /api/payment/status`
- `POST /api/payment/notify`

## 支付联调自检

```bash
npm run payment:self-check
```

详细步骤见：[支付回调联调自检清单](/D:/VIBECODING/xianyudraft/docs/payment-self-check.md)

GitHub Actions 已自动接入该检查（PR / Push 自动执行）：  
[`/.github/workflows/ci.yml`](/D:/VIBECODING/xianyudraft/.github/workflows/ci.yml)

## 本次交付完成项

- 真实微信登录链路（OAuth2 token + userinfo）
- 登录回调 `state` 校验
- JWT 安全加固（禁止弱密钥、区分 access/refresh token）
- 真实微信支付下单（移除 mock）
- 支付回调事务化 + 幂等 + 金额校验
- 权益发放与扣减事务化处理
- 生成接口按权限/积分强校验（不再绕过）
- 补齐环境变量模板和部署文档
- 补齐 `隐私政策` / `服务条款` 页面路由

## 上线前检查清单

- 已配置正式 `DATABASE_URL`
- 已配置正式 `JWT_SECRET`（>= 32 位随机字符串）
- 已配置公众号 OAuth 域名和支付参数
- 已配置公网 HTTPS 回调地址
- `npm run lint` 与 `npm run build` 均通过
- 在微信内实测：登录 -> 购买 -> 回调到账 -> 生成权限生效
