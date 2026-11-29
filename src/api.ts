import { apiOrigin } from "./session"

export interface ShortLink {
  alias: string
  destinationUrl: string
  description?: string | null
}

export interface Listing {
  items: ShortLink[]
  hasNextPage: boolean
}

type ApiResponse<Result> = {
  isSuccess: boolean
  result: Result
  errorMessages?: string[]
}

export type Request = <Result>(path: string, options?: RequestInit) => Promise<Result>

export function createRequest(token: string, onAccessDenied: () => void): Request {
  return async <Result>(path: string, options: RequestInit = {}) => {
    const headers = new Headers(options.headers)
    if (options.method) headers.set("Authorization", `Bearer ${token}`)
    if (options.body) headers.set("Content-Type", "application/json")
    const response = await fetch(`${apiOrigin}/api/links${path}`, { ...options, headers })

    if (response.status === 401 || response.status === 403) {
      onAccessDenied()
      throw new Error("Sem acesso :(")
    }
    if (response.status === 204) return undefined as Result

    const body: ApiResponse<Result> = await response.json()
    if (!response.ok || !body.isSuccess) {
      throw new Error(body.errorMessages?.[0] || "Não foi possível concluir a operação.")
    }
    return body.result
  }
}
