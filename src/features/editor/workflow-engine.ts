import type { Edge, Node as ReactFlowNode } from 'reactflow'

import type { WorkflowNodeData } from '../../types/workflow'

export type WorkflowRunState = 'idle' | 'running' | 'success' | 'error'

export type WorkflowRunResult = {
  lastRunAt: string
  logs: string[]
  nodeOutputs: Record<string, unknown>
  nodes: Array<ReactFlowNode<WorkflowNodeData>>
  status: WorkflowRunState
}

function resolveTemplate(
  value: string,
  context: Record<string, unknown>,
  playgroundInput: string,
) {
  return value.replace(/\{\{\s*([^}]+)\s*\}\}/g, (_, path) => {
    if (path === 'playground.input') {
      return playgroundInput
    }

    const result = path.split('.').reduce((current: unknown, segment: string) => {
      if (current && typeof current === 'object' && segment in current) {
        return (current as Record<string, unknown>)[segment]
      }

      return undefined
    }, context)

    return result == null ? '' : String(result)
  })
}

function getExecutionOrder(nodes: Array<ReactFlowNode<WorkflowNodeData>>, edges: Edge[]) {
  const indegree = new Map(nodes.map((node) => [node.id, 0]))
  const outgoing = new Map(nodes.map((node) => [node.id, [] as string[]]))

  edges.forEach((edge) => {
    indegree.set(edge.target, (indegree.get(edge.target) ?? 0) + 1)
    outgoing.get(edge.source)?.push(edge.target)
  })

  const queue = nodes.filter((node) => (indegree.get(node.id) ?? 0) === 0).map((node) => node.id)
  const orderedIds: string[] = []

  while (queue.length > 0) {
    const nodeId = queue.shift()

    if (!nodeId) {
      break
    }

    orderedIds.push(nodeId)

    outgoing.get(nodeId)?.forEach((targetId) => {
      const nextDegree = (indegree.get(targetId) ?? 0) - 1

      indegree.set(targetId, nextDegree)

      if (nextDegree === 0) {
        queue.push(targetId)
      }
    })
  }

  if (orderedIds.length !== nodes.length) {
    throw new Error('Workflow contains a cycle. Remove circular edges before running.')
  }

  return orderedIds
}

function setNodeStatus(
  nodes: Array<ReactFlowNode<WorkflowNodeData>>,
  nodeId: string,
  status: WorkflowNodeData['status'],
): Array<ReactFlowNode<WorkflowNodeData>> {
  return nodes.map((node) =>
    node.id === nodeId
      ? {
          ...node,
          data: {
            ...node.data,
            status,
          },
        }
      : node,
  )
}

export async function runWorkflow(input: {
  edges: Edge[]
  nodes: Array<ReactFlowNode<WorkflowNodeData>>
  playgroundInput: string
}): Promise<WorkflowRunResult> {
  const executionOrder = getExecutionOrder(input.nodes, input.edges)
  const nodeMap = new Map(input.nodes.map((node) => [node.id, node]))
  const context: Record<string, unknown> = {
    playground: {
      input: input.playgroundInput,
    },
  }
  const logs: string[] = []
  const outputs: Record<string, unknown> = {}
  let runtimeNodes: Array<ReactFlowNode<WorkflowNodeData>> = input.nodes.map((node) => ({
    ...node,
    data: {
      ...node.data,
      status: 'idle',
    },
  }))

  for (const nodeId of executionOrder) {
    const node = nodeMap.get(nodeId)

    if (!node) {
      continue
    }

    runtimeNodes = setNodeStatus(runtimeNodes, nodeId, 'running')

    let output: unknown

    switch (node.data.kind) {
      case 'start':
        output = {
          inputKey: node.data.config.inputKey,
          message: input.playgroundInput,
          welcomeMessage: node.data.config.welcomeMessage,
        }
        break
      case 'llm':
        output = {
          answer: `Mock answer: ${resolveTemplate(node.data.config.systemPrompt, context, input.playgroundInput)}`,
          confidence: 0.82,
          model: node.data.config.model,
        }
        break
      case 'condition': {
        const left = resolveTemplate(node.data.config.leftOperand, context, input.playgroundInput)
        const right = resolveTemplate(node.data.config.rightOperand, context, input.playgroundInput)
        const result =
          node.data.config.operator === 'contains'
            ? left.includes(right)
            : node.data.config.operator === 'equals'
              ? left === right
              : Number(left) >= Number(right)

        output = { result, left, right }
        break
      }
      case 'http-request':
        output = {
          method: node.data.config.method,
          url: resolveTemplate(node.data.config.url, context, input.playgroundInput),
          items: ['result-a', 'result-b'],
          path: node.data.config.responsePath,
        }
        break
      case 'end':
        output = {
          response: resolveTemplate(
            node.data.config.responseTemplate,
            context,
            input.playgroundInput,
          ),
          outputType: node.data.config.outputType,
        }
        break
    }

    outputs[nodeId] = output
    context[nodeId] = output
    runtimeNodes = setNodeStatus(runtimeNodes, nodeId, 'success')
    logs.push(`[${node.data.title}] ${JSON.stringify(output)}`)
  }

  return {
    nodes: runtimeNodes,
    logs,
    nodeOutputs: outputs,
    status: 'success',
    lastRunAt: new Date().toISOString(),
  }
}
