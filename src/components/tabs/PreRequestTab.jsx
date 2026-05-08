import CodeEditor from '../CodeEditor.jsx'

export default function PreRequestTab({ value, onChange, isDark }) {
  return (
    <div className="flex flex-col h-full p-3 gap-2">
      <p className="text-xs text-gray-400 dark:text-gray-600 flex-shrink-0">
        JavaScript executed before the request is sent.
        Use <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded font-mono">env</code> to read active environment variables.
      </p>
      <div className="flex-1 min-h-0">
        <CodeEditor
          value={value}
          onChange={onChange}
          language="javascript"
          isDark={isDark}
          minHeight="200px"
        />
      </div>
    </div>
  )
}
