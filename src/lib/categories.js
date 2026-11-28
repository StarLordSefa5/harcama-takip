// Her islem turu icin kategori listesi. "color" grafiklerde kullanilir.
export const CATEGORIES = {
  gider: [
    { id: 'market', label: 'Market', color: '#0f766e' },
    { id: 'kira', label: 'Kira', color: '#1d4ed8' },
    { id: 'fatura', label: 'Fatura', color: '#7c3aed' },
    { id: 'ulasim', label: 'Ulaşım', color: '#c2410c' },
    { id: 'yemek', label: 'Dışarıda Yemek', color: '#be123c' },
    { id: 'eglence', label: 'Eğlence', color: '#a16207' },
    { id: 'saglik', label: 'Sağlık', color: '#0369a1' },
    { id: 'egitim', label: 'Eğitim', color: '#4d7c0f' },
    { id: 'diger-gider', label: 'Diğer', color: '#64748b' },
  ],
  gelir: [
    { id: 'maas', label: 'Maaş', color: '#047857' },
    { id: 'burs', label: 'Burs', color: '#0e7490' },
    { id: 'ek-is', label: 'Ek İş', color: '#4338ca' },
    { id: 'diger-gelir', label: 'Diğer', color: '#64748b' },
  ],
}

const ALL = [...CATEGORIES.gider, ...CATEGORIES.gelir]

export function getCategory(id) {
  return ALL.find((c) => c.id === id) ?? { id, label: 'Bilinmeyen', color: '#94a3b8' }
}
