import { useEditorStore } from '../../../store/editor-store'

function formatRunTime(value: string) {
  if (!value) {
    return 'Not run yet'
  }

  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(value))
}

export function RuntimePanels() {
  const lastRunAt = useEditorStore((state) => state.lastRunAt)
  const nodeOutputs = useEditorStore((state) => state.nodeOutputs)
  const playgroundInput = useEditorStore((state) => state.playgroundInput)
  const runStatus = useEditorStore((state) => state.runStatus)
  const runtimeLogs = useEditorStore((state) => state.runtimeLogs)
  const setPlaygroundInput = useEditorStore((state) => state.setPlaygroundInput)
  const endOutput = Object.values(nodeOutputs).at(-1)

  return (
    <section className="workspace-bottom">
      <section className="panel runtime">
        <div className="panel__header panel__header--split">
          <div>
            <p className="panel__eyebrow">Playground</p>
            <h2>Debug current workflow</h2>
          </div>
          <span className={`status-pill status-pill--${runStatus}`}>{runStatus}</span>
        </div>
        <label className="field">
          <span>User message</span>
          <textarea
            rows={4}
            value={playgroundInput}
            onChange={(event) => setPlaygroundInput(event.target.value)}
          />
        </label>
        <div className="runtime-summary">
          <div>
            <span>Last run</span>
            <strong>{formatRunTime(lastRunAt)}</strong>
          </div>
          <div>
            <span>Status</span>
            <strong>{runStatus}</strong>
          </div>
          <div>
            <span>Node outputs</span>
            <strong>{Object.keys(nodeOutputs).length}</strong>
          </div>
        </div>
        <div className="runtime-result">
          <span>Latest result</span>
          <pre>{JSON.stringify(endOutput ?? { message: 'Run the workflow to see output.' }, null, 2)}</pre>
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
          {(runtimeLogs.length > 0 ? runtimeLogs : ['[Engine] No runs yet.']).map((log) => (
            <p key={log}>{log}</p>
          ))}
        </div>
      </section>
    </section>
  )
}
