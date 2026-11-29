import { config } from "../config"

export const apiOrigin = config.apiOrigin.replace(/\/$/, "")
const callback = location.origin + location.pathname
const flowKey = "go.oauth"

function endpoint(path: string) {
  return new URL(path, config.cognitoOrigin)
}

function requireConfig() {
  if (!config.clientId || !config.apiOrigin) throw new Error("Configuração incompleta.")
  endpoint("/")
}

function base64Url(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "")
}

export async function beginLogin() {
  requireConfig()
  const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)))
  const state = base64Url(crypto.getRandomValues(new Uint8Array(32)))
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))
  sessionStorage.setItem(flowKey, JSON.stringify({ state, verifier }))
  const url = endpoint("/oauth2/authorize")
  url.search = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: callback,
    response_type: "code",
    scope: "openid",
    state,
    code_challenge_method: "S256",
    code_challenge: base64Url(new Uint8Array(digest)),
  }).toString()
  location.assign(url)
}

export async function authenticate() {
  requireConfig()
  const params = new URLSearchParams(location.search)
  const code = params.get("code")
  if (params.has("error") || code !== null) {
    const storedFlow = sessionStorage.getItem(flowKey)
    sessionStorage.removeItem(flowKey)
    history.replaceState(null, "", callback)
    const flow: { state: string; verifier: string } | null = storedFlow
      ? JSON.parse(storedFlow)
      : null
    if (params.has("error") || !code || !flow || params.get("state") !== flow.state) {
      throw new Error("Falha de autenticação.")
    }
    const response = await fetch(endpoint("/oauth2/token"), {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "authorization_code",
        client_id: config.clientId,
        redirect_uri: callback,
        code,
        code_verifier: flow.verifier,
      }),
    })
    if (!response.ok) throw new Error("Falha de autenticação.")
    const { access_token: token, expires_in: expiresIn } = await response.json()
    if (typeof token !== "string" || !token || !Number.isFinite(expiresIn) || expiresIn <= 0) {
      throw new Error("Falha de autenticação.")
    }
    return { token, expiresIn }
  }

  if (params.has("saiu")) throw new Error("Sessão encerrada.")
  await beginLogin()
}

export function logout() {
  sessionStorage.removeItem(flowKey)
  const url = endpoint("/logout")
  url.search = new URLSearchParams({
    client_id: config.clientId,
    logout_uri: `${callback}?saiu=1`,
  }).toString()
  location.assign(url)
}
