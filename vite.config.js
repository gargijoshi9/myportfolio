import { portfolioSeo } from './scripts/portfolio-seo.js'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), portfolioSeo],
  base: '/myportfolio/',
})
