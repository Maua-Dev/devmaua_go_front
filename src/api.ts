import { apiOrigin } from "../config"

export interface ShortLink {
  alias: string
  destinationUrl: string
  description?: string | null
  createdAt: string
  updatedAt: string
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

export class RateLimitError extends Error {
  constructor() {
    super("Excesso de requisições. Aguarde um momento e tente novamente.")
  }
}

export async function request<Result>(path: string, options: RequestInit = {}): Promise<Result> {
  const headers = new Headers(options.headers)
  if (options.body) headers.set("Content-Type", "application/json")
  const response = await fetch(`${apiOrigin}/api/links${path}`, { ...options, headers }).catch(
    () => {
      throw new Error("Não foi possível conectar à API. Aguarde um momento e tente novamente.")
    },
  )

  if (response.status === 429) throw new RateLimitError()
  if (response.status === 409 && options.method === "POST") {
    throw new Error(
      "Este alias já está em uso. Procure pelo alias na listagem para conferir o link.",
    )
  }
  if (response.status === 204) return undefined as Result

  const body: ApiResponse<Result> | null = await response.json().catch(() => null)
  if (!response.ok || !body?.isSuccess) {
    throw new Error(body?.errorMessages?.[0] || "Não foi possível concluir a operação.")
  }
  return body.result
}
