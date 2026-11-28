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

function Panel({ title, action, children, className = '' }) {
  return (
    <section className={`rounded-xl border border-slate-200 bg-white p-5 ${className}`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-slate-800">{title}</h2>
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
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">Harcama Takip</h1>
          <p className="text-sm text-slate-500">Gelir ve giderlerini aylık olarak takip et.</p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => changeMonth(shiftMonth(month, -1))}
            aria-label="Önceki ay"
            className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="size-4">
              <path fillRule="evenodd" d="M12.8 4.2a.75.75 0 0 1 0 1.06L8.06 10l4.74 4.74a.75.75 0 1 1-1.06 1.06l-5.27-5.27a.75.75 0 0 1 0-1.06l5.27-5.27a.75.75 0 0 1 1.06 0Z" clipRule="evenodd" />
            </svg>
          </button>
          <span className="w-32 text-center text-sm font-medium text-slate-800">{formatMonth(month)}</span>
          <button
            type="button"
            onClick={() => changeMonth(shiftMonth(month, 1))}
            disabled={isCurrentMonth}
            aria-label="Sonraki ay"
            className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:pointer-events-none disabled:opacity-30"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="size-4">
              <path fillRule="evenodd" d="M7.2 15.8a.75.75 0 0 1 0-1.06L11.94 10 7.2 5.26A.75.75 0 1 1 8.26 4.2l5.27 5.27a.75.75 0 0 1 0 1.06l-5.27 5.27a.75.75 0 0 1-1.06 0Z" clipRule="evenodd" />
            </svg>
          </button>
          {!isCurrentMonth && (
            <button
              type="button"
              onClick={() => changeMonth(currentMonthKey())}
              className="ml-1 rounded-md px-2 py-1 text-xs font-medium text-teal-700 transition hover:bg-teal-50"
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
          <Panel title={editing ? 'İşlemi düzenle' : 'Yeni işlem'}>
            <TransactionForm editing={editing} onSubmit={handleSubmit} onCancel={() => setEditing(null)} />
          </Panel>

          <Panel title="Kategorilere göre gider">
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
          <Panel title="Son 6 ay">
            <MonthlyTrend transactions={transactions} month={month} onSelectMonth={changeMonth} />
          </Panel>

          <Panel
            title="İşlemler"
            action={
              <div className="flex items-center gap-2">
                {monthList.length > 0 && (
                  <button
                    type="button"
                    onClick={() => downloadCsv(monthList, month)}
                    className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                  >
                    CSV indir
                  </button>
                )}
                <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs" role="group" aria-label="Türe göre filtrele">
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
                      className={`rounded-md px-2.5 py-1 font-medium transition ${
                        typeFilter === value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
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
                  className="flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 font-medium text-teal-800 hover:bg-teal-100"
                >
                  {filterLabel} <span aria-hidden="true">×</span>
                  <span className="sr-only">filtresini kaldır</span>
                </button>
              </div>
            )}

            {transactions.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-slate-500">Henüz hiç işlem eklemedin.</p>
                <p className="mt-1 text-xs text-slate-400">Soldaki formdan ilk işlemini ekle ya da örnek verilerle dene.</p>
                <button
                  type="button"
                  onClick={loadSample}
                  className="mt-4 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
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
          className="fixed inset-x-0 bottom-5 mx-auto flex w-fit items-center gap-4 rounded-lg bg-slate-900 px-4 py-2.5 text-sm text-white shadow-lg"
        >
          İşlem silindi.
          <button type="button" onClick={handleUndo} className="font-semibold text-teal-300 hover:text-teal-200">
            Geri al
          </button>
        </div>
      )}
    </div>
  )
}
