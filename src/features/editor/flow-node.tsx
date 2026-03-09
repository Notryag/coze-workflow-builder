import { Handle, Position } from 'reactflow'
import type { NodeProps } from 'reactflow'

import type { WorkflowNodeData } from '../../types/workflow'

const statusLabelMap: Record<WorkflowNodeData['status'], string> = {
  idle: 'Idle',
  running: 'Running',
  success: 'Ready',
  error: 'Error',
}

export function FlowNode({ data, selected = false }: NodeProps<WorkflowNodeData>) {
  return (
    <div
      className={`flow-node flow-node--${data.kind} ${selected ? 'flow-node--selected' : ''}`.trim()}
    >
      <Handle type="target" position={Position.Left} />
      <div className="flow-node__header">
        <div>
          <strong>{data.title}</strong>
          <p>{data.subtitle}</p>
        </div>
        <span className={`flow-node__status flow-node__status--${data.status}`}>
          {statusLabelMap[data.status]}
        </span>
      </div>
      <p className="flow-node__summary">{data.configSummary}</p>
      <Handle type="source" position={Position.Right} />
    </div>
  )
}
