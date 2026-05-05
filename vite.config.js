import fs from 'fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const httpsKeyPath = './localhost+3-key.pem'
const httpsCertPath = './localhost+3.pem'
const hasLocalCertificates = fs.existsSync(httpsKeyPath) && fs.existsSync(httpsCertPath)

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    ...(hasLocalCertificates
      ? {
          https: {
            key: fs.readFileSync(httpsKeyPath),
            cert: fs.readFileSync(httpsCertPath),
          },
        }
      : {}),
  },
  preview: {
    host: true,
    port: 4173,
  },
})
