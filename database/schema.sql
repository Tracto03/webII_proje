-- Carma Pastacılık - Veritabanı Şeması (SQLite)
-- Tablo: basvurular (Müşteri, Tedarikçi ve Pasta Tasarla Teklif Başvuruları)

CREATE TABLE IF NOT EXISTS basvurular (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  olusturma TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  tur TEXT NOT NULL CHECK (tur IN ('musteri', 'tedarikci', 'diger')),
  ad_soyad TEXT NOT NULL,
  firma TEXT DEFAULT '',
  vergi_no TEXT DEFAULT '',
  email TEXT NOT NULL,
  telefon TEXT NOT NULL,
  il TEXT NOT NULL,
  ilce TEXT DEFAULT '',
  adres TEXT NOT NULL,
  mesaj TEXT DEFAULT '',
  ip TEXT DEFAULT '',
  okundu INTEGER NOT NULL DEFAULT 0,
  durum TEXT NOT NULL DEFAULT 'yeni' CHECK (durum IN ('yeni', 'inceleniyor', 'teklif_verildi', 'tamamlandi')),
  admin_notu TEXT DEFAULT '',
  guncelleme TEXT DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_basvurular_durum ON basvurular(durum);
CREATE INDEX IF NOT EXISTS idx_basvurular_tur ON basvurular(tur);
CREATE INDEX IF NOT EXISTS idx_basvurular_olusturma ON basvurular(olusturma DESC);
