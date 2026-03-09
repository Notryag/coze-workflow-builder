import type { DragEvent } from 'react'

import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
} from 'reactflow'
import type { Connection, Edge, EdgeChange, Node as ReactFlowNode, NodeChange } from 'reactflow'

import { FlowNode } from '../flow-node'
import type { WorkflowNodeData } from '../../../types/workflow'

const nodeTypes = {
  workflowNode: FlowNode,
}

type EditorCanvasProps = {
  edges: Edge[]
  isCanvasDropActive: boolean
  nodes: Array<ReactFlowNode<WorkflowNodeData>>
  onCanvasDragLeave: (event: DragEvent<HTMLDivElement>) => void
  onCanvasDragOver: (event: DragEvent<HTMLDivElement>) => void
  onCanvasDrop: (event: DragEvent<HTMLDivElement>) => void
  onConnect: (connection: Connection) => void
  onEdgeChanges: (changes: EdgeChange[]) => void
  onNodeChanges: (changes: NodeChange[]) => void
  onSelectNode: (nodeId: string) => void
}

export function EditorCanvas({
  edges,
  isCanvasDropActive,
  nodes,
  onCanvasDragLeave,
  onCanvasDragOver,
  onCanvasDrop,
  onConnect,
  onEdgeChanges,
  onNodeChanges,
  onSelectNode,
}: EditorCanvasProps) {
  return (
    <section className="panel canvas-panel">
      <div className="panel__header panel__header--split">
        <div>
          <p className="panel__eyebrow">Canvas</p>
          <h2>Visual workflow graph</h2>
        </div>
        <div className="canvas-meta">
          <span>{nodes.length} nodes</span>
          <span>{edges.length} edges</span>
        </div>
      </div>
      <div
        className={`canvas-shell ${isCanvasDropActive ? 'canvas-shell--dropping' : ''}`.trim()}
        onDragOver={onCanvasDragOver}
        onDragLeave={onCanvasDragLeave}
        onDrop={onCanvasDrop}
      >
        <ReactFlow
          fitView
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodeChanges}
          onEdgesChange={onEdgeChanges}
          onConnect={onConnect}
          onNodeClick={(_, node) => onSelectNode(node.id)}
          onPaneClick={() => onSelectNode('')}
          proOptions={{ hideAttribution: true }}
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
          <MiniMap pannable zoomable />
          <Controls showInteractive={false} />
        </ReactFlow>
        <div className={`canvas-drop-hint ${isCanvasDropActive ? 'canvas-drop-hint--active' : ''}`.trim()}>
          Drop a node anywhere on the canvas
        </div>
      </div>
    </section>
  )
}
