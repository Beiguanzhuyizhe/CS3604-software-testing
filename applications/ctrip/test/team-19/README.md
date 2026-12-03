# Ctrip — Team 19

## 团队成员

陈墨涵、陈彦洁

## 测试用例

本组提交以下 4 个白盒测试。01–03 通过浏览器验证基于源码分析选出的业务路径，04 通过后端单元测试验证时间边界。每份测试文档包含需求依据、设计方法、与已有测试的区别、复现步骤、预期与实际行为以及证据。

| 编号 | 测试文档 | 需求 ID | 自动化脚本 |
| --- | --- | --- | --- |
| 01 | [新创建并支付的机票订单未进入待报销列表](white-box-01.md) | REQ-3.8、REQ-3.9、REQ-8.3 | [white-box-01.spec.ts](white-box-01.spec.ts) |
| 02 | [筛选订单会恢复已经流逝的付款倒计时](white-box-02.md) | REQ-4.1、REQ-4.2、REQ-4.4 | [white-box-02.spec.ts](white-box-02.spec.ts) |
| 03 | [月度票价入口没有禁用过去的出发日期](white-box-03.md) | REQ-2.3、REQ-2.8 | [white-box-03.spec.ts](white-box-03.spec.ts) |
| 04 | [超过付款期限后直接付款仍成功](white-box-04.md) | REQ-3.8、REQ-3.9、REQ-4.1、REQ-4.4 | [工作台入口](white-box-04.spec.ts) / [Python 测试](white-box-04.py) |

01 验证新建订单在支付后能否进入待报销列表；02 验证筛选重绘是否保留已经流逝的时间；03 验证过去出发日期限制在首页与月度票价入口的一致性；04 验证支付操作自身是否拒绝过期订单。

## 运行环境

- 完整课程仓库。
- Node.js 22.12+。
- 完整 Python 3.8+，包含 SQLite。
- 白盒工具锁定的 npm 依赖及匹配的 Playwright Chromium。

环境准备见[白盒工具部署说明](../../../../tools/whitebox-demo/DEPLOYMENT.md)，操作方法见[工具 README](../../../../tools/whitebox-demo/README.md)。Ctrip 后端和 04 的 Python 测试仅使用 Python 标准库。

工具自动寻找 Python；解释器不在 PATH 时，在启动前将 `WHITEBOX_PYTHON` 设置为实际解释器绝对路径，并将 `TEAM19_PYTHON` 设置为同一路径供 04 的子进程使用。使用自定义浏览器缓存时，设置 `PLAYWRIGHT_BROWSERS_PATH`。各用例文档提供验证机器的具体命令，其他机器按实际安装路径调整。

## 运行方法

以下命令均在仓库根目录执行。启动工作台：

```powershell
node tools/whitebox-demo/cli.mjs serve
```

打开终端打印的 URL，选择 Ctrip，将 `test/team-19/white-box-01.spec.ts` 至 `white-box-04.spec.ts` 导入为“新增测试”。每个文件包含一个测试。根据用例选择下列源码并执行：

- 01、04：`backend/app.py`。
- 02：`frontend/pages-account.js`。
- 03：`frontend/pages-flights.js`。

也可用 CLI 执行全部四项：

```powershell
node tools/whitebox-demo/cli.mjs run --app ctrip --source backend/app.py --source frontend/pages-account.js --source frontend/pages-flights.js --new-test test/team-19/white-box-01.spec.ts --new-test test/team-19/white-box-02.spec.ts --new-test test/team-19/white-box-03.spec.ts --new-test test/team-19/white-box-04.spec.ts
```

工作台为评测创建隔离实例。各测试断言表达预期的正确行为；当前实现中相应缺陷会导致业务断言失败，CLI 返回 1。具体失败位置及证据见各用例文档。

04 也可独立执行，无需启动服务或浏览器；下例要求 `python` 对应完整 Python 3.8+：

```powershell
python -B applications/ctrip/test/team-19/white-box-04.py
```

## 证据与验证范围

截图及运行日志位于 `assets/`，由各用例文档链接。测试不修改应用源码、baseline 或持久化业务数据库。

02 验证的是付款倒计时的显示重置，不据此推断后端付款期限被延长。03 的预期依据是过去出发日期限制的业务一致性，具体推理见测试文档。

04 执行真实后端 dispatch 和独立内存数据库，仅控制 `now_real()`；工作台入口调用 Python 子进程，不是在浏览器等待订单到期。该子进程不被工作台服务端覆盖采集，执行证据以 unittest 日志为准。需要同时保留 TS 入口、Python 脚本与对应应用版本才能复现。
