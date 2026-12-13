import { App as NativeApp } from '@capacitor/app'
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { useEffect, useRef, useState } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Icon } from './components/ui'
import { closeTop } from './lib/back'
import { pad2 } from './lib/text'
import { Admin } from './screens/Admin'
import { Gallery } from './screens/Gallery'
import { Home } from './screens/Home'
import { Viewer } from './screens/Viewer'
import { StoreProvider, useStore } from './store'

const native = Capacitor.isNativePlatform()

/** Orqaga: ochiq oyna -> galereya -> bosh sahifa -> ilovadan chiqish. */
function useBackButton() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const back = useRef(() => {})
  back.current = () => {
    if (closeTop()) return
    const inViewer = pathname.match(/^(\/tuman\/[^/]+)\/rasm\//)
    if (inViewer) navigate(inViewer[1], { replace: true })
    else if (pathname !== '/') navigate('/', { replace: true })
    else if (native) void NativeApp.exitApp()
  }
  useEffect(() => {
    if (native) {
      const listener = NativeApp.addListener('backButton', () => back.current())
      return () => void listener.then((l) => l.remove())
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') back.current()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])
}

function StatusBar({ dark }: { dark: boolean }) {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10_000)
    return () => clearInterval(t)
  }, [])
  return (
    <div aria-hidden="true" className={`statusbar ${dark ? 'dark' : ''}`}>
      <span>
        {pad2(now.getHours())}:{pad2(now.getMinutes())}
      </span>
      <svg width="24" height="12" viewBox="0 0 24 12" fill="none" stroke="currentColor">
        <rect x=".5" y=".5" width="20" height="11" rx="3" />
        <rect x="2.5" y="2.5" width="14" height="7" rx="1.5" fill="currentColor" stroke="none" />
        <path d="M22.5 4v4" strokeLinecap="round" />
      </svg>
    </div>
  )
}

function Toast() {
  const { toast } = useStore()
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute inset-x-page-margin top-[calc(env(safe-area-inset-top,0px)+10px)] z-50 flex justify-center"
    >
      {toast && (
        <div className="fade-in flex items-center gap-gutter-sm rounded-md bg-light-inverse-surface px-4 py-3 text-body-md text-light-inverse-on-surface">
          <Icon name={toast.error ? 'error' : 'check_circle'} className="text-title-lg text-light-inverse-primary" />
          {toast.text}
        </div>
      )}
    </div>
  )
}

function Shell() {
  useBackButton()
  const dark = useLocation().pathname.includes('/rasm/')
  useEffect(() => {
    if (native) void SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light })
  }, [dark])
  return (
    <div className="stage">
      <div className="phone">
        <StatusBar dark={dark} />
        <div className="screen">
          <StoreProvider>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/tuman/:id" element={<Gallery />} />
              <Route path="/tuman/:id/rasm/:photoId" element={<Viewer />} />
              <Route path="/boshqaruv" element={<Admin />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Toast />
          </StoreProvider>
        </div>
      </div>
    </div>
  )
}

export function App() {
  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  )
}
