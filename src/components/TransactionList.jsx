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
    return <p className="py-10 text-center text-sm text-slate-400">Gösterilecek işlem yok.</p>
  }

  return (
    <ul className="divide-y divide-slate-100">
      {transactions.map((t) => {
        const cat = getCategory(t.category)
        const isIncome = t.type === 'gelir'
        return (
          <li
            key={t.id}
            className={`flex items-center gap-3 px-1 py-3 ${editingId === t.id ? 'bg-teal-50/60' : ''}`}
          >
            <span
              className="flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
              style={{ backgroundColor: cat.color }}
              aria-hidden="true"
            >
              {cat.label.charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-800">{t.note || cat.label}</p>
              <p className="text-xs text-slate-400">
                {cat.label} · {formatDay(t.date)}
              </p>
            </div>
            <span
              className={`text-sm font-semibold tabular-nums ${isIncome ? 'text-emerald-700' : 'text-slate-800'}`}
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
