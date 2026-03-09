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

import {
  createWorkflowNode,
  getNextNodeNumber,
  normalizeWorkflowNodeData,
} from '../features/editor/editor-helpers'
import { initialEdges, initialNodes } from '../features/editor/initial-workflow'
import {
  createWorkflowDocument,
  parseWorkflowDocument,
} from '../features/editor/editor-serialization'
import { runWorkflow as executeWorkflow } from '../features/editor/workflow-engine'
import type {
  WorkflowDocument,
  WorkflowNodeData,
  WorkflowNodeKind,
} from '../types/workflow'
import type { WorkflowRunState } from '../features/editor/workflow-engine'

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
  lastRunAt: string
  markSaved: () => void
  nodeOutputs: Record<string, unknown>
  playgroundInput: string
  renameWorkflow: (name: string) => void
  runStatus: WorkflowRunState
  runWorkflow: () => Promise<void>
  runtimeLogs: string[]
  selectNode: (nodeId: string) => void
  setPlaygroundInput: (value: string) => void
  updateSelectedNodeData: (data: WorkflowNodeData) => void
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

function normalizePersistedState(value: unknown): Partial<PersistedEditorState> {
  if (!value || typeof value !== 'object') {
    return {}
  }

  const state = value as Partial<PersistedEditorState>
  const nodes = Array.isArray(state.nodes)
    ? state.nodes.map((node) => ({
        ...node,
        data: normalizeWorkflowNodeData(node.data as WorkflowNodeData),
      }))
    : initialState.nodes
  const selectedNodeId =
    typeof state.selectedNodeId === 'string' && nodes.some((node) => node.id === state.selectedNodeId)
      ? state.selectedNodeId
      : nodes[0]?.id ?? ''

  return {
    ...state,
    nodes,
    selectedNodeId,
  }
}

export const useEditorStore = create<EditorState>()(
  persist<EditorState, [], [], PersistedEditorState>(
    (set, get) => ({
      ...initialState,
      playgroundInput:
        'Summarize the latest project status and decide whether extra research is needed.',
      runtimeLogs: [],
      nodeOutputs: {},
      runStatus: 'idle',
      lastRunAt: '',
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
      runWorkflow: async () => {
        set({ runStatus: 'running', runtimeLogs: ['[Engine] Starting workflow execution...'] })

        try {
          const result = await executeWorkflow({
            nodes: get().nodes,
            edges: get().edges,
            playgroundInput: get().playgroundInput,
          })

          set({
            nodes: result.nodes,
            runtimeLogs: result.logs,
            nodeOutputs: result.nodeOutputs,
            runStatus: result.status,
            lastRunAt: result.lastRunAt,
          })
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Workflow execution failed.'

          set({
            runStatus: 'error',
            runtimeLogs: [`[Engine] ${message}`],
          })
        }
      },
      setPlaygroundInput: (value) => set({ playgroundInput: value }),
      selectNode: (nodeId) => set({ selectedNodeId: nodeId }),
      updateSelectedNodeData: (data) =>
        set((currentState) => ({
          nodes: currentState.nodes.map((node) =>
            node.id === currentState.selectedNodeId
              ? {
                  ...node,
                  data,
                }
              : node,
          ),
          ...createTimestampState(),
        })),
    }),
    {
      name: 'coze-workflow-editor',
      storage: createJSONStorage(() => localStorage),
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...normalizePersistedState(persistedState),
      }),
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
