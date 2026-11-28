import { newId } from './storage.js'
import { shiftMonth, currentMonthKey } from './format.js'

// Bos uygulamayi denemek icin son 3 aya yayilmis ornek islemler uretir.
export function createSampleData() {
  const months = [shiftMonth(currentMonthKey(), -2), shiftMonth(currentMonthKey(), -1), currentMonthKey()]

  const template = [
    ['gelir', 'maas', 4200000, 1, 'Aylık maaş'],
    ['gelir', 'ek-is', 650000, 18, 'Freelance web sitesi'],
    ['gider', 'kira', 1500000, 2, 'Ev kirası'],
    ['gider', 'fatura', 182050, 5, 'Elektrik + su'],
    ['gider', 'fatura', 64900, 9, 'İnternet'],
    ['gider', 'market', 238075, 7, 'Haftalık alışveriş'],
    ['gider', 'market', 196540, 21, 'Haftalık alışveriş'],
    ['gider', 'ulasim', 120000, 3, 'Aylık toplu taşıma kartı'],
    ['gider', 'yemek', 85000, 14, 'Arkadaşlarla akşam yemeği'],
    ['gider', 'eglence', 45000, 16, 'Sinema'],
    ['gider', 'egitim', 99900, 11, 'Online kurs'],
    ['gider', 'saglik', 37550, 24, 'Eczane'],
  ]

  const today = new Date().getDate()

  return months.flatMap((month, mi) =>
    template
      // Icinde bulunulan ay icin bugunden sonraki gunleri ekleme.
      .filter(([, , , day]) => mi < 2 || day <= today)
      .map(([type, category, amount, day, note]) => ({
        id: newId(),
        type,
        category,
        // Aylar arasinda biraz farklilik olsun.
        amount: type === 'gider' && category !== 'kira' ? Math.round(amount * (0.85 + mi * 0.12)) : amount,
        date: `${month}-${String(day).padStart(2, '0')}`,
        note,
      })),
  )
}
