# 10 · %10'u %15 Yap: konuşma taslağı (v1)
Süre metne göre (~85–95 sn) · online toplantı · şirket/sektör adı yok · yumuşak kamera
Kadro: yalnızca Scrum ekibi. Mira (Analist/Scrum Master), Hikmet (Product Owner), Orkun (Yazılımcı), Ayşe (Testçi). Kerem hâlâ izinde (gri kutu). Yönetici yok; baskı Product Owner üzerinden gelir: "yukarıdan talimat geldi" (kural 17).
Süreklilik: Sprint 23'ün 8. günü (Çarşamba). Yılbaşı kampanyası canlıda (08–09). Sprintteki "Kampanyada sepet indirimi" maddesini Orkun yazmıştı, oran kodda 0.10. 08'deki feature flag'e geri dönüş var.
Eşleşen terim videosu: **Terim #002 · Hardcode**. Bu bölüm tanımı tekrarlamaz, bir adım ileri götürür: parametre de bir değişikliktir (yetki, sınır, kayıt, test) ve her şeyi parametre yapmak da hatadır.

**Etkinlik kartı:** SPRINT 23 · GÜN 8/10 · ÇARŞAMBA — ACİL ÇAĞRI — "İndirim oranı yarına değişebilir mi?"
**Saat:** 16:40'tan başlar.

## Konuşma
| # | Kim | Replik | Ekranda / ses |
|---|---|---|---|
| 1 | MİRA | Acil çağrıya hoş geldiniz. Hikmet, dinliyoruz. | Etkinlik kartı → galeri. Kerem'in kutusu gri "İZİNDE" |
| 2 | HİKMET | Yukarıdan talimat geldi: yarın gece yarısı kampanyanın ikinci dalgası başlıyor. Sepet indirimi yüzde on değil, yüzde on beş olsun! | ✉ kartı: "İndirim %15 olsun · yarın 00:00" |
| 3 | ORKUN | Oran kodda sabit. Kod değişecek, test, deploy… En erken haftaya. | Orkun ekranını paylaşır: kod kartı `indirim = 0.10;` üstüne kırmızı **HARDCODE** damgası. Altında akış: kod → test → deploy; takvim yaprağı "Pazartesi"ye döner |
| 4 | HİKMET | Bir sayıyı değiştirmek bir hafta mı sürüyor?! | Küçücük "0.10" yanında dev takvim · kahkaha |
| 5 | ORKUN | Durun! Geçen cuma feature flag yapmıştık. O da bir parametreydi! | Orkun'un tepesinde ampul yanar; köşede "08 · feature flag" etiketi |
| 6 | MİRA | Doğru yön, farklı araç. Feature flag bir özelliği açar ya da kapatır. Burada değişen şey bir iş kuralı: indirim oranı. | İkiye bölünmüş kart: solda FEATURE FLAG [AÇIK / KAPALI], sağda İŞ KURALI PARAMETRESİ [İndirim oranı: 10 %] |
| 7 | HİKMET | O zaman bir kutu koyun, ben yazarım: on beş! | Basit ayar ekranı belirir; Hikmet yazar ama parmağı kayar: **150** |
| 8 | *(olası gelecek)* ORKUN | Kim yüz elli yazdı?! | Mor portal: "OLASI GELECEK · PERŞEMBE 00:01". Pijamalı Orkun. Ekranda "İndirim %150", sepet "Ödenecek: −250 TL", ALARM · ooo + kahkaha |
| 9 | HİKMET | Sıfırı fazla basmışım… | Ter damlaları · kahkaha |
| 10 | MİRA | İşte bu yüzden parametre de bir değişikliktir. Kim değiştirir, hangi aralıkta, kim onaylar, kayıt nerede? Bunlar gereksinime yazılır. | Gereksinim kartı sırayla dolar: Yetki: Product Owner · Aralık: %0–50 · Onay: ikinci kişi · Kayıt: kim, ne zaman, eski → yeni |
| 11 | AYŞE | Ben de sınırları test ederim: sıfır, elli ve elli bir. | Üç test kartı: 0 ✓ · 50 ✓ · 51 ✗ "En fazla %50" |
| 12 | HİKMET | Peki yarın ne olacak? | |
| 13 | MİRA | İki seçenek var. Yüzde onla başlarız ya da bu akşam kodu değiştirip hedefli testle sabah deploy ederiz. Risk ortada, karar senin. | İki seçenek kartı: A "%10 ile başla" · B "Bu akşam kod + hedefli test, sabah deploy" |
| 14 | HİKMET | Yüzde onla başlayalım. Parametre hazır olunca on beşe geçeriz. | A işaretlenir · ding. "Oran parametresi" kartı Product Backlog'a uçar, üstünde "kabul kriterleri: yetki · aralık · kayıt · test" |
| 15 | ORKUN | O zaman her şeyi parametre yapalım: renkler, yazılar, butonlar… | Ayar ekranı kutu kutu büyür, 200 alanlı dev bir panele döner · kahkaha |
| 16 | MİRA | Hayır. Her şeyi parametre yapmak da hatadır. Yalnızca değişmesi beklenen iş kurallarını. | Panel tek alana çöker: "İndirim oranı [10] %" |
| 17 | HİKMET | Anlaşıldı. Ama kutuya yine de yüz elli yazsaydım? | |
| 18 | AYŞE | Sistem "en fazla elli" derdi. | Kutunun altında kırmızı uyarı: "En fazla %50" |
| 19 | ORKUN | Kayıtta da adın yazardı. | Kayıt satırı: "16:52 · Hikmet · 10 → 150 · REDDEDİLDİ" · büyük kahkaha + alkış |
| 20 | MİRA (ders) | Değişebilen iş kuralı koda gömülmez, parametre olarak tanımlanır. Ama parametre de bir değişikliktir: sınırı, yetkisi, kaydı ve testi gereksinime yazılır. Her şey değil, yalnızca değişmesi beklenen kurallar parametre olur. | Ders kartı: DEĞİŞEN KURAL NASIL PARAMETRE OLUR? |
| 21 | MİRA | Daha fazlası için takipte kalın! | @kapsamdisi.yazilim kartı · köşede "Tanımı: Terim #002 · Hardcode" |

**Ders kartı · DEĞİŞEN KURAL NASIL PARAMETRE OLUR? (ekranda):**
1. **Sor: değişebilir mi?** Gereksinimde: bu değer değişir mi, kim değiştirir?
2. **Sınırla ve yetkilendir** Aralık (%0–50) · değiştiren · onaylayan
3. **Kaydet ve test et** Kim, ne zaman, eski → yeni · sınır değerleri test edilir

Alt satır: "Her şey parametre değil: yalnızca değişmesi beklenen kurallar"
Kaynak satırı: "Kaynak: BABOK v3 · 10.9 İş Kuralları Analizi"

**Kapak:** "%10'u %15 yap: / 1 hafta?!" · alt satır "Hardcode neden pahalı? Doğrusu sonda" · kare: HARDCODE damgalı kod kartı (3. replik) ya da %150 olası gelecek karesi.

## Seslendirme notları
- "Product Owner" → "prodakt ovnır", "Product Backlog" → "prodakt bekloğ", "deploy" → "diploy", "feature flag" → "fiçır fleg" (kural 15–16).
- "Hardcode" konuşmada geçmiyor, yalnızca ekranda damga olarak var. Böylece telaffuz sorunu çıkmaz ve terim videosuna gönderme görsel kalır.
- Hızlar 09'daki gibi: Orkun +14%, Ayşe +18%; diğerleri seri ayarında.

## Kaynak notu
- BABOK v3, 10.9 Business Rules Analysis: iş kuralları süreçten ve uygulamadan ayrı tanımlanır ve yönetilir, böylece kural değiştiğinde süreç ya da kod değişmeden güncellenebilir. Bu bilgiyi şimdiye kadar yalnızca ikincil özetlerden doğruladım; yayından önce BABOK metnindeki ifadeyle karşılaştırmanı öneririm.
- Yetki, onay ve değişiklik kaydı (audit trail) genel iyi uygulamadır. Ders kartında ayrı bir kaynak gösterilmiyor.
