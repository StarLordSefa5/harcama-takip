import { getCategory } from '../lib/categories.js'
import { formatDay, formatMoney } from '../lib/format.js'

function IconButton({ label, onClick, children, danger }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 ${
        danger ? 'hover:text-rose-600' : 'hover:text-slate-700'
      }`}
    >
      {children}
    </button>
  )
}

export default function TransactionList({ transactions, editingId, onEdit, onDelete }) {
  if (transactions.length === 0) {
    return (
      <div className="py-10 text-center">
        <p className="text-3xl" aria-hidden="true">🔍</p>
        <p className="mt-2 text-sm text-slate-400">Gösterilecek işlem yok.</p>
      </div>
    )
  }

  return (
    <ul className="space-y-1">
      {transactions.map((t) => {
        const cat = getCategory(t.category)
        const isIncome = t.type === 'gelir'
        return (
          <li
            key={t.id}
            className={`group flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-violet-50/60 ${
              editingId === t.id ? 'bg-violet-50 ring-1 ring-violet-300' : ''
            }`}
          >
            <span
              className="flex size-11 shrink-0 items-center justify-center rounded-2xl text-xl"
              style={{ backgroundColor: `${cat.color}22`, boxShadow: `inset 0 0 0 1px ${cat.color}33` }}
              aria-hidden="true"
            >
              {cat.icon}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-800">{t.note || cat.label}</p>
              <p className="text-xs text-slate-400">
                {cat.label} · {formatDay(t.date)}
              </p>
            </div>
            <span
              className={`rounded-lg px-2 py-1 text-sm font-bold tabular-nums ${
                isIncome ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
              }`}
            >
              {isIncome ? '+' : '−'}
              {formatMoney(t.amount)}
            </span>
            <div className="flex shrink-0">
              <IconButton label="Düzenle" onClick={() => onEdit(t)}>
                <svg viewBox="0 0 20 20" fill="currentColor" className="size-4">
                  <path d="M13.6 3.1a2 2 0 0 1 2.8 0l.5.5a2 2 0 0 1 0 2.8l-8.6 8.6-3.7.9.9-3.7 8.1-8.1Z" />
                </svg>
              </IconButton>
              <IconButton label="Sil" danger onClick={() => onDelete(t)}>
                <svg viewBox="0 0 20 20" fill="currentColor" className="size-4">
                  <path
                    fillRule="evenodd"
                    d="M8 2a1 1 0 0 0-1 1v1H4a1 1 0 0 0 0 2h.3l.8 10a2 2 0 0 0 2 1.8h5.8a2 2 0 0 0 2-1.8l.8-10h.3a1 1 0 1 0 0-2h-3V3a1 1 0 0 0-1-1H8Zm1 6a1 1 0 0 1 1 1v5a1 1 0 1 1-2 0V9a1 1 0 0 1 1-1Zm3 1a1 1 0 1 0-2 0v5a1 1 0 1 0 2 0V9Z"
                    clipRule="evenodd"
                  />
                </svg>
              </IconButton>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
