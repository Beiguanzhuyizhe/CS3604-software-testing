# Team 19 团队合并说明

## 协作路线

```text
队友自己的 fork / team-19/ctrip-teammate-tests
    ↓ 协作 PR
Beiguanzhuyizhe / team-19/ctrip-fault-revealing-tests
    ↓ 合并、复现、补齐名单和索引，再发一份最终 PR
code-philia / main
```

所有材料放在 `applications/ctrip/test/team-19/`。01–04 已占用；队友用 05、06。不要新建 team19 目录或覆盖现有四项。

本地准备不等于已推送。队友从 GitHub 获取完整四份材料之前，负责人需完成第 1 步。本文命令是待执行步骤，不代表已 commit、push 或创建 PR。

## 1. 负责人先发布协作基础

在仓库根目录检查：

```powershell
git branch --show-current
git remote -v
git status --short
git diff --cached --name-only
```

应处于 `team-19/ctrip-fault-revealing-tests`，origin 为 `Beiguanzhuyizhe/CS3604-software-testing`。若暂存区有无关工作，先辨明归属，不一并提交。

用白名单暂存四份用例、证据和团队说明：

```powershell
$files = Get-Content applications/ctrip/test/team-19/SUBMISSION_FILES.txt
git add -- $files
git diff --cached --stat
git diff --cached --name-only
git diff --cached --check
```

确认暂存列表只在 team-19，且没有临时探测、旧对照日志、源码、baseline、数据库或依赖，再执行：

```powershell
git commit -m "test: prepare four Ctrip team 19 fault-revealing cases"
git push origin team-19/ctrip-fault-revealing-tests
```

这只是发布到团队 fork，不是向老师发 PR。

## 2. 队友基于团队分支添加两份材料

队友先保存已有工作：提交到自己的工作分支或备份两份材料。不要在有未保存修改时强行切分支，不用 reset --hard。

队友应有自己的 fork，其本地 origin 指向自己的 fork。在自己的 clone 中，确认没有同名 team19 remote 后执行：

```powershell
git remote add team19 https://github.com/Beiguanzhuyizhe/CS3604-software-testing.git
git fetch team19
git switch -c team-19/ctrip-teammate-tests team19/team-19/ctrip-fault-revealing-tests
```

已有同名 remote 时用 `git remote -v` 核对，相同则跳过 add；已有贡献分支则继续使用，不重复创建。

把保存的两份成果按 05、06 加入同一目录。白盒案例建议使用：

```text
applications/ctrip/test/team-19/
├── white-box-05.md
├── white-box-05.spec.ts       # 自动化可选
├── white-box-06.md
├── white-box-06.spec.ts       # 自动化可选
└── assets/                   # 证据文件以 white-box-05/06- 开头
```

黑盒方法则如实写为 black-box-05/06；没有自动化时不要创建空脚本，需有足够准确的人工步骤和证据。

每份 Markdown 写清：

- 测试方法、输入选择依据；白盒注明源文件与分支/路径。
- 需求 ID，与 baseline 及现有四项的区别。
- 环境、账号、输入、前置条件和准确步骤。
- 预期、实际、参考预期的依据。
- 截图/日志/脚本，依赖与运行命令。

自动化使用固定且唯一的 test 标题、`page.goto('/')` 或 baseURL，不写死端口。只提交稳定揭露缺陷的案例，不把正常通过的对照凑数。不要修改应用、baseline 或其他团队文件。

用 `git add -- <明确文件路径...>` 暂存这两份材料和证据，检查 diff、commit 后执行：

```powershell
git push -u origin team-19/ctrip-teammate-tests
```

GitHub 创建协作 PR，选择 compare across forks：

| 字段 | 选择 |
| --- | --- |
| base repository | Beiguanzhuyizhe/CS3604-software-testing |
| base branch | team-19/ctrip-fault-revealing-tests |
| head repository | 队友自己的 fork |
| compare branch | team-19/ctrip-teammate-tests |

标题可写 `[Team 19] Add Ctrip cases 05 and 06`，描述链接两份文档。不需要共享账号密码。README 索引、白名单和最终 PR 文案由负责人统一更新，减少冲突。

## 3. 负责人合并后统一提交

检查协作 PR 的 Files changed，只包含两份新增案例和证据。核查与现有四个根因不重复：

1. 新支付订单未进入待报销列表。
2. 筛选重置付款倒计时显示。
3. 月度票价允许过去日期。
4. 过期订单未经中间查询可直接付款。

在 GitHub 合入团队分支后，本地先保证没有会被覆盖的修改，再执行：

```powershell
git switch team-19/ctrip-fault-revealing-tests
git pull --ff-only origin team-19/ctrip-fault-revealing-tests
```

按队友文档在隔离实例复现；必要时合并前先检出贡献分支验证。确认失败来自需求断言，而非启动、账号、定位器、依赖等错误。

补齐真实成员名单；README 增加 05、06 的真实链接；实际新增文件逐条加入 SUBMISSION_FILES.txt；PR_DESCRIPTION.md 更新数量和摘要。按白名单暂存、检查、commit、push。

最终只发一份老师 PR：

- base repository：`code-philia/CS3604-software-testing`，base：`main`。
- head repository：`Beiguanzhuyizhe/CS3604-software-testing`。
- compare：`team-19/ctrip-fault-revealing-tests`。
- title：`[Ctrip][Team 19] Add fault-revealing tests`。
- body：更新后的 PR_DESCRIPTION.md。

如果已有老师 PR，继续 push 同一 head 分支即可更新，不再创建重复 PR。

## 不熟 Git 时的备用办法

队友发两份文档、脚本（如有）和证据压缩包即可。负责人按 05、06 加入本目录，不整目录覆盖，再复现、更新索引和白名单、统一提交。不要收 node_modules、数据库、.git 或整个运行目录。此方式不保留队友原始 Git 提交记录，成员/贡献说明需如实注明。

## 当前排除项

`__probe.spec.ts` 是本地探索文件，保留不删，不导入、不提交。04 两个通过对照已从实际脚本移除；旧历史日志不列入白名单。不能将历史报告中的三个标题抄入当前四项列表。
