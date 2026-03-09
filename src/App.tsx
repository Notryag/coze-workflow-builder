import { useMemo, useState } from 'react'
import {
  addEdge,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  applyEdgeChanges,
  applyNodeChanges,
  ReactFlow,
  ReactFlowProvider,
  type EdgeChange,
  type NodeChange,
} from 'reactflow'
import type { Node } from 'reactflow'
import 'reactflow/dist/style.css'

import './App.css'
import { FlowNode } from './features/editor/flow-node'
import { initialEdges, initialNodes } from './features/editor/initial-workflow'
import { nodeCatalog, nodeDescriptions, nodeTitles } from './features/editor/node-catalog'
import type { WorkflowNodeData, WorkflowNodeKind, WorkflowNodeStatus } from './types/workflow'

const nodeTypes = {
  workflowNode: FlowNode,
}

const runtimeSummary: Array<{
  label: string
  value: string
}> = [
  { label: 'Last run', value: '23:14 local time' },
  { label: 'Execution order', value: 'Start -> LLM -> Condition -> End' },
  { label: 'Variables', value: '4 resolved / 0 missing' },
]

const runtimeLogs = [
  '[Start] Captured playground message and initialized context.',
  '[LLM] Resolved prompt template with upstream variables.',
  '[Condition] Waiting for branch evaluator implementation.',
  '[End] Final response node is configured and ready to execute.',
]

function makeNodeStatus(kind: WorkflowNodeKind): WorkflowNodeStatus {
  if (kind === 'start' || kind === 'end') {
    return 'success'
  }

  return 'idle'
}

function App() {
  const [nodes, setNodes] = useState(initialNodes)
  const [edges, setEdges] = useState(initialEdges)
  const [selectedNodeId, setSelectedNodeId] = useState<string>(initialNodes[1]?.id ?? '')

  const selectedNode = nodes.find((node) => node.id === selectedNodeId) ?? null

  const nodeCounts = useMemo(() => {
    return nodeCatalog.map((item) => ({
      kind: item.kind,
      count: nodes.filter((node) => node.data.kind === item.kind).length,
    }))
  }, [nodes])

  const handleAddNode = (kind: WorkflowNodeKind) => {
    const count = nodeCounts.find((item) => item.kind === kind)?.count ?? 0
    const nextNumber = count + 1
    const id = `${kind.replace('-', '_')}_${nextNumber}`
    const nextNode: Node<WorkflowNodeData> = {
      id,
      type: 'workflowNode',
      position: {
        x: 140 + count * 36,
        y: 320 + count * 44,
      },
      data: {
        kind,
        title: `${nodeTitles[kind]} ${nextNumber}`,
        subtitle: nodeDescriptions[kind],
        status: makeNodeStatus(kind),
        configSummary: 'Configure this node from the inspector panel.',
      },
    }

    setNodes((currentNodes) => currentNodes.concat(nextNode))
    setSelectedNodeId(id)
  }

  const handleNodesChange = (changes: NodeChange[]) => {
    setNodes((currentNodes) => applyNodeChanges(changes, currentNodes))
  }

  const handleEdgesChange = (changes: EdgeChange[]) => {
    setEdges((currentEdges) => applyEdgeChanges(changes, currentEdges))
  }

  const updateSelectedNode = (
    field: keyof WorkflowNodeData,
    value: WorkflowNodeData[keyof WorkflowNodeData],
  ) => {
    if (!selectedNodeId) {
      return
    }

    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        node.id === selectedNodeId
          ? {
              ...node,
              data: {
                ...node.data,
                [field]: value,
              },
            }
          : node,
      ),
    )
  }

  const handleDeleteSelectedNode = () => {
    if (!selectedNodeId) {
      return
    }

    const nextSelectedNode = nodes.find((node) => node.id !== selectedNodeId)?.id ?? ''

    setNodes((currentNodes) => currentNodes.filter((node) => node.id !== selectedNodeId))
    setEdges((currentEdges) =>
      currentEdges.filter(
        (edge) => edge.source !== selectedNodeId && edge.target !== selectedNodeId,
      ),
    )
    setSelectedNodeId(nextSelectedNode)
  }

  return (
    <ReactFlowProvider>
      <main className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Coze Workflow Builder</p>
            <h1>Workflow Editor Workspace</h1>
          </div>
          <div className="topbar__actions">
            <button className="button button--ghost" type="button">
              Save Draft
            </button>
            <button className="button button--ghost" type="button">
              Export JSON
            </button>
            <button className="button button--primary" type="button">
              Run Flow
            </button>
          </div>
        </header>

        <section className="workspace-grid">
          <aside className="panel sidebar">
            <div className="panel__header">
              <div>
                <p className="panel__eyebrow">Node Library</p>
                <h2>Add workflow steps</h2>
              </div>
            </div>
            <div className="sidebar__list">
              {nodeCatalog.map((item) => (
                <button
                  key={item.kind}
                  className="catalog-card"
                  type="button"
                  onClick={() => handleAddNode(item.kind)}
                >
                  <span className="catalog-card__accent" style={{ backgroundColor: item.accent }} />
                  <strong>{item.title}</strong>
                  <p>{item.description}</p>
                </button>
              ))}
            </div>
          </aside>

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
            <div className="canvas-shell">
              <ReactFlow
                fitView
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                onNodesChange={handleNodesChange}
                onEdgesChange={handleEdgesChange}
                onConnect={(connection) => setEdges((currentEdges) => addEdge(connection, currentEdges))}
                onNodeClick={(_, node) => setSelectedNodeId(node.id)}
                proOptions={{ hideAttribution: true }}
              >
                <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
                <MiniMap pannable zoomable />
                <Controls showInteractive={false} />
              </ReactFlow>
            </div>
          </section>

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
                    onChange={(event) => updateSelectedNode('title', event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>Description</span>
                  <textarea
                    value={selectedNode.data.subtitle}
                    onChange={(event) => updateSelectedNode('subtitle', event.target.value)}
                    rows={3}
                  />
                </label>

                <label className="field">
                  <span>Config Summary</span>
                  <textarea
                    value={selectedNode.data.configSummary}
                    onChange={(event) => updateSelectedNode('configSummary', event.target.value)}
                    rows={5}
                  />
                </label>

                <div className="inspector__actions">
                  <button className="button button--ghost" type="button" disabled>
                    Duplicate
                  </button>
                  <button
                    className="button button--danger"
                    type="button"
                    onClick={handleDeleteSelectedNode}
                  >
                    Delete Node
                  </button>
                </div>
              </div>
            ) : (
              <p className="empty-state">Pick a node on the canvas to inspect its configuration.</p>
            )}
          </aside>
        </section>

        <section className="workspace-bottom">
          <section className="panel runtime">
            <div className="panel__header panel__header--split">
              <div>
                <p className="panel__eyebrow">Playground</p>
                <h2>Debug current workflow</h2>
              </div>
              <span className="status-pill status-pill--running">Execution mock</span>
            </div>
            <label className="field">
              <span>User message</span>
              <textarea
                readOnly
                rows={4}
                value="Summarize the latest project status and decide whether extra research is needed."
              />
            </label>
            <div className="runtime-summary">
              {runtimeSummary.map((item) => (
                <div key={item.label}>
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="panel logs">
            <div className="panel__header">
              <div>
                <p className="panel__eyebrow">Logs</p>
                <h2>Execution trace</h2>
              </div>
            </div>
            <div className="log-list">
              {runtimeLogs.map((log) => (
                <p key={log}>{log}</p>
              ))}
            </div>
          </section>
        </section>
      </main>
    </ReactFlowProvider>
  )
}

export default App
