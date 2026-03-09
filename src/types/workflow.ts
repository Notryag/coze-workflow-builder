import type { Edge, Node as ReactFlowNode } from 'reactflow'

export type WorkflowNodeKind =
  | 'start'
  | 'llm'
  | 'condition'
  | 'http-request'
  | 'end'

export type WorkflowNodeStatus = 'idle' | 'running' | 'success' | 'error'

export type WorkflowNodeData = {
  kind: WorkflowNodeKind
  title: string
  subtitle: string
  status: WorkflowNodeStatus
  configSummary: string
}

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
