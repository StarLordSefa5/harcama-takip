import { useEffect, useId, useState } from 'react'
import { CATEGORIES } from '../lib/categories.js'
import { parseAmount, todayIso } from '../lib/format.js'

const NOTE_MAX = 60

function emptyForm(type = 'gider') {
  return { type, amount: '', category: CATEGORIES[type][0].id, date: todayIso(), note: '' }
}

function toForm(t) {
  return {
    type: t.type,
    amount: (t.amount / 100).toFixed(2).replace('.', ','),
    category: t.category,
    date: t.date,
    note: t.note,
  }
}

export default function TransactionForm({ editing, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => (editing ? toForm(editing) : emptyForm()))
  const [errors, setErrors] = useState({})
  const ids = useId()

  // Duzenleme icin baska bir islem secilirse formu doldur.
  useEffect(() => {
    setForm(editing ? toForm(editing) : emptyForm(form.type))
    setErrors({})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing])

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((e) => ({ ...e, [field]: undefined }))
  }

  function switchType(type) {
    setForm((f) => ({ ...f, type, category: CATEGORIES[type][0].id }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const next = {}
    const amount = parseAmount(form.amount)
    if (amount === null) next.amount = 'Geçerli bir tutar gir (örn. 250 veya 1.250,50).'
    else if (amount > 100_000_000_00) next.amount = 'Tutar çok büyük.'
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) next.date = 'Tarih seç.'
    else if (form.date > todayIso()) next.date = 'Gelecek bir tarih seçilemez.'
    if (form.note.length > NOTE_MAX) next.note = `Not en fazla ${NOTE_MAX} karakter olabilir.`

    if (Object.keys(next).length) {
      setErrors(next)
      return
    }

    onSubmit({
      type: form.type,
      amount,
      category: form.category,
      date: form.date,
      note: form.note.trim(),
    })
    if (!editing) setForm({ ...emptyForm(form.type), date: form.date, category: form.category })
  }

  const isGider = form.type === 'gider'
  const inputBase =
    'w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15'
  const border = (field) => (errors[field] ? 'border-rose-400' : 'border-slate-200')

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1" role="group" aria-label="İşlem türü">
        {['gider', 'gelir'].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => switchType(type)}
            aria-pressed={form.type === type}
            className={`rounded-md py-1.5 text-sm font-medium transition ${
              form.type === type
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {type === 'gider' ? 'Gider' : 'Gelir'}
          </button>
        ))}
      </div>

      <div>
        <label htmlFor={`${ids}-amount`} className="mb-1 block text-xs font-medium text-slate-500">
          Tutar (₺)
        </label>
        <input
          id={`${ids}-amount`}
          inputMode="decimal"
          autoComplete="off"
          placeholder="0,00"
          value={form.amount}
          onChange={(e) => update('amount', e.target.value)}
          aria-invalid={Boolean(errors.amount)}
          className={`${inputBase} ${border('amount')} text-base font-semibold tabular-nums`}
        />
        {errors.amount && <p className="mt-1 text-xs text-rose-600">{errors.amount}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={`${ids}-category`} className="mb-1 block text-xs font-medium text-slate-500">
            Kategori
          </label>
          <select
            id={`${ids}-category`}
            value={form.category}
            onChange={(e) => update('category', e.target.value)}
            className={`${inputBase} border-slate-200`}
          >
            {CATEGORIES[form.type].map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${ids}-date`} className="mb-1 block text-xs font-medium text-slate-500">
            Tarih
          </label>
          <input
            id={`${ids}-date`}
            type="date"
            max={todayIso()}
            value={form.date}
            onChange={(e) => update('date', e.target.value)}
            aria-invalid={Boolean(errors.date)}
            className={`${inputBase} ${border('date')}`}
          />
          {errors.date && <p className="mt-1 text-xs text-rose-600">{errors.date}</p>}
        </div>
      </div>

      <div>
        <label htmlFor={`${ids}-note`} className="mb-1 block text-xs font-medium text-slate-500">
          Not <span className="font-normal text-slate-400">(isteğe bağlı)</span>
        </label>
        <input
          id={`${ids}-note`}
          maxLength={NOTE_MAX}
          placeholder={isGider ? 'örn. Haftalık market' : 'örn. Kasım maaşı'}
          value={form.note}
          onChange={(e) => update('note', e.target.value)}
          className={`${inputBase} ${border('note')}`}
        />
        {errors.note && <p className="mt-1 text-xs text-rose-600">{errors.note}</p>}
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          className="flex-1 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          {editing ? 'Değişiklikleri kaydet' : isGider ? 'Gider ekle' : 'Gelir ekle'}
        </button>
        {editing && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            Vazgeç
          </button>
        )}
      </div>
    </form>
  )
}
