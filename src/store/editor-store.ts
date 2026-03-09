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
import {
  createWorkflowDocument,
  parseWorkflowDocument,
} from '../features/editor/editor-serialization'
import type { WorkflowDocument, WorkflowNodeData, WorkflowNodeKind } from '../types/workflow'

type PersistedEditorState = {
  id: string
  edges: Edge[]
  lastSavedAt: string
  name: string
  nodes: Array<ReactFlowNode<WorkflowNodeData>>
  selectedNodeId: string
  updatedAt: string
  version: string
}

type EditorState = PersistedEditorState & {
  addNode: (kind: WorkflowNodeKind, position: XYPosition) => string
  applyEdgeChanges: (changes: EdgeChange[]) => void
  applyNodeChanges: (changes: NodeChange[]) => void
  connectNodes: (connection: Connection) => void
  deleteSelectedNode: () => void
  exportWorkflow: () => WorkflowDocument
  importWorkflow: (document: WorkflowDocument) => void
  markSaved: () => void
  renameWorkflow: (name: string) => void
  selectNode: (nodeId: string) => void
  updateSelectedNode: (
    field: keyof WorkflowNodeData,
    value: WorkflowNodeData[keyof WorkflowNodeData],
  ) => void
}

const initialDocument = createWorkflowDocument({
  name: 'Resume Workflow Demo',
  nodes: initialNodes,
  edges: initialEdges,
  selectedNodeId: initialNodes[1]?.id ?? '',
})

const initialState: PersistedEditorState = {
  ...initialDocument,
  lastSavedAt: initialDocument.updatedAt,
}

function createTimestampState() {
  const timestamp = new Date().toISOString()

  return {
    updatedAt: timestamp,
    lastSavedAt: timestamp,
  }
}

export const useEditorStore = create<EditorState>()(
  persist<EditorState, [], [], PersistedEditorState>(
    (set, get) => ({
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
              ...createTimestampState(),
            }
          })

          return createdNodeId
        })()

        return nextState
      },
      applyEdgeChanges: (changes) =>
        set((currentState) => ({
          edges: applyEdgeChanges(changes, currentState.edges),
          ...createTimestampState(),
        })),
      applyNodeChanges: (changes) =>
        set((currentState) => ({
          nodes: applyNodeChanges(changes, currentState.nodes),
          ...createTimestampState(),
        })),
      connectNodes: (connection) =>
        set((currentState) => ({
          edges: addEdge(connection, currentState.edges),
          ...createTimestampState(),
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
            ...createTimestampState(),
          }
        }),
      exportWorkflow: () =>
        createWorkflowDocument({
          id: get().id,
          name: get().name,
          nodes: get().nodes,
          edges: get().edges,
          selectedNodeId: get().selectedNodeId,
          updatedAt: get().updatedAt,
        }),
      importWorkflow: (document) => {
        const parsedDocument = parseWorkflowDocument(document)

        set({
          ...parsedDocument,
          lastSavedAt: new Date().toISOString(),
        })
      },
      markSaved: () =>
        set(() => {
          const timestamp = new Date().toISOString()

          return {
            updatedAt: timestamp,
            lastSavedAt: timestamp,
          }
        }),
      renameWorkflow: (name) =>
        set(() => ({
          name,
          ...createTimestampState(),
        })),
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
          ...createTimestampState(),
        })),
    }),
    {
      name: 'coze-workflow-editor',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        id: state.id,
        nodes: state.nodes,
        edges: state.edges,
        name: state.name,
        selectedNodeId: state.selectedNodeId,
        updatedAt: state.updatedAt,
        lastSavedAt: state.lastSavedAt,
        version: state.version,
      }),
    },
  ),
)
