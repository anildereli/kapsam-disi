# 08 · Cuma 17:58 Deploy: treatment
Biçim: Sci-Fi Sitcom Toon, 1080×1920, 84,6 sn, Türkçe ses (edge-tts) + gömülü altyazı. Yumuşak kamera (ekran dışı tampon, yumuşatılmış anahtar kareler, 0,32 sn geçiş).
Kurgu: Sprint 23, gün 5/10, cuma 17:52. Online canlıya çıkış toplantısı; yalnızca Scrum ekibi var (kural 17). Kerem izinde (07'nin devamı).

| Süre | Çekim | Olay |
|---|---|---|
| 0–7,8 | Galeri | Etkinlik kartı; Orkun montlu ve bereli; Kerem'in kutusu gri "İZİNDE"; köşede duvar saati 17:52 |
| 7,8–14,5 | Hikmet | "Yukarıdan talimat": ✉ kartı "Kod bu akşam canlıda olsun!" |
| 14,5–19,3 | Orkun'un ekranı | Deploy aracı: testler "atlandı…", geri dönüş "—"; dev kırmızı YAYINA AL düğmesi; imleç düğmeye süzülür · kahkaha |
| 19,3–23,8 | Ayşe | Test durumu: regresyon %48, ödeme adımı yük testi BEKLİYOR · ooo |
| 23,8–28,2 | Mira | "Hafta sonu nöbet: ?" · "Geri dönüş planı: ?" |
| 28,2–30,6 | Orkun | "KEREM · İZİNDE" etiketi, "İLERİ!" oku · plak cızırtısı · kahkaha |
| 30,6–35,4 | Olası gelecek | Mor portal; CUMARTESİ 03:12, pijamalı Orkun, ALARM "Ödeme hatası %38", Kerem'in otomatik yanıtı · hüzünlü trombon · kahkaha |
| 35,4–39,1 | Hikmet | Ter damlaları |
| 39,1–47,8 | Mira'nın planı | Pazartesi: 08:30 testler → 10:30 deploy (flag KAPALI) → 11:30 kontrol → 12:00 flag AÇIK; "Cuma 17:58" üstü çizili |
| 47,8–49,2 | Hikmet | Dev "?" · "feature flag?" |
| 49,2–54,8 | Kod kartı | `if (kampanya_aktif)` dalları, parametre anahtarı AÇIK/KAPALI, "Yeniden deploy yok" |
| 54,8–56,7 | Orkun | "Ya açınca sorun çıkarsa?" |
| 56,7–62,4 | Kod kartı | Alarm → flag kapanır → "Satış eski akışla"; nöbet listesi |
| 62,4–66,8 | Ayşe | "Buna varım!": kahve kupasını kaldırır |
| 66,8–70,0 | Orkun | "İyi hafta sonları!" → kutusu kararır "Ayrıldı" · alkış |
| 70,0–81,2 | Ders kartı | GÜVENLİ CANLIYA ÇIKIŞ: 3 madde + kaynak satırı |
| 81,2–84,6 | Kapanış | @kapsamdisi.yazilim |

**Kaynaklar:**
- Agile Manifesto, 8. ilke (sürdürülebilir hız).
- Charity Majors, "Friday Deploy Freezes Are Exactly Like Murdering Puppies" (2019) ve Aralık 2025 tarihli devam yazısı: deploy'ları değil, merge'leri dondurun.
- Pete Hodgson, "Feature Toggles" (martinfowler.com, 2016): release toggle'lar deploy'u yayından ayırır.
- DORA metrikleri: değişiklik hata oranı, başarısız deploy'dan dönüş süresi.
