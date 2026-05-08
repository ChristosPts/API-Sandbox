const STORAGE_KEY = 'api_sandbox'

export const uid = () => Math.random().toString(36).slice(2, 10)

export const DEFAULT_REQUEST = {
  id: null,
  collectionId: null,
  name: 'Untitled Request',
  method: 'GET',
  url: '',
  params: [],
  headers: [],
  body: { type: 'none', raw: '', formData: [] },
  auth: { type: 'none' },
  preRequest: '',
  tests: '',
}

const DEFAULT_STATE = {
  collections: [],
  environments: [],
  activeEnvironmentId: null,
  currentRequest: DEFAULT_REQUEST,
  settings: {
    theme: 'dark',
    proxyMode: false,
    proxyUrl: 'https://corsproxy.io/?',
  },
  // Transient — not persisted to localStorage
  loading: false,
  response: null,
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return structuredClone(DEFAULT_STATE)
    return { ...structuredClone(DEFAULT_STATE), ...JSON.parse(raw) }
  } catch {
    return structuredClone(DEFAULT_STATE)
  }
}

function save(state) {
  const { loading, response, ...persistable } = state
  localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable))
}

let state = load()
const listeners = new Set()

export const store = {
  getState() {
    return state
  },

  setState(updater) {
    state = typeof updater === 'function' ? updater(state) : { ...state, ...updater }
    save(state)
    listeners.forEach(fn => fn(state))
  },

  subscribe(fn) {
    listeners.add(fn)
    return () => listeners.delete(fn)
  },

  exportJSON() {
    const { collections, environments } = state
    return JSON.stringify({ collections, environments }, null, 2)
  },

  importJSON(input, mode = 'merge') {
    const data = typeof input === 'string' ? JSON.parse(input) : input
    if (mode === 'replace') {
      store.setState(s => ({
        ...s,
        collections: data.collections ?? [],
        environments: data.environments ?? [],
      }))
    } else {
      store.setState(s => ({
        ...s,
        collections: [...s.collections, ...(data.collections ?? [])],
        environments: [...s.environments, ...(data.environments ?? [])],
      }))
    }
  },
}
