import { useEffect, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { XR, XROrigin, createXRStore } from '@react-three/xr'
import VRScene from './components/VRScene'
import LandingScreen from './components/LandingScreen'
import { VIDEOS } from './playlist'
import './styles/vrui.css'

const xrStore = createXRStore()

export default function App() {
  const [mode, setMode] = useState(null)
  const [xrSupported, setXrSupported] = useState(true)
  const [language, setLanguage] = useState('en')

  useEffect(() => {
    let cancelled = false

    async function checkXrSupport() {
      if (!navigator.xr?.isSessionSupported) {
        if (!cancelled) setXrSupported(false)
        return
      }

      try {
        const supported = await navigator.xr.isSessionSupported('immersive-vr')
        if (!cancelled) setXrSupported(supported)
      } catch {
        if (!cancelled) setXrSupported(false)
      }
    }

    checkXrSupport()
    return () => {
      cancelled = true
    }
  }, [])

  const diagnostics = useMemo(() => {
    const hostname = window.location.hostname
    const isHttps = window.location.protocol === 'https:'
    const isSecureContext = window.isSecureContext
    const isLanIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)
    const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1'
    const messages = []

    if (!isSecureContext || !isHttps) {
      messages.push('Quest VR requires HTTPS. Open this experience over a trusted HTTPS link, an ngrok tunnel, or a deployed site.')
    }

    if (isLanIp) {
      messages.push('LAN IPs aren\'t trusted on Quest. Use a public HTTPS URL or a tunnel.')
    } else if (isLocalhost) {
      messages.push('Localhost only works on this machine. Quest needs a tunneled HTTPS URL to enter VR.')
    }

    if (!xrSupported) {
      messages.push('No immersive VR support detected — the desktop preview still works.')
    }

    return {
      canEnterVR: isSecureContext && isHttps && xrSupported,
      messages,
    }
  }, [xrSupported])

  const handleEnterVR = () => {
    if (!diagnostics.canEnterVR) return
    setMode('vr')
    xrStore.enterVR().catch((error) => {
      console.error('Failed to enter VR session:', error)
      setMode(null)
    })
  }



  return (
    <div style={{ width: '100vw', height: '100vh', background: '#04060d', position: 'relative' }}>
      <Canvas
        camera={{ fov: 90, near: 0.1, far: 1000 }}
        style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}
        gl={{
          antialias: true,
          alpha: true,
          preserveDrawingBuffer: false,
          powerPreference: 'high-performance',
          stencil: false,
          depth: true,
        }}
      >
        <XR store={xrStore}>
          <XROrigin />
          {mode !== null && <VRScene initialLanguage={language} />}
        </XR>
      </Canvas>



      {mode === null && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 10 }}>
          <LandingScreen
            chapters={VIDEOS}
            diagnostics={diagnostics}
            language={language}
            onLanguageChange={setLanguage}
            onEnterVR={handleEnterVR}
            onEnterDesktop={() => setMode('desktop')}
          />
        </div>
      )}

      {mode === 'desktop' && (
        <button
          style={{
            position: 'absolute',
            top: 18,
            left: 18,
            zIndex: 10,
            background: 'rgba(13, 22, 40, 0.85)',
            color: '#f7fbff',
            border: '1px solid rgba(245, 199, 126, 0.35)',
            borderRadius: 10,
            padding: '10px 18px',
            cursor: 'pointer',
            fontSize: 13,
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontWeight: 600,
            letterSpacing: '0.04em',
            backdropFilter: 'blur(8px)',
          }}
          onClick={() => setMode(null)}
        >
          ← Back to Home
        </button>
      )}
    </div>
  )
}
