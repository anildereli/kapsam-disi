# Telekom 04 · SMS Gitti mi? Gitti!
**Kanal:** Kapsam Dışı · Yazılım Mizahı · **Seri:** Telekom (CRM), Hafta 1 · **Süre:** 39,6 sn · 1080×1920
**Kaynak olay:** kullanıcının gerçek deneyimi (konular/regresyonu-atlayan-talep.md)
**Ders:** Test case tasarımı (ISTQB CTFL v4.0 · ISTQB Sözlüğü)

## Fikir
CRM'de kampanya katılım değişikliğinde giden SMS'in kuralı değişti: AS-IS'te her değişiklikte gidiyordu, TO-BE'de yalnızca değişiklik upsell ise gidecek. Analizi Mira yaptı, kodu Kerem yazdı, testi Ayşe yaptı. Ayşe'nin tek test case'i "SMS gitti mi?" diye bakıyor; bu test eski kodda da geçtiği için regresyonda (eski sürüm 4.11 kuruluyken) bile "başarılı" çıktı. Sürüm 4.12 canlıya çıktı, operasyon defect açtı.

## Akış (v3, 17 Ara: kıdemli analist dili, Kerem'in savunması, daha hızlı tempo)
| Sn | Görüntü | Söz |
|---|---|---|
| 0–3 | Berk'in defect formu (KRİTİK · CANLI), "Gönder". Olay kartı: SPRINT 22 · GÜN 1/10 · ACİL TOPLANTI | |
| 3–5,7 | Mail "KRİTİK: Yanlış müşteriye SMS"; Kerem kahvesini püskürtür, Ayşe donar, Mira'nın başında bulut | |
| 5,7–6,9 | Mira "ACİL · SMS DEFECT" grubunu kurar, "ARA" | |
| 6,9–10,9 | Berk; telefonda SMS + "100 → 25 Mbps" | "Paketini düşürene 'Yükselttiğiniz için teşekkürler' SMS'i gitmiş!" |
| 10,9–13,5 | Kerem, "BENDE ÇALIŞIYOR" kupası | "Kodda sorun yok, istendiği gibi çalışıyor." |
| 13,5–17,6 | Ayşe, Mira | "Ben de test ettim! SMS gidiyordu!" · "Test case'lerini açar mısın?" |
| 17,6–22 | Ayşe'nin ekranı: tek TC-01, "Toplam: 1 test case", kesikli TC-02 · NEGATİF | "Negatif senaryo nerede?" · "Onu da mı yazacaktık?" |
| 22–27,5 | Kerem, Ayşe, galeri | "Bu test, eski kodda da geçer." · "Ben de diyorum, ne kadar kolay geçti!" |
| 27,5–36,5 | Ders: TEST CASE TASARIMI, 3 madde | "Case'ler kabul kriterinden türetilir. TO-BE'de kalkan AS-IS davranışı, negatif case ile doğrulanır. Beklenen sonuç net yazılır." |
| 36,5–39,6 | Mira + kapanış kartı: KAPSAM DIŞI · @kapsamdisi.yazilim · Takipte kal! | "Daha fazlası için takipte kalın!" |

## Oyuncular
Mira (Analist / SM) · Kerem (Yazılımcı) · Ayşe (Testçi, test ekibi) · Berk (Operasyon, nöbetçi; ilk kez çizildi: Kerem'in gövdesi, lacivert kapüşonlu, kahverengi saç, kırmızı nöbet kulaklığı)

## Notlar
- Kural 9: şirket adı yok. Kural 11: olay kartı. Kural 12 (güncel): Mira +6%, Berk +18%, Ayşe +12%, Kerem +8%; duraklamalar ≤0,3 sn. Kural 13: hesap adı + takip çağrısı. Kural 14: ders genel.
- Seslendirmede "AS-IS / TO-BE" "ez iz / tu bi", "case" "keys" diye okutulur; ekranda ve altyazıda yazılı hali var.
