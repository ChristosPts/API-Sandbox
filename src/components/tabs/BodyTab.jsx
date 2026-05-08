import CodeEditor from '../CodeEditor.jsx'
import KeyValueTable from '../KeyValueTable.jsx'

const BODY_TYPES = ['none', 'raw', 'form-data']

export default function BodyTab({ body, onChange, isDark }) {
  return (
    <div className="flex flex-col h-full p-3 gap-3">
      {/* Type selector */}
      <div className="flex items-center gap-4 flex-shrink-0">
        {BODY_TYPES.map(type => (
          <label key={type} className="flex items-center gap-1.5 cursor-pointer text-xs text-gray-600 dark:text-gray-400">
            <input
              type="radio"
              name="body-type"
              value={type}
              checked={body.type === type}
              onChange={() => onChange({ ...body, type })}
              className="accent-blue-500"
            />
            <span className="capitalize">{type}</span>
          </label>
        ))}
      </div>

      {body.type === 'none' && (
        <p className="text-xs text-gray-300 dark:text-gray-700 text-center py-6">
          No body will be sent with this request.
        </p>
      )}

      {body.type === 'raw' && (
        <div className="flex-1 min-h-0">
          <CodeEditor
            value={body.raw}
            onChange={raw => onChange({ ...body, raw })}
            language="json"
            isDark={isDark}
            minHeight="200px"
          />
        </div>
      )}

      {body.type === 'form-data' && (
        <div className="flex-1 min-h-0">
          <KeyValueTable
            rows={body.formData ?? []}
            onChange={formData => onChange({ ...body, formData })}
            keyPlaceholder="Field"
            valuePlaceholder="Value"
          />
        </div>
      )}
    </div>
  )
}
