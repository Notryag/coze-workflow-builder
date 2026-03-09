import type { DragEvent } from 'react'

import { nodeCatalog } from '../node-catalog'
import { dragMimeType } from '../editor-helpers'
import type { WorkflowNodeKind } from '../../../types/workflow'

type NodeSidebarProps = {
  onAddNode: (kind: WorkflowNodeKind) => void
}

export function NodeSidebar({ onAddNode }: NodeSidebarProps) {
  const handleDragStart = (event: DragEvent<HTMLButtonElement>, kind: WorkflowNodeKind) => {
    event.dataTransfer.setData(dragMimeType, kind)
    event.dataTransfer.effectAllowed = 'move'
  }

  return (
    <aside className="panel sidebar">
      <div className="panel__header">
        <div>
          <p className="panel__eyebrow">Node Library</p>
          <h2>Add workflow steps</h2>
        </div>
        <p className="panel__hint">Drag nodes into the canvas or click to add near the center.</p>
      </div>
      <div className="sidebar__list">
        {nodeCatalog.map((item) => (
          <button
            key={item.kind}
            className="catalog-card"
            type="button"
            draggable
            onClick={() => onAddNode(item.kind)}
            onDragStart={(event) => handleDragStart(event, item.kind)}
          >
            <span className="catalog-card__accent" style={{ backgroundColor: item.accent }} />
            <strong>{item.title}</strong>
            <p>{item.description}</p>
          </button>
        ))}
      </div>
    </aside>
  )
}
