import { uid } from '../store.js'

export default function KeyValueTable({ rows, onChange, keyPlaceholder = 'Key', valuePlaceholder = 'Value', showEnabled = true }) {
  function addRow() {
    onChange([...rows, { id: uid(), key: '', value: '', enabled: true }])
  }

  function updateRow(id, field, val) {
    onChange(rows.map(r => (r.id === id ? { ...r, [field]: val } : r)))
  }

  function removeRow(id) {
    onChange(rows.filter(r => r.id !== id))
  }

  function toggleRow(id) {
    onChange(rows.map(r => (r.id === id ? { ...r, enabled: !r.enabled } : r)))
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-800">
              {showEnabled && <th className="w-8" />}
              <th className="text-left px-3 py-2 font-medium text-gray-500 dark:text-gray-500 w-1/2">
                {keyPlaceholder}
              </th>
              <th className="text-left px-3 py-2 font-medium text-gray-500 dark:text-gray-500">
                {valuePlaceholder}
              </th>
              <th className="w-8" />
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr
                key={row.id}
                className="border-b border-gray-100 dark:border-gray-800/60 group hover:bg-gray-50 dark:hover:bg-gray-900/40"
              >
                {showEnabled && (
                  <td className="text-center px-2">
                    <input
                      type="checkbox"
                      checked={row.enabled}
                      onChange={() => toggleRow(row.id)}
                      className="accent-blue-500 cursor-pointer"
                    />
                  </td>
                )}
                <td className="px-1 py-1">
                  <input
                    value={row.key}
                    onChange={e => updateRow(row.id, 'key', e.target.value)}
                    placeholder={keyPlaceholder}
                    className={`w-full px-2 py-1.5 bg-transparent rounded border border-transparent focus:border-gray-300 dark:focus:border-gray-600 outline-none placeholder:text-gray-500 dark:placeholder:text-gray-700 ${showEnabled && !row.enabled ? 'opacity-40' : ''}`}
                  />
                </td>
                <td className="px-1 py-1">
                  <input
                    value={row.value}
                    onChange={e => updateRow(row.id, 'value', e.target.value)}
                    placeholder={valuePlaceholder}
                    className={`w-full px-2 py-1.5 bg-transparent rounded border border-transparent focus:border-gray-300 dark:focus:border-gray-600 outline-none placeholder:text-gray-500 dark:placeholder:text-gray-700 ${showEnabled && !row.enabled ? 'opacity-40' : ''}`}
                  />
                </td>
                <td className="text-center px-2">
                  <button
                    onClick={() => removeRow(row.id)}
                    className="text-gray-500 dark:text-gray-700 hover:text-red-400 dark:hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity text-base leading-none"
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p className="text-xs text-gray-500 dark:text-gray-700 text-center py-6">
            No rows yet
          </p>
        )}
      </div>
      <div className="px-3 py-2 border-t border-gray-100 dark:border-gray-800">
        <button
          onClick={addRow}
          className="text-xs text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
        >
          + Add row
        </button>
      </div>
    </div>
  )
}
