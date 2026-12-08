import { useEffect, useState } from "react"
import { Store, Moon } from "lucide-react"
import { supabase } from "../lib/supabase"
import ThemeSwitch from "./ThemeSwitch"

interface StoreInfo {
  nome: string
  cnpj: string
  email: string
  telefone: string
  endereco: string
  cidade: string
}

interface ReadonlyFieldProps {
  label: string
  value: string
}

interface StoreField {
  label: string
  key: keyof StoreInfo
}

function ReadonlyField({ label, value }: ReadonlyFieldProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs flex-shrink-0 w-24" style={{ color: "#454549" }}>
        {label}
      </span>
      <span
        className="flex-1 text-xs font-medium px-3 py-1.5 rounded-lg text-right"
        style={{
          background: "var(--app-input-muted)",
          color: "var(--app-text)",
        }}
      >
        {value}
      </span>
    </div>
  )
}

export default function SettingsView({
  darkMode,
  onDarkModeChange,
}: {
  darkMode: boolean
  onDarkModeChange: (enabled: boolean) => void
}) {
  const [store, setStore] = useState<StoreInfo>({
    nome: "",
    cnpj: "",
    email: "",
    telefone: "",
    endereco: "",
    cidade: "",
  })
  const [storeId, setStoreId] = useState("")
  const [error, setError] = useState("")
  const [settingsId, setSettingsId] = useState("")

  useEffect(() => {
    const loadStore = async () => {
      const { data: membership, error: membershipError } = await supabase
        .from("store_users")
        .select("store_id")
        .limit(1)
        .single()
      if (membershipError || !membership) {
        setError(membershipError?.message ?? "Loja não encontrada.")
        return
      }
      setStoreId(membership.store_id)
      const { data: settings } = await supabase
        .from("store_settings")
        .select("store_id, dark_mode")
        .eq("store_id", membership.store_id)
        .maybeSingle()
      setSettingsId(settings?.store_id ?? membership.store_id)
      if (settings?.dark_mode !== undefined)
        onDarkModeChange(settings.dark_mode)
      const { data, error: storeError } = await supabase
        .from("stores")
        .select("name, cnpj, email, phone, address_line, city, state")
        .eq("id", membership.store_id)
        .single()
      if (storeError || !data) {
        setError(storeError?.message ?? "Não foi possível carregar a loja.")
        return
      }
      const loaded = {
        nome: data.name,
        cnpj: data.cnpj ?? "",
        email: data.email,
        telefone: data.phone,
        endereco: data.address_line,
        cidade: `${data.city} - ${data.state}`,
      }
      setStore(loaded)
    }

    void loadStore()
  }, [])

  const toggleDarkMode = async () => {
    const enabled = !darkMode
    onDarkModeChange(enabled)
    const { error: settingsError } = await supabase
      .from("store_settings")
      .upsert({ store_id: settingsId || storeId, dark_mode: enabled }, {
        onConflict: "store_id",
      })
    if (settingsError) setError(settingsError.message)
  }

  const storeFields: StoreField[] = [
    { label: "Nome", key: "nome" },
    { label: "CNPJ", key: "cnpj" },
    { label: "E-mail", key: "email" },
    { label: "Telefone", key: "telefone" },
    { label: "Endereço", key: "endereco" },
    { label: "Cidade", key: "cidade" },
  ]

  return (
    <div className="space-y-6 max-w-2xl">
      {error && (
        <div
          className="rounded-xl px-4 py-3 text-sm"
          style={{ background: "#FDE0E2", color: "#C94B5F" }}
        >
          {error}
        </div>
      )}
      <div>
        <h1
          className="text-2xl font-semibold"
          style={{ fontFamily: "var(--font-display)", color: "#1C1C1E" }}
        >
          Configurações
        </h1>
        <p className="text-sm mt-1" style={{ color: "#59595D" }}>
          Gerencie sua loja e preferências
        </p>
      </div>

      {/* Informações da Loja */}
      <div
        className="rounded-2xl p-5"
        style={{
          background: "#FFFFFF",
          border: "1px solid rgba(252, 211, 217, 0.4)",
          boxShadow: "0 1px 8px rgba(214, 109, 129, 0.06)",
        }}
      >
        <div className="flex items-center gap-3 mb-5">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: "#FDE0E2" }}
          >
            <Store size={16} style={{ color: "#D66D81" }} />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-sm" style={{ color: "#1C1C1E" }}>
              Informações da Loja
            </div>
            <div className="text-xs" style={{ color: "#59595D" }}>
              Dados cadastrais e de contato
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {storeFields.map(({ label, key }) => (
            <ReadonlyField key={key} label={label} value={store[key]} />
          ))}
        </div>
      </div>

      {/* Preferências */}
      <div
        className="rounded-2xl p-5"
        style={{
          background: "#FFFFFF",
          border: "1px solid rgba(252, 211, 217, 0.4)",
          boxShadow: "0 1px 8px rgba(214, 109, 129, 0.06)",
        }}
      >
        <div className="flex items-center gap-3 mb-4">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: "#FDE0E2" }}
          >
            <Moon size={16} style={{ color: "#D66D81" }} />
          </div>
          <div>
            <div className="font-semibold text-sm" style={{ color: "#1C1C1E" }}>
              Aparência
            </div>
            <div className="text-xs" style={{ color: "#59595D" }}>
              Preferências visuais da aplicação
            </div>
          </div>
        </div>
        <ThemeSwitch
          darkMode={darkMode}
          onToggle={() => void toggleDarkMode()}
        />
      </div>
    </div>
  )
}
