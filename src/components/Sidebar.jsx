import { useState, useRef } from 'react'
import { useStore } from '../hooks/useStore.js'
import { store, uid, DEFAULT_REQUEST } from '../store.js'
import ImportModal from './ImportModal.jsx'

const METHOD_COLOR = {
  GET: 'text-green-500',
  POST: 'text-yellow-500',
  PUT: 'text-blue-500',
  PATCH: 'text-purple-500',
  DELETE: 'text-red-500',
}

function resetRequest() {
  store.setState(s => ({
    ...s,
    currentRequest: structuredClone(DEFAULT_REQUEST),
    response: null,
  }))
}

function loadRequest(request) {
  store.setState(s => ({ ...s, currentRequest: { ...request }, response: null }))
}

function renameCollection(id, name) {
  store.setState(s => ({
    ...s,
    collections: s.collections.map(c => (c.id === id ? { ...c, name } : c)),
  }))
}

function removeCollection(id) {
  if (!window.confirm('Delete this collection and all its requests?')) return
  store.setState(s => ({
    ...s,
    collections: s.collections.filter(c => c.id !== id),
    currentRequest:
      s.currentRequest.collectionId === id
        ? { ...s.currentRequest, id: null, collectionId: null }
        : s.currentRequest,
  }))
}

function renameRequest(collectionId, requestId, name) {
  store.setState(s => ({
    ...s,
    collections: s.collections.map(c =>
      c.id !== collectionId
        ? c
        : { ...c, requests: c.requests.map(r => (r.id === requestId ? { ...r, name } : r)) }
    ),
    currentRequest:
      s.currentRequest.id === requestId
        ? { ...s.currentRequest, name }
        : s.currentRequest,
  }))
}

function removeRequest(collectionId, requestId) {
  if (!window.confirm('Delete this request?')) return
  store.setState(s => ({
    ...s,
    collections: s.collections.map(c =>
      c.id !== collectionId
        ? c
        : { ...c, requests: c.requests.filter(r => r.id !== requestId) }
    ),
    currentRequest:
      s.currentRequest.id === requestId
        ? { ...s.currentRequest, id: null, collectionId: null }
        : s.currentRequest,
  }))
}

export default function Sidebar({ onSave }) {
  const { collections, currentRequest } = useStore()
  const [collapsed, setCollapsed] = useState({})
  const [editingId, setEditingId] = useState(null)
  const [editingDraft, setEditingDraft] = useState('')
  const [importData, setImportData] = useState(null)
  const fileInputRef = useRef(null)

  function handleExport() {
    const json = store.exportJSON()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    const date = new Date().toISOString().split('T')[0]
    a.download = `api-sandbox-${date}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  function handleFileSelect(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      try {
        const data = JSON.parse(ev.target.result)
        if (!Array.isArray(data.collections) && !Array.isArray(data.environments)) {
          throw new Error('Unrecognised format')
        }
        setImportData(data)
      } catch {
        window.alert('Invalid file — please select a valid API Sandbox export (.json).')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  function handleImport(mode) {
    store.importJSON(importData, mode)
    setImportData(null)
  }

  function startEdit(compositeId, currentName, e) {
    e?.stopPropagation()
    setEditingId(compositeId)
    setEditingDraft(currentName)
  }

  function commitEdit(type, collectionId, requestId) {
    const trimmed = editingDraft.trim()
    if (trimmed) {
      if (type === 'collection') renameCollection(collectionId, trimmed)
      else renameRequest(collectionId, requestId, trimmed)
    }
    setEditingId(null)
  }

  function toggleCollapsed(id) {
    setCollapsed(prev => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <aside className="w-64 flex-shrink-0 flex flex-col bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800">
      {/* New Request */}
      <div className="p-3 border-b border-gray-200 dark:border-gray-800">
        <button
          onClick={resetRequest}
          className="w-full py-1.5 px-3 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
        >
          + New Request
        </button>
      </div>

      {/* Collections list */}
      <div className="flex-1 overflow-y-auto py-1">
        {collections.length === 0 && (
          <p className="text-xs text-gray-400 dark:text-gray-600 text-center mt-10 px-4 leading-relaxed">
            No collections yet.
            <br />
            Build a request and click Save.
          </p>
        )}

        {collections.map(collection => {
          const isOpen = !collapsed[collection.id]
          const colEditId = `col-${collection.id}`

          return (
            <div key={collection.id}>
              {/* Collection header */}
              <div className="group flex items-center gap-1 px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-800/60 cursor-pointer select-none">
                <span
                  className="text-gray-400 dark:text-gray-600 text-[9px] w-3 flex-shrink-0"
                  onClick={() => toggleCollapsed(collection.id)}
                >
                  {isOpen ? '▼' : '▶'}
                </span>

                {editingId === colEditId ? (
                  <input
                    autoFocus
                    value={editingDraft}
                    onChange={e => setEditingDraft(e.target.value)}
                    onBlur={() => commitEdit('collection', collection.id)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') commitEdit('collection', collection.id)
                      if (e.key === 'Escape') setEditingId(null)
                    }}
                    onClick={e => e.stopPropagation()}
                    className="flex-1 text-xs px-1.5 py-0.5 bg-white dark:bg-gray-800 border border-blue-400 rounded outline-none min-w-0"
                  />
                ) : (
                  <span
                    className="flex-1 text-xs font-semibold text-gray-700 dark:text-gray-300 truncate"
                    onClick={() => toggleCollapsed(collection.id)}
                  >
                    {collection.name}
                  </span>
                )}

                <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                  <button
                    onClick={e => startEdit(colEditId, collection.name, e)}
                    title="Rename"
                    className="p-0.5 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 rounded"
                  >
                    <PencilIcon />
                  </button>
                  <button
                    onClick={e => { e.stopPropagation(); removeCollection(collection.id) }}
                    title="Delete collection"
                    className="p-0.5 text-gray-400 hover:text-red-500 rounded"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>

              {/* Requests */}
              {isOpen &&
                collection.requests.map(request => {
                  const isActive = request.id === currentRequest.id
                  const reqEditId = `req-${request.id}`

                  return (
                    <div
                      key={request.id}
                      data-request-id={request.id}
                      onClick={() => loadRequest(request)}
                      className={`group flex items-center gap-1 pl-5 pr-2 py-1.5 cursor-pointer select-none ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-900/20'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800/60'
                      }`}
                    >
                      <span
                        className={`text-[10px] font-bold w-9 flex-shrink-0 ${
                          METHOD_COLOR[request.method] ?? 'text-gray-500'
                        }`}
                      >
                        {request.method}
                      </span>

                      {editingId === reqEditId ? (
                        <input
                          autoFocus
                          value={editingDraft}
                          onChange={e => setEditingDraft(e.target.value)}
                          onBlur={() => commitEdit('request', collection.id, request.id)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') commitEdit('request', collection.id, request.id)
                            if (e.key === 'Escape') setEditingId(null)
                          }}
                          onClick={e => e.stopPropagation()}
                          className="flex-1 text-xs px-1.5 py-0.5 bg-white dark:bg-gray-800 border border-blue-400 rounded outline-none min-w-0"
                        />
                      ) : (
                        <span
                          className={`flex-1 text-xs truncate ${
                            isActive
                              ? 'text-blue-700 dark:text-blue-300 font-medium'
                              : 'text-gray-600 dark:text-gray-400'
                          }`}
                        >
                          {request.name}
                        </span>
                      )}

                      <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                        <button
                          onClick={e => startEdit(reqEditId, request.name, e)}
                          title="Rename"
                          className="p-0.5 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 rounded"
                        >
                          <PencilIcon />
                        </button>
                        <button
                          onClick={e => { e.stopPropagation(); removeRequest(collection.id, request.id) }}
                          title="Delete request"
                          className="p-0.5 text-gray-400 hover:text-red-500 rounded"
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </div>
                  )
                })}
            </div>
          )
        })}
      </div>

      {/* Import / Export */}
      <div className="p-3 border-t border-gray-200 dark:border-gray-800 flex gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileSelect}
          className="sr-only"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 text-xs py-1.5 border border-gray-300 dark:border-gray-700 rounded text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          Import
        </button>
        <button
          onClick={handleExport}
          className="flex-1 text-xs py-1.5 border border-gray-300 dark:border-gray-700 rounded text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          Export
        </button>
      </div>

      {importData && (
        <ImportModal
          data={importData}
          onMerge={() => handleImport('merge')}
          onReplace={() => handleImport('replace')}
          onClose={() => setImportData(null)}
        />
      )}
    </aside>
  )
}

function PencilIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  )
}
