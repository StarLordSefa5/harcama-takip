import { formatMoney, formatShortMonth, shiftMonth } from '../lib/format.js'

// Secili ay dahil son 6 ayin gelir/gider karsilastirmasi.
export default function MonthlyTrend({ transactions, month, onSelectMonth }) {
  const months = Array.from({ length: 6 }, (_, i) => shiftMonth(month, i - 5))
  const data = months.map((m) => {
    let income = 0
    let expense = 0
    for (const t of transactions) {
      if (!t.date.startsWith(m)) continue
      if (t.type === 'gelir') income += t.amount
      else expense += t.amount
    }
    return { month: m, income, expense }
  })
  const max = Math.max(1, ...data.flatMap((d) => [d.income, d.expense]))

  return (
    <div>
      <div className="flex h-40 items-end gap-2">
        {data.map((d) => {
          const active = d.month === month
          return (
            <button
              key={d.month}
              type="button"
              onClick={() => onSelectMonth(d.month)}
              title={`${formatShortMonth(d.month)}: gelir ${formatMoney(d.income)}, gider ${formatMoney(d.expense)}`}
              className={`group flex h-full flex-1 flex-col justify-end rounded-md px-1 pt-1 transition ${
                active ? 'bg-slate-100' : 'hover:bg-slate-50'
              }`}
            >
              <div className="flex h-full items-end justify-center gap-1">
                <div
                  className="w-full max-w-4 rounded-t bg-emerald-600/80"
                  style={{ height: `${(d.income / max) * 100}%` }}
                />
                <div
                  className="w-full max-w-4 rounded-t bg-rose-600/80"
                  style={{ height: `${(d.expense / max) * 100}%` }}
                />
              </div>
            </button>
          )
        })}
      </div>
      <div className="mt-1.5 flex gap-2">
        {data.map((d) => (
          <span
            key={d.month}
            className={`flex-1 text-center text-xs capitalize ${
              d.month === month ? 'font-semibold text-slate-800' : 'text-slate-400'
            }`}
          >
            {formatShortMonth(d.month)}
          </span>
        ))}
      </div>
      <div className="mt-3 flex justify-center gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-emerald-600/80" /> Gelir
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-rose-600/80" /> Gider
        </span>
      </div>
    </div>
  )
}
