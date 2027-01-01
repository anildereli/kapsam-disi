# 10 · %10'u %15 Yap: treatment
Biçim: Sci-Fi Sitcom Toon, 1080×1920, 100,5 sn, Türkçe ses (edge-tts) + gömülü altyazı. Orkun +14%, Ayşe +18% (09'dan beri). Yumuşak kamera (ekran dışı tampon, 0,32 sn geçiş).
Kurgu: Sprint 23, gün 8/10, çarşamba 16:40. Online acil çağrı; yalnızca Scrum ekibi var (kural 17). Kerem izinde. Not Defteri serisindeki "Terim #002 · Hardcode" videosunun sahnelenmiş hâli; 08'deki feature flag'e geri dönüş.

| Süre | Çekim | Olay |
|---|---|---|
| 0–3,8 | Galeri | Etkinlik kartı "ACİL ÇAĞRI · İndirim oranı yarına değişebilir mi?"; Kerem'in kutusu gri "İZİNDE"; saat 16:40 |
| 3,8–11,2 | Hikmet | ✉ YUKARIDAN kartı: "İndirim %15 olsun! · yarın 00:00" |
| 11,2–15,9 | Orkun'un ekranı | Kod kartı `indirim = 0.10;` · HARDCODE damgası · Kod → Test → Deploy · takvim "PAZARTESİ 4 · en erken" · hüzünlü trombon |
| 15,9–19,1 | Hikmet | "Bir sayıyı değiştirmek bir hafta mı?!" · "0.10 · tek sayı" ve takvim · kahkaha |
| 19,1–23,3 | Orkun | Ampul yanar · "08 · feature flag" |
| 23,3–30,6 | Karşılaştırma | FEATURE FLAG (aç/kapa anahtarı) ve İŞ KURALI (10 % · indirim oranı · parametre) |
| 30,6–33,9 | Ayar kutusu | Hikmet yazar: 1 · 15 · 150 ! |
| 33,9–37,4 | Olası gelecek | Mor portal; PERŞEMBE 00:01, pijamalı Orkun telefonda; ALARM: Sepet 500 TL · İndirim %150 · Ödenecek −250 TL · ooo + kahkaha |
| 37,4–39,9 | Hikmet | "Sıfırı fazla basmışım…" · ter · kahkaha |
| 39,9–48,1 | Gereksinim kartı | PARAMETRE: Sepet indirim oranı · Yetki · Aralık %0–50 · Onay · Kayıt · GEREKSİNİM damgası |
| 48,1–51,3 | Ayşe | Sınır testleri: %0 ✓ · %50 ✓ · %51 ✗ |
| 51,3–52,8 | Hikmet | "Peki yarın ne olacak?" · ? |
| 52,8–64,6 | Karar | A "Yarın %10'la başla" · B "Bu akşam kod + hedefli test" → A ✓ · "Oran parametresi" kartı (kabul kriterleri) Product Backlog'a |
| 64,6–74,6 | Şişen panel | "Her şeyi parametre yapalım!" → 200'e yaklaşan ayar alanı · kahkaha → tek alana çöker · "✓ Değişmesi beklenen iş kuralı" |
| 74,6–83,3 | Ayar kutusu (parametre) | Hikmet 150 yazar → "⚠ En fazla %50" · DEĞİŞİKLİK KAYDI "16:46 Hikmet 10 → 150 REDDEDİLDİ" · kahkaha + alkış |
| 83,3–96,3 | Ders kartı | DEĞİŞEN KURAL NASIL PARAMETRE OLUR? 3 madde + "Her şey parametre değil" notu + kaynak |
| 96,3–100,5 | Kapanış | @kapsamdisi.yazilim · "Tanımı: Terim #002 · Hardcode" |

**Kaynaklar:**
- BABOK v3, 10.9 Business Rules Analysis: iş kuralları süreçten ve uygulamadan ayrı tanımlanır ve yönetilir. Yalnızca ikincil özetlerden doğrulandı; yayından önce BABOK metniyle karşılaştırılmalı.
- Yetki, onay, değişiklik kaydı (audit trail) ve sınır değer testi: genel iyi uygulama; ders kartında ayrı kaynak gösterilmiyor.
