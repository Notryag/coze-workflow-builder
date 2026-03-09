import type { NodeCatalogItem, WorkflowNodeKind } from '../../types/workflow'

export const nodeCatalog: NodeCatalogItem[] = [
  {
    kind: 'start',
    title: 'Start',
    description: 'Workflow entry point for user input and variables.',
    accent: '#f8b66d',
  },
  {
    kind: 'llm',
    title: 'LLM',
    description: 'Prompt a model with template variables and context.',
    accent: '#7dd3fc',
  },
  {
    kind: 'condition',
    title: 'Condition',
    description: 'Branch the workflow based on expressions and outputs.',
    accent: '#fda4af',
  },
  {
    kind: 'http-request',
    title: 'HTTP Request',
    description: 'Fetch external data from an API or webhook endpoint.',
    accent: '#86efac',
  },
  {
    kind: 'end',
    title: 'End',
    description: 'Finish the workflow and shape the final response.',
    accent: '#c4b5fd',
  },
]

export const nodeTitles: Record<WorkflowNodeKind, string> = nodeCatalog.reduce(
  (result, item) => {
    result[item.kind] = item.title
    return result
  },
  {} as Record<WorkflowNodeKind, string>,
)

export const nodeDescriptions: Record<WorkflowNodeKind, string> = nodeCatalog.reduce(
  (result, item) => {
    result[item.kind] = item.description
    return result
  },
  {} as Record<WorkflowNodeKind, string>,
)
