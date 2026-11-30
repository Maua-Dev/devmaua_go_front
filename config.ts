export const apiOrigin = (
  import.meta.env.VITE_API_ORIGIN ?? (import.meta.env.DEV ? "http://127.0.0.1:3000" : "")
).replace(/\/$/, "")
