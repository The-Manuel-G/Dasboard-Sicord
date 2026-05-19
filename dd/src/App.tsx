import './App.css'
import { useEffect, useState } from 'react'
import './index.css'
import SicorPortal from './SicorPortal'
import ModuleLoader from './modules/ModuleLoader'

function App() {
  const [route, setRoute] = useState<string>(() => window.location.hash || '')

  useEffect(() => {
    const onHash = () => setRoute(window.location.hash || '')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  if (route.startsWith('#/module/')) {
    const after = route.replace('#/module/', '')
    const [id, query] = after.split('?')
    const params = Object.fromEntries(new URLSearchParams(query || ''))
    return (
      <div style={{ width: '100%', height: '100%', position: 'absolute', inset: 0, overflow: 'hidden' }}>
        <ModuleLoader id={id} params={params} />
      </div>
    )
  }

  return (
    <div style={{ width: '100%', height: '100%', position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <SicorPortal />
    </div>
  )
}

export default App
