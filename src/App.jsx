import { useEffect, useMemo, useRef, useState } from 'react'
import TransactionForm from './components/TransactionForm.jsx'
import TransactionList from './components/TransactionList.jsx'
import SummaryCards from './components/SummaryCards.jsx'
import CategoryBreakdown from './components/CategoryBreakdown.jsx'
import MonthlyTrend from './components/MonthlyTrend.jsx'
import { getCategory } from './lib/categories.js'
import { currentMonthKey, formatMonth, shiftMonth } from './lib/format.js'
import { newId, useTransactions } from './lib/storage.js'
import { createSampleData } from './lib/sampleData.js'

function Panel({ title, icon, action, children, className = '' }) {
  return (
    <section
      className={`animate-pop-in rounded-2xl border border-white/70 bg-white/85 p-5 shadow-xl shadow-violet-500/5 backdrop-blur ${className}`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-800">
          {icon && (
            <span className="flex size-8 items-center justify-center rounded-xl bg-violet-100 text-base" aria-hidden="true">
              {icon}
            </span>
          )}
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}

function sumBy(list, type) {
  return list.reduce((s, t) => (t.type === type ? s + t.amount : s), 0)
}

// Secili ayin islemlerini CSV olarak indirir (Excel'de Turkce karakterler icin BOM eklenir).
function downloadCsv(list, month) {
  const escape = (v) => `"${String(v).replace(/"/g, '""')}"`
  const rows = [
    ['Tarih', 'Tür', 'Kategori', 'Tutar (TL)', 'Not'],
    ...list.map((t) => [
      t.date,
      t.type === 'gelir' ? 'Gelir' : 'Gider',
      getCategory(t.category).label,
      (t.amount / 100).toFixed(2).replace('.', ','),
      t.note,
    ]),
  ]
  const csv = '﻿' + rows.map((r) => r.map(escape).join(';')).join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `harcamalar-${month}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export default function App() {
  const [transactions, setTransactions] = useTransactions()
  const [month, setMonth] = useState(currentMonthKey)
  const [typeFilter, setTypeFilter] = useState('hepsi')
  const [categoryFilter, setCategoryFilter] = useState(null)
  const [editing, setEditing] = useState(null)
  const [undo, setUndo] = useState(null)
  const undoTimer = useRef(null)

  useEffect(() => () => clearTimeout(undoTimer.current), [])

  const monthList = useMemo(
    () =>
      transactions
        .filter((t) => t.date.startsWith(month))
        .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt ?? 0) - (a.createdAt ?? 0)),
    [transactions, month],
  )

  const visible = monthList.filter(
    (t) =>
      (typeFilter === 'hepsi' || t.type === typeFilter) &&
      (categoryFilter === null || t.category === categoryFilter),
  )

  const previousMonth = shiftMonth(month, -1)
  const previousExpense = sumBy(
    transactions.filter((t) => t.date.startsWith(previousMonth)),
    'gider',
  )

  function changeMonth(next) {
    setMonth(next)
    setCategoryFilter(null)
  }

  function handleSubmit(data) {
    if (editing) {
      setTransactions((list) => list.map((t) => (t.id === editing.id ? { ...t, ...data } : t)))
      setEditing(null)
    } else {
      setTransactions((list) => [...list, { ...data, id: newId(), createdAt: Date.now() }])
    }
    // Eklenen islem baska bir aydaysa o aya git ki kullanici kaydi gorsun.
    const addedMonth = data.date.slice(0, 7)
    if (addedMonth !== month) changeMonth(addedMonth)
  }

  function handleDelete(t) {
    setTransactions((list) => list.filter((x) => x.id !== t.id))
    if (editing?.id === t.id) setEditing(null)
    clearTimeout(undoTimer.current)
    setUndo(t)
    undoTimer.current = setTimeout(() => setUndo(null), 5000)
  }

  function handleUndo() {
    if (!undo) return
    setTransactions((list) => [...list, undo])
    setUndo(null)
    clearTimeout(undoTimer.current)
  }

  function loadSample() {
    setTransactions(createSampleData())
    changeMonth(currentMonthKey())
  }

  function clearAll() {
    if (window.confirm('Tüm işlemler kalıcı olarak silinecek. Emin misin?')) {
      setTransactions([])
      setEditing(null)
    }
  }

  const isCurrentMonth = month === currentMonthKey()
  const filterLabel = categoryFilter ? getCategory(categoryFilter).label : null

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="relative mb-6 flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-3xl bg-gradient-to-r from-violet-600 via-fuchsia-500 to-orange-400 px-6 py-7 text-white shadow-xl shadow-fuchsia-500/20 sm:px-8">
        <div className="pointer-events-none absolute -top-16 left-1/3 size-48 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -right-10 -bottom-20 size-56 rounded-full bg-yellow-300/20 blur-2xl" />

        <div className="relative flex items-center gap-4">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-white/20 text-3xl shadow-inner" aria-hidden="true">
            👛
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Harcama Takip</h1>
            <p className="text-sm text-white/85">Paranın nereye gittiğini gör, bütçeni kontrol et.</p>
          </div>
        </div>

        <div className="relative flex items-center gap-1 rounded-2xl bg-white/20 p-1 backdrop-blur">
          <button
            type="button"
            onClick={() => changeMonth(shiftMonth(month, -1))}
            aria-label="Önceki ay"
            className="rounded-xl p-2 text-white transition hover:bg-white/20"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="size-4">
              <path fillRule="evenodd" d="M12.8 4.2a.75.75 0 0 1 0 1.06L8.06 10l4.74 4.74a.75.75 0 1 1-1.06 1.06l-5.27-5.27a.75.75 0 0 1 0-1.06l5.27-5.27a.75.75 0 0 1 1.06 0Z" clipRule="evenodd" />
            </svg>
          </button>
          <span className="w-32 text-center text-sm font-bold">{formatMonth(month)}</span>
          <button
            type="button"
            onClick={() => changeMonth(shiftMonth(month, 1))}
            disabled={isCurrentMonth}
            aria-label="Sonraki ay"
            className="rounded-xl p-2 text-white transition hover:bg-white/20 disabled:pointer-events-none disabled:opacity-30"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="size-4">
              <path fillRule="evenodd" d="M7.2 15.8a.75.75 0 0 1 0-1.06L11.94 10 7.2 5.26A.75.75 0 1 1 8.26 4.2l5.27 5.27a.75.75 0 0 1 0 1.06l-5.27 5.27a.75.75 0 0 1-1.06 0Z" clipRule="evenodd" />
            </svg>
          </button>
          {!isCurrentMonth && (
            <button
              type="button"
              onClick={() => changeMonth(currentMonthKey())}
              className="ml-1 rounded-xl bg-white px-2.5 py-1.5 text-xs font-bold text-fuchsia-600 transition hover:bg-white/90"
            >
              Bu ay
            </button>
          )}
        </div>
      </header>

      <SummaryCards
        income={sumBy(monthList, 'gelir')}
        expense={sumBy(monthList, 'gider')}
        previousExpense={previousExpense}
      />

      <div className="mt-4 grid gap-4 lg:grid-cols-[340px_1fr]">
        <div className="space-y-4">
          <Panel title={editing ? 'İşlemi düzenle' : 'Yeni işlem'} icon={editing ? '✏️' : '➕'}>
            <TransactionForm editing={editing} onSubmit={handleSubmit} onCancel={() => setEditing(null)} />
          </Panel>

          <Panel title="Kategorilere göre gider" icon="🍩">
            <CategoryBreakdown
              transactions={monthList}
              selected={categoryFilter}
              onSelect={(id) => {
                setCategoryFilter(id)
                if (id) setTypeFilter('hepsi')
              }}
            />
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="Son 6 ay" icon="📊">
            <MonthlyTrend transactions={transactions} month={month} onSelectMonth={changeMonth} />
          </Panel>

          <Panel
            title="İşlemler"
            icon="🧾"
            action={
              <div className="flex items-center gap-2">
                {monthList.length > 0 && (
                  <button
                    type="button"
                    onClick={() => downloadCsv(monthList, month)}
                    className="rounded-xl bg-violet-100 px-3 py-1.5 text-xs font-semibold text-violet-700 transition hover:bg-violet-200"
                  >
                    ⬇ CSV indir
                  </button>
                )}
                <div className="flex rounded-xl bg-slate-100 p-1 text-xs" role="group" aria-label="Türe göre filtrele">
                  {[
                    ['hepsi', 'Hepsi'],
                    ['gider', 'Gider'],
                    ['gelir', 'Gelir'],
                  ].map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => {
                        setTypeFilter(value)
                        setCategoryFilter(null)
                      }}
                      aria-pressed={typeFilter === value}
                      className={`rounded-lg px-3 py-1 font-semibold transition ${
                        typeFilter === value
                          ? 'bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            }
          >
            {filterLabel && (
              <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
                Filtre:
                <button
                  type="button"
                  onClick={() => setCategoryFilter(null)}
                  className="flex items-center gap-1 rounded-full bg-fuchsia-100 px-2.5 py-0.5 font-semibold text-fuchsia-700 hover:bg-fuchsia-200"
                >
                  {filterLabel} <span aria-hidden="true">×</span>
                  <span className="sr-only">filtresini kaldır</span>
                </button>
              </div>
            )}

            {transactions.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-5xl" aria-hidden="true">🪙</p>
                <p className="mt-3 text-sm font-semibold text-slate-600">Henüz hiç işlem eklemedin.</p>
                <p className="mt-1 text-xs text-slate-400">Soldaki formdan ilk işlemini ekle ya da örnek verilerle dene.</p>
                <button
                  type="button"
                  onClick={loadSample}
                  className="mt-4 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-fuchsia-500/30 transition hover:brightness-110"
                >
                  Örnek verileri yükle
                </button>
              </div>
            ) : (
              <TransactionList
                transactions={visible}
                editingId={editing?.id}
                onEdit={setEditing}
                onDelete={handleDelete}
              />
            )}
          </Panel>
        </div>
      </div>

      <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <p>Veriler yalnızca bu tarayıcıda (localStorage) saklanır.</p>
        {transactions.length > 0 && (
          <button type="button" onClick={clearAll} className="hover:text-rose-600">
            Tüm verileri sil
          </button>
        )}
      </footer>

      {undo && (
        <div
          role="status"
          className="fixed inset-x-0 bottom-5 mx-auto flex w-fit items-center gap-4 animate-pop-in rounded-2xl bg-slate-900 px-5 py-3 text-sm text-white shadow-xl"
        >
          İşlem silindi.
          <button type="button" onClick={handleUndo} className="font-bold text-fuchsia-300 hover:text-fuchsia-200">
            Geri al
          </button>
        </div>
      )}
    </div>
  )
}
