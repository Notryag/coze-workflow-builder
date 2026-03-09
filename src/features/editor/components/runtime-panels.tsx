import { runtimeLogs, runtimeSummary } from '../editor-helpers'

export function RuntimePanels() {
  return (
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
  )
}
