import type { Node as ReactFlowNode } from 'reactflow'

import { nodeDescriptions, nodeTitles } from './node-catalog'
import type {
  ConditionNodeConfig,
  EndNodeConfig,
  HttpRequestNodeConfig,
  LlmNodeConfig,
  StartNodeConfig,
  WorkflowNodeData,
  WorkflowNodeKind,
  WorkflowNodeStatus,
} from '../../types/workflow'

export const dragMimeType = 'application/coze-workflow-node'

export const runtimeSummary = [
  { label: 'Last run', value: '23:14 local time' },
  { label: 'Execution order', value: 'Start -> LLM -> Condition -> End' },
  { label: 'Variables', value: '4 resolved / 0 missing' },
]

export const runtimeLogs = [
  '[Start] Captured playground message and initialized context.',
  '[LLM] Resolved prompt template with upstream variables.',
  '[Condition] Waiting for branch evaluator implementation.',
  '[End] Final response node is configured and ready to execute.',
]

export function makeNodeStatus(kind: WorkflowNodeKind): WorkflowNodeStatus {
  if (kind === 'start' || kind === 'end') {
    return 'success'
  }

  return 'idle'
}

export function getNextNodeNumber(
  nodes: Array<ReactFlowNode<WorkflowNodeData>>,
  kind: WorkflowNodeKind,
) {
  return nodes.filter((node) => node.data.kind === kind).length + 1
}

export function getDefaultNodeConfig(kind: 'start'): StartNodeConfig
export function getDefaultNodeConfig(kind: 'llm'): LlmNodeConfig
export function getDefaultNodeConfig(kind: 'condition'): ConditionNodeConfig
export function getDefaultNodeConfig(kind: 'http-request'): HttpRequestNodeConfig
export function getDefaultNodeConfig(kind: 'end'): EndNodeConfig
export function getDefaultNodeConfig(
  kind: WorkflowNodeKind,
): StartNodeConfig | LlmNodeConfig | ConditionNodeConfig | HttpRequestNodeConfig | EndNodeConfig {
  switch (kind) {
    case 'start':
      return {
        inputKey: 'input',
        welcomeMessage: 'What would you like this workflow to do?',
      } satisfies StartNodeConfig
    case 'llm':
      return {
        model: 'gpt-4o-mini',
        systemPrompt: 'Summarize the user request into a concise answer.',
        temperature: 0.3,
      } satisfies LlmNodeConfig
    case 'condition':
      return {
        leftOperand: '{{llm_1.output.confidence}}',
        operator: 'gte',
        rightOperand: '0.6',
      } satisfies ConditionNodeConfig
    case 'http-request':
      return {
        method: 'GET',
        url: 'https://api.example.com/search?q={{start_1.output.message}}',
        responsePath: 'data.items',
      } satisfies HttpRequestNodeConfig
    case 'end':
      return {
        outputType: 'text',
        responseTemplate: '{{llm_1.output.answer}}',
      } satisfies EndNodeConfig
  }
}

export function getNodeConfigSummary(data: WorkflowNodeData) {
  switch (data.kind) {
    case 'start':
      return `Expose \`${data.config.inputKey}\` and show welcome copy.`
    case 'llm':
      return `${data.config.model} · temp ${data.config.temperature} · ${data.config.systemPrompt}`
    case 'condition':
      return `${data.config.leftOperand} ${data.config.operator} ${data.config.rightOperand}`
    case 'http-request':
      return `${data.config.method} ${data.config.url}`
    case 'end':
      return `${data.config.outputType.toUpperCase()} output · ${data.config.responseTemplate}`
  }
}

export function normalizeWorkflowNodeData(
  value: Partial<WorkflowNodeData> & { kind: WorkflowNodeKind },
): WorkflowNodeData {
  const baseData = {
    title: typeof value.title === 'string' ? value.title : nodeTitles[value.kind],
    subtitle:
      typeof value.subtitle === 'string' ? value.subtitle : nodeDescriptions[value.kind],
    status:
      value.status === 'idle' ||
      value.status === 'running' ||
      value.status === 'success' ||
      value.status === 'error'
        ? value.status
        : makeNodeStatus(value.kind),
  } as const

  switch (value.kind) {
    case 'start':
      return {
        ...baseData,
        kind: 'start',
        config:
          value.config &&
          typeof value.config === 'object' &&
          'inputKey' in value.config &&
          'welcomeMessage' in value.config
            ? value.config
            : getDefaultNodeConfig('start'),
      }
    case 'llm':
      return {
        ...baseData,
        kind: 'llm',
        config:
          value.config &&
          typeof value.config === 'object' &&
          'model' in value.config &&
          'systemPrompt' in value.config &&
          'temperature' in value.config
            ? value.config
            : getDefaultNodeConfig('llm'),
      }
    case 'condition':
      return {
        ...baseData,
        kind: 'condition',
        config:
          value.config &&
          typeof value.config === 'object' &&
          'leftOperand' in value.config &&
          'operator' in value.config &&
          'rightOperand' in value.config
            ? value.config
            : getDefaultNodeConfig('condition'),
      }
    case 'http-request':
      return {
        ...baseData,
        kind: 'http-request',
        config:
          value.config &&
          typeof value.config === 'object' &&
          'method' in value.config &&
          'url' in value.config &&
          'responsePath' in value.config
            ? value.config
            : getDefaultNodeConfig('http-request'),
      }
    case 'end':
      return {
        ...baseData,
        kind: 'end',
        config:
          value.config &&
          typeof value.config === 'object' &&
          'outputType' in value.config &&
          'responseTemplate' in value.config
            ? value.config
            : getDefaultNodeConfig('end'),
      }
  }
}

export function createWorkflowNode(
  kind: WorkflowNodeKind,
  nextNumber: number,
  position: ReactFlowNode['position'],
): ReactFlowNode<WorkflowNodeData> {
  const baseData = {
    title: `${nodeTitles[kind]} ${nextNumber}`,
    subtitle: nodeDescriptions[kind],
    status: makeNodeStatus(kind),
  } as const

  switch (kind) {
    case 'start':
      return {
        id: `${kind.replace('-', '_')}_${nextNumber}`,
        type: 'workflowNode',
        position,
        data: { ...baseData, kind, config: getDefaultNodeConfig(kind) },
      }
    case 'llm':
      return {
        id: `${kind.replace('-', '_')}_${nextNumber}`,
        type: 'workflowNode',
        position,
        data: { ...baseData, kind, config: getDefaultNodeConfig(kind) },
      }
    case 'condition':
      return {
        id: `${kind.replace('-', '_')}_${nextNumber}`,
        type: 'workflowNode',
        position,
        data: { ...baseData, kind, config: getDefaultNodeConfig(kind) },
      }
    case 'http-request':
      return {
        id: `${kind.replace('-', '_')}_${nextNumber}`,
        type: 'workflowNode',
        position,
        data: { ...baseData, kind, config: getDefaultNodeConfig(kind) },
      }
    case 'end':
      return {
        id: `${kind.replace('-', '_')}_${nextNumber}`,
        type: 'workflowNode',
        position,
        data: { ...baseData, kind, config: getDefaultNodeConfig(kind) },
      }
  }
}
