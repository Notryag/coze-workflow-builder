import type { Node as ReactFlowNode } from 'reactflow'

import { nodeDescriptions, nodeTitles } from './node-catalog'
import type { WorkflowNodeData, WorkflowNodeKind, WorkflowNodeStatus } from '../../types/workflow'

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

export function createWorkflowNode(
  kind: WorkflowNodeKind,
  nextNumber: number,
  position: ReactFlowNode['position'],
): ReactFlowNode<WorkflowNodeData> {
  return {
    id: `${kind.replace('-', '_')}_${nextNumber}`,
    type: 'workflowNode',
    position,
    data: {
      kind,
      title: `${nodeTitles[kind]} ${nextNumber}`,
      subtitle: nodeDescriptions[kind],
      status: makeNodeStatus(kind),
      configSummary: 'Configure this node from the inspector panel.',
    },
  }
}
