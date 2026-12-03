# 超过付款期限后，直接付款仍成功；先查看订单则会被拒绝

## 测试方法与设计依据

白盒时间边界与调用顺序测试。执行真实 `backend/app.py` 的 `dispatch` 和内存 SQLite 数据库，仅用 Python 标准库 `unittest.mock` 控制 `now_real()`。不替换支付逻辑、接口结果或数据库记录，不修改应用源码。

源码：`expire_pending_orders`（291 行）负责按 `expires_at` 关闭过期订单；`orders.list`（493 行）、`orders.get`（501 行）调用它。但 `orders.pay`（536 行）仅检查数据库里仍保存的 `Pending payment` 状态，未检查期限或调用过期处理。因此是否允许支付取决于过期后有没有先读过订单。

## 需求依据

REQ-3.8：付款页有剩余时间及 `Unpaid orders are cancelled when the timer expires` 提示。
REQ-3.9：正常待支付订单可模拟支付。
REQ-4.1/4.4：存在付款期限，但未规定精确时长。因此测试读取每次新建订单真实的 `expires_at`，移动到其后一秒，不把 30 分钟硬编码为需求。

预期来自需求中付款到期取消的含义及实际关闭逻辑；尚未在独立参考系统执行。不能仅推进浏览器时钟验证后端到期，故本案例采用后端可控时钟。

## 与已有测试的区别

REQ-3.9 baseline 在创建后立即付款；REQ-4.4 只观察前端倒计时减少。新增测试覆盖到期之后、不先读订单而直接付款的路径。它与 white-box-02 的前端显示重置具有不同代码位置和根因。

## 前置条件与复现步骤

完整 Python 3.8+，内置 sqlite3 与 unittest 即可；无需 npm、浏览器或启动服务。

1. 在新的内存数据库通过 `orders.create` 创建正常访客 JD5162 订单：7 月 21 日 Chengdu → Guangzhou，票价 460、税费 70，旅客 Wang Wu，联系手机 13800000014。
2. 读取返回的真实截止时间 `expires_at`。
3. 将被测模块 `now_real()` 的返回值设为截止时间之后 1 秒。
4. 不调用 `orders.get/list`，直接调用 `orders.pay`。

预期：支付被拒绝，不能把过期订单变成 Paid；不要求固定错误文案。
实际：返回 `Payment successful`，状态变成 Paid。

提交脚本仅包含上述一个揭露缺陷的测试。探索时使用的两个通过对照已从 Python 测试与工作台入口中移除，不计作提交用例。每次执行使用新的内存数据库，排除遗留数据干扰。

## 运行命令和证据

脚本：[white-box-04.py](white-box-04.py)。从仓库根目录执行：

```powershell
& 'D:\DevTools\uv-python\cpython-3.12-windows-x86_64-none\python.exe' -B applications/ctrip/test/team-19/white-box-04.py
```

其他机器替换 Python 路径。当前提交版本应执行 1 项测试，在缺陷存在时产生 1 个业务断言失败，退出码 1。本脚本为后端单元测试，不冒充页面端到端验证。

### 在工作台导入

导入 [white-box-04.spec.ts](white-box-04.spec.ts)，只应看到一个固定标题用例：`Team 19: expired order must reject direct payment`。分组选择“新增测试”，勾选这一项评测。预期业务断言失败；错误详情和日志包含 Python 的具体断言及截止时间。若工作台还保留旧列表，先移除旧的 04 用例（含两个 `deadline control`），再重新导入；历史运行仍保留原来的三个标题，不代表当前提交内容。

入口会打开首页以初始化工作台浏览器夹具，再调用同目录 Python 脚本；不会在网页实际等待 30 分钟。有头评测只会看到首页。该子进程的执行不在教师工具的服务端覆盖采集范围内，所以不能用工作台覆盖图证明本案例支付分支的执行或覆盖增量，应以附带的 unittest 输出为证据。

两个文件需一并保留。入口会探测 PATH 中的 Python 或 Windows 的 `py -3`。当前机器请在启动工作台前设置下面两个解释器变量；其他机器替换为实际路径。该配置不下载依赖。工具工作进程不会传递自定义的 `WHITEBOX_*` 变量，所以 Python 子进程另读 `TEAM19_PYTHON`。

入口从当前完整仓库定位 Python 脚本及应用模块，子进程执行的代码不属于工作台覆盖快照；复现时必须同时保留本次提交的 TS、Python 和对应应用版本，不能只拿工作台 HTML 报告重跑。

也可从仓库根目录执行：

```powershell
$env:WHITEBOX_PYTHON = 'D:\DevTools\uv-python\cpython-3.12-windows-x86_64-none\python.exe'
$env:TEAM19_PYTHON = $env:WHITEBOX_PYTHON
$env:PLAYWRIGHT_BROWSERS_PATH = 'D:\DevTools\playwright-browsers'
node tools/whitebox-demo/cli.mjs run --app ctrip --source backend/app.py --new-test test/team-19/white-box-04.spec.ts
```

- [当前单用例 Python 完整输出](assets/white-box-04-single-case.txt)
- [当前单用例工作台运行输出](assets/white-box-04-workbench.txt)

本地旧文件 `white-box-04-run1.txt`、`white-box-04-run2.txt` 记录的是探索阶段三个测试的历史结果，保持原样，不列入本次提交清单。

实际输出：`expires_at=1800001800.0`，`now=1800001801.0`，`payment_status='Paid'`。
