# Telekom serisi · Hafta 1 · Telekom CRM
Müşteri: bir **telekom şirketi** (kurgu). Proje: CRM üzerinden internet, TV ve yan ürün satışı; ESB ile Kurulum Yönetim Sistemi ve Faturalama Sistemi entegrasyonu. Ayrıntılı iş akışı: `CRM-INTERNET-SATIS.md`.
Müşteri tarafı: Hikmet (PO), Füsun Hanım (Pazarlama Direktörü), Ceren (Pazarlama), Murat (Satış), Cenk Bey (IT Direktörü).

| No | Klasör | Durum |
|---|---|---|
| 01 | `01-davetsiz-po/` (Pzt 14, pilot) | hazır |
| 02 | `02-yilbasina-yetissin/` (Sal 15) | hazır |
| 03 | `03-demo-degil-review/` (Çar 16) | hazır |
| 04 | `04-sms-gitti-mi/` (Cum 18) | hazır · kullanıcının gerçek olayı |
| 05 | `05-sepete-sormadan/` (Cmt 19) | hazır · sektörsüz (şirket ve sektör adı yok) |
| 06 | `06-retro-her-sey-harika/` (Paz 20) | onaylandı · sektörsüz |
| 07 | `07-kirk-story/` (Pzt 21) | onaylandı · sektörsüz |
| 08 | `08-cuma-deploy/` (Cum 25) | onaylandı · sektörsüz |
| 09 | `09-kucuk-bir-sey/` (Sal 29) | onaylandı · paylaşıldı · sektörsüz · Terim #001 eşi |
| 10 | `10-yuzde-on-bes/` (Cum 1 Oca) | onay bekliyor · sektörsüz · Terim #002 eşi |

## Bölümler · "Yılbaşı sprinti"
Hikâye takvimi gerçek sprinte göre ilerler: Sprint 21 son günleri → Review ve Retro → Sprint 22 Planning. Pzt 14'te pilot bölüm "Davetsiz PO" (Daily Scrum) yayınlanır.

| Gün | Bölüm | Karakterler | Olay (mizah) | Mira'nın dersi | Kaynak |
|---|---|---|---|---|---|
| Sal 15 | **Yılbaşına Yetişsin** · S21 Gün 9 | Füsun Hanım, Ceren, Hikmet, Tarık Bey | Pazarlama yılbaşı kampanyasını basına açıklamıştır, satış 31 Aralık'ta. Tarık Bey: "Sığdırırız." Kerem: "Sığmaz." Sprint yarın bitiyor | Sprint Goal korunur; hedefi tehlikeye atan değişiklik yapılmaz. Yeni istek Product Backlog'a girer, sırasını PO belirler. Yönetici değil, PO karar verir | Scrum Guide 2020 |
| Çar 16 | **Demo Değil, Review** · S21 Gün 10 | Erol Bey, Cenk Bey, Hikmet, Ayşe | Erol Bey 40 slayt ister. Canlı demoda test ortamı "503 · Planlı bakım" verir; duyuru bakımdan iki dakika önce yapılmıştır. Erol Bey: "Ben demiştim: slayt!" Hikmet "ONAYLANDI" mührünü kaldırır | Sprint Review bir onay kapısı ya da sunum değildir: Increment paydaşlarla incelenir, Product Backlog birlikte uyarlanır. Bir aylık sprintte en çok 4 saat, kısa sprintte daha kısa | Scrum Guide 2020 |
| Per 17 | **Retro: Her Şey Harikaydı** · S21 Gün 10 akşamı | Kapsam Dışı Agile, Tarık Bey | Tarık Bey retroya "dinlemeye" gelir, herkes susar: "Her şey harikaydı." Aynı sorun 4. sprinttir yazılıyor | Retro Scrum ekibinindir. Kişiler, süreç, araçlar ve Definition of Done incelenir; sahibi belli 1–2 somut iyileştirme bir sonraki Sprint Backlog'a girer | Scrum Guide 2020 |
| Cum 18 | **İnternet Yok, Fatura Var** (defect pinpon) · S22 Gün 1 | Nöbetçi operasyon, Nihat Abi, Tuncay, Kerem, Cenk Bey | Çağrı merkezi alarmda: kurulumu yapılmamış müşterilere fatura kesilmiş. Task pinpona döner: Operasyon "uygulama hatası", Kerem "veri hatası", Nihat Abi "script onaysız", faturalama "CRM gönderdi", ESB "ben taşıdım". Mira TTD'yi açar: CRM faturalanacak ürünleri KYS'nin kurulum sonucunu beklemeden iletmiş | Önce hizmet düzelir (incident), sonra kök neden çözülür (problem). Ortak triage ve tek sahip. Kabul kriteri uçtan uca yazılır: "Faturalama aktivasyondan başlar" | ITIL 4; Scrum Guide 2020; Example Mapping |
| Cmt 19 | **Sepete Sormadan Koyma** (Refinement) | Murat, Ceren, Hikmet, Gülay Hanım | Satış, "paket alan herkesin sepetine otomatik statik IP + modem sigortası" ister. Gülay Hanım: "2014'te de istediler…" | Önce "Neden?" Story bir konuşma davetidir (3C). "Hayır" yerine seçenek ve bedel; MoSCoW ile ortak öncelik dili; son karar PO'nun. Benzetme: "Kasiyer sizin sepetinize sormadan ürün koyar mı?" | Ron Jeffries 3C; MoSCoW (DSDM); Scrum Guide 2020 |
| Paz 20 | **Defect Kimin?** (Agile vs Waterfall) | Waterfall faturalama ekibi (değişken), Serdar, Tuncay, Kerem, Ayşe | Paket değişikliğinde indirim kaybolur. Faturalama ekibi "Agile ekibin sprinti bozdu" der, biz "sizin release'iniz" deriz. Meğer ESB sözleşmesi habersiz değişmiş; test ekibi regresyonda yakalayamamış: "Senaryoda yoktu" | Suçlu değil kök neden (blameless). Ortak entegrasyon sözleşmesi ve regresyon. Waterfall (sıralı fazlar) ile Agile (kısa döngüler) farklı ritimde çalışır; bağımlılık erken görünür kılınır | Google SRE Book; Agile Manifesto; Scrum Guide 2020 |
| Pzt 21 | **2 Yazılımcıya 40 Story** · S22 Planning | Hikmet, Tarık Bey, Kerem, Orkun | "Yılbaşı var, hepsini alın. Hem artık yapay zekâ yazıyor!" Kerem'in izni planlamada unutulmuştur | Sprint Planning üç soruya cevap verir: neden (Sprint Goal), ne (seçilen maddeler), nasıl (plan). Ne kadar iş alınacağını Developer'lar kapasiteye göre seçer. AI hızlandırır ama DoD değişmez | Scrum Guide 2020 |

## Telekom havuzu (sonraki telekom haftası için)
- Defect mi, CR mı? (Murat "hata" der, Mira TTD'yi açar: gereksinimde yok)
- Her şey P1 (severity ile priority farkı)
- Kalıcı data fix'in 14. ayı (problem yönetimi)
- Bende çalışıyor: dev, test ve prod ortam farkları
- Nakil BI'ı yarıda kalır (ekran "başarılı", backend kaydı yok)
- Kanal bazlı engelleme refinement'ı (bayide yasak, VIP hariç, hafta sonu…)
- Randevu verilir, modem stokta yok
- Kampanya gece 00:00'da biter, sepet yarı yolda kalır
- Cuma 17:58 deploy ve sürdürülebilir hız
- "Scrum öldü mü?" ve AI ajanları
