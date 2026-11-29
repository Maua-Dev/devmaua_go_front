import { Check, Clipboard } from "lucide-react"
import { useEffect, useState } from "react"
import type { Listing, Request, ShortLink } from "./api"
import { Button } from "./components/ui/button"
import { Input } from "./components/ui/input"
import { LinkEditor } from "./link-editor"
import { apiOrigin } from "./session"

function shortUrl(link: ShortLink) {
  return `${apiOrigin}/${link.alias}`
}

export function Panel({ request }: { request: Request }) {
  const [search, setSearch] = useState("")
  const query = search.trim()
  const [page, setPage] = useState(1)
  const [listing, setListing] = useState<Listing>()
  const [revision, setRevision] = useState(0)
  const [copiedAlias, setCopiedAlias] = useState<string>()
  const [actionError, setActionError] = useState("")
  const [listingError, setListingError] = useState("")
  const [editor, setEditor] = useState<{ link?: ShortLink }>()
  const [deleting, setDeleting] = useState<string>()

  // biome-ignore lint/correctness/useExhaustiveDependencies: Recarrega a lista após salvar ou excluir um link.
  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams({ page: String(page) })
    if (query) params.set("q", query)

    request<Listing>(`${query ? "/search" : ""}?${params}`, { signal: controller.signal })
      .then(result => {
        if (controller.signal.aborted) return
        if (result.items.length === 0 && page > 1) {
          setPage(page - 1)
          return
        }
        setListing(result)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setListingError(
            "Não foi possível carregar os links. Atualize a página para tentar novamente.",
          )
        }
      })

    return () => controller.abort()
  }, [request, page, query, revision])

  function reload() {
    setListing(undefined)
    setListingError("")
    setRevision(value => value + 1)
  }

  async function remove(link: ShortLink) {
    if (
      !confirm(
        `Excluir ${link.alias}? O endereço divulgado deixa de redirecionar e o alias pode ser reutilizado.`,
      )
    )
      return
    setActionError("")
    setDeleting(link.alias)
    try {
      await request<void>(`/${encodeURIComponent(link.alias)}`, { method: "DELETE" })
      reload()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Não foi possível excluir o link.")
    } finally {
      setDeleting(undefined)
    }
  }

  async function copy(link: ShortLink) {
    setActionError("")
    setCopiedAlias(undefined)
    const url = shortUrl(link)
    try {
      await navigator.clipboard.writeText(url)
      setCopiedAlias(link.alias)
    } catch {
      setActionError(`Não foi possível copiar. Endereço: ${url}`)
    }
  }

  function changePage(nextPage: number) {
    setListing(undefined)
    setListingError("")
    setPage(nextPage)
  }

  return (
    <section>
      <div className="toolbar">
        <label htmlFor="search">
          Busca
          <Input
            id="search"
            type="search"
            placeholder="Digite um alias"
            value={search}
            onChange={event => {
              const value = event.currentTarget.value
              if (value.trim() !== query || page !== 1) changePage(1)
              setSearch(value)
            }}
          />
        </label>
        <Button onClick={() => setEditor({})}>Criar link</Button>
      </div>

      {listing &&
        (listing.items.length ? (
          <div className="link-list">
            <div className="columns" aria-hidden="true">
              <span>Link curto</span>
              <span>Destino</span>
              <span>Ações</span>
            </div>
            {listing.items.map(link => (
              <article key={link.alias} className="row">
                <div className="alias">
                  <Button
                    size="icon"
                    variant="ghost"
                    title={copiedAlias === link.alias ? "Link copiado" : "Copiar link curto"}
                    aria-label={`Copiar link curto de ${link.alias}`}
                    onClick={() => copy(link)}
                  >
                    {copiedAlias === link.alias ? (
                      <Check aria-hidden="true" />
                    ) : (
                      <Clipboard aria-hidden="true" />
                    )}
                  </Button>
                  <a href={shortUrl(link)} target="_blank" rel="noopener">
                    {link.alias}
                  </a>
                </div>
                <div className="destination">
                  <a
                    href={link.destinationUrl}
                    target="_blank"
                    rel="noopener"
                    title={link.destinationUrl}
                  >
                    {link.destinationUrl}
                  </a>
                  {link.description && <p className="muted">{link.description}</p>}
                </div>
                <div className="actions">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={deleting === link.alias}
                    onClick={() => setEditor({ link })}
                  >
                    Editar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={Boolean(deleting)}
                    onClick={() => remove(link)}
                  >
                    Excluir
                  </Button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p>Nenhum link encontrado.</p>
        ))}
      <div className="pages">
        <Button
          variant="outline"
          disabled={!listing || page === 1}
          onClick={() => changePage(page - 1)}
        >
          Anterior
        </Button>
        {listing && <span>Página {page}</span>}
        <Button
          variant="outline"
          disabled={!listing?.hasNextPage}
          onClick={() => changePage(page + 1)}
        >
          Próxima
        </Button>
      </div>
      {(listingError || actionError) && (
        <p className="panel-error" role="alert">
          {listingError || actionError}
        </p>
      )}

      {editor && (
        <LinkEditor
          link={editor.link}
          request={request}
          onClose={() => setEditor(undefined)}
          onSave={() => {
            setEditor(undefined)
            setActionError("")
            reload()
          }}
        />
      )}
    </section>
  )
}
