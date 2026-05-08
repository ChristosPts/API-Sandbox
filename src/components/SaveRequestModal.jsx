import { useState } from 'react'
import { useStore } from '../hooks/useStore.js'
import { store, uid } from '../store.js'

export default function SaveRequestModal({ onClose }) {
  const { collections, currentRequest } = useStore()
  const [name, setName] = useState(currentRequest.name || 'Untitled Request')
  const [collectionId, setCollectionId] = useState(collections[0]?.id ?? '__new__')
  const [newCollectionName, setNewCollectionName] = useState('New Collection')

  const isNewCollection = collectionId === '__new__'
  const canSave = name.trim() && (!isNewCollection || newCollectionName.trim())

  function handleSave() {
    if (!canSave) return

    const newColId = uid()
    const targetColId = isNewCollection ? newColId : collectionId

    // Preserve request ID when re-saving to the same collection
    const requestId =
      currentRequest.collectionId === targetColId && currentRequest.id
        ? currentRequest.id
        : uid()

    const requestToSave = {
      ...currentRequest,
      id: requestId,
      collectionId: targetColId,
      name: name.trim(),
    }

    store.setState(s => {
      let cols = s.collections

      if (isNewCollection) {
        cols = [...cols, { id: newColId, name: newCollectionName.trim(), requests: [] }]
      }

      cols = cols.map(c => {
        if (c.id !== targetColId) return c
        const exists = c.requests.some(r => r.id === requestToSave.id)
        return {
          ...c,
          requests: exists
            ? c.requests.map(r => (r.id === requestToSave.id ? requestToSave : r))
            : [...c.requests, requestToSave],
        }
      })

      return { ...s, collections: cols, currentRequest: requestToSave }
    })

    onClose()
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') handleSave()
    if (e.key === 'Escape') onClose()
  }

  const inputCls =
    'w-full text-sm px-3 py-2 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-blue-400 dark:focus:border-blue-500'
  const labelCls = 'block text-xs text-gray-500 dark:text-gray-400 mb-1.5'

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-2xl w-96 p-6 border border-gray-200 dark:border-gray-700">
        <h2 className="text-sm font-semibold mb-5 text-gray-900 dark:text-gray-100">
          Save Request
        </h2>

        <div className="flex flex-col gap-4">
          <div>
            <label className={labelCls}>Request name</label>
            <input
              autoFocus
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={handleKeyDown}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Save to collection</label>
            <select
              value={collectionId}
              onChange={e => setCollectionId(e.target.value)}
              className={inputCls}
            >
              {collections.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
              <option value="__new__">+ New collection…</option>
            </select>
          </div>

          {isNewCollection && (
            <div>
              <label className={labelCls}>Collection name</label>
              <input
                value={newCollectionName}
                onChange={e => setNewCollectionName(e.target.value)}
                onKeyDown={handleKeyDown}
                className={inputCls}
              />
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!canSave}
            className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}
