import { ReactFlowProvider } from 'reactflow'
import 'reactflow/dist/style.css'

import './App.css'
import { EditorWorkspace } from './features/editor/editor-workspace'

function App() {
  return (
    <ReactFlowProvider>
      <EditorWorkspace />
    </ReactFlowProvider>
  )
}

export default App
