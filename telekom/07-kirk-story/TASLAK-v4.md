# 07 · 2 Yazılımcıya 40 Story — konuşma taslağı (v4)
Hedef süre ~55 sn · online toplantı · şirket/sektör adı yok · yumuşak kamera (05–06'daki gibi)
Kadro: yalnızca Scrum ekibi. Mira (Analist/Scrum Master), Hikmet (Product Owner), Kerem ve Orkun (Yazılımcı), Ayşe (Testçi). Yönetici yok (SERI kural 17); baskı Hikmet'in ağzından "yukarıdan talimat" olarak gelir.
Süreklilik: 05'teki refinement ve 06'daki retronun ardından gelen planlama (Sprint 22 → Sprint 23). Ayşe'nin retro aksiyonu backlog'da üst sıralarda.
Odak: planlamanın amacı kapasite hesaplamak değil, **sprint hedefini koymak ve hedefe ulaştıracak işi gerçekçi biçimde seçmek**. Kapasite bu seçimin girdisidir. Taahhüt kırk story'ye değil, sprint hedefinedir.
Yapay zekâ ekseni: (1) AI kodlamayı gerçekten hızlandırıyor. (2) Süreç kolaylaşıyor ama iş çıktısının çıtası değişmiyor: DoD, review, test ve canlıya çıkış aynı. (3) AI bir hızlandırıcıdır, ek ekip üyesi ya da sorumluluk sahibi değildir. Hızlı ama test edilmemiş kod hızlı defect demektir.

**Etkinlik kartı:** SPRINT 23 · GÜN 1/10 — SPRINT PLANNING — "Ekip sprintin hedefini ve planını belirler"

## Ekran: Product Backlog açık
Mira bir backlog aracını paylaşır ve toplantı boyunca bu ekran üzerinden ilerlenir.
- **Üst şerit:** "Product Backlog · 40 madde · 212 puan" · arama/filtre kutusu · "Tümünü seç" kutucuğu
- **Liste kolonları:** Sıra · ID · Başlık · Puan · Durum ("Hazır" yeşil / "Taslak" gri)
- **Sağ panel:** "Sprint 23" · boş SPRINT HEDEFİ alanı · kapasite çubuğu "Geçmiş hız: 34 puan (2 yazılımcı)"
- **Listenin üstü (Product Owner'ın sırası, refinement'tan geçmiş, "Hazır"):**

| Sıra | ID | Başlık | Puan |
|---|---|---|---|
| 1 | PBI-201 | Ödeme adımında zaman aşımı yönetimi | 5 |
| 2 | PBI-202 | Ödeme hata mesajlarının sadeleşmesi | 3 |
| 3 | PBI-203 | Yoğunluk için ödeme yük testi | 3 |
| 4 | PBI-187 | Tanım değişikliği kayıt ve bildirim kuralı *(retro aksiyonu)* | 2 |
| 5 | PBI-204 | Ödeme servisi izleme alarmı | 2 |
| 6 | PBI-205 | Sepet oturum süresinin uzatılması | 2 |
| 7 | PBI-206 | Başarısız ödemede tekrar deneme | 2 |
| 8 | PBI-150 | Profil sayfası yeni tasarım | 8 |
| 9 | PBI-162 | Karanlık tema | 5 |
| … | … | *(aşağı indikçe "Taslak" maddeler: "Logo animasyonu" 3, "Tüm ekranları yeniden tasarla" 40…)* | |

## Konuşma
| # | Kim | Replik | Ekranda / ses |
|---|---|---|---|
| 1 | MİRA | Sprint 23 planlamasına hoş geldiniz. Product Backlog ekranda. Önce sprint hedefini, sonra alacağımız maddeleri netleştirelim. | Etkinlik kartı → backlog ekranı; kamera listenin üstünden yavaşça aşağı süzülür |
| 2 | HİKMET | Yukarıdan talimat geldi: bu listenin hepsi yılbaşından önce bitecek. Hem artık kodu yapay zekâ yazıyor! | "Tümünü seç" tıklanır, 40 kutucuk işaretlenir, liste hızla kayar; kapasite çubuğu kırmızı: 212 / 34 puan · ooo |
| 3 | ORKUN | Kırk mı? | Kulaklığı yavaşça iner |
| 4 | KEREM | Yapay zekâ kodlamayı gerçekten hızlandırıyor. Ama review, test ve canlıya çıkış yine aynı özeni istiyor. | Kerem'in ekranında AI asistanı saniyede kod yazar ✨; seçili maddelerin yanında "Review · Test · Deploy" kapıları belirir |
| 5 | AYŞE | Test edilmeyen hızlı kod, hızlı gelen defect demek! Bu arada Kerem, sen yarın izne çıkmıyor muydun? | Defect sayacı fırlar · kahkaha; sonra takvim: "KEREM · İZİNLİ 22 Ara – 2 Oca" |
| 6 | KEREM | Evet, iki hafta. Kapasite tablosuna kimse yazmamış. | Kapasite: "Geçmiş hız 34 → 17 puan (1 yazılımcı)" · plak cızırtısı |
| 7 | ORKUN | Yani… sadece ben. | Orkun'a yakın çekim, hüzünlü trombon · kahkaha |
| 8 | MİRA | Önce neden sorusu. Hikmet, bu sprint müşteriye hangi değeri vermeli? | Tüm işaretler kalkar, liste en üste döner |
| 9 | HİKMET | Yılbaşı yoğunluğunda ödeme adımı sorunsuz çalışsın. | Sağ panelde SPRINT HEDEFİ yazılır; backlog'da hedefe hizmet eden ilk 7 madde vurgulanır |
| 10 | MİRA | Sprint hedefimiz bu. Hedefe hizmet eden maddeler zaten en üstte. Orkun, yapay zekâ desteğiyle kapasitene sığanları seç. | Kapasite çubuğuna küçük "AI desteği +2" dilimi eklenir |
| 11 | ORKUN | İlk yedi madde. On dokuz puan. Hedefe yeter. | 7 madde tek tek işaretlenip Sprint 23'e kayar (PBI-187 retro aksiyonu dahil); çubuk yeşil: 19 / 19 · alkış |
| 12 | HİKMET | Peki yukarıya ne diyeceğim? | Hikmet'in alnında ter |
| 13 | MİRA | Taahhüdümüz kırk madde değil, sprint hedefi. Kalanların sırasını Product Owner olarak sen belirlersin. | Kalan 33 madde backlog'da kalır, Hikmet sıralarını sürükleyerek düzenler |
| 14 | MİRA (ders) | İşi kapasiteye göre Developer'lar seçer. Yapay zekâ kodlamayı hızlandırır; DoD, review ve sorumluluk yine ekiptedir. | Ders kartı: PLANLAMA · YAPAY ZEKÂ |
| 15 | MİRA | Daha fazlası için takipte kalın! | @kapsamdisi.yazilim kartı |

**Ders maddeleri (ekranda):**
1. Neden → sprint hedefi; taahhüt hedefedir, kırk madde değil
2. Ne → sıralı backlog'dan, kapasiteye göre Developer'lar seçer
3. Yapay zekâ hızlandırıcıdır, ekip üyesi değil: DoD, review, test ve sorumluluk değişmez

**Seslendirme notları (kural 15–16):** "Product Owner" → "prodakt ovnır", "Product Backlog" → "prodakt bekloğ", "Developer'lar" → "divelopırlar", "DoD" → "definişın of dan", "review" → "rivyu", "defect" → "difekt".

**Kaynaklar:** Scrum Guide 2020:
- **Sprint Planning:**
  - Konu 1, *neden*: Product Owner sprintin değerini önerir, Scrum ekibi sprint hedefini birlikte belirler.
  - Konu 2, *ne*: Developer'lar Product Owner ile konuşarak madde seçer; geçmiş performans, yaklaşan kapasite ve Definition of Done tahmini güvenilir kılar.
  - Konu 3, *nasıl*: plan Developer'larındır.
- **Sprint Backlog'un taahhüdü** sprint hedefidir.
- **Scrum ekibi:** içinde alt ekip ya da hiyerarşi yoktur.

**Yapay zekâ kaynakları (DORA, Google Cloud):**
- DORA 2024: AI kullanımı algılanan kod kalitesini ve review hızını artırıyor. Ancak AI kullanımındaki her %25'lik artış, teslimat hızında tahminen %1,5, teslimat kararlılığında %7,2 düşüşle birlikte görülüyor.
- DORA 2025 (*State of AI-assisted Software Development*): AI artık teslimat hızını artırıyor ama kararsızlığı da artırıyor. AI'ın ana rolü bir yükselteç: güçlü ekiplerin güçlü yanlarını da, zayıf ekiplerin aksaklıklarını da büyütüyor.

**Kapak:** "Kırk story mi?!" / "Planlamada işi kim seçer? Doğrusu sonda"
