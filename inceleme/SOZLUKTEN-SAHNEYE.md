# Sözlükten Sahneye · Kapsam planı (taslak, 29 Aralık 2026)
Hesapta iki ayrı biçim var: **Terim #00X** (Not Defteri şablonu, ~50 sn, tanım → örnek → hata → kural) ve **Kapsam Dışı sitcom** (Mira ve ekip, toplantı sahnesi, kaynaklı ders). Sitcom bölümleri, Terim videosunda tanımı verilen kavramı **gerçek bir toplantıda yaşanırken** gösterir. Bunu tekrar etmez, bir adım ileri götürür (kıdemli analist nüansı).

## İncelenen videolar
| | Terim #001 · Scope Creep | Terim #002 · Hardcode |
|---|---|---|
| Yayın | 27 Ara, 20:31 | 29 Ara, 12:31 |
| Ana kural | Kapsamda olmayan istek önce Change Request'e, sonra sprinte | Değişebilen iş kuralı parametre olarak tanımlanır |
| Geçen terimler | kapsam, Change Request, gereksinim, etki/süre, sprint, planlama, PO | parametrik yapı, admin panel, gereksinim, iş kuralı, test, deploy |
| Sıradaki | Hardcode | **Acceptance Criteria (#003)** |
| İzlenme (ilk günler) | 1.034 | 491 (henüz birkaç saatlik, kıyaslanamaz) |

## Kapsam: üç bölüm
| Bölüm | Terim | Toplantı | Komik olay | Mira'nın dersi (kaynak) | Mevcut bölümlerle fark |
|---|---|---|---|---|---|
| **09 · Küçük Bir Şey** | Scope Creep, Change Request, etki analizi, kapsam baseline | Refinement → Review (online) | Hikmet her toplantıda "küçük bir şey" ekler; ekranda "onaylı kapsam" sayacı 12 → 21 maddeye sessizce çıkar. "Küçük" işlerin toplamı bir sprint eder. | Kapsam dışı istek görünür olur: Product Backlog'a girer, tahmin edilir, Product Owner sıralar. Sözleşmeli işte Change Request ile etki, süre ve maliyet çıkarılır. Sprint hedefini tehlikeye atan değişiklik sprint içinde yapılmaz. (Scrum Guide 2020 · BABOK v3 · PMBOK) | 02 acil tek bir isteği, 05 isteğin ardındaki ihtiyacı işledi. 09'un konusu **sinsi birikme** ve **baseline'a karşı değişiklik kontrolü**. |
| **10 · %10'u %15 Yap** | Hardcode, parametrik yapı, iş kuralı, yetki | Acil çağrı (kampanyadan bir gün önce) | İndirim oranı kodda `0.10`; oranı değiştirmek kod, test ve deploy demek, en erken haftaya. Orkun'un aklına 08'deki feature flag gelir: "O da bir parametreydi!" | Değişebilen iş kuralı konfigürasyona taşınır. Ama parametre de bir değişikliktir: kimin değiştireceği (yetki), sınırları (ör. %0–50), kaydı (audit) ve testi gereksinime yazılır. Her şeyi parametre yapmak da hatadır. (BABOK v3, 10.9 Business Rules Analysis) | 08 feature flag'i aç/kapa anahtarı olarak gösterdi. 10 konuyu **iş kuralı parametresine** genişletir; terim videosundaki kuralın üstüne yetki/sınır/kayıt nüansını ekler. |
| **11 · Çalışıyor Ama Bu Değil** | Acceptance Criteria, Given/When/Then, DoD farkı | Sprint Review | Orkun özelliği gösterir: "Çalışıyor." Hikmet: "Ama istediğim bu değildi." Ayşe: "Neyi test edeceğimi kimse yazmadı." | Kabul kriteri story'ye özeldir, ölçülebilir ve test edilebilir yazılır (Verilen / Olduğunda / O zaman). DoD ise tüm işler için ortak kalite çıtasıdır; ikisi karıştırılmaz. (Scrum Guide 2020 · BABOK v3 · Dan North, BDD) | 04 test case tasarımını, 05 talebi işledi. 11'in konusu **kabul kriteri ile DoD ayrımı**. Terim #003 ile aynı gün ya da bir gün sonra yayınlanır. |

## Yayın düzeni
- Terim videosu tanımı verir. Sitcom bölümü 1–2 gün sonra aynı kavramı sahnede gösterir.
- Sitcom açıklamasına şunu ekleriz: "Tanımı Terim #00X'te 👉". Terim videosunun ilk yorumuna da "Sahnede görmek için: Kapsam Dışı 09" yazılır. İki biçim birbirine trafik taşır.
- Sıra: 09 Scope Creep → 10 Hardcode (bunların terim videoları yayında) → 11 Acceptance Criteria (Terim #003 ile birlikte).
- Sitcom kuralları geçerli: konuşmada "PO" yok, "Product Owner" var (kural 15); toplantıda müdür yok (kural 17); sektör adı geçmiyor.

## Terim serisi için not
Terim #001'deki kural ("önce Change Request'e, sonra sprinte") sözleşmeli dış kaynak işleri için doğru. Scrum içinde ise yeni istek önce **Product Backlog'a** girer, Product Owner sıralar. Sitcom dersi bu iki bağlamı ayırarak anlatır. İstersen Terim videolarında da bu ayrımı tek cümleyle belirtebiliriz.
