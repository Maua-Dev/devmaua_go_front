import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv } from "vite"

export default defineConfig(({ mode }) => {
  if (mode === "aws") {
    const env = loadEnv(mode, process.cwd())
    const url = URL.parse(env.VITE_API_ORIGIN ?? "")
    if (url?.protocol !== "https:" || url.origin !== env.VITE_API_ORIGIN) {
      throw new Error("VITE_API_ORIGIN deve conter uma origem HTTPS sem barra final.")
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
  }
})
