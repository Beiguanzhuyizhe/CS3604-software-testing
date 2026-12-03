# Ctrip — Team 19

## 团队与提交状态

- 组长网站用户名：DropNannnn（课程分组表）。
- 完整组员名单：尚未提供，最终提交前由团队补齐；不以 GitHub 账号推断成员姓名。
- 当前整理：4 个候选缺陷用例，每个 spec 文件只有 1 个提交用例。
- 队友的 2 个用例尚未接收和审核，预留编号 05、06，不计入当前完成数量。
- 团队分支：`team-19/ctrip-fault-revealing-tests`。
- [队友合并说明](TEAM_HANDOFF.md) · [最终 PR 文案草稿](PR_DESCRIPTION.md) · [提交文件白名单](SUBMISSION_FILES.txt)。

## 测试索引

| 编号 | 问题与完整说明 | 自动化入口 | 验证范围 |
| --- | --- | --- | --- |
| 01 | [新建订单支付成功后未进入待报销列表](white-box-01.md) | [Playwright](white-box-01.spec.ts) | UI 创建、支付、刷新查询；两次隔离复现 |
| 02 | [切换订单筛选恢复已流逝的付款倒计时](white-box-02.md) | [Playwright](white-box-02.spec.ts) | 前端显示状态重置，不声称后端期限延长 |
| 03 | [月度票价允许选择过去日期](white-box-03.md) | [Playwright](white-box-03.spec.ts) | 现象已复现；跨入口需求推导，参考行为待确认 |
| 04 | [过期订单未经中间查询仍可直接付款](white-box-04.md) | [工作台入口](white-box-04.spec.ts) / [Python](white-box-04.py) | 真实后端 dispatch、内存数据库，仅控制时钟 |

这些案例采用阅读实现后选择路径或边界的白盒设计方法。01–03 通过 UI 验证，04 直接验证后端。业务断言失败是当前缺陷的预期表现；环境错误、超时或覆盖不足不能自动算有效缺陷。独立参考系统验证情况见各文档，不把需求推导写成参考系统实测。

04 仅提交 `Team 19: expired order must reject direct payment`。两个通过的 `deadline control` 对照已从当前脚本移除，不作为额外异常或计分用例。

## 复用现有环境并运行

从仓库根目录执行。当前机器已有工具依赖、D 盘 Python 和 Chromium，无需重新下载：

```powershell
Set-Location 'D:\College\CS3604 Software Engineering\Fault_Revealing_Project\CS3604-software-testing'
$env:WHITEBOX_PYTHON = 'D:\DevTools\uv-python\cpython-3.12-windows-x86_64-none\python.exe'
$env:TEAM19_PYTHON = $env:WHITEBOX_PYTHON
$env:PLAYWRIGHT_BROWSERS_PATH = 'D:\DevTools\playwright-browsers'
node tools/whitebox-demo/cli.mjs serve
```

其他机器替换或移除不适用的环境路径，按[教师部署说明](../../../../tools/whitebox-demo/DEPLOYMENT.md)准备 Node.js 22.12+、完整 Python 3.8+（SQLite）、工具 lockfile 依赖及匹配 Chromium。Ctrip 后端和 04 的 Python 脚本无第三方 Python 包依赖。

打开终端实际打印的 URL，选择 Ctrip；不要固定使用曾报 EACCES 的 4100 端口。“导入测试”只选 `white-box-01.spec.ts` 至 `white-box-04.spec.ts`，分组为“新增测试”，应共出现 4 项。需要覆盖对比时，另从 baseline 导入并执行相关“已有测试”。

若列表仍保留旧的 04 三项，先移除旧项再重新导入；重复导入不会自动删除旧标题。旧历史报告无需删除。

在上述环境变量已设置的终端，可执行四项：

```powershell
node tools/whitebox-demo/cli.mjs run --app ctrip --source backend/app.py --source frontend/pages-account.js --source frontend/pages-flights.js --new-test test/team-19/white-box-01.spec.ts --new-test test/team-19/white-box-02.spec.ts --new-test test/team-19/white-box-03.spec.ts --new-test test/team-19/white-box-04.spec.ts
```

逐项命令、测试数据和证据见各文档。当前缺陷存在时 CLI 可返回 1，必须确认具体业务断言；没有同批已有测试时不宣称新增覆盖比例。

04 的 Python 子进程不在工作台服务端覆盖采集范围内，执行证据是 unittest 日志；其有头执行只显示初始化首页。入口从当前完整仓库定位 Python 与应用代码，不能仅凭历史 HTML 报告重跑。

## 文件范围和待完成事项

[SUBMISSION_FILES.txt](SUBMISSION_FILES.txt) 中路径相对于仓库根目录，供精确暂存。以下本地探索材料不提交：

- `__probe.spec.ts`：保留原样，不导入、不暂存。
- `assets/white-box-04-run1.txt`、`assets/white-box-04-run2.txt`：包含通过对照的历史日志，保留原样；当前证据见 04 文档。
- `.whitebox-demo/`、数据库、依赖和构建产物。

最终提交前：

- [ ] 补齐所有真实组员。
- [ ] 接收并审核队友 05、06 的需求依据、独立性和稳定复现。
- [ ] 确认 03 的参考系统依据，其余案例也如实补充可取得的参考行为证据。
- [ ] 更新索引、白名单及 PR 文案的实际数量和链接。
- [ ] 检查 diff，仅向老师提交一份团队 PR。

## 课程提交格式

依据[仓库 README](../../../../README.md)、[中文要求](../../../../README_cn.md)及[工具 README](../../../../tools/whitebox-demo/README.md)。

标题：`[Ctrip][Team 19] Add fault-revealing tests`。

最终 PR base：`code-philia/CS3604-software-testing:main`；head：`Beiguanzhuyizhe/CS3604-software-testing:team-19/ctrip-fault-revealing-tests`。队友协作 PR 先合入团队 fork 的团队分支。

截止时间：2026 年 12 月 3 日 24:00，北京时间（即 12 月 4 日 00:00）。每个认可的有效测试 0.5 分，每组最多 3 分；不能仅凭六项失败就认定全部有效。
