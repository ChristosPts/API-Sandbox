import { useState } from 'react'
import { useStore } from '../hooks/useStore.js'
import { store } from '../store.js'
import { executeRequest } from '../request.js'
import ParamsTab from './tabs/ParamsTab.jsx'
import HeadersTab from './tabs/HeadersTab.jsx'
import BodyTab from './tabs/BodyTab.jsx'
import AuthTab from './tabs/AuthTab.jsx'
import PreRequestTab from './tabs/PreRequestTab.jsx'
import TestsTab from './tabs/TestsTab.jsx'

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']

const METHOD_COLOR = {
  GET: 'text-green-500',
  POST: 'text-yellow-500',
  PUT: 'text-blue-500',
  PATCH: 'text-purple-500',
  DELETE: 'text-red-500',
}

const TABS = ['Params', 'Headers', 'Body', 'Auth', 'Pre-request', 'Tests']

function updateRequest(patch) {
  store.setState(s => ({
    ...s,
    currentRequest: typeof patch === 'function'
      ? patch(s.currentRequest)
      : { ...s.currentRequest, ...patch },
  }))
}

function tabBadge(tab, req, response) {
  switch (tab) {
    case 'Params': {
      const n = req.params.filter(r => r.enabled && r.key).length
      return n > 0 ? n : null
    }
    case 'Headers': {
      const n = req.headers.filter(r => r.enabled && r.key).length
      return n > 0 ? n : null
    }
    case 'Body':
      return req.body.type !== 'none' ? '●' : null
    case 'Auth':
      return req.auth.type !== 'none' ? '●' : null
    case 'Pre-request':
      return req.preRequest?.trim() ? '●' : null
    case 'Tests': {
      const results = response?.testResults
      if (results?.length > 0) {
        const passed = results.filter(t => t.passed).length
        return `${passed}/${results.length}`
      }
      return req.tests?.trim() ? '●' : null
    }
    default:
      return null
  }
}

export default function RequestPanel({ onSave }) {
  const { currentRequest, settings, loading, response } = useStore()
  const [activeTab, setActiveTab] = useState('Params')
  const isDark = settings.theme === 'dark'
  const { method, url } = currentRequest
  const testResults = response?.testResults ?? []
  const hasTestResults = testResults.length > 0
  const testsAllPassed = hasTestResults && testResults.every(t => t.passed)

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-white dark:bg-gray-950">
      {/* URL bar */}
      <div className="flex items-center gap-2 p-3 border-b border-gray-200 dark:border-gray-800 flex-shrink-0">
        <select
          value={method}
          onChange={e => updateRequest({ method: e.target.value })}
          className={`text-xs font-bold w-28 px-2 py-2 rounded border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 cursor-pointer focus:outline-none focus:border-blue-400 ${METHOD_COLOR[method]}`}
        >
          {METHODS.map(m => (
            <option key={m} value={m} className="text-gray-900 dark:text-gray-100 font-normal">
              {m}
            </option>
          ))}
        </select>

        <input
          value={url}
          onChange={e => updateRequest({ url: e.target.value })}
          placeholder="https://api.example.com/endpoint  or  {{base_url}}/path"
          className="flex-1 text-sm px-3 py-2 rounded border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-blue-400 dark:focus:border-blue-500 placeholder:text-gray-300 dark:placeholder:text-gray-700 font-mono"
        />

        <button
          onClick={executeRequest}
          disabled={loading || !url.trim()}
          className="px-5 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0 transition-colors"
        >
          {loading ? 'Sending…' : 'Send'}
        </button>

        <button
          onClick={onSave}
          disabled={loading}
          className="px-4 py-2 text-sm font-medium border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 rounded disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0 transition-colors"
        >
          Save
        </button>
      </div>

      {/* CORS Proxy row */}
      <div className="flex items-center gap-3 px-3 py-1.5 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/60 flex-shrink-0">
        <label className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-500 cursor-pointer select-none whitespace-nowrap">
          <input
            type="checkbox"
            checked={settings.proxyMode}
            onChange={e =>
              store.setState(s => ({ ...s, settings: { ...s.settings, proxyMode: e.target.checked } }))
            }
            className="accent-blue-500"
          />
          CORS Proxy
        </label>
        {settings.proxyMode && (
          <input
            value={settings.proxyUrl}
            onChange={e =>
              store.setState(s => ({ ...s, settings: { ...s.settings, proxyUrl: e.target.value } }))
            }
            placeholder="https://corsproxy.io/?"
            className="flex-1 text-xs px-2 py-0.5 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 font-mono text-gray-700 dark:text-gray-300 focus:outline-none focus:border-blue-400"
          />
        )}
        {!settings.proxyMode && (
          <span className="text-[11px] text-gray-500 dark:text-gray-700">
            Enable to route requests through a proxy and bypass CORS
          </span>
        )}
      </div>

      {/* Tab bar */}
      <div className="flex border-b border-gray-200 dark:border-gray-800 px-2 flex-shrink-0">
        {TABS.map(tab => {
          const badge = tabBadge(tab, currentRequest, response)
          const active = activeTab === tab
          const isTestResult = tab === 'Tests' && hasTestResults

          const badgeCls = isTestResult
            ? testsAllPassed
              ? 'bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400'
              : 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400'
            : active
              ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'

          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-2 text-xs border-b-2 transition-colors flex items-center gap-1.5 ${
                active
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {tab}
              {badge !== null && (
                <span className={`text-[10px] font-medium px-1 rounded-full leading-4 ${badgeCls}`}>
                  {badge}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-auto min-h-0">
        {activeTab === 'Params' && (
          <ParamsTab rows={currentRequest.params} onChange={params => updateRequest({ params })} />
        )}
        {activeTab === 'Headers' && (
          <HeadersTab rows={currentRequest.headers} onChange={headers => updateRequest({ headers })} />
        )}
        {activeTab === 'Body' && (
          <BodyTab
            body={currentRequest.body}
            onChange={body => updateRequest({ body })}
            isDark={isDark}
          />
        )}
        {activeTab === 'Auth' && (
          <AuthTab auth={currentRequest.auth} onChange={auth => updateRequest({ auth })} />
        )}
        {activeTab === 'Pre-request' && (
          <PreRequestTab
            value={currentRequest.preRequest}
            onChange={preRequest => updateRequest({ preRequest })}
            isDark={isDark}
          />
        )}
        {activeTab === 'Tests' && (
          <TestsTab
            value={currentRequest.tests}
            onChange={tests => updateRequest({ tests })}
            isDark={isDark}
          />
        )}
      </div>
    </div>
  )
}
