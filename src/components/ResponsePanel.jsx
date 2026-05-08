import { useState, useEffect } from 'react'
import { useStore } from '../hooks/useStore.js'
import CodeEditor from './CodeEditor.jsx'

const TABS = ['Body', 'Headers', 'Tests']

function statusColor(status) {
  if (!status) return 'text-gray-400 dark:text-gray-600'
  if (status < 300) return 'text-green-500'
  if (status < 400) return 'text-yellow-500'
  return 'text-red-500'
}

function formatSize(bytes) {
  if (bytes == null) return '—'
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(1)} KB`
}

export default function ResponsePanel() {
  const { response, loading, settings } = useStore()
  const [activeTab, setActiveTab] = useState('Body')
  const [rawMode, setRawMode] = useState(false)
  const isDark = settings.theme === 'dark'

  const hasResponse = !loading && response != null
  const passCount = response?.testResults?.filter(t => t.passed).length ?? 0
  const totalCount = response?.testResults?.length ?? 0

  // Auto-navigate to Tests tab when failures arrive
  useEffect(() => {
    if (!response?.testResults?.length) return
    if (!response.testResults.every(t => t.passed)) {
      setActiveTab('Tests')
    }
  }, [response])

  return (
    <div className="h-72 flex flex-col flex-shrink-0 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
      {/* Status + tab bar */}
      <div className="flex items-center justify-between px-4 py-1.5 border-b border-gray-200 dark:border-gray-800 flex-shrink-0 min-h-[36px]">
        {/* Left: status */}
        <div className="flex items-center gap-4 text-xs">
          {loading && (
            <span className="flex items-center gap-1.5 text-gray-400">
              <span className="w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin inline-block" />
              Sending…
            </span>
          )}
          {!loading && !response && (
            <span className="text-gray-500 dark:text-gray-700">
              Send a request to see the response
            </span>
          )}
          {hasResponse && response.error && (
            <span className="text-red-500 font-medium">
              Error — {response.error}
            </span>
          )}
          {hasResponse && !response.error && (
            <>
              <span className={`font-semibold ${statusColor(response.status)}`}>
                {response.status} {response.statusText}
              </span>
              <span className="text-gray-400 dark:text-gray-600">{response.timeMs} ms</span>
              <span className="text-gray-400 dark:text-gray-600">{formatSize(response.sizeBytes)}</span>
            </>
          )}
        </div>

        {/* Right: tabs (only when there's a response) */}
        {hasResponse && !response.error && (
          <div className="flex">
            {TABS.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 text-xs border-b-2 transition-colors flex items-center gap-1 ${
                  activeTab === tab
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                {tab}
                {tab === 'Tests' && totalCount > 0 && (
                  <span className={`text-[10px] px-1 rounded-full leading-4 ${
                    passCount === totalCount
                      ? 'bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400'
                      : 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400'
                  }`}>
                    {passCount}/{totalCount}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto min-h-0">
        {/* No response / loading placeholder */}
        {!hasResponse && (
          <div className="h-full flex items-center justify-center">
            {!loading && (
              <p className="text-xs text-gray-500 dark:text-gray-700">
                Enter a URL above and press Send
              </p>
            )}
          </div>
        )}

        {/* Error state */}
        {hasResponse && response.error && (
          <div className="p-4">
            <p className="text-sm text-red-500 font-medium mb-1">Network Error</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">{response.error}</p>
            <p className="text-xs text-gray-400 dark:text-gray-600 mt-3">
              If this is a CORS error, try enabling the proxy in the top bar.
            </p>
          </div>
        )}

        {/* Body tab */}
        {hasResponse && !response.error && activeTab === 'Body' && (
          <div className="h-full flex flex-col">
            <div className="flex items-center gap-3 px-3 py-1 border-b border-gray-100 dark:border-gray-800/60 flex-shrink-0">
              <button
                onClick={() => setRawMode(false)}
                className={`text-xs transition-colors ${!rawMode ? 'text-blue-500' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
              >
                Pretty
              </button>
              <span className="text-gray-200 dark:text-gray-800">|</span>
              <button
                onClick={() => setRawMode(true)}
                className={`text-xs transition-colors ${rawMode ? 'text-blue-500' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
              >
                Raw
              </button>
            </div>

            <div className="flex-1 min-h-0 p-2 overflow-auto">
              {rawMode ? (
                <pre className="text-xs font-mono text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-all leading-relaxed">
                  {response.body}
                </pre>
              ) : (
                <CodeEditor
                  value={response.json != null
                    ? JSON.stringify(response.json, null, 2)
                    : response.body ?? ''}
                  language={response.json != null ? 'json' : 'text'}
                  isDark={isDark}
                  readOnly
                  minHeight="180px"
                />
              )}
            </div>
          </div>
        )}

        {/* Headers tab */}
        {hasResponse && !response.error && activeTab === 'Headers' && (
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800">
                <th className="text-left px-4 py-2 font-medium text-gray-500 dark:text-gray-500 w-2/5">Header</th>
                <th className="text-left px-4 py-2 font-medium text-gray-500 dark:text-gray-500">Value</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(response.headers).map(([key, value]) => (
                <tr key={key} className="border-b border-gray-100 dark:border-gray-800/60 hover:bg-gray-50 dark:hover:bg-gray-900/40">
                  <td className="px-4 py-2 font-mono text-blue-600 dark:text-blue-400">{key}</td>
                  <td className="px-4 py-2 font-mono text-gray-700 dark:text-gray-300 break-all">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Tests tab */}
        {hasResponse && !response.error && activeTab === 'Tests' && (
          <div className="p-3 flex flex-col gap-1.5">
            {totalCount === 0 ? (
              <p className="text-xs text-gray-400 dark:text-gray-600">
                No tests defined. Write assertions in the Tests tab of the request builder.
              </p>
            ) : (
              <>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {passCount} of {totalCount} passed
                  </span>
                </div>
                {response.testResults.map((result, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-2 text-xs px-3 py-2 rounded ${
                      result.passed
                        ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                        : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                    }`}
                  >
                    <span className="font-bold flex-shrink-0 mt-px">{result.passed ? '✓' : '✗'}</span>
                    <div className="min-w-0">
                      <code className="font-mono break-all">{result.line}</code>
                      {result.error && (
                        <p className="text-[10px] mt-0.5 opacity-75">↳ {result.error}</p>
                      )}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
