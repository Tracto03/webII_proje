# Carma Pastacılık – Kurumsal Web Sitesi ve Pasta Tasarım Atölyesi

**Carma Pastacılık** (Bayrampaşa / İstanbul) için geliştirilmiş Node.js, Express ve SQLite tabanlı dinamik web uygulaması.

## Proje Bağlantıları

- **Canlı Web Sitesi:** `https://carmapastacilik.onrender.com`
- **GitHub Repository:** `https://github.com/Tracto03/webII_proje`

---

## Özellikler

- **Ürün Kataloğu (`644` Ürün):** 9 ana kategori ve 57 alt grupta gerçek depo stoğundan filtrelenmiş ürünler, gramaj/miktar bilgileri, kısa açıklamalar ve canlı arama.
- **Pasta Tasarla (Tek Pasta & Çoklu Üretim Planlayıcı):**
  - 8 katmanlı pasta seçimi ve canlı kesit önizlemesi.
  - Fırın ve pastaneler için **Çoklu Üretim Listesi**: Birden fazla farklı pasta reçetesini adetleriyle ekleyip ortak hammaddeleri tek tedarik listesinde birleştirme.
  - Tek tıkla **Yazdır / PDF** çıktısı ve iletişim formuna otomatik teklif aktarımı.
- **Kurumsal Sayfalar & Gizlilik:** Depo/çalışma videoları, gömülü Google Harita konumu, aydınlık/karanlık tema desteği, Çerez Politikası (`/cerez-politikasi`), KVKK Aydınlatma Metni (`/kvkk`) ve doğrulamalı başvuru formu (`/iletisim`).
- **Yönetim Paneli (`/admin`):**
  - `/admin/login` üzerinden kullanıcı adı ve şifre ile oturum açma (`HttpOnly` oturum çerezi).
  - Pasta Tasarla taleplerini otomatik ayrıştıran yapısal tablo görünümü.
  - Başvuru ekleme, listeleme, filtreleme, durum (`Yeni / İnceleniyor / Teklif Verildi / Tamamlandı`) ve yönetici notu güncelleme, silme ve CSV dışa aktarma.

---

## Teknoloji Yığını ve Klasör Yapısı

- **Backend:** Node.js 18+, Express.js
- **Veritabanı:** SQLite (`sql.js`)
- **Frontend:** Semantik HTML5, CSS3 (Responsive + Dark Mode), Vanilla JavaScript

```text
├── server.js                    # Express sunucusu, API rotaları ve Yönetim Paneli
├── package.json                 # Proje ve bağımlılık tanımları
├── .env.example                 # Ortam değişkeni şablonu (gerçek şifre içermez)
├── .gitignore                   # node_modules, .env ve yerel DB hariç tutma kuralları
├── data/
│   └── urunler.json             # 644 stoklu ürün kataloğu
├── database/
│   ├── schema.sql               # SQLite tablo ve indeks şeması
│   ├── seed.sql                 # Kişisel veri içermeyen örnek test kayıtları
│   └── ornek-basvurular.db      # Örnek test kayıtları yüklü temiz SQLite veritabanı
└── public/                      # İstemci sayfaları, stiller, scriptler, görseller ve videolar
```

---

## Gereksinimler

- **Node.js** `18.0` veya üzeri (ve birlikte gelen `npm`)

---

## Kurulum ve Yerel Çalıştırma

1. Depoyu klonlayın veya ZIP dosyasını bir klasöre çıkartın:
   ```bash
   git clone https://github.com/Tracto03/webII_proje.git
   cd webII_proje
   ```
2. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```
3. Ortam değişkenlerini ayarlayın (isteğe bağlı — `.env.example` dosyasını referans alabilirsiniz):
   - **Windows PowerShell:**
     ```powershell
     $env:ADMIN_USER="admin"
     $env:ADMIN_PASSWORD="guclu-bir-sifre"
     npm start
     ```
   - **Linux / macOS:**
     ```bash
     ADMIN_USER=admin ADMIN_PASSWORD="guclu-bir-sifre" npm start
     ```
   > `ADMIN_PASSWORD` tanımlanmazsa sunucu açılışta tek kullanımlık rastgele bir şifre üretip terminal ekranında gösterir.

4. Tarayıcıdan erişin:
   - **Ana Sayfa:** `http://localhost:8000`
   - **Ürünlerimiz:** `http://localhost:8000/urunlerimiz`
   - **Pasta Tasarla:** `http://localhost:8000/pasta-tasarla`
   - **İletişim / Başvuru:** `http://localhost:8000/iletisim`
   - **Yönetim Paneli:** `http://localhost:8000/admin` (kullanıcı adı: `admin`)
   - **Sağlık Kontrolü:** `http://localhost:8000/healthz`

---

## Veritabanı ve İşlem Uç Noktaları

- İlk çalıştırmada proje dizininde `basvurular.db` dosyası yoksa sunucu `database/schema.sql` yapısına uygun olarak `basvurular` tablosunu otomatik oluşturur ve `database/seed.sql` içindeki 4 örnek test kaydını yükler (`DISABLE_SEED=true` ile devre dışı bırakılabilir).

| İşlem | HTTP Yöntemi & Yol | Açıklama |
|---|---|---|
| **Ekleme (Create)** | `POST /api/basvuru` | İletişim ve Pasta Tasarla formundan doğrulamalı yeni başvuru ekler |
| **Listeleme (Read)** | `GET /admin` · `GET /api/admin/basvurular` | Oturum doğrulamasıyla başvuruları listeler ve filtreler |
| **Güncelleme (Update)** | `PUT /api/admin/basvurular/:id` | Başvuru durumunu ve yönetici notunu günceller |
| **Silme (Delete)** | `DELETE /api/admin/basvurular/:id` | Seçilen başvuruyu onay ile veritabanından siler |
| **CSV İndirme** | `GET /admin/export.csv` | Tüm başvuruları Excel uyumlu UTF-8 CSV olarak indirir |

---

## Ortam Değişkenleri (`.env.example`)

| Değişken | Varsayılan | Açıklama |
|---|---|---|
| `PORT` | `8000` | Sunucunun dinleyeceği port numarası |
| `HOST` | `0.0.0.0` | Sunucu dinleme adresi |
| `ADMIN_USER` | `admin` | Yönetim paneli giriş kullanıcı adı |
| `ADMIN_PASSWORD` | *(otomatik üretilir)* | Yönetim paneli giriş şifresi |
| `DB_PATH` | `./basvurular.db` | SQLite veritabanı dosya yolu |
| `DISABLE_SEED` | `false` | `true` yapılırsa ilk kurulumda örnek veriler yüklenmez |

---

## Canlı Yayın Ayarları (Render.com)

- **Language / Runtime:** `Node`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/healthz`
- **Environment Variables:** `ADMIN_PASSWORD` (ve isteğe bağlı `ADMIN_USER`)
