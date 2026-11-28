# Harcama Takip

Gelir ve giderlerini kaydedip aylık bütçeni takip edebileceğin, tarayıcıda çalışan bir web uygulaması.

**Canlı demo:** https://StarLordSefa5.github.io/harcama-takip/

![Harcama Takip ekran görüntüsü](docs/ekran-goruntusu.jpg)

## Özellikler

- **Gelir / gider ekleme:** tutar, kategori, tarih ve isteğe bağlı not ile.
- **Düzenleme ve silme:** silinen işlem 5 saniye içinde geri alınabilir.
- **Aylık özet:** toplam gelir, gider, bakiye ve önceki aya göre gider değişimi.
- **Kategori dağılımı:** giderlerin kategorilere göre yüzdesi; bir kategoriye tıklayınca liste filtrelenir.
- **Son 6 ay grafiği:** gelir ve giderin aylara göre karşılaştırması; bir aya tıklayınca o aya geçilir.
- **Filtreleme:** işlemleri türe (gelir/gider) ve kategoriye göre süzme.
- **CSV dışa aktarma:** seçili ayın işlemlerini Excel'de açılabilen CSV olarak indirme.
- **Kalıcı veri:** veriler `localStorage`'da saklanır; sayfa yenilense de kaybolmaz.
- **Form doğrulama:** geçersiz tutar, gelecek tarih ve uzun not engellenir. Tutar `250`, `1250,50` veya `1.250,50` biçiminde yazılabilir.
- **Örnek veri:** boş uygulamayı denemek için tek tıkla 3 aylık örnek işlem yüklenebilir.
- **Duyarlı tasarım:** telefon, tablet ve masaüstünde düzgün görünür.

## Kullanılan teknolojiler

| Alan | Teknoloji |
| --- | --- |
| Arayüz | React 19 |
| Derleme aracı | Vite |
| Stil | Tailwind CSS 4 |
| Veri saklama | Tarayıcı `localStorage` |
| Yayın | GitHub Pages (GitHub Actions ile otomatik) |
| Geliştirme ortamı | VS Code + yapay zekâ asistanı |

Grafikler için ek kütüphane kullanılmadı; çubuklar Tailwind ile çizildi.

## Kurulum

Node.js 20 veya üzeri gerekir.

```bash
git clone https://github.com/StarLordSefa5/harcama-takip.git
cd harcama-takip
npm install
npm run dev
```

Uygulama `http://localhost:5173` adresinde açılır.

Üretim derlemesi için:

```bash
npm run build     # dist/ klasörünü oluşturur
npm run preview   # derlenmiş hâli yerelde gösterir
```

## Proje yapısı

```
src/
├── App.jsx                     # Ana sayfa: durum, filtreler, düzen
├── components/
│   ├── TransactionForm.jsx     # Ekleme / düzenleme formu ve doğrulama
│   ├── TransactionList.jsx     # İşlem listesi
│   ├── SummaryCards.jsx        # Gelir, gider, bakiye kartları
│   ├── CategoryBreakdown.jsx   # Kategori dağılımı
│   └── MonthlyTrend.jsx        # Son 6 ay grafiği
└── lib/
    ├── categories.js           # Kategori listesi ve renkleri
    ├── format.js               # Para, tarih biçimleme ve tutar ayrıştırma
    ├── storage.js              # localStorage okuma/yazma
    └── sampleData.js           # Örnek veri üretici
```

Tutarlar kayan nokta hatalarını önlemek için **kuruş cinsinden tamsayı** olarak saklanır.

## Yayına alma (GitHub Pages)

1. GitHub'da `harcama-takip` adında **public** bir repo aç ve kodu `main` dalına gönder.
2. Repo ayarlarında **Settings → Pages → Build and deployment → Source** alanını **GitHub Actions** yap.
3. `main` dalına yapılan her push, `.github/workflows/deploy.yml` ile siteyi otomatik derleyip yayınlar.

Repo adını değiştirirsen `vite.config.js` içindeki `REPO_BASE` değerini de yeni adla güncelle.

## Yapay zekâ kullanımı

Proje fikri, ekranlar ve veri modeli yapay zekâ asistanıyla birlikte planlandı. Bileşenler asistana yazdırıldı, ardından elle gözden geçirildi ve tarayıcıda test edildi. Kontrol edilen başlıca noktalar:

- Hatalı tutar girişleri (harf, negatif sayı, sıfır, Türkçe binlik ayırıcı).
- Tarihlerin saat dilimi yüzünden bir gün kaymaması.
- `localStorage`'daki bozuk verinin uygulamayı çökertmemesi.
