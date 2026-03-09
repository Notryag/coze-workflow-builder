import { useState } from 'react'
import type { DragEvent } from 'react'
import { useReactFlow } from 'reactflow'

import { dragMimeType } from './editor-helpers'
import { EditorCanvas } from './components/editor-canvas'
import { EditorTopbar } from './components/editor-topbar'
import { InspectorPanel } from './components/inspector-panel'
import { NodeSidebar } from './components/node-sidebar'
import { RuntimePanels } from './components/runtime-panels'
import { useEditorStore } from '../../store/editor-store'
import type { WorkflowNodeData, WorkflowNodeKind } from '../../types/workflow'

export function EditorWorkspace() {
  const { screenToFlowPosition } = useReactFlow<WorkflowNodeData>()
  const [isCanvasDropActive, setIsCanvasDropActive] = useState(false)
  const {
    addNode,
    applyEdgeChanges,
    applyNodeChanges,
    connectNodes,
    deleteSelectedNode,
    edges,
    nodes,
    selectedNodeId,
    selectNode,
    updateSelectedNodeData,
  } = useEditorStore()

  const selectedNode = nodes.find((node) => node.id === selectedNodeId) ?? null

  const handleAddNode = (kind: WorkflowNodeKind) => {
    addNode(kind, { x: 220, y: 320 })
  }

  const handleCanvasDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    setIsCanvasDropActive(true)
  }

  const handleCanvasDragLeave = (event: DragEvent<HTMLDivElement>) => {
    const nextTarget = event.relatedTarget

    if (nextTarget instanceof HTMLElement && event.currentTarget.contains(nextTarget)) {
      return
    }

    setIsCanvasDropActive(false)
  }

  const handleCanvasDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()

    const kind = event.dataTransfer.getData(dragMimeType) as WorkflowNodeKind

    if (!kind) {
      setIsCanvasDropActive(false)
      return
    }

    addNode(
      kind,
      screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      }),
    )
    setIsCanvasDropActive(false)
  }

  return (
    <main className="workspace">
      <EditorTopbar />
      <section className="workspace-grid">
        <NodeSidebar onAddNode={handleAddNode} />
        <EditorCanvas
          edges={edges}
          isCanvasDropActive={isCanvasDropActive}
          nodes={nodes}
          onCanvasDragLeave={handleCanvasDragLeave}
          onCanvasDragOver={handleCanvasDragOver}
          onCanvasDrop={handleCanvasDrop}
          onConnect={connectNodes}
          onEdgeChanges={applyEdgeChanges}
          onNodeChanges={applyNodeChanges}
          onSelectNode={selectNode}
        />
        <InspectorPanel
          selectedNode={selectedNode}
          onDeleteSelectedNode={deleteSelectedNode}
          onUpdateSelectedNodeData={updateSelectedNodeData}
        />
      </section>
      <RuntimePanels />
    </main>
  )
}
