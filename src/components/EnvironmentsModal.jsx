import { useState, useEffect } from 'react'
import { useStore } from '../hooks/useStore.js'
import { store, uid } from '../store.js'
import KeyValueTable from './KeyValueTable.jsx'

export default function EnvironmentsModal({ onClose }) {
  const { environments, activeEnvironmentId } = useStore()
  const [selectedEnvId, setSelectedEnvId] = useState(
    environments.find(e => e.id === activeEnvironmentId)?.id ??
      environments[0]?.id ??
      null
  )
  const [editingId, setEditingId] = useState(null)
  const [editingDraft, setEditingDraft] = useState('')

  // Keep selectedEnvId valid when an environment is deleted
  useEffect(() => {
    if (selectedEnvId && !environments.find(e => e.id === selectedEnvId)) {
      setSelectedEnvId(environments[0]?.id ?? null)
    }
  }, [environments, selectedEnvId])

  const selectedEnv = environments.find(e => e.id === selectedEnvId) ?? null
  const isActive = activeEnvironmentId === selectedEnvId

  function addEnvironment() {
    const id = uid()
    store.setState(s => ({
      ...s,
      environments: [...s.environments, { id, name: 'New Environment', variables: [] }],
    }))
    setSelectedEnvId(id)
    setEditingId(id)
    setEditingDraft('New Environment')
  }

  function deleteEnvironment(id) {
    if (!window.confirm('Delete this environment?')) return
    store.setState(s => ({
      ...s,
      environments: s.environments.filter(e => e.id !== id),
      activeEnvironmentId: s.activeEnvironmentId === id ? null : s.activeEnvironmentId,
    }))
  }

  function commitRename(id) {
    const trimmed = editingDraft.trim()
    if (trimmed) {
      store.setState(s => ({
        ...s,
        environments: s.environments.map(e => (e.id === id ? { ...e, name: trimmed } : e)),
      }))
    }
    setEditingId(null)
  }

  function toggleActive() {
    store.setState(s => ({
      ...s,
      activeEnvironmentId: s.activeEnvironmentId === selectedEnvId ? null : selectedEnvId,
    }))
  }

  function updateVariables(variables) {
    if (!selectedEnvId) return
    store.setState(s => ({
      ...s,
      environments: s.environments.map(e =>
        e.id === selectedEnvId ? { ...e, variables } : e
      ),
    }))
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-2xl border border-gray-200 dark:border-gray-700 w-[700px] h-[460px] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex-shrink-0">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            Manage Environments
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-lg leading-none"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 min-h-0">
          {/* Left: environment list */}
          <div className="w-48 flex-shrink-0 border-r border-gray-200 dark:border-gray-800 flex flex-col">
            <div className="flex-1 overflow-y-auto py-1">
              {environments.length === 0 && (
                <p className="text-xs text-gray-400 dark:text-gray-600 text-center mt-6 px-3">
                  No environments yet
                </p>
              )}
              {environments.map(env => (
                <div
                  key={env.id}
                  onClick={() => setSelectedEnvId(env.id)}
                  className={`group flex items-center gap-1.5 px-3 py-2 cursor-pointer ${
                    selectedEnvId === env.id
                      ? 'bg-blue-50 dark:bg-blue-900/20'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-800/60'
                  }`}
                >
                  {/* Active indicator */}
                  <span
                    className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                      activeEnvironmentId === env.id
                        ? 'bg-green-500'
                        : 'bg-gray-200 dark:bg-gray-700'
                    }`}
                    title={activeEnvironmentId === env.id ? 'Active' : ''}
                  />

                  {editingId === env.id ? (
                    <input
                      autoFocus
                      value={editingDraft}
                      onChange={e => setEditingDraft(e.target.value)}
                      onBlur={() => commitRename(env.id)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') commitRename(env.id)
                        if (e.key === 'Escape') setEditingId(null)
                      }}
                      onClick={e => e.stopPropagation()}
                      className="flex-1 text-xs px-1.5 py-0.5 bg-white dark:bg-gray-800 border border-blue-400 rounded outline-none min-w-0"
                    />
                  ) : (
                    <span
                      className={`flex-1 text-xs truncate ${
                        selectedEnvId === env.id
                          ? 'text-blue-700 dark:text-blue-300 font-medium'
                          : 'text-gray-700 dark:text-gray-500'
                      }`}
                    >
                      {env.name}
                    </span>
                  )}

                  <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <button
                      onClick={e => {
                        e.stopPropagation()
                        setSelectedEnvId(env.id)
                        setEditingId(env.id)
                        setEditingDraft(env.name)
                      }}
                      title="Rename"
                      className="p-0.5 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 rounded"
                    >
                      <PencilIcon />
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); deleteEnvironment(env.id) }}
                      title="Delete"
                      className="p-0.5 text-gray-400 hover:text-red-500 rounded"
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 border-t border-gray-200 dark:border-gray-800">
              <button
                onClick={addEnvironment}
                className="w-full text-xs text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 transition-colors py-1"
              >
                + Add Environment
              </button>
            </div>
          </div>

          {/* Right: variable editor */}
          <div className="flex-1 flex flex-col min-w-0">
            {!selectedEnv ? (
              <div className="flex-1 flex items-center justify-center">
                <p className="text-xs text-gray-500 dark:text-gray-700">
                  Select an environment to edit its variables
                </p>
              </div>
            ) : (
              <>
                {/* Env toolbar */}
                <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-gray-800 flex-shrink-0">
                  <span className="text-xs font-medium text-gray-700 dark:">
                    {selectedEnv.name}
                  </span>
                  <button
                    onClick={toggleActive}
                    className={`text-xs px-3 py-1 rounded transition-colors ${
                      isActive
                        ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400'
                        : 'border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    {isActive ? '● Active' : 'Set Active'}
                  </button>
                </div>

                {/* Variables table */}
                <div className="flex-1 overflow-auto min-h-0">
                  <KeyValueTable
                    rows={selectedEnv.variables}
                    onChange={updateVariables}
                    keyPlaceholder="Variable"
                    valuePlaceholder="Value"
                    showEnabled={false}
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end px-6 py-3 border-t border-gray-200 dark:border-gray-800 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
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
