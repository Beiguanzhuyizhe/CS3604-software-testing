# 筛选订单会恢复已经流逝的付款倒计时

## 测试方法与设计依据

白盒状态序列测试：先让订单倒计时经过 10 秒，再切换列表筛选。
`frontend/pages-account.js:814` 每次用缓存的 `order.remaining_seconds` 初始化计时器；第 818 行在每次 `renderList()` 时重新设置 `started = Date.now()`；第 842 行切换筛选时再次调用 `renderList()`。缓存的初始秒数不变，而计时起点被重置，导致已经经过的时间丢失。

## 需求依据

REQ-4.1：订单列表中的待支付订单具有剩余时间，公开倒计时依据流逝时间计算。
REQ-4.2：按生命周期筛选订单。
REQ-4.4：公开 Time remaining 采用 MM:SS 或 HH:MM:SS；允许推进浏览器时间观察倒计时，而服务端日期保持固定。
不要求具体的初始付款期限，仅检查筛选不应恢复已经过去的秒数。

## 与已有测试的区别

REQ-4.2 baseline 仅检查筛选后的订单集合；REQ-4.4 在详情页等待后检查倒计时减少。新增测试检查“列表计时已经减少 → 本地筛选重绘 → 同一订单倒计时”的组合路径，未修改订单或后端时间。

## 前置条件与复现步骤

使用白盒工具隔离的 Ctrip 实例，业务时间为 2026-07-19。

1. 登录 `ctrip_order_read@example.com / Travel1234`，勾选 Agree to terms。
2. 打开 My account → Orders，找到 `CTRIP20260721001`。
3. 记录 Time remaining，等待 10 秒；自动脚本使用 `page.clock.fastForward(10000)`。
4. 确认剩余秒数已下降，截图。
5. 点击 Pending payment，再观察同一订单的倒计时。

预期：筛选不修改订单期限，剩余秒数不应大于切换前。
实际：第一次运行 `86399 → 86389 → 86399`，切换筛选恢复了 10 秒。具体初始值可能不同。

## 脚本、运行与证据

脚本：[white-box-02.spec.ts](white-box-02.spec.ts)。依赖与安装遵循工具 DEPLOYMENT.md：Node 22.12+、含 SQLite 的 Python 3.8+、工具 lockfile 依赖及匹配 Chromium。

在仓库根目录 PowerShell 执行：

```powershell
$env:WHITEBOX_PYTHON = 'D:\DevTools\uv-python\cpython-3.12-windows-x86_64-none\python.exe'
$env:PLAYWRIGHT_BROWSERS_PATH = 'D:\DevTools\playwright-browsers'
node tools/whitebox-demo/cli.mjs run --app ctrip --source frontend/pages-account.js --new-test test/team-19/white-box-02.spec.ts
```

可在工作台把本脚本导入为新增测试，采集 `frontend/pages-account.js`。当前实现的预期结果为业务断言失败、覆盖正常采集。也可人工等待 10 秒验证，无需修改系统时间。

- [筛选前](assets/white-box-02-before.png)
- [筛选后](assets/white-box-02-after.png)
- [运行记录](assets/white-box-02-results.txt)

预期来源是仓库需求与时间单调性，未在独立参考系统实测。不修改应用源码、基线或原数据库。
