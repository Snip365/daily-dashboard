import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
// Relative base: works under any GitHub Pages repository subpath.
export default defineConfig({ base: './', plugins: [react(), tailwindcss()] })
