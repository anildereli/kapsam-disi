# Konu: Regresyonu atlayan talep (kullanıcının gerçek deneyimi)

**Olay:** Akış test → regresyon → canlı. Talep canlıya çıktı, sorun çıktı. Kod regresyon ortamına hiç gitmemiş, ama testçi regresyon testini "başarılı" işaretlemiş.

## Nasıl olabilir (olası kökler)
1. Canlı paketi ayrı derlendi: ortam başına build/merge alındığı için canlıya giden paketle regresyonda test edilen paket farklı.
2. Regresyon deploy'u yapılmadı ya da sessizce hata verdi; Jira statüsü elle "Regresyonda" yapıldı.
3. Testçi yanlış ortamı test etti (test ortamının adresi) ya da regresyon ekranı test ortamındaki servise bağlı (konfigürasyon kayması). Özellik çalıştığı için "geçti".
4. Senaryo değişikliği hiç tetiklemiyor, eski kodla da geçiyor; ya da sonuç test ortamı koşusundan kopyalandı.
5. Kimse sürümü doğrulamıyor: ekranda/servislerde build numarası yok, canlı onayı paket kimliğine değil statüye bakıyor.

## Olması gereken
- Bir kez derle, aynı paketi taşı (Humble & Farley, Continuous Delivery, böl. 5).
- Deploy pipeline: her ortama hangi sürüm ne zaman gitti kaydı (audit trail); canlıya yalnızca regresyonu geçmiş paket gider (Fowler).
- Deploy sonrası smoke test + sürüm kontrolü; testçi teste başlamadan ortamın sürümünü kayda yazar.
- Test kaydında test edilen sürüm ve ortam bulunur (ISTQB test log).
- DoD maddesi: "Canlıya çıkan sürüm = regresyonda doğrulanan sürüm" (Scrum Guide 2020: DoD şeffaflık yaratır).

## Bölüm taslağı v2 (17 Ara, konuşuluyor)
- Bağlam: CRM geliştirmesi, Scrum ekibi, paketler sürümle gider; test ve regresyon OK ise canlı.
- İş: Mira analiz etti, Kerem yazdı, Ayşe test etti. Canlıda defect'i operasyon (Berk) açtı.
- Mekanizma önerisi (A): Sürüm 4.12 test ortamına kuruldu, regresyona kurulum yarıda kaldı; regresyonda hâlâ 4.11 var. Ayşe regresyon setini 4.11 üzerinde koştu, doğal olarak hepsi yeşil. 4.12 regresyon görmeden canlıya çıktı.
- Alternatifler: (B) Ayşe regresyon yerine test ortamı adresinde koştu. (C) Canlı paketi farklı branch'ten ayrı derlendi.
- Gerçek benzerler: Knight Capital 2012 (8 sunucudan birine yeni kod kurulmadı, ikinci kontrol yoktu, SEC kararı); GitLab 2017 (db2 yerine db1'de komut, yanlış ortam).
- Mira dersi taslağı: "Teste başlamadan sürümü kontrol et. Kanıta sürümü yaz. Test edilmeyen sürüm canlıya çıkmaz."

## GERÇEK OLAY (kullanıcı, 17 Ara)
- AS-IS: kampanya katılım değişikliğinde SMS gider. TO-BE: yalnızca değişiklik upsell ise gider.
- Testçi sadece "SMS gitti mi" baktı, doğru durumda mı gittiğine bakmadı. Defect geldi.
- Açıklama: eski kod da her değişiklikte SMS attığı için "SMS gitti" testi eski sürümde de geçer. Regresyonda yeni kod yokken bile "başarılı" görünmesinin sebebi bu.

Karar tablosu:
| Katılım değişti | Upsell | AS-IS | TO-BE |
|---|---|---|---|
| Evet | Evet | Gider | Gider |
| Evet | Hayır | Gider | **Gitmez** (tek fark) |
| Hayır | – | Gitmez | Gitmez |

## Bölüm taslağı v3 — "SMS Gitti mi? Gitti!"
- Kart: SPRINT 22 · GÜN 3/10 · ACİL TOPLANTI · "Operasyon canlıda defect açtı"
- Berk: "Paketini düşüren müşteriye 'Yükseltmeniz için teşekkürler' SMS'i gitmiş." (gülme)
- Ayşe: "Olamaz, test ettim! SMS gidiyordu!" Mira: "Gitmemesi gereken durumu denedin mi?" Ayşe: "Gitmemesi mi?" (ooo)
- Kerem paylaşır: Regresyon · Sürüm 4.11. "Regresyonda yeni kod yokmuş." Ayşe: "Ama orada da SMS gitti!" Kerem: "Eskiden her değişiklikte gidiyordu zaten." (gülme)
- Mira dersi + karar tablosu: "Değişikliği test et. Eski kodda da geçen test, hiçbir şey kanıtlamaz. Gitmeyeceği durumu da dene."

## Kurgu v4 (açılış eklendi, 17 Ara)
| Süre | Sahne |
|---|---|
| 0–4.5 sn | Berk'in ekranı: defect formu, "Gönder". Olay kartı: SPRINT 22 · GÜN 3/10 · ACİL TOPLANTI · "Operasyon canlıda defect açtı" |
| 4.5–8.5 sn | Mail bildirimi: "KRİTİK DEFECT: Yanlış müşteriye SMS" üstte sabit; altında hızlı kesmeler: Kerem kahvesini püskürtür, Ayşe gözlüğünü indirir, Mira donup kalır. Gerilim vuruşu + "ooo" |
| 8.5–11 sn | Mira "ACİL · SMS DEFECT" grubunu kurar, "Ara"ya basar; katılım sesleriyle 4'lü görüşme dolar |
| 11–29 sn | Diyalog (v3): Mira "Berk, anlat." → SMS → "Gitmemesi mi?" → Sürüm 4.11 → "Eskiden her değişiklikte gidiyordu zaten." |
| 29–37 sn | Mira dersi + karar tablosu |

## Kurgu v5 — vurgu: test case'lerin önemi (17 Ara)
Açılış v4 ile aynı (0–11 sn: defect, mail şoku, Mira'nın acil görüşmesi).
- Mira: "Berk, anlat." / Berk: "Paketini düşüren müşteriye 'Yükseltmeniz için teşekkürler' SMS'i gitmiş." (gülme)
- Ayşe: "Olamaz, test ettim! SMS gidiyordu!" / Mira: "Test case'ini paylaşır mısın?"
- Ayşe'nin ekranı — TC-01 · Adım: Kampanyayı değiştir · Beklenen: SMS gelir. (tek satır; gülme)
- Mira: "Upsell olmayan durum nerede?" / Ayşe: "Onu da mı yazacaktık?" (ooo)
- Kerem: "Bu test eski kodda da geçer. Regresyonda zaten 4.11 varmış." / Ayşe: "Ben de diyorum, ne kadar kolay geçti." (gülme)
- Ders ekranı (test case tablosu): TC-01 upsell → SMS gider · TC-02 upsell değil → SMS gitmez (vurgulu) · TC-03 değişiklik yok → gitmez
- Mira: "Test case, kabul kriterinden yazılır. Gitmemesi gereken durum da bir test case'tir." (83 kr)

## v6 — ders teknik dille (17 Ara)
- Ders ekranı: AS-IS | TO-BE | Test türü tablosu. TC-02 satırı: "AS-IS: gider → TO-BE: gitmez · KALDIRILAN DAVRANIŞ · NEGATİF TEST" vurgulu.
- Mira (111 kr): "AS-IS'ten TO-BE'ye her fark bir test case'tir. Kaldırılan davranış için negatif test yazılır: SMS artık gitmemeli."
- TTS notu: "AS-IS / TO-BE" okunuşu seslendirmede kontrol edilecek (say metninde "ez iz", "tu bi").
