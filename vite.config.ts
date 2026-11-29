import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv } from "vite"

export default defineConfig(({ mode }) => {
  if (mode === "aws") {
    const env = loadEnv(mode, process.cwd())
    for (const name of ["VITE_API_ORIGIN", "VITE_COGNITO_ORIGIN"]) {
      const url = URL.parse(env[name] ?? "")
      if (url?.protocol !== "https:" || url.origin !== env[name]) {
        throw new Error(`${name} deve conter uma origem HTTPS sem barra final.`)
      }
    }
    if (!/^[a-z0-9]+$/.test(env.VITE_COGNITO_CLIENT_ID ?? "")) {
      throw new Error("VITE_COGNITO_CLIENT_ID deve conter um ID de app client válido.")
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
  }
})
