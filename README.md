# API Sandbox

A fully client-side API testing tool inspired by Postman. No backend, no account, no data leaving your browser.

![API Sandbox](https://img.shields.io/badge/built%20with-React-61dafb?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/bundled%20with-Vite-646cff?style=flat-square&logo=vite)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

---

## Features

- **Request builder** — method selector, URL bar with `{{variable}}` interpolation, tabbed options
- **Params & Headers** — key/value tables with per-row enable/disable toggles
- **Body** — raw JSON (syntax highlighted) or form-data
- **Auth** — Bearer token, API Key (header or query param), Basic Auth
- **Pre-request scripts** — JavaScript executed before each request
- **Response viewer** — status code, time, size, pretty-printed JSON, raw toggle, headers table
- **Response tests** — JS assertions evaluated after each request with pass/fail badges
- **Collections** — save, load, rename, delete requests organized into folders
- **Environments** — named variable sets (Dev, Staging, Prod) with one-click switching
- **CORS proxy** — configurable proxy URL to bypass browser CORS restrictions
- **Import / Export** — full state serialized to a single `.json` file; import with merge or replace
- **Dark / Light theme** — toggleable, persisted across sessions
- **Zero backend** — everything runs in the browser; state lives in `localStorage`

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or later
- npm 9 or later

### Install & run

```bash
git clone https://github.com/your-username/api-sandbox.git
cd api-sandbox
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for production

```bash
npm run build
```

Output goes to `dist/`. The built files are static — drop them on any web server or CDN.

---

## Usage

### Sending a request

1. Select an HTTP method from the dropdown (GET, POST, PUT, PATCH, DELETE)
2. Enter a URL — you can use `{{variable}}` placeholders if an environment is active
3. Fill in Params, Headers, Body, or Auth as needed
4. Click **Send**

### Variables & Environments

1. Click the ⚙ gear icon in the top bar to open **Manage Environments**
2. Create a named environment (e.g. `Dev`) and add variables:
   - `base_url` → `https://api.example.com`
   - `token` → `your-api-token`
3. Select the environment from the dropdown in the top bar
4. Use `{{base_url}}/users` in the URL — variables are substituted at request time

### Writing tests

Open the **Tests** tab in the request builder. Write one assertion per line:

```js
status === 200
json.id !== null
headers["content-type"].includes("application/json")
responseTime < 500
body.includes("success")
```

Available variables: `status`, `json`, `headers`, `body`, `responseTime`

Results appear in the **Tests** tab of the response panel after each request. Failing tests auto-navigate the panel to show results.

### Collections

- Click **+ New Request** to reset the builder
- Build your request, then click **Save** to store it in a collection
- Click any saved request in the sidebar to load it
- Hover a collection or request to reveal rename (✏) and delete (🗑) actions

### CORS Proxy

If a request fails due to CORS, enable the proxy checkbox below the URL bar. The default proxy is `https://corsproxy.io/?` — you can substitute any compatible proxy URL.

### Import / Export

- **Export** — click Export in the sidebar to download a `.json` snapshot of all collections and environments
- **Import** — click Import to open a file picker; choose **Merge** to add alongside existing data or **Replace** to overwrite

---

## Tech Stack

| Layer | Library |
|---|---|
| UI framework | [React 18](https://react.dev/) |
| Bundler | [Vite 5](https://vitejs.dev/) |
| Styling | [Tailwind CSS 3](https://tailwindcss.com/) |
| Code editor | [CodeMirror 6](https://codemirror.net/) |
| State | Custom store over `localStorage` |
| HTTP | Browser `fetch()` |

---

## State Shape

All state lives in `localStorage` under the key `api_sandbox` (transient fields like `response` and `loading` are excluded from persistence):

---

## License

MIT
