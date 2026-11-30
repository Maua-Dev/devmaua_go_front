import { ArrowUpRight, Check, Clipboard, Link2, Pencil, Plus, Search, Trash2 } from "lucide-react"
import { useEffect, useState } from "react"
import { apiOrigin } from "../config"
import { type Listing, RateLimitError, type Request, type ShortLink } from "./api"
import { Button } from "./components/ui/button"
import { Input } from "./components/ui/input"
import { LinkEditor } from "./link-editor"

const linkDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "medium",
})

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
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setListingError(
            error instanceof RateLimitError ? error.message : "Não foi possível carregar os links.",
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
        <h1>
          Links curtos<span>.</span>
        </h1>
        <label htmlFor="search">
          <Search aria-hidden="true" size={16} />
          <span className="sr-only">Buscar por alias</span>
          <Input
            id="search"
            type="search"
            placeholder="Buscar por alias"
            value={search}
            onChange={event => {
              const value = event.currentTarget.value
              if (value.trim() !== query || page !== 1) changePage(1)
              setSearch(value)
            }}
          />
        </label>
        <Button onClick={() => setEditor({})}>
          <Plus aria-hidden="true" />
          Criar link
        </Button>
      </div>

      <div className="directory">
        Diretório{" "}
        {listing && (
          <span>
            {String(listing.items.length).padStart(2, "0")}
            <small className="sr-only"> links nesta página</small>
          </span>
        )}
      </div>
      {listing &&
        (listing.items.length ? (
          <div className="link-list">
            {listing.items.map(link => (
              <article key={link.alias} className="row">
                <div className="alias">
                  <span className="link-symbol">
                    <Link2 size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <strong>{link.description || link.alias}</strong>
                    <a href={shortUrl(link)} target="_blank" rel="noopener">
                      {shortUrl(link).replace(/^https?:\/\//, "")}
                    </a>
                  </div>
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
                  <ArrowUpRight size={14} aria-hidden="true" />
                </div>
                <div className="row-dates">
                  <div>
                    Criado em{" "}
                    <time dateTime={link.createdAt}>
                      {linkDate.format(new Date(link.createdAt))}
                    </time>
                  </div>
                  <div>
                    Atualizado em{" "}
                    <time dateTime={link.updatedAt}>
                      {linkDate.format(new Date(link.updatedAt))}
                    </time>
                  </div>
                </div>
                <div className="actions">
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

                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Editar ${link.alias}`}
                    title="Editar"
                    disabled={deleting === link.alias}
                    onClick={() => setEditor({ link })}
                  >
                    <Pencil aria-hidden="true" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Excluir ${link.alias}`}
                    title="Excluir"
                    disabled={Boolean(deleting)}
                    onClick={() => remove(link)}
                  >
                    <Trash2 aria-hidden="true" />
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
      {listingError && (
        <div className="panel-error">
          <p role="alert">{listingError}</p>
          <Button variant="outline" onClick={reload}>
            Tentar novamente
          </Button>
        </div>
      )}
      {actionError && (
        <p className="panel-error" role="alert">
          {actionError}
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
