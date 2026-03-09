import type { Edge, Node } from 'reactflow'

import { getDefaultNodeConfig } from './editor-helpers'
import type { WorkflowNodeData } from '../../types/workflow'

export const initialNodes: Node<WorkflowNodeData>[] = [
  {
    id: 'start_1',
    type: 'workflowNode',
    position: { x: 80, y: 160 },
    data: {
      kind: 'start',
      title: 'Start',
      subtitle: 'Collect user input',
      status: 'success',
      config: {
        ...getDefaultNodeConfig('start'),
        welcomeMessage: 'What topic should I summarize for you today?',
      },
    },
  },
  {
    id: 'llm_1',
    type: 'workflowNode',
    position: { x: 380, y: 140 },
    data: {
      kind: 'llm',
      title: 'LLM',
      subtitle: 'Draft response prompt',
      status: 'running',
      config: {
        ...getDefaultNodeConfig('llm'),
        systemPrompt: 'Summarize {{start_1.output.message}} into a concise project update.',
      },
    },
  },
  {
    id: 'condition_1',
    type: 'workflowNode',
    position: { x: 700, y: 160 },
    data: {
      kind: 'condition',
      title: 'Condition',
      subtitle: 'Route by confidence',
      status: 'idle',
      config: getDefaultNodeConfig('condition'),
    },
  },
  {
    id: 'end_1',
    type: 'workflowNode',
    position: { x: 1030, y: 160 },
    data: {
      kind: 'end',
      title: 'End',
      subtitle: 'Return final payload',
      status: 'idle',
      config: getDefaultNodeConfig('end'),
    },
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
