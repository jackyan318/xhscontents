# 支付回调联调自检清单

本清单用于验证 `POST /api/payment/notify` 的关键安全与业务逻辑：

- 回调验签
- 金额校验（`total_fee`）
- 幂等（重复回调不重复发放权益）
- 商户信息校验（`appid` / `mch_id`）

## 1. 准备条件

1. 确认数据库可连接（`DATABASE_URL` 正确）。
2. 确认以下环境变量已配置：
   - `WECHAT_APPID`
   - `WECHAT_MCH_ID`
   - `WECHAT_PAY_KEY`
3. 启动本地服务（默认回调目标地址）：

```bash
npm run dev
```

## 2. 运行自检脚本

默认请求地址：`http://127.0.0.1:3000/api/payment/notify`

```bash
npm run payment:self-check
```

如果你要联调其他环境，可覆盖地址：

```bash
PAYMENT_SELF_CHECK_NOTIFY_URL="https://your-domain.com/api/payment/notify" npm run payment:self-check
```

Windows PowerShell：

```powershell
$env:PAYMENT_SELF_CHECK_NOTIFY_URL="https://your-domain.com/api/payment/notify"
npm run payment:self-check
```

## 3. 脚本会自动校验的用例

1. `验签+金额一致`: 正常回调应成功，订单状态应变为 `paid`，积分应发放。
2. `幂等重放`: 同订单重复回调，积分不应重复发放。
3. `金额校验`: `total_fee` 不匹配应返回 `FAIL`，订单保持 `pending`。
4. `验签失败`: 错误签名应返回 `FAIL`，订单保持 `pending`。
5. `商户校验`: `appid/mch_id` 不匹配应返回 `FAIL`，订单保持 `pending`。

## 4. 期望输出

脚本结束后会打印每项 `PASS/FAIL`，例如：

```text
PASS - 验签+金额一致: 回调成功并发放权益
PASS - 幂等重放: 同订单重复回调不重复发放
...
支付回调自检通过: 5/5 项全部通过
```

如果存在失败，命令会以非 0 状态退出，CI/CD 可直接拦截。

## 5. 失败排查建议

1. 回调地址不可访问：先确认 `npm run dev` 是否启动，端口是否正确。
2. 签名相关失败：核对 `WECHAT_PAY_KEY` 与应用环境是否一致。
3. 商户信息失败：核对 `WECHAT_APPID`、`WECHAT_MCH_ID`。
4. 金额失败：核对订单金额单位是否为分（`total_fee`）以及业务金额映射。
5. 数据库失败：确认 Prisma 连接、迁移状态和表结构一致。

## 6. 数据安全说明

脚本会创建临时测试用户与订单，并在结束时自动清理，不污染正式业务数据。

## 7. CI 自动化

仓库已接入 GitHub Actions 工作流：PR / Push 会自动执行以下步骤：

1. 启动 PostgreSQL service
2. `npm ci`
3. `prisma db push`
4. `npm run lint`
5. `npm run build`
6. 启动 Next 服务并运行 `npm run payment:self-check`

工作流文件位置：[`/.github/workflows/ci.yml`](/D:/VIBECODING/xianyudraft/.github/workflows/ci.yml)
