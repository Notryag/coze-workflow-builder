import { addEdge, applyEdgeChanges, applyNodeChanges } from 'reactflow'
import type {
  Connection,
  Edge,
  EdgeChange,
  Node as ReactFlowNode,
  NodeChange,
  XYPosition,
} from 'reactflow'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { createWorkflowNode, getNextNodeNumber } from '../features/editor/editor-helpers'
import { initialEdges, initialNodes } from '../features/editor/initial-workflow'
import type { WorkflowNodeData, WorkflowNodeKind } from '../types/workflow'

type PersistedEditorState = {
  edges: Edge[]
  nodes: Array<ReactFlowNode<WorkflowNodeData>>
  selectedNodeId: string
}

type EditorState = PersistedEditorState & {
  addNode: (kind: WorkflowNodeKind, position: XYPosition) => string
  applyEdgeChanges: (changes: EdgeChange[]) => void
  applyNodeChanges: (changes: NodeChange[]) => void
  connectNodes: (connection: Connection) => void
  deleteSelectedNode: () => void
  selectNode: (nodeId: string) => void
  updateSelectedNode: (
    field: keyof WorkflowNodeData,
    value: WorkflowNodeData[keyof WorkflowNodeData],
  ) => void
}

const initialState: PersistedEditorState = {
  nodes: initialNodes,
  edges: initialEdges,
  selectedNodeId: initialNodes[1]?.id ?? '',
}

export const useEditorStore = create<EditorState>()(
  persist(
    (set) => ({
      ...initialState,
      addNode: (kind, position) => {
        const nextState = (() => {
          let createdNodeId = ''

          set((currentState) => {
            const nextNumber = getNextNodeNumber(currentState.nodes, kind)
            const nextNode = createWorkflowNode(kind, nextNumber, position)
            createdNodeId = nextNode.id

            return {
              nodes: currentState.nodes.concat(nextNode),
              selectedNodeId: nextNode.id,
            }
          })

          return createdNodeId
        })()

        return nextState
      },
      applyEdgeChanges: (changes) =>
        set((currentState) => ({
          edges: applyEdgeChanges(changes, currentState.edges),
        })),
      applyNodeChanges: (changes) =>
        set((currentState) => ({
          nodes: applyNodeChanges(changes, currentState.nodes),
        })),
      connectNodes: (connection) =>
        set((currentState) => ({
          edges: addEdge(connection, currentState.edges),
        })),
      deleteSelectedNode: () =>
        set((currentState) => {
          if (!currentState.selectedNodeId) {
            return currentState
          }

          const nextSelectedNode =
            currentState.nodes.find((node) => node.id !== currentState.selectedNodeId)?.id ?? ''

          return {
            nodes: currentState.nodes.filter((node) => node.id !== currentState.selectedNodeId),
            edges: currentState.edges.filter(
              (edge) =>
                edge.source !== currentState.selectedNodeId &&
                edge.target !== currentState.selectedNodeId,
            ),
            selectedNodeId: nextSelectedNode,
          }
        }),
      selectNode: (nodeId) => set({ selectedNodeId: nodeId }),
      updateSelectedNode: (field, value) =>
        set((currentState) => ({
          nodes: currentState.nodes.map((node) =>
            node.id === currentState.selectedNodeId
              ? {
                  ...node,
                  data: {
                    ...node.data,
                    [field]: value,
                  },
                }
              : node,
          ),
        })),
    }),
    {
      name: 'coze-workflow-editor',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        nodes: state.nodes,
        edges: state.edges,
        selectedNodeId: state.selectedNodeId,
      }),
    },
  ),
)
