import { Link2, LoaderCircle } from "lucide-react"
import { mockSession } from "../config"
import { useEffect, useMemo, useState } from "react"
import { createRoot } from "react-dom/client"
import { createRequest } from "./api"
import { Button } from "./components/ui/button"
import { Panel } from "./panel"
import { authenticate, beginLogin, logout } from "./session"
import "./styles.css"

function App() {
  const [token, setToken] = useState<string | undefined>(mockSession ? "dev-token" : undefined)
  const [denied, setDenied] = useState(false)
  const [retrying, setRetrying] = useState(false)
  const request = useMemo(
    () => (token ? createRequest(token, () => setDenied(true)) : undefined),
    [token],
  )

  useEffect(() => {
    if (mockSession) return

    let active = true
    let expiration: ReturnType<typeof setTimeout> | undefined
    authenticate()
      .then(session => {
        if (!active || !session) return
        setToken(session.token)
        expiration = setTimeout(() => setDenied(true), session.expiresIn * 1000)
      })
      .catch(() => {
        if (active) setDenied(true)
      })
    return () => {
      active = false
      clearTimeout(expiration)
    }
  }, [])

  async function retry() {
    setRetrying(true)
    try {
      await beginLogin()
    } catch {
      setRetrying(false)
    }
  }

  const hasAccess = request && !denied
  return (
    <>
      <header>
        <div className="header-inner">
          <strong>
            <Link2 aria-hidden="true" size={24} /> Go / Dev. Community Mauá
          </strong>
          {hasAccess && !mockSession && (
            <Button variant="outline" onClick={logout}>
              Sair
            </Button>
          )}
        </div>
      </header>
      <main>
        {hasAccess ? (
          <Panel request={request} />
        ) : (
          <section className="access">
            <p role="status" className={denied ? undefined : "auth-status"}>
              {!denied && (
                <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />
              )}
              {denied ? "Sem acesso :(" : "Autenticando…"}
            </p>
            {denied && !mockSession && (
              <Button disabled={retrying} onClick={retry}>
                Tentar novamente
              </Button>
            )}
          </section>
        )}
      </main>
    </>
  )
}

const root = document.getElementById("root")
if (root) createRoot(root).render(<App />)
