import type { Node as ReactFlowNode } from 'reactflow'

import { NodeConfigForm } from './node-config-form'
import type { WorkflowNodeData } from '../../../types/workflow'

type InspectorPanelProps = {
  selectedNode: ReactFlowNode<WorkflowNodeData> | null
  onDeleteSelectedNode: () => void
  onUpdateSelectedNodeData: (data: WorkflowNodeData) => void
}

export function InspectorPanel({
  selectedNode,
  onDeleteSelectedNode,
  onUpdateSelectedNodeData,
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
              onChange={(event) =>
                onUpdateSelectedNodeData({
                  ...selectedNode.data,
                  title: event.target.value,
                })
              }
            />
          </label>

          <label className="field">
            <span>Description</span>
            <textarea
              value={selectedNode.data.subtitle}
              onChange={(event) =>
                onUpdateSelectedNodeData({
                  ...selectedNode.data,
                  subtitle: event.target.value,
                })
              }
              rows={3}
            />
          </label>

          <NodeConfigForm
            nodeData={selectedNode.data}
            onUpdateNodeData={onUpdateSelectedNodeData}
          />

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
