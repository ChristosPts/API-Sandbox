import { store } from './store.js'

function interpolate(str, vars) {
  if (!str) return str ?? ''
  return str.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? `{{${key}}}`)
}

function runTests(testScript, responseData) {
  // Destructure into local scope so eval() can reference them directly
  // eslint-disable-next-line no-unused-vars
  const { status, json, headers, timeMs: responseTime, body } = responseData
  return testScript
    .split('\n')
    .map(l => l.trim())
    .filter(l => l && !l.startsWith('//'))
    .map(line => {
      try {
        // eslint-disable-next-line no-eval
        const result = eval(line)
        return { line, passed: !!result, error: null }
      } catch (e) {
        return { line, passed: false, error: e.message }
      }
    })
}

export async function executeRequest() {
  const { currentRequest, environments, activeEnvironmentId, settings } = store.getState()

  const activeEnv = environments.find(e => e.id === activeEnvironmentId)
  const vars = Object.fromEntries(
    (activeEnv?.variables ?? [])
      .filter(v => v.enabled !== false && v.key)
      .map(v => [v.key, v.value])
  )

  // Run pre-request script
  if (currentRequest.preRequest?.trim()) {
    try {
      const env = { ...vars } // eslint-disable-line no-unused-vars
      // eslint-disable-next-line no-new-func
      new Function('env', currentRequest.preRequest)(env)
    } catch (e) {
      console.warn('[Pre-request error]', e.message)
    }
  }

  store.setState(s => ({ ...s, loading: true, response: null }))

  try {
    // --- Build URL ---
    let url = interpolate(currentRequest.url, vars)

    // Append enabled query params
    const enabledParams = currentRequest.params.filter(p => p.enabled && p.key)
    if (enabledParams.length > 0) {
      const qs = enabledParams
        .map(p =>
          `${encodeURIComponent(interpolate(p.key, vars))}=${encodeURIComponent(interpolate(p.value, vars))}`
        )
        .join('&')
      url += (url.includes('?') ? '&' : '?') + qs
    }

    // API Key in query param
    const { auth } = currentRequest
    if (auth.type === 'api-key' && (auth.addTo ?? 'header') === 'query') {
      const k = encodeURIComponent(interpolate(auth.key ?? '', vars))
      const v = encodeURIComponent(interpolate(auth.value ?? '', vars))
      url += (url.includes('?') ? '&' : '?') + `${k}=${v}`
    }

    // Apply CORS proxy
    if (settings.proxyMode) {
      url = settings.proxyUrl + url
    }

    // --- Build headers ---
    const headers = {}
    currentRequest.headers.filter(h => h.enabled && h.key).forEach(h => {
      headers[interpolate(h.key, vars)] = interpolate(h.value, vars)
    })

    if (auth.type === 'bearer') {
      headers['Authorization'] = `Bearer ${interpolate(auth.token ?? '', vars)}`
    } else if (auth.type === 'api-key' && (auth.addTo ?? 'header') === 'header') {
      headers[interpolate(auth.key ?? '', vars)] = interpolate(auth.value ?? '', vars)
    } else if (auth.type === 'basic') {
      const creds = btoa(
        `${interpolate(auth.username ?? '', vars)}:${interpolate(auth.password ?? '', vars)}`
      )
      headers['Authorization'] = `Basic ${creds}`
    }

    // --- Build body ---
    let body = null
    const { body: reqBody, method } = currentRequest
    if (!['GET', 'HEAD'].includes(method)) {
      if (reqBody.type === 'raw') {
        body = interpolate(reqBody.raw, vars)
        if (!headers['Content-Type'] && !headers['content-type']) {
          headers['Content-Type'] = 'application/json'
        }
      } else if (reqBody.type === 'form-data') {
        const fd = new FormData()
        reqBody.formData?.filter(r => r.enabled && r.key).forEach(r => {
          fd.append(interpolate(r.key, vars), interpolate(r.value, vars))
        })
        body = fd
      }
    }

    const startTime = Date.now()
    const res = await fetch(url, { method, headers, body })
    const timeMs = Date.now() - startTime

    const rawBody = await res.text()
    const sizeBytes = new TextEncoder().encode(rawBody).length

    let json = null
    try { json = JSON.parse(rawBody) } catch { /* not JSON */ }

    const responseHeaders = Object.fromEntries(res.headers.entries())

    const testResults = currentRequest.tests?.trim()
      ? runTests(currentRequest.tests, {
          status: res.status,
          json,
          headers: responseHeaders,
          timeMs,
          body: rawBody,
        })
      : []

    store.setState(s => ({
      ...s,
      loading: false,
      response: {
        status: res.status,
        statusText: res.statusText,
        timeMs,
        sizeBytes,
        headers: responseHeaders,
        body: rawBody,
        json,
        testResults,
        error: null,
      },
    }))
  } catch (e) {
    store.setState(s => ({
      ...s,
      loading: false,
      response: {
        status: null,
        statusText: null,
        timeMs: null,
        sizeBytes: null,
        headers: {},
        body: null,
        json: null,
        testResults: [],
        error: e.message,
      },
    }))
  }
}
