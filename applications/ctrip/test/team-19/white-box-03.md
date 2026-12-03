# 月度票价入口没有禁用过去的出发日期

## 测试方法与设计依据

白盒入口一致性测试。普通出发日期选择器在 `frontend/pages-flights.js:73` 传入 `minDate: '2026-07-19'`；但同文件 `openMonthlyFares`（117 行开始）从 7 月 18 日生成按钮（126 行），没有最早日期检查或 disabled 属性，并在点击事件中直接导航到选定日期（134 行开始）。

## 需求与业务逻辑依据

REQ-2.3 明确规定业务时间为 7 月 19 日，7 月 18 日出发日期因已经过去而禁用。REQ-2.8 定义结果页 More dates → Monthly fares 这一日期选择入口。

判定依据是同一出发日期限制在不同选择入口应保持一致：业务日期固定为 2026-07-19，2026-07-18 已经过期；首页已按 REQ-2.3 禁止选择它。More dates → Monthly fares 仍用于选择同一航班搜索的出发日期，切换入口不会改变日期是否已经过去。因此该入口也应禁止选择 2026-07-18，否则用户可以绕过首页限制。

REQ-2.8 没有逐字重复禁用规则；这里依据的是 REQ-2.3 与 REQ-2.8 的业务逻辑一致性，不是添加新的功能要求。测试观察的是同一日期在两个入口的禁用状态差异，不据此声称已完成过去航班的预订或支付。该预期为需求与业务逻辑推导，非独立参考系统实测结论。

## 与已有测试的区别

REQ-2.3 baseline 仅在首页日历检查过去日期；REQ-2.8 baseline 检查月度票价弹窗中的未来日期和价格，没有检查过去日期。新增测试先确认首页的限制生效，再进入另一个日期入口检查同一天。

## 前置条件与复现步骤

白盒隔离实例；未登录；业务时间为 2026-07-19 08:00 Asia/Shanghai。

1. 首页点击 Departure date，确认 `2026-07-18` 禁用。
2. 选择 `2026-07-21`，搜索 Chengdu → Guangzhou。
3. 结果页点击 More dates。
4. 在 Monthly fares 弹窗检查 `2026-07-18` 按钮。

预期：过去出发日期限制在此入口也应保持，该按钮禁用。
实际：同一天在首页禁用，在月度票价弹窗却处于 enabled 状态。

## 自动化脚本与证据

[white-box-03.spec.ts](white-box-03.spec.ts)；Node 22.12+、Python 3.8+ 含 SQLite、工具依赖及匹配 Chromium。依赖准备见工具 DEPLOYMENT.md。

从仓库根目录 PowerShell 执行：

```powershell
$env:WHITEBOX_PYTHON = 'D:\DevTools\uv-python\cpython-3.12-windows-x86_64-none\python.exe'
$env:PLAYWRIGHT_BROWSERS_PATH = 'D:\DevTools\playwright-browsers'
node tools/whitebox-demo/cli.mjs run --app ctrip --source frontend/pages-flights.js --new-test test/team-19/white-box-03.spec.ts
```

在工作台导入为新增测试并选择上述源码文件即可。断言失败为观察到的行为差异，非环境启动失败。

- [月度票价截图](assets/white-box-03-after.png)
- [运行记录](assets/white-box-03-results.txt)

没有修改源码、基线、业务数据库或模拟接口返回值。
