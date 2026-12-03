# 黑盒测试 01：成都—深圳无航班，日历仍显示可用票价

## 测试方法与设计依据

黑盒跨页面一致性测试。以界面支持的 Chengdu → Shenzhen、2026-07-22 为输入，串联“查看日期报价 → 搜索 → 核对查询条件与结果”。保持单程、经济舱、不携带儿童，不启用直飞或航空公司筛选。测试通过公开 UI 观察结果；末尾源码分析仅用于复现后的根因定位。

## 需求与业务逻辑依据

需求入口：[requirements.yaml](../../requirements/requirements.yaml)。

- REQ-2.3：首页出发日历显示每日票价。
- REQ-2.4：搜索保留路线和日期，显示匹配航班或无航班结果。
- REQ-2.8：结果页日期栏显示邻近日期最低票价。

日历说明为 `Fares shown are the lowest available for the day.`。在用户已选择路线和日期、没有附加筛选且未说明其他适用范围的情况下，“最低可用票价”应与该次查询的可用航班相对应。当前搜索没有匹配航班，却继续把 ¥320 展示为可用票价，构成报价与结果的业务逻辑矛盾。

这里不把成都—广州的 ¥320 示例套成成都—深圳必须存在的航班，也不要求系统新增航班。预期依据是查询条件、可用报价文案与空结果之间的一致性；未在独立参考系统执行，不将此推导表述成参考系统实测。

## 与已有测试及本组其他用例的区别

- [REQ-2.3](../baseline/REQ-2.3.spec.ts) 验证日历选取、过去日期及返程约束。
- [REQ-2.4](../baseline/REQ-2.4.spec.ts) 分别验证成都—广州的匹配结果和北海—Mars City 的空结果。
- [REQ-2.8](../baseline/REQ-2.8.spec.ts) 验证成都—广州邻近日期报价与结果更新。

这些 baseline 未组合验证“无库存路线仍被标注确定的可用票价”。本例与白盒 03 也不同：白盒 03 验证过去日期禁选，本例验证路线与报价的关联，使用的是未来日期，不是同一根因的输入变体。未据此声称代码覆盖率增加了多少。

## 前置条件与复现步骤

完整仓库、工具依赖与匹配 Chromium，环境见[团队 README](README.md)。使用未登录的新浏览器上下文和应用默认数据。业务时间为 2026-07-19 08:00 Asia/Shanghai，由脚本安装浏览器时钟；不修改系统日期、应用或数据。

1. 首页选择 One way；Cabin class 为 Economy，Traveling with children 不选。
2. Origin 填 `Chengdu`，Destination 填 `Shenzhen`。
3. 打开 Departure date，查看 `2026-07-22` 的报价，当前为 `¥320`。
4. 选择该日期，点击 Search flights。
5. 确认路线、日期、Economy 保留，Nonstop only 未选，Airline 为 All airlines。
6. 查看 Flight list 和 Date bar 中同一天的报价。

## 预期与实际

**预期：**在上述“当前查询的可用票价”展示语义下，若无匹配航班，首页日历和结果日期栏不应给出确定的可用报价。

**实际：**两处均显示 ¥320，Flight list 为 0 条并显示 `No flights found`，没有筛选导致库存被排除。

脚本以“空结果时两处没有金额报价”检验当前界面语义；若有匹配库存则不要求空结果。它没有实现对任意新设计的“历史价/其他路线参考价”说明的识别；若产品改变报价语义，需重新核对相应测试预期，不能据本例要求新增特定航班。

## 自动化脚本与运行命令

[black-box-01.spec.ts](black-box-01.spec.ts) 复用 baseline 的只读 helper。依赖为 Node.js 22.12+、完整 Python 3.8+（含 SQLite）、教师工具 npm 依赖及匹配 Chromium。

从仓库根目录，在已验证的本机环境运行；其他机器替换实际路径：

```powershell
$env:WHITEBOX_PYTHON = 'D:\DevTools\uv-python\cpython-3.12-windows-x86_64-none\python.exe'
$env:PLAYWRIGHT_BROWSERS_PATH = 'D:\DevTools\playwright-browsers'
node tools/whitebox-demo/cli.mjs run --app ctrip --source frontend/flights.js --source frontend/pages-core.js --source frontend/pages-flights.js --new-test test/team-19/black-box-01.spec.ts
```

工作台导入此文件为新增测试即可；使用工作台执行不改变其黑盒设计方法。当前缺陷导致报价一致性断言失败，CLI 返回 1。脚本不要求必须出现 ¥320 作为前置条件，避免将已知错误反写为正确结果。

## 证据

- [原始首页日历截图](assets/black-box-01-home-calendar.png)
- [原始搜索结果截图](assets/black-box-01-flight-results.png)
- [队友两轮 UI 观察记录](assets/black-box-original-observations.json)，对应 `T19-01`；这是现象记录，不作为正式断言评测日志。
- [合并审核工作台运行 1](assets/black-box-01-workbench-run1.txt)
- [合并审核工作台运行 2](assets/black-box-01-workbench-run2.txt)
- [当前脚本失败截图](assets/black-box-01-workbench.png)
- [六项测试与相关 baseline 验证摘要](assets/submission-validation.txt)

## 复现后的源码定位

`frontend/flights.js` 的 `CALENDAR_FARES` 仅按日期取价，7 月 22 日为 320；首页日历和结果日期栏都直接使用该表。相同文件的 `flightsFor` 则按路线及日期返回库存，成都—深圳返回空数组。报价缺少路线维度，解释了两类 UI 输出不一致；这与过去日期缺少 minDate 检查是不同缺陷。
