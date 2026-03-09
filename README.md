# Coze Workflow Builder

一个面向简历项目的类 Coze 可视化 AI Workflow 编排平台。

当前阶段先完成产品和技术设计，后续按文档推进前端实现。

## 项目目标

- 做一个可演示、可运行、可扩展的前端拖拽编排应用
- 聚焦 `Workflow Builder`，不追求完整复刻 Coze
- 用较短周期产出一个能体现工程能力的 React 项目

## MVP 范围

- 画布节点拖拽、连线、删除、缩放、平移
- 节点参数配置面板
- 流程 JSON 保存、导入、导出
- 一键运行流程，展示节点执行状态和日志
- Playground 输入区，用于调试当前流程
- 基础变量引用和条件分支

## 技术方向

- `React`
- `TypeScript`
- `Vite`
- `React Flow`
- `Zustand`
- `React Hook Form`
- `Zod`
- `Tailwind CSS`

## 文档

- [产品需求文档](./docs/prd.md)
- [技术架构文档](./docs/architecture.md)
- [开发计划](./docs/roadmap.md)

## 当前结论

- 框架选型使用 React，而不是 Vue
- 先做前端单机版，运行引擎以本地模拟执行为主
- 优先把编辑器体验、数据模型和演示闭环做完整
