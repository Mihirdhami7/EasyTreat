import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const LOCAL_BACKEND = 'http://127.0.0.1:8000'
const LIVE_BACKEND = 'https://easytreat.onrender.com'

/** Local Django if it is running, otherwise the live backend, so the site always has data. */
const findBackend = async () => {
  try {
    await fetch(`${LOCAL_BACKEND}/api/hospitals/`, { signal: AbortSignal.timeout(4000) })
    return LOCAL_BACKEND
  } catch {
    return LIVE_BACKEND
  }
}

// https://vite.dev/config/
export default defineConfig(async ({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Local dev: the site calls the API on its own address (localhost:5173/api), and Vite forwards
  // it to Django. Same site -> the httpOnly login session cookie works without cross-site rules.
  // (On Vercel the same is done with a rewrite of /api/* to the backend.)
  // VITE_PROXY_TARGET forces one backend. After starting or stopping Django, restart `npm run dev`.
  const backend = env.VITE_PROXY_TARGET || (command === 'serve' ? await findBackend() : LOCAL_BACKEND)
  if (command === 'serve') console.log(`\n  Backend: ${backend}${backend === LIVE_BACKEND ? '  (LIVE data: anything you save is real)' : ''}\n`)
  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': { target: backend, changeOrigin: true },
        '/media': { target: backend, changeOrigin: true },
      },
    },
  }
})
