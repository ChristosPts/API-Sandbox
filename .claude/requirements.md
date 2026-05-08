\# API Sandbox — Requirements



\## Overview



A fully client-side, single-page API testing tool inspired by Postman.

No backend required. All state persisted in localStorage and exportable as JSON.



\---



\## Layout



\- Left Sidebar — collections list, New Request button, Import/Export at bottom

\- Main Panel — request builder (URL bar, method selector, tabbed options)

\- Bottom Panel — response viewer, appears on response arrival



\---



\## Features



\### Collections



\- Create, rename, delete folders

\- Save named requests into folders

\- Export all collections + environments as a single .json file

\- Import from .json (merge or replace)



\### Request Builder



\- Method selector: GET, POST, PUT, PATCH, DELETE

\- URL bar with variable interpolation e.g. {{base\_url}}/users

\- Tabs:

&#x20; - Params — query params as key/value pairs, auto-appended to URL

&#x20; - Headers — key/value table, rows toggleable on/off

&#x20; - Body — raw JSON with syntax highlighting, form-data, none

&#x20; - Auth — Bearer token, API Key (header or query param), Basic Auth

&#x20; - Pre-request — optional JS snippet executed before sending



\### Environments



\- Define variables (e.g. base\_url, token) in a modal

\- Support multiple named environments (Dev, Staging, Prod)

\- Switch active environment via top-right dropdown

\- Variables interpolated into URL, headers, and body at request time



\### Response Viewer



\- Status code (color-coded: green 2xx, yellow 3xx, red 4xx/5xx)

\- Response time (ms) and size (KB)

\- Tabs:

&#x20; - Body — pretty-printed JSON, raw toggle

&#x20; - Headers — response headers as a table

&#x20; - Tests — pass/fail results for assertions



\### Response Tests



\- JS assertions written in the Tests tab on the request builder

\- Available variables: status (number), json (parsed body), headers (object)

\- Results shown as color-coded pass/fail badges after each request

\- Example:

&#x20;   status === 200

&#x20;   json.user.id !== null

&#x20;   headers\["content-type"].includes("application/json")



\### CORS Handling



\- Toggle between Direct and Proxy mode

\- Proxy mode prepends a configurable proxy URL to all requests

\- Default proxy: https://corsproxy.io/?

\- User can override with a custom proxy URL



\---



\## Data Persistence



\- All state saved to localStorage (collections, environments, current request)

\- Export serializes full state to a downloadable .json file

\- Import hydrates state from a .json file



\---



\## Out of Scope



\- OAuth2 redirect flows

\- Request history log

\- WebSocket or GraphQL support

\- Team sync or cloud storage

