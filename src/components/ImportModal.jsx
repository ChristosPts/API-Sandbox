export default function ImportModal({ data, onMerge, onReplace, onClose }) {
  const collectionCount = data.collections?.length ?? 0
  const envCount = data.environments?.length ?? 0

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-2xl border border-gray-200 dark:border-gray-700 w-96 p-6">
        <h2 className="text-sm font-semibold mb-1 text-gray-900 dark:text-gray-100">
          Import Data
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
          Found in file:
        </p>

        <ul className="text-xs text-gray-700 dark:text-gray-300 mb-5 space-y-1 pl-4 list-disc">
          <li>
            <span className="font-medium">{collectionCount}</span>{' '}
            collection{collectionCount !== 1 ? 's' : ''}
          </li>
          <li>
            <span className="font-medium">{envCount}</span>{' '}
            environment{envCount !== 1 ? 's' : ''}
          </li>
        </ul>

        <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
          How would you like to import?
        </p>

        <div className="flex flex-col gap-2">
          <button
            onClick={onMerge}
            className="w-full text-sm py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors text-left"
          >
            <span className="font-medium">Merge</span>
            <span className="text-blue-200 ml-2 text-xs">Add to existing collections and environments</span>
          </button>
          <button
            onClick={onReplace}
            className="w-full text-sm py-2 px-4 border border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors text-left"
          >
            <span className="font-medium">Replace</span>
            <span className="text-red-400 dark:text-red-600 ml-2 text-xs">Overwrite all existing data</span>
          </button>
        </div>

        <div className="flex justify-end mt-4">
          <button
            onClick={onClose}
            className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 px-3 py-1.5"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
