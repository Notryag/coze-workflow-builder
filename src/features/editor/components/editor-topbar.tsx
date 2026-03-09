export function EditorTopbar() {
  return (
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
  )
}
