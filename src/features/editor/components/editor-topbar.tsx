import { useRef } from 'react'
import type { ChangeEvent } from 'react'

import { parseWorkflowDocument } from '../editor-serialization'
import { useEditorStore } from '../../../store/editor-store'

function formatSavedAt(value: string) {
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(value))
}

export function EditorTopbar() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const exportWorkflow = useEditorStore((state) => state.exportWorkflow)
  const importWorkflow = useEditorStore((state) => state.importWorkflow)
  const lastSavedAt = useEditorStore((state) => state.lastSavedAt)
  const markSaved = useEditorStore((state) => state.markSaved)
  const name = useEditorStore((state) => state.name)
  const renameWorkflow = useEditorStore((state) => state.renameWorkflow)
  const runStatus = useEditorStore((state) => state.runStatus)
  const runWorkflow = useEditorStore((state) => state.runWorkflow)

  const handleExport = () => {
    const workflow = exportWorkflow()
    const blob = new Blob([JSON.stringify(workflow, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `${workflow.name.toLowerCase().replace(/\s+/g, '-') || 'workflow'}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    try {
      const text = await file.text()
      const parsed = parseWorkflowDocument(JSON.parse(text))

      importWorkflow(parsed)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid workflow JSON.'
      window.alert(message)
    } finally {
      event.target.value = ''
    }
  }

  return (
    <header className="topbar">
      <div className="topbar__identity">
        <p className="eyebrow">Coze Workflow Builder</p>
        <input
          className="workflow-name-input"
          value={name}
          onChange={(event) => renameWorkflow(event.target.value)}
        />
        <p className="topbar__meta">Auto-saved at {formatSavedAt(lastSavedAt)}</p>
      </div>
      <div className="topbar__actions">
        <input
          ref={fileInputRef}
          hidden
          type="file"
          accept="application/json"
          onChange={handleImportFile}
        />
        <button className="button button--ghost" type="button" onClick={markSaved}>
          Save Draft
        </button>
        <button className="button button--ghost" type="button" onClick={handleImportClick}>
          Import JSON
        </button>
        <button className="button button--ghost" type="button" onClick={handleExport}>
          Export JSON
        </button>
        <button
          className="button button--primary"
          type="button"
          onClick={() => void runWorkflow()}
          disabled={runStatus === 'running'}
        >
          {runStatus === 'running' ? 'Running...' : 'Run Flow'}
        </button>
      </div>
    </header>
  )
}
