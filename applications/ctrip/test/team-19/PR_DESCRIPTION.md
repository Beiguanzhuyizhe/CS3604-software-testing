# PR 文案草稿（队友合入后更新）

标题：`[Ctrip][Team 19] Add fault-revealing tests`  
base：`code-philia/CS3604-software-testing:main`  
head：`Beiguanzhuyizhe/CS3604-software-testing:team-19/ctrip-fault-revealing-tests`

下方正文描述当前四项；接收 05、06 后补充真实内容与数量，并补齐 README 成员名单。本文件不代表 PR 已创建。

---

## Summary

为 Ctrip / Team 19 增加四个候选 fault-revealing tests。团队成员和复现入口见[团队 README](https://github.com/Beiguanzhuyizhe/CS3604-software-testing/blob/team-19/ctrip-fault-revealing-tests/applications/ctrip/test/team-19/README.md)。

1. [01：新建支付订单未进入待报销列表](https://github.com/Beiguanzhuyizhe/CS3604-software-testing/blob/team-19/ctrip-fault-revealing-tests/applications/ctrip/test/team-19/white-box-01.md)：补充创建 → 支付 → 查询报销的完整路径，区别于已有 fixture 测试。
2. [02：筛选订单重置倒计时](https://github.com/Beiguanzhuyizhe/CS3604-software-testing/blob/team-19/ctrip-fault-revealing-tests/applications/ctrip/test/team-19/white-box-02.md)：筛选重绘后剩余时间显示增加，不主张后端期限被延长。
3. [03：月度票价过去日期未禁用](https://github.com/Beiguanzhuyizhe/CS3604-software-testing/blob/team-19/ctrip-fault-revealing-tests/applications/ctrip/test/team-19/white-box-03.md)：同一过去日期在首页禁用、月度入口启用，需求适用边界见文档。
4. [04：过期订单仍可直接付款](https://github.com/Beiguanzhuyizhe/CS3604-software-testing/blob/team-19/ctrip-fault-revealing-tests/applications/ctrip/test/team-19/white-box-04.md)：expires_at + 1 秒后不先查询订单而直接付款，实际变成 Paid。

## Validation and scope

各案例提供需求 ID、与 baseline 的区别、步骤/命令和证据。01–03 使用隔离实例的 Playwright UI 测试；04 执行真实后端 dispatch、内存数据库，仅控制 now_real，并提供工作台入口。04 仅提交一个 `Team 19: expired order must reject direct payment` 测试，两个通过对照不在提交清单。

独立参考系统实测未完成，预期主要依据仓库需求。03 尤其需确认 REQ-2.3 的限制是否适用于 REQ-2.8 月度入口。04 Python 子进程不计入工作台服务端覆盖，不用该覆盖图声称支付分支覆盖增量。

不修改应用源码、baseline 或其他团队文件，不提交依赖、构建产物、运行时数据库或临时探测文件。

## Before final submission

- [ ] README 列出全部真实成员。
- [ ] 接收并复现队友两项，更新列表和实际数量。
- [ ] 检查需求与参考依据、重复性，尤其是 03。
- [ ] 最终 diff 仅含团队材料，证据链接可用。
