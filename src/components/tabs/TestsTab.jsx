import CodeEditor from '../CodeEditor.jsx'

const VARS = [
  { name: 'status', desc: 'HTTP status code (number)' },
  { name: 'json', desc: 'Parsed response body (object or null)' },
  { name: 'headers', desc: 'Response headers (object)' },
  { name: 'body', desc: 'Raw response body (string)' },
  { name: 'responseTime', desc: 'Request duration in ms (number)' },
]

export default function TestsTab({ value, onChange, isDark }) {
  return (
    <div className="flex flex-col h-full p-3 gap-3">
      {/* Variable reference */}
      <div className="flex-shrink-0 text-xs text-gray-500 dark:text-gray-500">
        <span className="font-medium text-gray-600 dark:text-gray-400">Available variables —</span>
        {' '}
        {VARS.map((v, i) => (
          <span key={v.name}>
            <code
              className="bg-gray-100 dark:bg-gray-800 px-1 rounded font-mono text-gray-700 dark:text-gray-300"
              title={v.desc}
            >
              {v.name}
            </code>
            {i < VARS.length - 1 ? ', ' : ''}
          </span>
        ))}
      </div>

      {/* Example assertions */}
      <div className="flex-shrink-0 bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded px-3 py-2 font-mono text-[11px] text-gray-400 dark:text-gray-600 space-y-0.5">
        <div>status === 200</div>
        <div>json.id !== null</div>
        <div>headers["content-type"].includes("application/json")</div>
        <div>responseTime {'<'} 500</div>
        <div>body.includes("success")</div>
      </div>

      {/* Editor */}
      <div className="flex-1 min-h-0">
        <CodeEditor
          value={value}
          onChange={onChange}
          language="javascript"
          isDark={isDark}
          minHeight="140px"
        />
      </div>
    </div>
  )
}
