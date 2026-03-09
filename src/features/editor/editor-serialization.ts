import type { Edge, Node as ReactFlowNode } from 'reactflow'

import type { WorkflowDocument, WorkflowNodeData } from '../../types/workflow'

const workflowVersion = '0.1.0'

function createWorkflowId() {
  return `workflow_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isNodeData(value: unknown): value is WorkflowNodeData {
  if (!isObject(value)) {
    return false
  }

  return (
    typeof value.kind === 'string' &&
    typeof value.title === 'string' &&
    typeof value.subtitle === 'string' &&
    typeof value.status === 'string' &&
    typeof value.configSummary === 'string'
  )
}

function isWorkflowNode(value: unknown): value is ReactFlowNode<WorkflowNodeData> {
  if (!isObject(value) || !isNodeData(value.data)) {
    return false
  }

  return (
    typeof value.id === 'string' &&
    isObject(value.position) &&
    typeof value.position.x === 'number' &&
    typeof value.position.y === 'number'
  )
}

function isWorkflowEdge(value: unknown): value is Edge {
  if (!isObject(value)) {
    return false
  }

  return (
    typeof value.id === 'string' &&
    typeof value.source === 'string' &&
    typeof value.target === 'string'
  )
}

export function createWorkflowDocument(input: {
  edges: Edge[]
  id?: string
  name: string
  nodes: Array<ReactFlowNode<WorkflowNodeData>>
  selectedNodeId: string
  updatedAt?: string
}): WorkflowDocument {
  return {
    id: input.id ?? createWorkflowId(),
    name: input.name,
    version: workflowVersion,
    updatedAt: input.updatedAt ?? new Date().toISOString(),
    selectedNodeId: input.selectedNodeId,
    nodes: input.nodes,
    edges: input.edges,
  }
}

export function parseWorkflowDocument(value: unknown): WorkflowDocument {
  if (!isObject(value)) {
    throw new Error('Workflow JSON must be an object.')
  }

  if (
    typeof value.id !== 'string' ||
    typeof value.name !== 'string' ||
    typeof value.version !== 'string' ||
    typeof value.updatedAt !== 'string' ||
    typeof value.selectedNodeId !== 'string' ||
    !Array.isArray(value.nodes) ||
    !Array.isArray(value.edges)
  ) {
    throw new Error('Workflow JSON is missing required fields.')
  }

  if (!value.nodes.every(isWorkflowNode) || !value.edges.every(isWorkflowEdge)) {
    throw new Error('Workflow JSON contains invalid nodes or edges.')
  }

  return {
    id: value.id,
    name: value.name,
    version: value.version,
    updatedAt: value.updatedAt,
    selectedNodeId: value.selectedNodeId,
    nodes: value.nodes,
    edges: value.edges,
  }
}
