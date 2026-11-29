import { type FormEvent, useEffect, useRef, useState } from "react"
import type { Request, ShortLink } from "./api"
import { Button } from "./components/ui/button"
import { Input } from "./components/ui/input"

interface Props {
  link?: ShortLink
  request: Request
  onClose: () => void
  onSave: (link: ShortLink) => void
}

export function LinkEditor({ link, request, onClose, onSave }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [automatic, setAutomatic] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const alias = String(fields.get("alias") ?? "")
      .trim()
      .toLowerCase()
    const description = String(fields.get("description")).trim()
    const destinationUrl = String(fields.get("destinationUrl")).trim()

    if (
      link &&
      alias !== link.alias &&
      !confirm("Trocar o alias? O endereço antigo deixa de redirecionar e pode ser reutilizado.")
    )
      return

    setSaving(true)
    setError("")
    try {
      const saved = await request<ShortLink>(link ? `/${encodeURIComponent(link.alias)}` : "", {
        method: link ? "PATCH" : "POST",
        body: JSON.stringify({
          destinationUrl,
          alias: automatic ? undefined : alias,
          description: description || (link ? null : undefined),
        }),
      })
      onSave(saved)
    } catch (error) {
      setError(error instanceof Error ? error.message : "Não foi possível salvar o link.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="editor-title"
      onCancel={event => {
        event.preventDefault()
        if (!saving) onClose()
      }}
    >
      <form onSubmit={save}>
        <h2 id="editor-title">{link ? "Editar link" : "Criar link"}</h2>
        <label htmlFor="alias">
          Alias
          <Input
            id="alias"
            name="alias"
            placeholder="Ex.: entrevista/2027"
            defaultValue={link?.alias}
            required={!automatic}
            minLength={3}
            maxLength={64}
            disabled={automatic}
          />
        </label>
        {!link && (
          <label>
            <input
              type="checkbox"
              checked={automatic}
              onChange={event => setAutomatic(event.currentTarget.checked)}
            />{" "}
            Gerar alias automaticamente
          </label>
        )}
        <label htmlFor="destination">
          URL de destino
          <Input
            id="destination"
            name="destinationUrl"
            type="url"
            required
            defaultValue={link?.destinationUrl}
          />
        </label>
        <label>
          Descrição
          <textarea
            name="description"
            rows={3}
            maxLength={500}
            defaultValue={link?.description ?? ""}
          />
        </label>
        <p className="form-error" role="alert">
          {error}
        </p>
        <div className="actions">
          <Button type="button" variant="outline" disabled={saving} onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            Salvar link
          </Button>
        </div>
      </form>
    </dialog>
  )
}
