import { formatMoney } from '../lib/format.js'

const TONES = {
  gelir: 'from-emerald-500 to-teal-500 shadow-emerald-500/25',
  gider: 'from-rose-500 to-orange-400 shadow-rose-500/25',
  bakiye: 'from-indigo-500 to-violet-500 shadow-indigo-500/25',
  eksi: 'from-red-600 to-rose-500 shadow-red-500/25',
}

function Card({ label, value, tone, hint, icon }) {
  return (
    <div
      className={`animate-pop-in relative overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white shadow-lg ${TONES[tone]}`}
    >
      {/* Dekoratif daireler */}
      <div className="pointer-events-none absolute -top-8 -right-8 size-28 rounded-full bg-white/15" />
      <div className="pointer-events-none absolute -right-2 -bottom-10 size-20 rounded-full bg-white/10" />

      <div className="relative flex items-start justify-between">
        <p className="text-xs font-semibold tracking-wider text-white/85 uppercase">{label}</p>
        <span className="flex size-9 items-center justify-center rounded-xl bg-white/20 text-lg" aria-hidden="true">
          {icon}
        </span>
      </div>
      <p className="relative mt-2 text-3xl font-bold tracking-tight tabular-nums">{value}</p>
      {hint && <p className="relative mt-1 text-xs font-medium text-white/85">{hint}</p>}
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
        : `${change > 0 ? '▲' : '▼'} Önceki aya göre %${Math.abs(change)} ${change > 0 ? 'fazla' : 'az'}`
  }

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Card label="Gelir" value={formatMoney(income)} tone="gelir" icon="💰" hint="Bu ay kazandığın" />
      <Card label="Gider" value={formatMoney(expense)} tone="gider" icon="💸" hint={hint} />
      <Card
        label="Bakiye"
        value={(balance < 0 ? '−' : '') + formatMoney(Math.abs(balance))}
        tone={balance < 0 ? 'eksi' : 'bakiye'}
        icon={balance < 0 ? '⚠️' : '🎯'}
        hint={
          income > 0
            ? balance < 0
              ? 'Gelirinden fazla harcadın'
              : `Gelirinin %${Math.round((balance / income) * 100)}'i kaldı`
            : undefined
        }
      />
    </div>
  )
}
