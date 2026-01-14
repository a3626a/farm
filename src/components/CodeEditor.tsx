import { useCallback } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { javascript } from '@codemirror/lang-javascript'
import { vscodeDark } from '@uiw/codemirror-theme-vscode'
import type { CodeExecution } from '../types'

interface Props {
  code: string
  onChange: (code: string) => void
  onRun: () => void
  onStop: () => void
  execution: CodeExecution | null
}

export function CodeEditor({ code, onChange, onRun, onStop, execution }: Props) {
  const handleChange = useCallback(
    (value: string) => {
      onChange(value)
    },
    [onChange]
  )

  const isRunning = execution?.running ?? false
  const hasError = execution?.error != null

  return (
    <div className={`flex flex-col h-full ${isRunning ? 'ring-2 ring-green-500' : hasError ? 'ring-2 ring-red-500' : ''}`}>
      <div className="bg-gray-800 text-gray-300 px-3 py-1 text-sm font-mono flex items-center gap-2">
        {isRunning ? (
          <button
            onClick={onStop}
            className="px-2 py-0.5 rounded text-xs font-semibold bg-red-600 hover:bg-red-700 text-white"
          >
            Stop
          </button>
        ) : (
          <button
            onClick={onRun}
            className="px-2 py-0.5 rounded text-xs font-semibold bg-green-600 hover:bg-green-700 text-white"
          >
            Run
          </button>
        )}
        <span>main.js</span>
        {isRunning && (
          <span className="text-green-400 text-xs animate-pulse">
            {execution?.executedStatements ?? 0}/{execution?.totalStatements ?? 0} statements
          </span>
        )}
        {hasError && <span className="text-red-400 text-xs">{execution?.error}</span>}
      </div>
      <CodeMirror
        value={code}
        onChange={handleChange}
        theme={vscodeDark}
        extensions={[javascript()]}
        placeholder="// Write your farming code here..."
        className="flex-1 overflow-auto text-sm"
        height="100%"
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: true,
          highlightActiveLine: true,
          foldGutter: true,
          autocompletion: true,
          bracketMatching: true,
          closeBrackets: true,
        }}
      />
    </div>
  )
}
