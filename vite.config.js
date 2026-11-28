import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages siteyi https://<kullanici>.github.io/<repo-adi>/ altinda sunar.
// Repo adini degistirirsen buradaki yolu da degistir.
const REPO_BASE = '/harcama-takip/'

export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss()],
  base: command === 'build' ? REPO_BASE : '/',
}))
