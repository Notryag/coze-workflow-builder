import type { Edge, Node as ReactFlowNode } from 'reactflow'

export type WorkflowNodeKind =
  | 'start'
  | 'llm'
  | 'condition'
  | 'http-request'
  | 'end'

export type WorkflowNodeStatus = 'idle' | 'running' | 'success' | 'error'

export type StartNodeConfig = {
  inputKey: string
  welcomeMessage: string
}

export type LlmNodeConfig = {
  model: string
  systemPrompt: string
  temperature: number
}

export type ConditionNodeConfig = {
  leftOperand: string
  operator: 'contains' | 'equals' | 'gte'
  rightOperand: string
}

export type HttpRequestNodeConfig = {
  method: 'GET' | 'POST'
  url: string
  responsePath: string
}

export type EndNodeConfig = {
  outputType: 'text' | 'json'
  responseTemplate: string
}

export type WorkflowNodeConfig =
  | StartNodeConfig
  | LlmNodeConfig
  | ConditionNodeConfig
  | HttpRequestNodeConfig
  | EndNodeConfig

type WorkflowNodeBaseData = {
  title: string
  subtitle: string
  status: WorkflowNodeStatus
}

export type StartNodeData = WorkflowNodeBaseData & {
  kind: 'start'
  config: StartNodeConfig
}

export type LlmNodeData = WorkflowNodeBaseData & {
  kind: 'llm'
  config: LlmNodeConfig
}

export type ConditionNodeData = WorkflowNodeBaseData & {
  kind: 'condition'
  config: ConditionNodeConfig
}

export type HttpRequestNodeData = WorkflowNodeBaseData & {
  kind: 'http-request'
  config: HttpRequestNodeConfig
}

export type EndNodeData = WorkflowNodeBaseData & {
  kind: 'end'
  config: EndNodeConfig
}

export type WorkflowNodeData =
  | StartNodeData
  | LlmNodeData
  | ConditionNodeData
  | HttpRequestNodeData
  | EndNodeData

export type NodeCatalogItem = {
  kind: WorkflowNodeKind
  title: string
  description: string
  accent: string
}

export type WorkflowDocument = {
  id: string
  name: string
  version: string
  updatedAt: string
  selectedNodeId: string
  nodes: Array<ReactFlowNode<WorkflowNodeData>>
  edges: Edge[]
}
