// Her islem turu icin kategori listesi. "color" grafiklerde, "icon" listede kullanilir.
export const CATEGORIES = {
  gider: [
    { id: 'market', label: 'Market', icon: '🛒', color: '#10b981' },
    { id: 'kira', label: 'Kira', icon: '🏠', color: '#6366f1' },
    { id: 'fatura', label: 'Fatura', icon: '💡', color: '#f59e0b' },
    { id: 'ulasim', label: 'Ulaşım', icon: '🚌', color: '#0ea5e9' },
    { id: 'yemek', label: 'Dışarıda Yemek', icon: '🍔', color: '#f43f5e' },
    { id: 'eglence', label: 'Eğlence', icon: '🎬', color: '#d946ef' },
    { id: 'saglik', label: 'Sağlık', icon: '💊', color: '#14b8a6' },
    { id: 'egitim', label: 'Eğitim', icon: '📚', color: '#8b5cf6' },
    { id: 'diger-gider', label: 'Diğer', icon: '📦', color: '#94a3b8' },
  ],
  gelir: [
    { id: 'maas', label: 'Maaş', icon: '💼', color: '#22c55e' },
    { id: 'burs', label: 'Burs', icon: '🎓', color: '#06b6d4' },
    { id: 'ek-is', label: 'Ek İş', icon: '💻', color: '#a855f7' },
    { id: 'diger-gelir', label: 'Diğer', icon: '✨', color: '#94a3b8' },
  ],
}

const ALL = [...CATEGORIES.gider, ...CATEGORIES.gelir]

export function getCategory(id) {
  return ALL.find((c) => c.id === id) ?? { id, label: 'Bilinmeyen', icon: '❔', color: '#94a3b8' }
}
