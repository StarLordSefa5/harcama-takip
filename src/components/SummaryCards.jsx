import { formatMoney } from '../lib/format.js'

function Card({ label, value, tone, hint }) {
  const tones = {
    gelir: 'text-emerald-700',
    gider: 'text-rose-700',
    neutral: 'text-slate-900',
  }
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">{label}</p>
      <p className={`mt-1.5 text-2xl font-semibold tabular-nums ${tones[tone]}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  )
}

export default function SummaryCards({ income, expense, previousExpense }) {
  const balance = income - expense

  let hint = 'Önceki ayda gider yok'
  if (previousExpense > 0) {
    const change = Math.round(((expense - previousExpense) / previousExpense) * 100)
    hint =
      change === 0
        ? 'Önceki ayla aynı'
        : `Önceki aya göre %${Math.abs(change)} ${change > 0 ? 'fazla' : 'az'}`
  }

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Card label="Gelir" value={formatMoney(income)} tone="gelir" />
      <Card label="Gider" value={formatMoney(expense)} tone="gider" hint={hint} />
      <Card
        label="Bakiye"
        value={(balance < 0 ? '−' : '') + formatMoney(Math.abs(balance))}
        tone={balance < 0 ? 'gider' : 'neutral'}
        hint={income > 0 ? `Gelirin %${Math.max(0, Math.round((balance / income) * 100))}'i kaldı` : undefined}
      />
    </div>
  )
}
