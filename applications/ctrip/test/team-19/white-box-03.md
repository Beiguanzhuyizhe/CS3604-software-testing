# 月度票价入口没有禁用过去的出发日期

## 测试方法与设计依据

白盒入口一致性测试。普通出发日期选择器在 `frontend/pages-flights.js:73` 传入 `minDate: '2026-07-19'`；但同文件 `openMonthlyFares`（117 行开始）从 7 月 18 日生成按钮（126 行），没有最早日期检查或 disabled 属性，并在点击事件中直接导航到选定日期（134 行开始）。

## 需求依据及边界

REQ-2.3 明确规定业务时间为 7 月 19 日，7 月 18 日出发日期因已经过去而禁用。REQ-2.8 定义结果页 More dates → Monthly fares 这一日期选择入口。

本测试将 REQ-2.3 的过去出发日期限制应用于 REQ-2.8 的另一入口，检查同一业务日期限制是否一致。这是跨需求组合推导；REQ-2.8 没有单独重复过去日期禁用的表述，且尚未在独立参考系统验证月度入口。因此虽然实现现象已复现，最终是否计作有效测试仍应按课程参考系统的该入口行为确认，不声称必然得分。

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
