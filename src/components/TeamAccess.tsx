import { useEffect, useState } from "react"

import { Copy, Send, ShieldCheck, ShoppingCart, UserPlus } from "lucide-react"

import { supabase } from "../lib/supabase"

type InviteRole = "seller" | "admin"

export default function TeamAccess() {
  const [storeId, setStoreId] = useState("")

  const [inviteEmail, setInviteEmail] = useState("")

  const [inviteRole, setInviteRole] = useState<InviteRole>("seller")

  const [inviteLink, setInviteLink] = useState("")

  const [inviteeEmail, setInviteeEmail] = useState("")

  const [error, setError] = useState("")

  const [message, setMessage] = useState("")

  const [copyMessage, setCopyMessage] = useState("")

  const [loadingStore, setLoadingStore] = useState(true)

  const [inviteLoading, setInviteLoading] = useState(false)

  useEffect(() => {
    let mounted = true

    const loadStore = async () => {
      const { data, error: membershipError } = await supabase

        .from("store_users")

        .select("store_id")

        .limit(1)

        .single()

      if (!mounted) return

      if (membershipError || !data) {
        setError(membershipError?.message ?? "Loja não encontrada.")
      } else {
        setStoreId(data.store_id)
      }

      setLoadingStore(false)
    }

    void loadStore()

    return () => {
      mounted = false
    }
  }, [])

  const createInvitation = async (event: React.FormEvent) => {
    event.preventDefault()

    setError("")

    setMessage("")

    setInviteLink("")

    setCopyMessage("")

    if (!storeId) {
      setError("Não foi possível localizar a loja.")

      return
    }

    const email = inviteEmail.trim().toLowerCase()

    const tokenBytes = new Uint8Array(24)

    crypto.getRandomValues(tokenBytes)

    const token = Array.from(tokenBytes, (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("")

    setInviteLoading(true)

    try {
      const { error: inviteError } = await supabase.rpc(
        "create_store_invitation",

        {
          p_store_id: storeId,

          p_email: email,

          p_role: inviteRole,

          p_token: token,
        },
      )

      if (inviteError) {
        setError(inviteError.message)

        return
      }

      setInviteeEmail(email)

      setInviteLink(`${window.location.origin}/?invite=${token}`)

      setMessage(
        "Convite criado. Copie o link ou envie pelo seu aplicativo de e-mail.",
      )
    } catch (inviteError) {
      setError(
        inviteError instanceof Error
          ? inviteError.message
          : "Não foi possível gerar o convite.",
      )
    } finally {
      setInviteLoading(false)
    }
  }

  const copyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink)

      setCopyMessage("Link copiado.")
    } catch (copyError) {
      console.error("Não foi possível copiar o convite:", copyError)

      setCopyMessage("Não foi possível copiar. Selecione e copie o link.")
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1
          className="text-2xl font-semibold"
          style={{
            fontFamily: "var(--font-display)",
            color: "var(--app-text)",
          }}
        >
          Equipe e Acesso
        </h1>
        <p className="mt-1 text-sm" style={{ color: "var(--app-text-muted)" }}>
          Convide pessoas para a loja e conheça os níveis de acesso disponíveis.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl px-4 py-3 text-sm"
          style={{ background: "#FDE0E2", color: "#C94B5F" }}
        >
          {error}
        </div>
      )}

      <section aria-labelledby="roles-heading" className="space-y-3">
        <div>
          <h2
            id="roles-heading"
            className="text-base font-semibold"
            style={{ color: "var(--app-text)" }}
          >
            Papéis disponíveis
          </h2>
          <p
            className="mt-1 text-xs"
            style={{ color: "var(--app-text-muted)" }}
          >
            Escolha o nível de acesso adequado ao enviar um convite.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <article
            className="rounded-2xl p-5"
            style={{
              background: "var(--app-card)",

              border: "1px solid var(--app-card-border)",
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ background: "var(--app-accent-soft)" }}
              >
                <ShieldCheck size={19} style={{ color: "var(--app-accent)" }} />
              </div>
              <div>
                <h3
                  className="text-sm font-semibold"
                  style={{ color: "var(--app-text)" }}
                >
                  Administrador
                </h3>
                <span
                  className="text-xs"
                  style={{ color: "var(--app-text-muted)" }}
                >
                  Acesso completo à gestão
                </span>
              </div>
            </div>
            <p
              className="mt-4 text-xs leading-relaxed"
              style={{ color: "var(--app-text-muted)" }}
            >
              Acessa visão geral, estoque, vendas, manutenção, análises,
              relatórios, configurações e esta página.
            </p>
          </article>

          <article
            className="rounded-2xl p-5"
            style={{
              background: "var(--app-card)",

              border: "1px solid var(--app-card-border)",
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ background: "var(--app-accent-soft)" }}
              >
                <ShoppingCart
                  size={19}
                  style={{ color: "var(--app-accent)" }}
                />
              </div>
              <div>
                <h3
                  className="text-sm font-semibold"
                  style={{ color: "var(--app-text)" }}
                >
                  Vendedor
                </h3>
                <span
                  className="text-xs"
                  style={{ color: "var(--app-text-muted)" }}
                >
                  Acesso ao caixa
                </span>
              </div>
            </div>
            <p
              className="mt-4 text-xs leading-relaxed"
              style={{ color: "var(--app-text-muted)" }}
            >
              Acessa o ponto de venda para registrar vendas e consultar o
              movimento do dia.
            </p>
          </article>
        </div>
      </section>

      <section
        aria-labelledby="invite-heading"
        className="rounded-2xl p-5 sm:p-6"
        style={{
          background: "var(--app-card)",

          border: "1px solid var(--app-card-border)",
        }}
      >
        <div className="mb-5 flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{ background: "var(--app-accent-soft)" }}
          >
            <UserPlus size={19} style={{ color: "var(--app-accent)" }} />
          </div>
          <div>
            <h2
              id="invite-heading"
              className="text-sm font-semibold"
              style={{ color: "var(--app-text)" }}
            >
              Convidar para a equipe
            </h2>
            <p
              className="mt-0.5 text-xs"
              style={{ color: "var(--app-text-muted)" }}
            >
              Gere um link para a pessoa criar a conta e entrar na loja.
            </p>
          </div>
        </div>

        <form onSubmit={createInvitation} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <label className="space-y-1.5">
              <span
                className="block text-xs font-medium"
                style={{ color: "var(--app-text-muted)" }}
              >
                E-mail
              </span>
              <input
                required
                type="email"
                value={inviteEmail}
                onChange={(event) => setInviteEmail(event.target.value)}
                placeholder="email@equipe.com"
                className="w-full rounded-xl px-3 py-2.5 text-sm"
              />
            </label>
            <label className="space-y-1.5">
              <span
                className="block text-xs font-medium"
                style={{ color: "var(--app-text-muted)" }}
              >
                Papel no convite
              </span>
              <select
                value={inviteRole}
                onChange={(event) =>
                  setInviteRole(event.target.value as InviteRole)
                }
                className="w-full rounded-xl px-3 py-2.5 text-sm sm:min-w-48"
              >
                <option value="seller">Vendedor</option>
                <option value="admin">Administrador</option>
              </select>
            </label>
          </div>
          <button
            type="submit"
            disabled={loadingStore || inviteLoading || !storeId}
            className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-5"
            style={{
              background: "linear-gradient(135deg, #E28B9B, #D66D81)",
            }}
          >
            <Send size={15} />
            {loadingStore
              ? "Carregando loja..."
              : inviteLoading
                ? "Gerando convite..."
                : "Gerar convite"}
          </button>
        </form>

        {message && (
          <div
            role="status"
            className="mt-4 rounded-xl px-3 py-2.5 text-xs"
            style={{
              background: "var(--app-accent-soft)",
              color: "var(--app-accent)",
            }}
          >
            {message}
          </div>
        )}

        {inviteLink && (
          <div className="mt-3 space-y-2">
            <label
              className="block text-xs font-medium"
              style={{ color: "var(--app-text-muted)" }}
            >
              Link do convite
              <input
                readOnly
                value={inviteLink}
                onFocus={(event) => event.currentTarget.select()}
                className="mt-1.5 w-full rounded-xl px-3 py-2.5 text-xs"
              />
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void copyInviteLink()}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium"
                style={{
                  background: "var(--app-accent-soft)",

                  color: "var(--app-accent)",
                }}
              >
                <Copy size={14} /> Copiar link
              </button>
              <a
                href={`mailto:${encodeURIComponent(inviteeEmail)}?subject=Convite%20Brom%C3%A9lia%20Terr%C3%A1rios&body=${encodeURIComponent(`Você foi convidado para acessar o sistema. Use este link: ${inviteLink}`)}`}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium"
                style={{
                  background: "var(--app-accent-soft)",

                  color: "var(--app-accent)",
                }}
              >
                <Send size={14} /> Enviar por e-mail
              </a>
              {copyMessage && (
                <span
                  role="status"
                  className="text-xs"
                  style={{ color: "var(--app-text-muted)" }}
                >
                  {copyMessage}
                </span>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
