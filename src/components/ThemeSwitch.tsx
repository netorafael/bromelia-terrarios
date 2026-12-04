import { Moon, Sun } from "lucide-react"

interface ThemeSwitchProps {
  darkMode: boolean

  onToggle: () => void

  className?: string
}

export default function ThemeSwitch({
  darkMode,

  onToggle,

  className = "",
}: ThemeSwitchProps) {
  return (
    <div className={`flex items-center justify-between gap-3 ${className}`}>
      <div className="flex items-center gap-2 min-w-0">
        {darkMode ? (
          <Moon size={16} style={{ color: "var(--app-accent)" }} />
        ) : (
          <Sun size={16} style={{ color: "var(--app-accent-action)" }} />
        )}
        <span
          className="text-sm font-medium"
          style={{ color: "var(--app-text)" }}
        >
          {darkMode ? "Tema escuro" : "Tema claro"}
        </span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={darkMode}
        aria-label={darkMode ? "Tema escuro" : "Tema claro"}
        onClick={onToggle}
        className="relative flex h-7 w-12 flex-shrink-0 items-center rounded-full transition-colors"
        style={{
          background: darkMode
            ? "var(--app-accent-action)"
            : "var(--app-input-muted)",

          border: "1px solid var(--app-border)",
        }}
      >
        <span
          className={`absolute left-0.5 flex h-5 w-5 items-center justify-center rounded-full transition-transform ${
            darkMode ? "translate-x-5" : "translate-x-0"
          }`}
          style={{
            background: "var(--app-card)",

            color: "var(--app-accent-action)",

            boxShadow: "0 1px 3px rgba(15, 23, 42, 0.18)",
          }}
        >
          {darkMode ? <Moon size={12} /> : <Sun size={12} />}
        </span>
      </button>
    </div>
  )
}
