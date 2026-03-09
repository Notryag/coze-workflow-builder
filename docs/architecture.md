# 技术架构文档

## 1. 技术选型

### 前端框架

- `React 19`
- `TypeScript`
- `Vite`

选择原因：

- 适合复杂交互
- `React Flow` 生态成熟
- 简历识别度高

### UI 与状态

- `Tailwind CSS`
- `Zustand`
- `React Hook Form`
- `Zod`

### 画布

- `React Flow`
- 必要时补充 `dnd-kit` 处理侧边栏拖拽体验

## 2. 模块划分

建议目录结构：

```text
src/
  app/
  components/
  features/
    editor/
    node-config/
    run-panel/
    playground/
  nodes/
    registry/
    start/
    llm/
    condition/
    http-request/
    end/
  store/
  engine/
  schemas/
  types/
  utils/
```

## 3. 核心数据模型

### 3.1 Workflow

```ts
type Workflow = {
  id: string;
  name: string;
  version: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  viewport?: {
    x: number;
    y: number;
    zoom: number;
  };
  updatedAt: string;
};
```

### 3.2 Node

```ts
type WorkflowNode<TConfig = unknown> = {
  id: string;
  type: NodeType;
  position: { x: number; y: number };
  data: {
    label: string;
    config: TConfig;
    runtime?: NodeRuntimeState;
  };
};
```

### 3.3 Edge

```ts
type WorkflowEdge = {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  label?: string;
};
```

### 3.4 Runtime

```ts
type NodeRuntimeState = {
  status: "idle" | "running" | "success" | "error";
  input?: unknown;
  output?: unknown;
  errorMessage?: string;
  startedAt?: string;
  finishedAt?: string;
};
```

## 4. 节点注册机制

每种节点都实现统一描述协议：

```ts
type NodeDefinition<TConfig = unknown> = {
  type: NodeType;
  title: string;
  description: string;
  defaultConfig: TConfig;
  configSchema: ZodSchema<TConfig>;
  formComponent: React.ComponentType<NodeFormProps<TConfig>>;
  renderComponent: React.ComponentType<NodeRenderProps>;
  run?: (ctx: NodeExecutionContext<TConfig>) => Promise<NodeExecutionResult>;
};
```

这样可以统一解决：

- 左侧节点列表展示
- 新建节点默认值
- 右侧配置表单渲染
- 运行时执行逻辑挂载

## 5. 状态管理设计

使用 `Zustand` 拆成 3 类 store：

- `editorStore`：节点、边、选中态、视口
- `projectStore`：项目元数据、保存状态、最近记录
- `runtimeStore`：运行状态、日志、节点输出

原则：

- 编辑态和运行态分离
- 持久化只保存 workflow 数据，不保存临时 runtime
- 表单提交后再回写 store，避免每次输入都造成无意义重渲染

## 6. 流程执行引擎

第一阶段使用前端本地执行引擎。

执行流程：

1. 校验流程是否存在 `Start` 和 `End`
2. 检查是否有循环依赖
3. 生成拓扑顺序
4. 按顺序执行节点
5. 将输出写入上下文
6. 更新节点运行状态和日志

说明：

- `LLM` 节点首版可用模拟数据代替真实模型
- `HTTP Request` 节点首版可用 mock 适配层模拟请求结果
- `Condition` 节点根据表达式结果选边

## 7. 变量系统

变量解析规则：

- 从全局上下文中读取上游节点输出
- 在字符串模板中替换 `{{path.to.value}}`
- 运行前先做依赖校验

示例：

```ts
const template = "Summarize: {{start.input}}";
```

后续可扩展：

- 表达式函数
- 数组映射
- 空值兜底

## 8. 持久化策略

### 第一阶段

- `localStorage` 自动保存当前 workflow
- 支持 JSON 导入导出

### 第二阶段

- 可接入简单后端存储项目列表

## 9. 工程实现原则

- 优先类型清晰，而不是过早抽象
- UI 交互闭环优先于假后端联调
- 先保证节点协议稳定，再扩展节点数量
- 先做单流程页，再做项目管理页
