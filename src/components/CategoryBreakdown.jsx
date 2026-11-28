import { getCategory } from '../lib/categories.js'
import { formatMoney } from '../lib/format.js'

// Kategori paylarini gosteren halka grafik (ek kutuphane olmadan, SVG ile).
function Donut({ rows, total, selected }) {
  const r = 52
  const circumference = 2 * Math.PI * r
  let offset = 0

  return (
    <svg viewBox="0 0 140 140" className="size-40 -rotate-90" role="img" aria-label="Kategori dağılımı grafiği">
      <circle cx="70" cy="70" r={r} fill="none" stroke="#f1f5f9" strokeWidth="18" />
      {rows.map(([id, amount]) => {
        const length = (amount / total) * circumference
        const dim = selected && selected !== id
        const el = (
          <circle
            key={id}
            cx="70"
            cy="70"
            r={r}
            fill="none"
            stroke={getCategory(id).color}
            strokeWidth={selected === id ? 22 : 18}
            strokeDasharray={`${length} ${circumference - length}`}
            strokeDashoffset={-offset}
            opacity={dim ? 0.25 : 1}
            className="transition-all duration-300"
          />
        )
        offset += length
        return el
      })}
    </svg>
  )
}

export default function CategoryBreakdown({ transactions, selected, onSelect }) {
  const totals = new Map()
  for (const t of transactions) {
    if (t.type !== 'gider') continue
    totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount)
  }
  const rows = [...totals.entries()].sort((a, b) => b[1] - a[1])
  const total = rows.reduce((sum, [, v]) => sum + v, 0)

  if (rows.length === 0) {
    return (
      <div className="py-6 text-center">
        <p className="text-3xl" aria-hidden="true">🌱</p>
        <p className="mt-2 text-sm text-slate-400">Bu ay henüz gider yok.</p>
      </div>
    )
  }

  const top = getCategory(rows[0][0])

  return (
    <div>
      <div className="relative mx-auto mb-4 w-fit">
        <Donut rows={rows} total={total} selected={selected} />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl" aria-hidden="true">{top.icon}</span>
          <span className="text-[11px] font-medium text-slate-400">En çok</span>
          <span className="text-xs font-bold text-slate-700">{top.label}</span>
        </div>
      </div>

      <ul className="space-y-1">
        {rows.map(([id, amount]) => {
          const cat = getCategory(id)
          const pct = (amount / total) * 100
          const active = selected === id
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onSelect(active ? null : id)}
                aria-pressed={active}
                title={active ? 'Filtreyi kaldır' : `Sadece ${cat.label} işlemlerini göster`}
                className={`w-full rounded-xl px-2 py-2 text-left transition ${
                  active ? 'bg-violet-50 ring-1 ring-violet-300' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 font-semibold text-slate-700">
                    <span aria-hidden="true">{cat.icon}</span>
                    {cat.label}
                  </span>
                  <span className="tabular-nums text-slate-600">
                    {formatMoney(amount)}
                    <span
                      className="ml-2 inline-block w-11 rounded-md py-0.5 text-center text-xs font-bold"
                      style={{ backgroundColor: `${cat.color}1f`, color: cat.color }}
                    >
                      %{Math.round(pct)}
                    </span>
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${cat.color}99, ${cat.color})` }}
                  />
                </div>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
