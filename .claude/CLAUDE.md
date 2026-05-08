# CLAUDE.md

Read this file at the start of every session. Also read `REQUIREMENTS.md` for full feature and business logic detail.

# Project Summary

API Sandbox is a single-page, zero-backend API testing tool (Postman-like).
Built entirely in the browser using React JS.
No server needeed.

## Language & Coding conventions

- **JavaScript only** — no TypeScript
- **ESM only** — use `import`/`export` everywhere; never `require()` or `module.exports`
- React functional components only — no class components
- No test files needed
- `.jsx` for components, `.js` for everything else
- State mutations go through store.js only — never write to localStorage directly elsewhere
- Use data-* attributes for DOM bindings, not class-based selectors

## Key constraints

- No backend. All logic runs client-side.
- No external auth flows. Bearer/API Key/Basic only.
- CORS is handled via an optional configurable proxy (not a server we own).
- State lives in localStorage. Export/import via JSON file.

## Tech approach

- fetch() for HTTP requests
- localStorage for persistence
- Blob + download link for export
- A JSON/code editor library (e.g. CodeMirror) for body and response highlighting
- Response tests run via eval() in a sandboxed try/catch with injected variables
 

## Variable interpolation

Variables use {{double_curly}} syntax.
Interpolation must happen at request time (not at save time) against the active environment.

## Response test runner

Tests are plain JS expressions (one per line) evaluated with:
  const status = response.status
  const json = await response.json() (if applicable)
  const headers = Object.fromEntries(response.headers)
Each line is wrapped in a try/catch and marked pass/fail.

---

## Tech stack (decided)

- **Scaffolding:** Vite + React (JSX, ESM-only)
- **Styling:** Tailwind CSS v3 — dark mode via `darkMode: 'class'`
- **Editor:** CodeMirror 6 (`codemirror`, `@codemirror/lang-json`, `@codemirror/theme-one-dark`)
- **Theme:** Both dark + light, toggled by adding/removing `dark` class on `<html>`

## Folder structure

```
src/
  components/     React UI components (one file per component)
  hooks/
    useStore.js   React hook — subscribes to store, returns full state
  store.js        Central state + localStorage persistence (uid export too)
  App.jsx         Root component — applies theme class, renders layout
  main.jsx        ReactDOM entry point
  index.css       Tailwind directives
```

## State shape (store.js)

```js
{
  collections: [],          // [{ id, name, requests: [...] }]
  environments: [],         // [{ id, name, variables: [{ key, value }] }]
  activeEnvironmentId: null,
  currentRequest: {
    id, collectionId, name, method, url,
    params, headers,
    body: { type: 'none'|'raw'|'form-data', raw: '' },
    auth: { type: 'none'|'bearer'|'api-key'|'basic', ... },
    preRequest: '',
    tests: '',
  },
  settings: {
    theme: 'dark'|'light',
    proxyMode: false,
    proxyUrl: 'https://corsproxy.io/?',
  },
}
```

## Milestones

| # | Name | Status |
|---|------|--------|
| 1 | Scaffold — Vite+React+Tailwind+CodeMirror, store.js, folder structure | ✅ Done |
| 2 | Layout shell — 3-panel layout, theme toggle | ✅ Done |
| 3 | Request Builder — method, URL bar, tabs | ✅ Done |
| 4 | Send + Response Viewer — fetch, status/time/size, tabs | ✅ Done |
| 5 | Collections — sidebar CRUD, save/load requests | ✅ Done |
| 6 | Environments — named envs modal, variable interpolation | ✅ Done |
| 7 | Response Tests — JS assertion runner, pass/fail badges | ✅ Done |
| 8 | CORS + Import/Export — proxy toggle, JSON export/import | ✅ Done |