-- Carma Pastacılık - Örnek Test Verileri (Kişisel / Gerçek Veri İçermez)

INSERT INTO basvurular (
  olusturma, tur, ad_soyad, firma, vergi_no, email, telefon, il, ilce, adres, mesaj, ip, okundu, durum, admin_notu, guncelleme
) VALUES
(
  '2026-11-28 10:15:00',
  'musteri',
  'Örnek Kullanıcı 1',
  'Boğaziçi Fırın & Pastane (Test)',
  '1111111111',
  'ornek1@testfirma.example',
  '0500 000 00 01',
  'İstanbul',
  'Beşiktaş',
  'Test Mahallesi, Örnek Cadde No:10 Beşiktaş / İstanbul',
  'PASTA TASARIM ATÖLYESİ - TOPTAN TEKLİF TALEBİ
--------------------------------------------
[PASTA] 1. Çikolatalı & Krokanlı Klasik (x5 Adet)
Taban: Kakaolu / Çikolatalı Kek | Ölçek: 2 Katlı · Yuvarlak Klasik · 15–20 Kişilik
Krema: Çikolatalı Ganaj Krema | Dolgu: Fındık / Tahinli Pralin, Special Çikolata & Gofretli Dolgu
Kaplama: Parlak Ayna Sos / Jöle | Sos: Çikolata / Beyaz Çikolata Sos | Dekor: Dekor, Bukle & Hasır Çikolata, Mat Fıstık & Pirinç Patlağı
[PASTA] 2. Lotus & Karamelli Cheesecake (x4 Adet)
Taban: Soğuk Cheesecake Tabanı | Ölçek: 1 Katlı · Yuvarlak Klasik · 8–10 Kişilik
Krema: Sıvı / Toz Krem Şanti Bazlı | Dolgu: Lotus / Karamelize Bisküvi / Oreo
Kaplama: Naked Cake (Kaplamasız) | Sos: Karamel Topping & Sos | Dekor: Oreo / Lotus Bisküvi Dekoru

[ÜRÜNLER] (8 kalem)
- Vizyon Kakaolu Pandispanya PRM | 10 kg | Kek ve Kurabiye Miksleri | Çikolatalı & Krokanlı Klasik (x5)
- Callebaut Extra Brute Toz Kakao (%100) | 5 kg | Toz Kakao | Çikolatalı & Krokanlı Klasik (x5)
- Vizyon Soğuk Cheesecake Toz Karışımı | Toptan | Özel Pastacılık Çeşitleri | Lotus & Karamelli Cheesecake (x4)
- Hoplà Şekerli Sıvı Krem Şanti | 1 kg | Krem Şanti - Pastacılık Kreması | Çikolatalı & Krokanlı Klasik (x5), Lotus & Karamelli Cheesecake (x4)
- Elit Bitter Kuvertür Ekstra | 2,5 kg | Kuvertür Çeşitleri | Çikolatalı & Krokanlı Klasik (x5)
- Lotus Biscoff Spread | 1,6 kg | Lotus | Lotus & Karamelli Cheesecake (x4)
- Karışık Krokan Lüks | 1 kg | Krokan Lüks | Çikolatalı & Krokanlı Klasik (x5)
- 24 cm Gold Turta Altı Kalın | 24 cm | Pasta Altlıkları | Çikolatalı & Krokanlı Klasik (x5), Lotus & Karamelli Cheesecake (x4)',
  '127.0.0.1',
  0,
  'yeni',
  '',
  ''
),
(
  '2026-11-29 14:40:00',
  'musteri',
  'Örnek Kullanıcı 2',
  'Anadolu Butik Pasta Atölyesi (Test)',
  '2222222222',
  'ornek2@testfirma.example',
  '0500 000 00 02',
  'İstanbul',
  'Kadıköy',
  'Deneme Sokak No:24 Moda Kadıköy / İstanbul',
  'PASTA TASARIM ATÖLYESİ - TOPTAN TEKLİF TALEBİ
--------------------------------------------
[PASTA] 1. Antep Fıstıklı & Kadayıflı (x3 Adet)
Taban: Brownie / Islak Kek | Ölçek: 2 Katlı · Kare / Tepsi · 15–20 Kişilik
Krema: Çikolatalı Ganaj Krema | Dolgu: Antep Fıstıklı Kadayıflı Krema
Kaplama: Gerçek Çikolata Ganaj | Sos: Çikolata / Beyaz Çikolata Sos | Dekor: Kuruyemiş Süsleme, Dekor, Bukle & Hasır Çikolata

[ÜRÜNLER] (5 kalem)
- Zeelandia Kek Miksi Brownie Burdenno | 10 kg | Kek ve Kurabiye Miksleri
- Vizyon Select Antep Fıstıklı Kadayıflı Krema | 6 kg | Special Çikolata Dolgu
- Callebaut Drop Bitter Çikolata | 2,5 kg | Pul Çikolata Çeşitleri
- Antep Fıstık File | Toptan | Antep Fıstığı
- 24x24 cm Beyaz Kare Pasta Altı 3 mm | 24x24 cm | Pasta Altlıkları',
  '127.0.0.1',
  1,
  'teklif_verildi',
  'Toptan fiyat teklifi e-posta ile iletildi, onay bekleniyor.',
  '2026-11-29 16:10:00'
),
(
  '2026-11-30 09:20:00',
  'musteri',
  'Örnek Kullanıcı 3',
  'Marmara Unlu Mamuller (Test)',
  '3333333333',
  'ornek3@testfirma.example',
  '0500 000 00 03',
  'İstanbul',
  'Sarıyer',
  'Örnek Bulvarı No:55 Sarıyer / İstanbul',
  'Haftalık düzenli kuvertür çikolata, krem şanti ve donuk meyve alımı için bayi fiyat listesi talep ediyoruz.',
  '127.0.0.1',
  1,
  'inceleniyor',
  'Aylık alım hacmi görüşüldü, sevkiyat rotası planlanıyor.',
  '2026-11-30 11:05:00'
),
(
  '2026-11-30 16:05:00',
  'tedarikci',
  'Örnek Kullanıcı 4',
  'Ege Gıda Ambalaj San. Tic. (Test)',
  '4444444444',
  'ornek4@testfirma.example',
  '0500 000 00 04',
  'Diğer (Tedarikçi)',
  'İzmir',
  'Organize Sanayi Bölgesi 2. Cadde No:8 İzmir',
  'Pasta altlığı ve kraft pasta kutusu ürün grubumuzla tedarikçiniz olmak istiyoruz. Ürün kataloğumuzu paylaşabiliriz.',
  '127.0.0.1',
  1,
  'tamamlandi',
  'Katalog incelendi, numune gönderimi onaylandı.',
  '2026-12-01 09:30:00'
);
