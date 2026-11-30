# Carma Pastacılık – Web Sitesi (Node.js)

Carma Pastacılık toptan web sitesi, 644 stoklu ürün kataloğu, interaktif **Pasta Tasarla** (tek pasta + fırın çoklu üretim listesi) uygulaması ve yönetim paneli.

**Altyapı:** Node.js 18+, Express.js, SQLite (`sql.js`)

## Yerel Çalıştırma

```bash
npm install
npm start
```

- Site: `http://localhost:8000`
- Pasta Tasarla: `http://localhost:8000/pasta-tasarla`
- Yönetim Paneli: `http://localhost:8000/admin` (varsayılan kullanıcı: `admin`)
- Sağlık Kontrolü: `http://localhost:8000/healthz`

## Render.com Ayarları

- **Language / Runtime:** `Node`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/healthz`
- **Environment Variables:** `ADMIN_PASSWORD` (ve isteğe bağlı `ADMIN_USER`)
