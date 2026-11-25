# Carma Pastacılık – Web Sitesi

Sayfalar: Ana Sayfa, Hakkımızda, Tedarikçilerimiz, İletişim (başvuru formu).
Ek paket gerekmez; yalnızca **Python 3.9+** yeterlidir. Veritabanı SQLite'tır (`basvurular.db`, ilk çalıştırmada otomatik oluşur).

## Çalıştırma

```bash
ADMIN_PASSWORD="guclu-bir-sifre" python3 server.py
```

- Site: http://localhost:8000
- Başvuruları görme: http://localhost:8000/admin (kullanıcı adı `admin`, şifre yukarıdaki)
- CSV (Excel) indirme: http://localhost:8000/admin/export.csv
- `ADMIN_PASSWORD` verilmezse her açılışta rastgele bir şifre üretilip konsola yazılır.
- İsteğe bağlı ayarlar: `PORT`, `HOST`, `ADMIN_USER`, `DB_PATH`

## Neleri değiştirmelisiniz?

1. **Firma adı, telefon, adres, e-posta:** `public/*.html` dosyalarında "0 (212) 000 00 00", "0 (500) 000 00 00", "info@carmapastacilik.com" vb. metinleri arayıp değiştirin.
2. **Fotoğraflar:** Çizgili gri kutular (`<div class="ph ...">`) yer tutucudur. Üstündeki HTML yorumu ne konulacağını söyler. Görseli `public/img/` içine koyup kutunun içine `<img src="img/dosya.jpg" alt="Açıklama">` ekleyin (kutu otomatik doldurulur).
3. **Logo:** Her sayfanın üstündeki `.logo-mark` yerine `<img src="img/logo.svg" alt="">` koyabilirsiniz.
4. **Tedarikçiler:** `tedarikcilerimiz.html` içindeki `<article class="card sup" data-cat="...">` bloklarını çoğaltıp düzenleyin. `data-cat` değeri: cikolata, krema, miks, dolgu, dekor.
5. **Harita:** `iletisim.html` içindeki "Google Harita" kutusunu Google Haritalar'dan aldığınız iframe ile değiştirin.
6. **Renk:** `public/css/style.css` başındaki `--red` değişkeni.

## Canlıya alırken

- Siteyi HTTPS arkasında (Nginx/Caddy vb.) yayınlayın; `/admin` Basic Auth kullandığı için HTTPS şarttır.
- `basvurular.db` dosyasını düzenli yedekleyin; `public/` klasörü dışında tutulur, internetten erişilemez.
- Karanlık mod: sağ üstteki ay/güneş düğmesi; ziyaretçinin tercihi hatırlanır, ilk girişte cihaz ayarına uyar.
- KVKK Aydınlatma Metni bağlantısı (`href="#"`) şimdilik boştur; kendi metninize yönlendirin.
