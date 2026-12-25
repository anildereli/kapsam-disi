# 08 · Cuma 17:58 Deploy: konuşma taslağı (v2)
Süre metne göre (~70–75 sn), kısaltma yok · online toplantı · şirket/sektör adı yok · yumuşak kamera (05–07'deki gibi)
Kadro: yalnızca Scrum ekibi. Mira (Analist/Scrum Master), Hikmet (Product Owner), Orkun (Yazılımcı), Ayşe (Testçi). Kerem izinde: kutusu gri, "İZİNDE ⛷". Yönetici yok (kural 17); baskı Hikmet'in ağzından "yukarıdan talimat" olarak gelir.
Süreklilik: Sprint 23'ün 5. günü. Sprint hedefi "Yılbaşı kampanyası satışa açık" (07). Kerem 07'deki izinde. "Ödeme adımı yük testi" 07'de seçilen 7 maddeden biri.
Odak: sorun cuma günü değil, **riskli ve sahipsiz deploy**: test bitmemiş, geri dönüş planı yok, hafta sonu izleyen yok, herkesin aklı çıkışta. Doğrusu: küçük ve sık deploy, **feature flag** ile kodun canlıya çıkışını özelliğin açılmasından ayırmak, geri dönüş planı, izleme ve nöbet. Sürdürülebilir hız.

**Etkinlik kartı:** SPRINT 23 · GÜN 5/10 · CUMA 17:52 — CANLIYA ÇIKIŞ TOPLANTISI — "Kampanya bu akşam mı canlıya çıksın?"

## Konuşma
| # | Kim | Replik | Ekranda / ses |
|---|---|---|---|
| 1 | MİRA | Herkese merhaba. Saat 17:52, kısa tutalım. Tek gündem: yılbaşı kampanyası canlıya ne zaman çıkacak? | Etkinlik kartı → galeri. Köşede canlı saat. Orkun montunu giymiş, çantası sırtında. Kerem'in kutusu gri: "İZİNDE ⛷" |
| 2 | HİKMET | Kampanya pazartesi öğlen başlıyor. Yukarıdan talimat geldi: sürpriz olmasın, kod bu akşam canlıda olsun! | Saat 17:53 · gerilim müziği girer |
| 3 | ORKUN | Paket hazır. 17:58'de basarım, 18:00'de servisteyim. | Orkun ekranını paylaşır: kocaman kırmızı "YAYINA AL" düğmesi, imleç üstünde bekliyor · kahkaha |
| 4 | AYŞE | Regresyonun yarısı koştu. Ödeme adımının yük testi daha başlamadı bile! | Test paneli: Regresyon %48 · Yük testi "Bekliyor" (gri) · ooo |
| 5 | MİRA | Peki hafta sonu bir sorun çıkarsa kim bakacak? Geri dönüş planımız ne? | Mira'ya yakın çekim · saat 17:56 |
| 6 | ORKUN | Kerem izinde… Plan… ileri! | Plak cızırtısı · kahkaha |
| 7 | *(ara sahne)* | **OLASI GELECEK · CUMARTESİ 03:12** · ORKUN (pijamayla, uykulu): "Alo? Ödeme mi çalışmıyor?" | Mor portal geçişi. Karanlık oda, telefon titrer, alarm panosu kırmızı: "Ödeme hatası %38". Kerem'in otomatik yanıtı: "Şu an izindeyim 🏂" · hüzünlü trombon · kahkaha |
| 8 | HİKMET | Tamam ama yukarıya pazartesi sorun çıkmayacağını nasıl anlatacağım? | Geri toplantıya; Hikmet'in alnında ter |
| 9 | MİRA | Kalan testler pazartesi sabah bitiyor. Kodu ekip başındayken alıyoruz. Kampanya kodu feature flag kapalıyken canlıya gidiyor, öğlen açıyoruz. | Mira ekran paylaşır, zaman çizelgesi: Pzt 08:30 Regresyon + yük testi ✓ → 10:30 Deploy (flag KAPALI) → 11:30 canlıda kontrol → 12:00 flag AÇIK |
| 10 | HİKMET | Feature flag ne demek? | Hikmet'in başının üstünde soru işareti |
| 11 | MİRA | Kodun içindeki bir aç-kapa parametresi. Yeniden deploy etmeden özelliği açar ya da kapatırız. | Ekranda kod kartı: `if (kampanya_aktif) → yeni kampanya akışı · else → eski akış`; yanında parametre anahtarı KAPALI ⇄ AÇIK |
| 12 | ORKUN | Ya açınca sorun çıkarsa? | |
| 13 | MİRA | Flag'i kapatırız, satış eski akışla sürer. İzleme panosu ve nöbet listesi de hazır. | Anahtar AÇIK → KAPALI tek tık; alarm yeşile döner; yanında "Nöbet: Pzt–Cum" listesi |
| 14 | AYŞE | Cuma akşamı deploy yok, pazartesi sabah tam ekip var. Buna varım! | Ayşe kahvesini kaldırır |
| 15 | ORKUN | O zaman… iyi hafta sonları! | Orkun'un kutusu kararır: "ORKUN ayrıldı" · alkış · saat 17:59 |
| 16 | MİRA (ders) | Sorun cuma değil, riskli deploy'dur. Küçük ve sık deploy et, feature flag ile kodun çıkışını özelliğin açılışından ayır. Geri dönüş planı, izleme ve nöbet olmadan canlıya çıkma. | Ders kartı: GÜVENLİ CANLIYA ÇIKIŞ |
| 17 | MİRA | Daha fazlası için takipte kalın! | @kapsamdisi.yazilim kartı |

**Ders kartı · GÜVENLİ CANLIYA ÇIKIŞ (ekranda):**
1. **Küçük ve sık:** Küçük paketler, otomatik test ve pipeline riski küçültür. Ölçü: değişiklik hata oranı ve geri dönüş süresi.
2. **Deploy ≠ Release:** Kod canlıya feature flag kapalıyken gider. Özellik hazır olunca açılır, sorun olursa kapatılır.
   *Feature flag: kodu yeniden deploy etmeden bir özelliği açıp kapatan parametre.*
3. **Sahipli çıkış:** Geri dönüş planı, izleme ve nöbet olmadan canlıya çıkılmaz. Fazla mesaiyle değil, sürdürülebilir hızla çalışılır.

Kaynak satırı: *Agile Manifesto, 8. ilke · DORA · P. Hodgson, "Feature Toggles" (martinfowler.com)*

**Seslendirme notları (kural 15–16):**
- deploy → "diploy"
- Product Owner → "prodakt ovnır"
- pipeline → "payplayn"
- release → "rilis"
- feature flag → "fiçır fleg" (ekranda ve altyazıda "feature flag")
- Konuşmada "rollback" yerine "geri dönüş" kullanılır.

**Kaynaklar:**
- **Agile Manifesto, 8. ilke:** Çevik süreçler sürdürülebilir geliştirmeyi destekler; sponsorlar, geliştiriciler ve kullanıcılar sabit bir tempoyu süresiz koruyabilmelidir.
- **Charity Majors, "Friday Deploy Freezes Are Exactly Like Murdering Puppies" (2019):** Cuma deploy'undan korkmak, deploy sürecine güvenilmediğini gösterir. Aralık 2025 tarihli devam yazısında yazar, deploy'ları dondurmak isteyenlere merge'leri dondurmayı önerir.
- **Pete Hodgson, "Feature Toggles" (martinfowler.com, 2016):** Release toggle'lar deploy'u özelliğin yayına açılmasından ayırır ve geçicidir.
- **DORA metrikleri:** Teslimat hızı (deploy sıklığı, değişiklik süresi) ve kararlılık (değişiklik hata oranı, başarısız deploy'dan dönüş süresi). Küçük paketler ikisini birlikte iyileştirir.

**Kapak:** "Cuma 17:58 / deploy?!" · alt yazı: "Canlıya ne zaman çıkılır? Doğrusu sonda"
