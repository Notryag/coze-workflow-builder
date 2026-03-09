import type {
  ConditionNodeConfig,
  EndNodeConfig,
  HttpRequestNodeConfig,
  LlmNodeConfig,
  StartNodeConfig,
  WorkflowNodeData,
} from '../../../types/workflow'
import { getDefaultNodeConfig } from '../editor-helpers'
import {
  conditionOptions,
  endOutputOptions,
  httpMethodOptions,
} from './config-field-options'
import { SelectField } from './select-field'

type NodeConfigFormProps = {
  nodeData: WorkflowNodeData
  onUpdateNodeData: (data: WorkflowNodeData) => void
}

export function NodeConfigForm({ nodeData, onUpdateNodeData }: NodeConfigFormProps) {
  switch (nodeData.kind) {
    case 'start': {
      const config = (nodeData.config ?? getDefaultNodeConfig('start')) as StartNodeConfig

      return (
        <>
          <label className="field"><span>Input Key</span><input value={config.inputKey} onChange={(event) => onUpdateNodeData({ ...nodeData, config: { ...config, inputKey: event.target.value } })} /></label>
          <label className="field">
            <span>Welcome Message</span>
            <textarea value={config.welcomeMessage} onChange={(event) => onUpdateNodeData({ ...nodeData, config: { ...config, welcomeMessage: event.target.value } })} rows={4} />
          </label>
        </>
      )
    }
    case 'llm': {
      const config = (nodeData.config ?? getDefaultNodeConfig('llm')) as LlmNodeConfig

      return (
        <>
          <label className="field"><span>Model</span><input value={config.model} onChange={(event) => onUpdateNodeData({ ...nodeData, config: { ...config, model: event.target.value } })} /></label>
          <label className="field">
            <span>System Prompt</span>
            <textarea value={config.systemPrompt} onChange={(event) => onUpdateNodeData({ ...nodeData, config: { ...config, systemPrompt: event.target.value } })} rows={5} />
          </label>
          <label className="field">
            <span>Temperature</span>
            <input type="number" min="0" max="2" step="0.1" value={config.temperature} onChange={(event) => onUpdateNodeData({ ...nodeData, config: { ...config, temperature: Number(event.target.value) } })} />
          </label>
        </>
      )
    }
    case 'condition': {
      const config = (nodeData.config ?? getDefaultNodeConfig('condition')) as ConditionNodeConfig

      return (
        <>
          <label className="field"><span>Left Operand</span><input value={config.leftOperand} onChange={(event) => onUpdateNodeData({ ...nodeData, config: { ...config, leftOperand: event.target.value } })} /></label>
          <SelectField label="Operator" value={config.operator} onChange={(value) => onUpdateNodeData({ ...nodeData, config: { ...config, operator: value as ConditionNodeConfig['operator'] } })} options={conditionOptions} />
          <label className="field"><span>Right Operand</span><input value={config.rightOperand} onChange={(event) => onUpdateNodeData({ ...nodeData, config: { ...config, rightOperand: event.target.value } })} /></label>
        </>
      )
    }
    case 'http-request': {
      const config = (nodeData.config ?? getDefaultNodeConfig('http-request')) as HttpRequestNodeConfig

      return (
        <>
          <SelectField label="Method" value={config.method} onChange={(value) => onUpdateNodeData({ ...nodeData, config: { ...config, method: value as HttpRequestNodeConfig['method'] } })} options={httpMethodOptions} />
          <label className="field"><span>Request URL</span><input value={config.url} onChange={(event) => onUpdateNodeData({ ...nodeData, config: { ...config, url: event.target.value } })} /></label>
          <label className="field"><span>Response Path</span><input value={config.responsePath} onChange={(event) => onUpdateNodeData({ ...nodeData, config: { ...config, responsePath: event.target.value } })} /></label>
        </>
      )
    }
    case 'end': {
      const config = (nodeData.config ?? getDefaultNodeConfig('end')) as EndNodeConfig

      return (
        <>
          <SelectField label="Output Type" value={config.outputType} onChange={(value) => onUpdateNodeData({ ...nodeData, config: { ...config, outputType: value as EndNodeConfig['outputType'] } })} options={endOutputOptions} />
          <label className="field">
            <span>Response Template</span>
            <textarea value={config.responseTemplate} onChange={(event) => onUpdateNodeData({ ...nodeData, config: { ...config, responseTemplate: event.target.value } })} rows={4} />
          </label>
        </>
      )
    }
  }
}
