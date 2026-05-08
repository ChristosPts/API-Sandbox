import { useState, useEffect } from 'react'
import { useStore } from './hooks/useStore.js'
import { store } from './store.js'
import TopBar from './components/TopBar.jsx'
import Sidebar from './components/Sidebar.jsx'
import RequestPanel from './components/RequestPanel.jsx'
import ResponsePanel from './components/ResponsePanel.jsx'
import SaveRequestModal from './components/SaveRequestModal.jsx'
import EnvironmentsModal from './components/EnvironmentsModal.jsx'

export default function App() {
  const { settings } = useStore()
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [showEnvsModal, setShowEnvsModal] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark')
  }, [settings.theme])

  function handleSave() {
    const { currentRequest, collections } = store.getState()

    if (currentRequest.id && currentRequest.collectionId) {
      const collection = collections.find(c => c.id === currentRequest.collectionId)
      if (collection) {
        store.setState(s => ({
          ...s,
          collections: s.collections.map(c =>
            c.id !== currentRequest.collectionId
              ? c
              : {
                  ...c,
                  requests: c.requests.map(r =>
                    r.id === currentRequest.id ? { ...currentRequest } : r
                  ),
                }
          ),
        }))
        return
      }
    }

    setShowSaveModal(true)
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden font-sans">
      <TopBar onOpenEnvironments={() => setShowEnvsModal(true)} />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <div className="flex flex-1 flex-col min-w-0 min-h-0">
          <RequestPanel onSave={handleSave} />
          <ResponsePanel />
        </div>
      </div>

      {showSaveModal && <SaveRequestModal onClose={() => setShowSaveModal(false)} />}
      {showEnvsModal && <EnvironmentsModal onClose={() => setShowEnvsModal(false)} />}
    </div>
  )
}
