# 黑盒测试 02：点击重庆链接后打开北京首都机场详情

## 测试方法与设计依据

黑盒导航一致性测试。选择机场目录中名称为 `Chongqing` 的链接，核对打开后的业务对象身份。测试不预设重庆机场的英文全名、跑道数、交通、电话或路由拼写；只验证重庆入口不应被当成北京首都机场入口。

## 需求与业务逻辑依据

需求入口：[requirements.yaml](../../requirements/requirements.yaml)。

- REQ-9.2：Domestic airports 的 C 索引展示 Chengdu、Chongqing、Changchun 链接。
- REQ-9.3：描述被识别的机场详情，其中北京首都机场有明确的概况、交通和电话内容。

链接名称应与导航对象一致。既然目录将该入口标为 Chongqing，打开完整的北京机场详情就会把不同城市的业务对象混淆。即使未提供重庆详情，也不应把北京详情冒充为重庆入口的结果。这是已有目录与导航功能的逻辑一致性要求，不是新增重庆具体机场资料的要求。

不把 REQ-9.3 的北京示例扩展成重庆必须具有相同详情，也不以固定北京天气快照作为错误证据。预期来自入口名称和目的地的对应关系，未在独立参考系统执行。

## 与已有测试及本组其他用例的区别

- [REQ-9.2](../baseline/REQ-9.2.spec.ts) 只检查 C 索引下三个链接可见，没有点击 Chongqing。
- [REQ-9.3](../baseline/REQ-9.3.spec.ts) 从 Beijing Capital Airport 入口验证北京详情。
- [REQ-9.4](../baseline/REQ-9.4.spec.ts) 检查目录入口和标签，不核对重庆链接目的地。

本例增加“从已列出的非北京链接进入 → 核对目的地身份”的操作路径，与本组报价、日期、订单、报销和付款用例均不同。未测量代码覆盖率增量。

## 前置条件与复现步骤

完整仓库、工具依赖与匹配 Chromium，环境见[团队 README](README.md)。使用未登录的新浏览器上下文及默认机场目录，无需账号。业务时间固定为 2026-07-19 08:00 Asia/Shanghai，不使用实时天气判断结果。

1. 首页依次打开 Flights → More services → Airport guide。
2. 在 Domestic airports 区域点击字母 C。
3. 确认 Chongqing 链接可见，点击名称恰为 `Chongqing` 的链接。
4. 等待离开 Airport guide，核对落地页标题、面包屑、城市及 Airport overview。
5. 记录所点击链接和落地路由。

## 预期与实际

**预期：**重庆链接不应打开并标识为北京首都机场。测试不要求特定重庆机场全名；没有详情时可明确提示未提供。

**实际：**点击 Chongqing，其 href 为 `#/airports/beijing`；落地页标题和面包屑为 `Beijing Capital Airport`，副标题为 `Beijing · Airport information`，概况显示北京、3 runways 和 China's first national gateway。

错误是整个详情对象变成北京，而非天气侧栏用了北京天气。

## 自动化脚本与运行命令

[black-box-02.spec.ts](black-box-02.spec.ts) 复用 baseline 的只读 helper。依赖为 Node.js 22.12+、完整 Python 3.8+（含 SQLite）、教师工具 npm 依赖及匹配 Chromium。

从仓库根目录，在已验证的本机环境运行；其他机器替换实际路径：

```powershell
$env:WHITEBOX_PYTHON = 'D:\DevTools\uv-python\cpython-3.12-windows-x86_64-none\python.exe'
$env:PLAYWRIGHT_BROWSERS_PATH = 'D:\DevTools\playwright-browsers'
node tools/whitebox-demo/cli.mjs run --app ctrip --source frontend/pages-services.js --new-test test/team-19/black-box-02.spec.ts
```

工作台将文件导入为新增测试。脚本先等待导航离开目录，再断言标题及概况不应标识为北京首都机场，避免在原页面检查造成假通过。当前实现于业务对象身份断言失败，CLI 返回 1；未断言特定重庆路由、跑道或电话。

## 证据

- [原始机场目录截图](assets/black-box-02-airport-directory.png)
- [原始落地页截图](assets/black-box-02-airport-details.png)
- [队友两轮 UI 观察记录](assets/black-box-original-observations.json)，对应 `T19-02`；这是现象记录，不作为正式断言评测日志。
- [合并审核工作台运行 1](assets/black-box-02-workbench-run1.txt)
- [合并审核工作台运行 2](assets/black-box-02-workbench-run2.txt)
- [当前脚本失败截图](assets/black-box-02-workbench.png)
- [六项测试与相关 baseline 验证摘要](assets/submission-validation.txt)

## 复现后的源码定位

`frontend/pages-services.js` 的 `DOMESTIC_CITIES.C` 把 Chongqing 显式映射为 `beijing`；`renderDirectory` 用该 ID 生成链接，详情页据此读取北京对象。当前错误在目录 ID 映射，不是未找到重庆数据后才触发的回退。本例只报告实际测试的重庆路径，不将其他城市变体拆分计数。
