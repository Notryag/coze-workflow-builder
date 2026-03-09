import type { Edge, Node } from 'reactflow'

import type { WorkflowNodeData, WorkflowNodeKind, WorkflowNodeStatus } from '../../types/workflow'

const createNodeData = (
  kind: WorkflowNodeKind,
  title: string,
  subtitle: string,
  configSummary: string,
  status: WorkflowNodeStatus = 'idle',
): WorkflowNodeData => ({
  kind,
  title,
  subtitle,
  status,
  configSummary,
})

export const initialNodes: Node<WorkflowNodeData>[] = [
  {
    id: 'start_1',
    type: 'workflowNode',
    position: { x: 80, y: 160 },
    data: createNodeData(
      'start',
      'Start',
      'Collect user input',
      'Expose `input` as the first runtime variable.',
      'success',
    ),
  },
  {
    id: 'llm_1',
    type: 'workflowNode',
    position: { x: 380, y: 140 },
    data: createNodeData(
      'llm',
      'LLM',
      'Draft response prompt',
      'Template: Summarize {{start_1.output.message}}',
      'running',
    ),
  },
  {
    id: 'condition_1',
    type: 'workflowNode',
    position: { x: 700, y: 160 },
    data: createNodeData(
      'condition',
      'Condition',
      'Route by confidence',
      'If confidence >= 0.6 go to End, otherwise ask HTTP node.',
    ),
  },
  {
    id: 'end_1',
    type: 'workflowNode',
    position: { x: 1030, y: 160 },
    data: createNodeData(
      'end',
      'End',
      'Return final payload',
      'Finalize assistant message and debug metadata.',
    ),
  },
]

export const initialEdges: Edge[] = [
  {
    id: 'edge_start_llm',
    source: 'start_1',
    target: 'llm_1',
    animated: true,
  },
  {
    id: 'edge_llm_condition',
    source: 'llm_1',
    target: 'condition_1',
    animated: true,
  },
  {
    id: 'edge_condition_end',
    source: 'condition_1',
    target: 'end_1',
    label: 'true',
    animated: true,
  },
]
