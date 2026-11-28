import { useEffect, useState } from 'react'
import { CATEGORIES } from './categories.js'

const STORAGE_KEY = 'harcama-takip:islemler:v1'

const VALID_CATEGORY = {
  gider: new Set(CATEGORIES.gider.map((c) => c.id)),
  gelir: new Set(CATEGORIES.gelir.map((c) => c.id)),
}

// localStorage elle degistirilmis ya da bozulmus olabilir; sadece gecerli kayitlari al.
function isValid(t) {
  return (
    t &&
    typeof t.id === 'string' &&
    (t.type === 'gider' || t.type === 'gelir') &&
    VALID_CATEGORY[t.type].has(t.category) &&
    Number.isInteger(t.amount) &&
    t.amount > 0 &&
    typeof t.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(t.date) &&
    typeof t.note === 'string'
  )
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isValid) : []
  } catch {
    return []
  }
}

export function useTransactions() {
  const [transactions, setTransactions] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions))
    } catch {
      // Gizli sekme veya dolu depolama: uygulama yine de bellekte calisir.
    }
  }, [transactions])

  return [transactions, setTransactions]
}

export function newId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`
}
