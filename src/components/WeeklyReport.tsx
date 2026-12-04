import { useEffect, useMemo, useState } from "react"

import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  DollarSign,
  Package,
  ReceiptText,
  ShoppingBag,
  Trophy,
} from "lucide-react"

import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { supabase } from "../lib/supabase"

type Sale = {
  total: number
  created_at: string
  sale_items: {
    product_name_snapshot: string
    quantity: number
    unit_cost_snapshot: number
  }[]
}

const currency = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

export default function WeeklyReport({
  onViewInventory,
  onViewSales,
}: {
  onViewInventory?: () => void
  onViewSales?: () => void
}) {
  const [sales, setSales] = useState<Sale[]>([])

  const [lowStock, setLowStock] = useState<{ name: string quantity: number }[]>(
    [],
  )

  const [error, setError] = useState("")

  useEffect(() => {
    const load = async () => {
      const start = new Date()

      start.setDate(start.getDate() - 7)

      const [
        { data, error: saleError },
        { data: stockData, error: stockError },
      ] = await Promise.all([
        supabase
          .from("sales")
          .select(
            "total, created_at, sale_items(product_name_snapshot, quantity, unit_cost_snapshot)",
          )
          .eq("status", "paid")
          .gte("created_at", start.toISOString())
          .order("created_at"),

        supabase
          .from("products")
          .select("name, inventory_levels(quantity, minimum_quantity)")
          .eq("active", true),
      ])

      if (saleError || stockError)
        setError(
          saleError?.message ??
            stockError?.message ??
            "Não foi possível carregar o relatório.",
        )

      setSales((data ?? []) as Sale[])

      setLowStock(
        (stockData ?? []).flatMap((product: any) => {
          const inventory = Array.isArray(product.inventory_levels)
            ? product.inventory_levels[0]
            : product.inventory_levels
          return inventory && inventory.quantity <= inventory.minimum_quantity
            ? [{ name: product.name, quantity: inventory.quantity }]
            : []
        }),
      )
    }

    void load()
  }, [])

  const revenue = sales.reduce((sum, sale) => sum + Number(sale.total), 0)

  const orders = sales.length

  const ticket = orders ? revenue / orders : 0

  const profit = sales.reduce(
    (sum, sale) =>
      sum +
      sale.sale_items.reduce(
        (itemSum, item) =>
          itemSum +
          (Number(item.unit_cost_snapshot)
            ? Number(item.unit_cost_snapshot) * Number(item.quantity)
            : 0),
        0,
      ),
    0,
  )

  const chartData = useMemo(() => {
    const days = new Map<string, {
      dia: string
      receita: number
      vendas: number
    }>()

    sales.forEach((sale) => {
      const date = new Date(sale.created_at)
      const key = date
        .toLocaleDateString("pt-BR", { weekday: "short" })
        .replace(".", "")
      const current = days.get(key) ?? { dia: key, receita: 0, vendas: 0 }
      days.set(key, {
        dia: key,
        receita: current.receita + Number(sale.total),
        vendas: current.vendas + 1,
      })
    })

    return [...days.values()]
  }, [sales])

  const cards = [
    {
      label: "Receita da semana",
      value: currency(revenue),
      change: "vendas pagas",
      icon: DollarSign,
    },

    {
      label: "Vendas realizadas",
      value: `${orders}`,
      change: "últimos 7 dias",
      icon: ShoppingBag,
    },

    {
      label: "Ticket médio",
      value: currency(ticket),
      change: "por pedido",
      icon: ReceiptText,
    },

    {
      label: "Custo dos produtos",
      value: currency(profit),
      change: "custo registrado",
      icon: BarChart3,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1
            className="text-2xl font-semibold"
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--app-text)",
            }}
          >
            Relatório semanal
          </h1>
          <p className="text-sm mt-1" style={{ color: "#59595D" }}>
            Resultados, destaques e prioridades da operação
          </p>
        </div>
        <div
          className="px-4 py-2.5 rounded-xl text-sm font-medium w-fit"
          style={{ background: "#FDE0E2", color: "#D66D81" }}
        >
          Últimos 7 dias
        </div>
      </div>
      {error && (
        <div
          className="rounded-xl px-4 py-3 text-sm"
          style={{ background: "#FDE0E2", color: "#C94B5F" }}
        >
          {error}
        </div>
      )}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {cards.map(({ label, value, change, icon: Icon }) => (
          <div key={label} className="rounded-2xl p-4 sm:p-5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "#FDE0E2" }}
            >
              <Icon size={16} color="#D66D81" />
            </div>
            <div
              className="text-xl sm:text-2xl font-semibold mt-4 tabular-nums"
              style={{ color: "var(--app-text)" }}
            >
              {value}
            </div>
            <div
              className="text-xs mt-1"
              style={{ color: "var(--app-text-muted)" }}
            >
              {label}
            </div>
            <div className="text-xs mt-1" style={{ color: "#D66D81" }}>
              {change}
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-2xl p-4 sm:p-5">
        <div
          className="font-semibold text-sm"
          style={{ color: "var(--app-text)" }}
        >
          Evolução diária
        </div>
        <div className="text-xs mt-1 mb-5" style={{ color: "#59595D" }}>
          Receita e quantidade de vendas por dia
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart
            data={chartData}
            margin={{ top: 5, right: 0, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient
                id="weeklyPinkGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#D66D81" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#FDE0E2" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="dia"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "#59595D" }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: "#59595D" }}
              tickFormatter={(value) => `${value / 1000}k`}
            />
            <Tooltip formatter={(value) => currency(Number(value ?? 0))} />
            <Area
              type="monotone"
              dataKey="receita"
              stroke="#D66D81"
              strokeWidth={2}
              fill="url(#weeklyPinkGradient)"
              dot={{ fill: "#D66D81", r: 3, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="rounded-2xl p-5 xl:col-span-2">
          <div
            className="font-semibold text-sm mb-4"
            style={{ color: "var(--app-text)" }}
          >
            Ações rápidas
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onViewSales}
              className="rounded-xl px-4 py-2.5 text-sm font-medium"
              style={{ background: "#FDE0E2", color: "#D66D81" }}
            >
              Ver vendas
            </button>
            <button
              type="button"
              onClick={onViewInventory}
              className="rounded-xl px-4 py-2.5 text-sm font-medium"
              style={{ background: "#F9E8EC", color: "#D66D81" }}
            >
              Ver estoque
            </button>
          </div>
        </div>
        <div className="rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Package size={16} style={{ color: "#D66D81" }} />
            <div
              className="font-semibold text-sm"
              style={{ color: "var(--app-text)" }}
            >
              Prioridades
            </div>
          </div>
          {lowStock.length === 0 ? (
            <div className="text-xs" style={{ color: "#59595D" }}>
              Nenhum item em estoque baixo.
            </div>
          ) : (
            lowStock.slice(0, 4).map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between py-2 border-b last:border-0"
                style={{ borderColor: "rgba(252,211,217,.34)" }}
              >
                <span
                  className="text-xs truncate"
                  style={{ color: "var(--app-text)" }}
                >
                  {item.name}
                </span>
                <span
                  className="text-xs font-medium"
                  style={{ color: "#C94B5F" }}
                >
                  {item.quantity} un.
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
