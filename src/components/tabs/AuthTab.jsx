const inputCls = 'w-full text-xs px-3 py-2 rounded border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-blue-400 dark:focus:border-blue-500'
const labelCls = 'block text-xs text-gray-500 dark:text-gray-400 mb-1.5'

export default function AuthTab({ auth, onChange }) {
  return (
    <div className="p-4 max-w-sm flex flex-col gap-4">
      {/* Type selector */}
      <div>
        <label className={labelCls}>Auth type</label>
        <select
          value={auth.type}
          onChange={e => onChange({ type: e.target.value })}
          className={inputCls}
        >
          <option value="none">No Auth</option>
          <option value="bearer">Bearer Token</option>
          <option value="api-key">API Key</option>
          <option value="basic">Basic Auth</option>
        </select>
      </div>

      {auth.type === 'none' && (
        <p className="text-xs text-gray-400 dark:text-gray-600">
          No authentication will be sent with this request.
        </p>
      )}

      {auth.type === 'bearer' && (
        <div>
          <label className={labelCls}>Token</label>
          <input
            value={auth.token ?? ''}
            onChange={e => onChange({ ...auth, token: e.target.value })}
            placeholder="Enter bearer token"
            className={inputCls}
          />
        </div>
      )}

      {auth.type === 'api-key' && (
        <>
          <div>
            <label className={labelCls}>Key name</label>
            <input
              value={auth.key ?? ''}
              onChange={e => onChange({ ...auth, key: e.target.value })}
              placeholder="X-API-Key"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Value</label>
            <input
              value={auth.value ?? ''}
              onChange={e => onChange({ ...auth, value: e.target.value })}
              placeholder="API key value"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Add to</label>
            <select
              value={auth.addTo ?? 'header'}
              onChange={e => onChange({ ...auth, addTo: e.target.value })}
              className={inputCls}
            >
              <option value="header">Request Header</option>
              <option value="query">Query Param</option>
            </select>
          </div>
        </>
      )}

      {auth.type === 'basic' && (
        <>
          <div>
            <label className={labelCls}>Username</label>
            <input
              value={auth.username ?? ''}
              onChange={e => onChange({ ...auth, username: e.target.value })}
              placeholder="Username"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Password</label>
            <input
              type="password"
              value={auth.password ?? ''}
              onChange={e => onChange({ ...auth, password: e.target.value })}
              placeholder="Password"
              className={inputCls}
            />
          </div>
        </>
      )}
    </div>
  )
}
