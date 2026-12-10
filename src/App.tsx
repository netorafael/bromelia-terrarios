import { useEffect, useState } from "react"
import Login from "./components/Login"
import Sidebar, { MobileTopBar } from "./components/Sidebar"
import Dashboard from "./components/Dashboard"
import Estoque from "./components/Inventory"
import Sales from "./components/Sales"
import SalesHistory from "./components/SalesHistory"
import Analytics from "./components/Analytics"
import SettingsView from "./components/SettingsView"
import TeamAccess from "./components/TeamAccess"
import WeeklyReport from "./components/WeeklyReport"
import InviteAcceptance from "./components/InviteAcceptance"
import Maintenance from "./components/Maintenance"
import type { MaintenanceOrder } from "./lib/types"
import { supabase } from "./lib/supabase"

type View = "dashboard" | "inventory" | "sales" | "sales-history" | "maintenance" | "analytics" | "weekly-report" | "team-access" | "settings"
export type UserRole = "admin" | "seller"

interface UserProfile {
  firstName: string
  lastName: string
  displayName: string
  email: string
}

interface AccessSession {
  user: {
    id: string
    email?: string
  }
}

export default function App() {
  const inviteToken = new URLSearchParams(window.location.search).get("invite")
  const [sessionReady, setSessionReady] = useState(false)
  const [loggedIn, setLoggedIn] = useState(false)
  const [role, setRole] = useState<UserRole | null>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [storeId, setStoreId] = useState<string | null>(null)
  const [accessReady, setAccessReady] = useState(false)
  const [activeView, setActiveView] = useState<View>("dashboard")
  const [mobileOpen, setMobileOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("bromelia-dark-mode") === "true",
  )
  const [checkoutMaintenance, setCheckoutMaintenance] =
    useState<MaintenanceOrder | null>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light"
    localStorage.setItem("bromelia-dark-mode", String(darkMode))
  }, [darkMode])

  useEffect(() => {
    let mounted = true
    const loadAccess = async (session: AccessSession | null) => {
      if (!session) {
        if (mounted) {
          setRole(null)
          setUserProfile(null)
          setStoreId(null)
          setLoggedIn(false)
          setAccessReady(true)
        }
        return
      }
      const { error: setupError } = await supabase.rpc(
        "ensure_current_user_setup",
      )
      if (setupError) {
        console.error(
          "Não foi possível carregar o perfil do usuário:",
          setupError,
        )
      }
      const [membershipResult, profileResult] = await Promise.all([
        supabase
          .from("store_users")
          .select("role, store_id")
          .eq("user_id", session.user.id)
          .limit(1)
          .maybeSingle(),
        supabase
          .from("users")
          .select("first_name, last_name, display_name, email")
          .eq("id", session.user.id)
          .maybeSingle(),
      ])
      if (membershipResult.error) {
        console.error(
          "Não foi possível carregar o acesso do usuário:",
          membershipResult.error,
        )
      }
      if (profileResult.error) {
        console.error(
          "Não foi possível carregar os dados do perfil:",
          profileResult.error,
        )
      }
      if (mounted) {
        const profile = profileResult.data
        const firstName = profile?.first_name?.trim() ?? ""
        const lastName = profile?.last_name?.trim() ?? ""
        setRole(membershipResult.data?.role as UserRole | null ?? null)
        setUserProfile({
          firstName,
          lastName,
          displayName:
            profile?.display_name?.trim() ||
            session.user.email?.split("@")[0] ||
            "Usuário",
          email: profile?.email || session.user.email || "",
        })
        setStoreId(membershipResult.data?.store_id ?? null)
        setLoggedIn(true)
        setAccessReady(true)
      }
    }
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) console.error("Não foi possível recuperar a sessão:", error)
      void loadAccess(data.session)
      if (mounted) setSessionReady(true)
    })
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setTimeout(() => void loadAccess(session), 0)
      },
    )
    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const handleSidebarThemeChange = async (enabled: boolean) => {
    setDarkMode(enabled)
    if (!storeId) {
      console.error("Não foi possível salvar o tema: loja não encontrada.")
      return
    }

    const { error } = await supabase
      .from("store_settings")
      .upsert({ store_id: storeId, dark_mode: enabled }, {
        onConflict: "store_id",
      })
    if (error) console.error("Não foi possível salvar o tema:", error)
  }

  if (inviteToken && !loggedIn) {
    return <InviteAcceptance token={inviteToken} />
  }

  if (!sessionReady) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--app-bg)", color: "#D66D81" }}
      >
        Carregando...
      </div>
    )
  }
  if (!loggedIn) {
    return <Login onLogin={() => setLoggedIn(true)} />
  }
  if (!accessReady || !role) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--app-bg)", color: "#D66D81" }}
      >
        Carregando...
      </div>
    )
  }

  const userName =
    [userProfile?.firstName, userProfile?.lastName]
      .filter((name): name is string => Boolean(name))
      .join(" ") ||
    userProfile?.displayName ||
    userProfile?.email.split("@")[0] ||
    "Usuário"

  const renderView = () => {
    switch (activeView) {
      case "dashboard":
        return role === "admin" ? (
          <Dashboard
            onViewReport={() => setActiveView("analytics")}
            onViewSales={() => setActiveView("sales")}
            onViewInventory={() => setActiveView("inventory")}
            onViewMaintenance={() => setActiveView("maintenance")}
          />
        ) : (
          <Sales
            isAdmin={false}
            darkMode={darkMode}
            onViewHistory={() => setActiveView("sales-history")}
          />
        )
      case "inventory":
        return role === "admin" ? (
          <Estoque darkMode={darkMode} />
        ) : (
          <Sales
            isAdmin={false}
            darkMode={darkMode}
            onViewHistory={() => setActiveView("sales-history")}
          />
        )
      case "sales":
        return (
          <Sales
            isAdmin={role === "admin"}
            darkMode={darkMode}
            onViewHistory={() => setActiveView("sales-history")}
            maintenance={checkoutMaintenance}
            onBackToMaintenance={() => {
              setCheckoutMaintenance(null)
              setActiveView("maintenance")
            }}
          />
        )
      case "sales-history":
        return role === "admin" ? (
          <SalesHistory onBack={() => setActiveView("sales")} />
        ) : (
          <Sales
            isAdmin={false}
            darkMode={darkMode}
            onViewHistory={() => setActiveView("sales-history")}
          />
        )
      case "maintenance":
        return (
          <Maintenance
            isAdmin={role === "admin"}
            darkMode={darkMode}
            onSendToCheckout={(order) => {
              setCheckoutMaintenance(order)
              setActiveView("sales")
            }}
          />
        )
      case "analytics":
        return role === "admin" ? (
          <Analytics />
        ) : (
          <Sales
            isAdmin={false}
            darkMode={darkMode}
            onViewHistory={() => setActiveView("sales-history")}
          />
        )
      case "weekly-report":
        return role === "admin" ? (
          <WeeklyReport
            onViewInventory={() => setActiveView("inventory")}
            onViewSales={() => setActiveView("sales-history")}
          />
        ) : (
          <Sales
            isAdmin={false}
            darkMode={darkMode}
            onViewHistory={() => setActiveView("sales-history")}
          />
        )
      case "settings":
        return role === "admin" ? (
          <SettingsView darkMode={darkMode} onDarkModeChange={setDarkMode} />
        ) : (
          <Sales
            isAdmin={false}
            darkMode={darkMode}
            onViewHistory={() => setActiveView("sales-history")}
          />
        )
      case "team-access":
        return role === "admin" ? (
          <TeamAccess />
        ) : (
          <Sales
            isAdmin={false}
            darkMode={darkMode}
            onViewHistory={() => setActiveView("sales-history")}
          />
        )
    }
  }

  return (
    <div
      className="min-h-screen app-shell"
      style={{ background: "var(--app-bg)" }}
    >
      <Sidebar
        activeView={activeView}
        role={role}
        userName={userName}
        userEmail={userProfile?.email ?? ""}
        setActiveView={(v) => setActiveView(v as View)}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        darkMode={darkMode}
        onDarkModeChange={handleSidebarThemeChange}
        onLogout={async () => {
          const { error } = await supabase.auth.signOut()
          if (error) console.error("Não foi possível sair:", error)
          setLoggedIn(false)
          setActiveView("dashboard")
        }}
      />

      <MobileTopBar
        activeView={activeView}
        onMenuClick={() => setMobileOpen(true)}
        onPdv={() => {
          setActiveView("sales")
          setMobileOpen(false)
        }}
      />

      <main className="md:ml-64 px-4 md:px-8 pt-20 md:pt-8 pb-8 min-h-screen">
        {renderView()}
      </main>
    </div>
  )
}
