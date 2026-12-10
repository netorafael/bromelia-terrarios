import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  BarChart3,
  Settings,
  FileBarChart,
  Leaf,
  Menu,
  X,
  LogOut,
  Wrench,
  Users,
} from "lucide-react"
import { useState } from "react"
import type { UserRole } from "../App"
import ConfirmDialog from "./ConfirmDialog"
import ThemeSwitch from "./ThemeSwitch"

const navItems = [
  { id: "dashboard", label: "Visão Geral", icon: LayoutDashboard },
  { id: "inventory", label: "Estoque", icon: Package },
  { id: "sales", label: "Vendas", icon: ShoppingCart },
  { id: "maintenance", label: "Manutenção", icon: Wrench },
  { id: "analytics", label: "Análises", icon: BarChart3 },
  { id: "weekly-report", label: "Relatório semanal", icon: FileBarChart },
  { id: "team-access", label: "Equipe e Acesso", icon: Users },
]

interface SidebarProps {
  activeView: string
  role: UserRole
  userName: string
  userEmail: string
  setActiveView: (view: string) => void
  mobileOpen: boolean
  setMobileOpen: (open: boolean) => void
  onLogout: () => void
  darkMode: boolean
  onDarkModeChange: (enabled: boolean) => void
}

export default function Sidebar({
  activeView,
  role,
  userName,
  userEmail,
  setActiveView,
  mobileOpen,
  setMobileOpen,
  onLogout,
  darkMode,
  onDarkModeChange,
}: SidebarProps) {
  const [confirmLogout, setConfirmLogout] = useState(false)
  const nameParts = userName.trim().split(/\s+/).filter(Boolean)
  const initials =
    nameParts.length > 1
      ? nameParts
          .slice(0, 2)
          .map((part) => part[0])
          .join("")
      : (nameParts[0] ?? "U").slice(0, 2)

  const handleNav = (id: string) => {
    setActiveView(id)
    setMobileOpen(false)
  }

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`
          liquid-sidebar
          fixed top-0 left-0 h-full z-50 flex flex-col
          w-64 transition-transform duration-300 ease-out
          md:translate-x-0
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        `}
        style={{
          background: "var(--app-sidebar)",
          borderRight: "1px solid var(--app-border)",
        }}
      >
        {/* Logo */}
        <div
          className="flex items-center gap-3 px-6 py-6 border-b"
          style={{ borderColor: "rgba(252, 211, 217, 0.4)" }}
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: "linear-gradient(135deg, #E28B9B, #D66D81)" }}
          >
            <Leaf size={18} color="white" strokeWidth={2} />
          </div>
          <div>
            <div
              className="font-semibold text-sm leading-tight"
              style={{ fontFamily: "var(--font-display)", color: "#1C1C1E" }}
            >
              Bromélia
            </div>
            <div className="text-xs" style={{ color: "#59595D" }}>
              Terrários
            </div>
          </div>
          <button
            className="ml-auto md:hidden p-1 rounded-lg hover:bg-pink-100 transition-colors"
            onClick={() => setMobileOpen(false)}
          >
            <X size={16} style={{ color: "#454549" }} />
          </button>
        </div>

        {/* Botão PDV destacado */}
        <div className="px-4 py-4 pb-3">
          <button
            onClick={() => handleNav("sales")}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all duration-150 hover:opacity-90 active:scale-95"
            style={{
              background: "linear-gradient(135deg, #E28B9B, #D66D81)",
              color: "white",
              boxShadow: "0 4px 16px rgba(214, 109, 129, 0.35)",
            }}
          >
            <ShoppingCart size={16} />
            Abrir Caixa
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
          {navItems
            .filter(({ id }) => role === "admin" || id === "sales")
            .map(({ id, label, icon: Icon }) => {
              const active = activeView === id
              return (
                <button
                  key={id}
                  onClick={() => handleNav(id)}
                  className="liquid-nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 text-left"
                  data-active={active}
                  style={{
                    background: active ? "#F9E8EC" : "transparent",
                    color: active ? "#D66D81" : "#454549",
                    fontWeight: active ? 500 : 400,
                  }}
                >
                  <Icon size={18} strokeWidth={active ? 2 : 1.5} />
                  {label}
                </button>
              )
            })}
        </nav>

        {/* Footer */}
        <div
          className="px-4 py-5 border-t space-y-3"
          style={{ borderColor: "rgba(252, 211, 217, 0.4)" }}
        >
          <ThemeSwitch
            darkMode={darkMode}
            onToggle={() => onDarkModeChange(!darkMode)}
            className="px-2"
          />
          {role === "admin" && (
            <button
              onClick={() => handleNav("settings")}
              className="liquid-nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 text-left"
              data-active={activeView === "settings"}
              aria-current={activeView === "settings" ? "page" : undefined}
              style={{
                background:
                  activeView === "settings" ? "#F9E8EC" : "transparent",
                color: activeView === "settings" ? "#D66D81" : "#454549",
                fontWeight: activeView === "settings" ? 500 : 400,
              }}
            >
              <Settings
                size={18}
                strokeWidth={activeView === "settings" ? 2 : 1.5}
              />
              Configurações
            </button>
          )}
          <div className="flex items-center gap-3 px-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0"
              style={{ background: "#FDE0E2", color: "#D66D81" }}
            >
              {initials.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div
                className="text-sm font-medium truncate"
                style={{ color: "#1C1C1E" }}
              >
                {userName}
              </div>
              <div className="text-xs truncate" style={{ color: "#59595D" }}>
                {userEmail}
              </div>
            </div>
          </div>
          <button
            onClick={() => setConfirmLogout(true)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-colors hover:bg-pink-50"
            style={{ color: "#59595D" }}
          >
            <LogOut size={15} />
            Sair
          </button>
        </div>
      </aside>
      {confirmLogout && (
        <ConfirmDialog
          title="Sair da conta?"
          message="Você precisará entrar novamente para acessar a loja."
          confirmLabel="Sair"
          onCancel={() => setConfirmLogout(false)}
          onConfirm={onLogout}
        />
      )}
    </>
  )
}

export function MobileTopBar({
  activeView,
  onMenuClick,
  onPdv,
}: {
  activeView: string
  onMenuClick: () => void
  onPdv: () => void
}) {
  return (
    <header
      className="liquid-mobile-bar fixed top-2 left-3 right-3 z-30 flex items-center gap-3 px-3 py-2.5 rounded-2xl md:hidden"
      style={{
        background: "var(--app-sidebar)",
        border: "1px solid var(--app-border)",
      }}
    >
      <button
        onClick={onMenuClick}
        className="p-2 rounded-xl"
        style={{ background: "#FDE0E2" }}
      >
        <Menu size={18} style={{ color: "#D66D81" }} />
      </button>
      <div className="flex items-center gap-2 flex-1">
        <Leaf size={16} style={{ color: "#D66D81" }} />
        <span
          className="font-semibold text-sm"
          style={{ fontFamily: "var(--font-display)", color: "#1C1C1E" }}
        >
          Bromélia Terrários
        </span>
      </div>
      {/* PDV rápido mobile */}
      <button
        onClick={onPdv}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold"
        style={{
          background: "linear-gradient(135deg, #E28B9B, #D66D81)",
          color: "white",
        }}
      >
        <ShoppingCart size={13} />
        Caixa
      </button>
    </header>
  )
}
