import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        // simple-icons is one module, so every logo any tab uses lands in one place; keep it out of the main chunk.
        codeSplitting: { groups: [{ name: 'icons', test: /node_modules[\\/]simple-icons/ }] },
      },
    },
  },
})
