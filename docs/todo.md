# TODO

## 已完成

- [x] 初始化 Vite React TypeScript 项目
- [x] 建立产品、架构、Roadmap 文档
- [x] 初始化 Git 仓库并完成阶段提交
- [x] 接入 `React Flow`
- [x] 实现节点拖拽入画布、连线、选中、删除
- [x] 接入 Zustand 管理编辑器状态
- [x] 本地持久化 workflow
- [x] JSON 导入导出
- [x] 节点配置改为类型化 schema
- [x] Inspector 动态表单
- [x] 本地 mock 执行引擎
- [x] Playground / Logs / 节点状态联动
- [x] 修复旧版本地持久化 schema 导致的 `config` 崩溃问题
- [x] ESLint 组件文件行数限制调整到 `300`

## 进行中

- [ ] 执行器分支控制仍然是半成品

当前现状：
- `Condition` 会计算结果
- 但执行器还没有根据结果裁剪执行路径

## 明天先做

- [ ] 让 `Condition` 决定后续执行边
- [ ] 给运行日志加上节点输入/输出摘要
- [ ] 在 UI 中展示最终 `End` 节点输出

## 后续

- [ ] 变量引用路径选择器
- [ ] 节点配置校验与错误提示
- [ ] `HTTP Request` 真实请求或可切换 mock
- [ ] 项目列表 / 最近打开记录
- [ ] README 演示图和简历描述

## 环境提醒

- 默认 Node 已切到 `22.22.1`
- 如果某个旧 shell 里还显示 `20.x`，重新开一个终端或执行：

```bash
source /home/dev/.nvm/nvm.sh
nvm use default
```

## 最近提交

- `5c58b76` `fix: migrate persisted node configs`
- `c3a0741` `feat: add local workflow runtime`
- `940d1dc` `feat: add typed node config forms`
- `1df8ad0` `feat: add workflow import export`
