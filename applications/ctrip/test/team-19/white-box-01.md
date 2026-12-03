# 新创建并支付的机票订单未进入待报销列表

## 测试方法与设计依据

白盒路径测试，结合页面端到端验证。沿 `orders.create → orders.pay → vouchers.list` 路径检查新增业务记录能否被后续服务读取，所有订单创建和支付操作均由真实 UI 完成，不修改数据库或应用源码。

源码依据（本次检查的版本）：

- `backend/app.py:509`：`orders.create` 的 INSERT 未填写 `voucher_status`，该列默认为 SQL NULL。
- `backend/app.py:536`：`orders.pay` 更新支付状态和支付日期，但未初始化报销状态。
- `backend/app.py:640`：`vouchers.list` 遇到 `voucher_status is None` 直接 `continue`，新支付订单在检查支付日期之前就被丢弃。
- `backend/app.py:225`：已有待报销 fixture 则显式使用字符串 `"None"`，与 SQL NULL 不同，因而不会被同一条件跳过。

## 需求依据

- REQ-3.8：提交预订并创建待支付订单。
- REQ-3.9：使用模拟 Alipay 支付成功。
- REQ-8.3：Pending 显示已支付、符合条件且尚未申请的订单；其示例包含 7 月 19 日支付、7 月 21 日出行的订单。因此不以已完成出行为进入 Pending 的前提。

预期依据为仓库提供的需求契约及对应 fixture；尚未对独立参考系统执行本测试，不将这一依据冒充独立参考系统实测结果。

## 与已有测试的区别

`baseline/REQ-3.9.spec.ts` 在支付成功后只检查成功状态和航班号。`baseline/REQ-8.3.spec.ts` 使用预置的 voucher_pending、voucher_history、voucher_read 账号与订单，未创建新订单。新增测试把登录、创建订单、支付、刷新后查看报销列表串联起来，覆盖真实创建数据与 fixture 初始化方式不同的路径，而非重复更换输入字符串。

## 前置条件与复现步骤

使用完整仓库、Node.js 22.12+、Python 3.8+（含 SQLite），以及白盒工具锁定的 Playwright 和匹配 Chromium。工作台自动创建独立数据实例，无需启动原应用或手动初始化数据库。

1. 业务时间为需求规定的 2026-07-19 08:00 Asia/Shanghai。
2. 登录 `ctrip_user@example.com`，密码 `Travel1234`，勾选 Agree to terms。
3. 搜索 Chengdu → Guangzhou，出发日期 2026-07-21。
4. 在 JD5162 点击 Show fares，再在 Economy fare 点击 Book。
5. 不勾选常用旅客；填写 Full name 为 Wang Wu，ID number 为 `110101199001011237`（baseline fixture 的 `IDS[0]`），Contact mobile 为 `13800000014`。
6. 勾选 Agree to booking terms，点击 Submit order。
7. 选择 Alipay，点击 Pay now，确认 Payment successful，记录当前订单号。
8. 打开 More services → Reimbursement vouchers，选择 Pending。
9. 刷新页面，检查 Pending vouchers 是否存在第 7 步订单。

## 预期行为与实际行为

预期：刚支付、尚未申请凭证的当前账号订单应出现在 Pending vouchers。

实际：支付成功，但 Pending vouchers 显示 `No vouchers available`，刷新仍不出现。两个全新隔离实例连续复现，分别生成 `CTRIP20260719862` 和 `CTRIP20260719825`。订单号由应用随机生成，脚本动态获取，未硬编码。

第二批还执行了已有的 REQ-3.9 支付测试：已有测试通过，新增测试在最后的“订单应出现在 Pending vouchers”断言失败。两次新增测试均正常采集覆盖，不属于浏览器缺失或启动错误。

## 自动化脚本与运行命令

脚本：[white-box-01.spec.ts](white-box-01.spec.ts)。复用只读的 baseline helpers，所有新增文件均位于 team-19。

从仓库根目录，在当前机器的 PowerShell 执行：

```powershell
$env:WHITEBOX_PYTHON = 'D:\DevTools\uv-python\cpython-3.12-windows-x86_64-none\python.exe'
$env:PLAYWRIGHT_BROWSERS_PATH = 'D:\DevTools\playwright-browsers'
node tools/whitebox-demo/cli.mjs run --app ctrip --source backend/app.py --test test/baseline/REQ-3.9.spec.ts --new-test test/team-19/white-box-01.spec.ts
```

其他机器需替换解释器和浏览器缓存路径。依赖未安装时按工具 DEPLOYMENT.md 准备；本脚本不自动下载依赖。当前缺陷存在时预期命令退出码为 1，状态为 `completed-with-failures`。测试断言表达正确需求，不应为了使其通过而反转断言。

在工作台中选择 Ctrip → 导入测试 → `team-19/white-box-01.spec.ts` → 新增测试 → 勾选 `backend/app.py` → 评测或有头评测。

## 证据

- [支付成功截图](assets/white-box-01-payment-success.png)
- [刷新后待报销列表截图](assets/white-box-01-pending-vouchers.png)
- [两次运行摘要与断言](assets/white-box-01-results.txt)

完整本地产物保留在 `.whitebox-demo/runs/`，不提交数据库、依赖或整个运行目录：

- `2026-12-03T12-12-33-064Z-0e6e6b13`
- `2026-12-03T12-13-32-094Z-f53c3854`

各目录的 `report/index.html` 可离线查看。覆盖对比只代表本批选中的已有测试，不能据此声称相对所有 baseline 的覆盖增量。
