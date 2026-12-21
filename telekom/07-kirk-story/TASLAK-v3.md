# 07 · 2 Yazılımcıya 40 Story — konuşma taslağı (v3)
Hedef süre ~50–55 sn · online toplantı · şirket/sektör adı yok · yumuşak kamera (05–06'daki gibi)
Kadro: yalnızca Scrum ekibi. Mira (Analist/Scrum Master), Hikmet (Product Owner), Kerem ve Orkun (Yazılımcı), Ayşe (Testçi). Yönetici yok (SERI kural 17); baskı Hikmet'in ağzından "yukarıdan talimat" olarak gelir.
Süreklilik: 06'daki retronun ardından gelen planlama (Sprint 22 → Sprint 23). Ayşe'nin retro aksiyonu seçilen işler arasında görünür.
Odak: planlamanın amacı kapasite hesaplamak değil, **sprint hedefini koymak ve hedefe ulaştıracak işi gerçekçi biçimde seçmek**. Kapasite bu seçimin girdisidir. Taahhüt kırk story'ye değil, sprint hedefinedir.
Yapay zekâ ekseni: (1) AI hayatımıza girdi ve kodlamayı gerçekten hızlandırıyor (önemi). (2) Süreç kolaylaşıyor ama iş çıktısının çıtası değişmiyor: DoD, review, test ve canlıya çıkış aynı. (3) Karıştırılmaması gereken nokta: AI bir hızlandırıcıdır, ek ekip üyesi ya da sorumluluk sahibi değildir; 'AI var' diye kırk story sığmaz. Hızlı ama test edilmemiş kod hızlı defect demektir (DORA 2025: AI hızı artırır ama kararsızlığı da artırır; zayıf süreçleri büyütür).

**Etkinlik kartı:** SPRINT 23 · GÜN 1/10 — SPRINT PLANNING — "Ekip sprintin hedefini ve planını belirler"

**Ekran:** Mira bir planlama aracını paylaşır. Solda "Product Backlog (40)", sağda "Sprint 23 Backlog", üstte boş "SPRINT HEDEFİ" şeridi ve kapasite çubuğu: "2 yazılımcı · 20 gün".

| # | Kim | Replik | Ekranda / ses |
|---|---|---|---|
| 1 | MİRA | Sprint 23 planlamasına hoş geldiniz. Önce sprint hedefini, sonra bu sprintte neyi bitirebileceğimizi netleştirelim. | Etkinlik kartı → planlama panosu |
| 2 | HİKMET | Yukarıdan talimat geldi: kırk story'nin hepsi yılbaşından önce bitecek. Hem artık kodu yapay zekâ yazıyor! | 40 kart birden sağa akar, kapasite çubuğu kırmızı: %400 · ooo |
| 3 | ORKUN | Kırk mı? | Kulaklığı yavaşça iner |
| 4 | KEREM | Yapay zekâ kodlamayı gerçekten hızlandırıyor. Ama review, test ve canlıya çıkış yine aynı özeni istiyor. | Kerem'in ekranında AI asistanı saniyede kod yazar ✨, ardından kartın önünde üç kapı belirir: "Review · Test · Deploy" |
| 5 | AYŞE | Test edilmeyen hızlı kod, hızlı gelen defect demek! Bu arada Kerem, sen yarın izne çıkmıyor muydun? | Önce defect sayacı fırlar · kahkaha; sonra takvim: "KEREM · İZİNLİ 22 Ara – 2 Oca" |
| 6 | KEREM | Evet, iki hafta. Kapasite tablosuna kimse yazmamış. | Kapasite çubuğu: "1 yazılımcı · 10 gün" · plak cızırtısı |
| 7 | ORKUN | Yani… sadece ben. | Orkun'a yakın çekim, hüzünlü trombon · kahkaha |
| 8 | MİRA | Önce neden sorusu. Hikmet, bu sprint müşteriye hangi değeri vermeli? | Kartlar sola geri kayar |
| 9 | HİKMET | Yılbaşı yoğunluğunda ödeme adımı sorunsuz çalışsın. | "SPRINT HEDEFİ" şeridi dolar |
| 10 | MİRA | Sprint hedefimiz bu. Orkun, yapay zekâ desteğini de katarak hedefe hizmet eden ve kapasitene sığan işleri seç. | Kapasite çubuğuna küçük bir "AI desteği" dilimi eklenir |
| 11 | ORKUN | Yapay zekâyla yedi story. Hedefe yeter. | Önce 6 kart, sonra "+1 AI" ile 7. kart sağa geçer (biri Ayşe'nin retro aksiyonu); çubuk yeşil: %90 · alkış |
| 12 | HİKMET | Peki yukarıya ne diyeceğim? | Hikmet'in alnında ter |
| 13 | MİRA | Taahhüdümüz kırk story değil, sprint hedefi. Kalanların sırasını Product Owner olarak sen belirlersin. | Kalan 33 kart Product Backlog'da sıraya dizilir |
| 14 | MİRA (ders) | İşi kapasiteye göre Developer'lar seçer. Yapay zekâ kodlamayı hızlandırır; DoD, review ve sorumluluk yine ekiptedir. | Ders kartı: PLANLAMA · YAPAY ZEKÂ |
| 15 | MİRA | Daha fazlası için takipte kalın! | @kapsamdisi.yazilim kartı |

**Ders maddeleri (ekranda):**
1. Neden → sprint hedefi; taahhüt hedefedir, kırk story değil
2. Ne → işi kapasiteye göre Developer'lar seçer
3. Yapay zekâ hızlandırıcıdır, ekip üyesi değil: DoD, review, test ve sorumluluk değişmez

**Seslendirme notları (kural 15–16):** "Product Owner" → "prodakt ovnır", "Developer'lar" → "divelopırlar", "DoD" → "definişın of dan", "review" → "rivyu", "story" → "stori", "defect" → "difekt".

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
