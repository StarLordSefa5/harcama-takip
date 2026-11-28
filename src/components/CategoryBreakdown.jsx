import { getCategory } from '../lib/categories.js'
import { formatMoney } from '../lib/format.js'

export default function CategoryBreakdown({ transactions, selected, onSelect }) {
  const totals = new Map()
  for (const t of transactions) {
    if (t.type !== 'gider') continue
    totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount)
  }
  const rows = [...totals.entries()].sort((a, b) => b[1] - a[1])
  const total = rows.reduce((sum, [, v]) => sum + v, 0)

  if (rows.length === 0) {
    return <p className="py-6 text-center text-sm text-slate-400">Bu ay henüz gider yok.</p>
  }

  return (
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
              className={`w-full rounded-lg px-2 py-2 text-left transition ${
                active ? 'bg-teal-50 ring-1 ring-teal-600/30' : 'hover:bg-slate-50'
              }`}
            >
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                  {cat.label}
                </span>
                <span className="tabular-nums text-slate-600">
                  {formatMoney(amount)}
                  <span className="ml-2 inline-block w-10 text-right text-xs text-slate-400">
                    %{Math.round(pct)}
                  </span>
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: cat.color }} />
              </div>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
