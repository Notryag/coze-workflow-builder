import type { Node as ReactFlowNode } from 'reactflow'

import type { WorkflowNodeData } from '../../../types/workflow'

type InspectorPanelProps = {
  selectedNode: ReactFlowNode<WorkflowNodeData> | null
  onDeleteSelectedNode: () => void
  onUpdateSelectedNode: (
    field: keyof WorkflowNodeData,
    value: WorkflowNodeData[keyof WorkflowNodeData],
  ) => void
}

export function InspectorPanel({
  selectedNode,
  onDeleteSelectedNode,
  onUpdateSelectedNode,
}: InspectorPanelProps) {
  return (
    <aside className="panel inspector">
      <div className="panel__header">
        <div>
          <p className="panel__eyebrow">Inspector</p>
          <h2>{selectedNode?.data.title ?? 'Select a node'}</h2>
        </div>
      </div>
      {selectedNode ? (
        <div className="inspector__content">
          <div className="detail-list">
            <div>
              <span>Node ID</span>
              <strong>{selectedNode.id}</strong>
            </div>
            <div>
              <span>Type</span>
              <strong>{selectedNode.data.kind}</strong>
            </div>
            <div>
              <span>Status</span>
              <strong>{selectedNode.data.status}</strong>
            </div>
          </div>

          <label className="field">
            <span>Label</span>
            <input
              value={selectedNode.data.title}
              onChange={(event) => onUpdateSelectedNode('title', event.target.value)}
            />
          </label>

          <label className="field">
            <span>Description</span>
            <textarea
              value={selectedNode.data.subtitle}
              onChange={(event) => onUpdateSelectedNode('subtitle', event.target.value)}
              rows={3}
            />
          </label>

          <label className="field">
            <span>Config Summary</span>
            <textarea
              value={selectedNode.data.configSummary}
              onChange={(event) => onUpdateSelectedNode('configSummary', event.target.value)}
              rows={5}
            />
          </label>

          <div className="inspector__actions">
            <button className="button button--ghost" type="button" disabled>
              Duplicate
            </button>
            <button className="button button--danger" type="button" onClick={onDeleteSelectedNode}>
              Delete Node
            </button>
          </div>
        </div>
      ) : (
        <p className="empty-state">Pick a node on the canvas to inspect its configuration.</p>
      )}
    </aside>
  )
}
