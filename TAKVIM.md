# Kapsam Dışı · Yazılım Mizahı: yayın takvimi

## Yayın formatı (YouTube Shorts ve Instagram Reels için tek kurgu)
- **Video:** 1080×1920 (9:16), 20–40 sn, H.264, −14 LUFS. Müzik ve efektler bize ait olduğu için iki platformda da telif riski yok.
- **Güvenli alan:**
  - Altyazı ve önemli yazılar dikey olarak 250–1500 px arasında kalır.
  - Sağdaki 120 px'te (Reels butonları) önemli bir şey olmaz.
  - Alt bölüm yalnızca dekor içindir (toplantı kontrol çubuğu).
- **Kapak:** başlık ve yüz, ortadaki 1080×1350 alana yerleşir (Instagram profil ızgarası ve akış kırpması). YouTube için aynı görsel kullanılır.
- **Klasör düzeni:** her sektörün kendi klasörü vardır (`telekom/`, `banka/`, `eticaret/`, `havayolu/` …). Klasörde o haftanın planı (`PLAN.md`) ve sırayla numaralı bölüm klasörleri bulunur (`01-davetsiz-po/`, `02-yilbasina-yetissin/` …).
- **Her bölüm klasöründe:**
  - `<ad>.mp4`
  - `kapak.jpg`
  - `subtitles_tr.srt`
  - `yayin.md`: YouTube başlığı, açıklaması ve etiketleri; Instagram açıklaması, hashtag'leri ve ilk yorumu.
- Yayınlama elle yapılır; hesap bağlantısı yok.
- **Ses:** eğlenceli fon müziği; espriden sonra seyirci gülmesi, şaşırtıcı bir laftan sonra "ooo", damgada alkış (SERI.md, kural 8).
- **Evrensel konu:** gerçek kurum, marka ya da ürün çağrıştırılmaz (SERI.md, kural 9).
- **Etkinlik kartı:** her video, hangi toplantının ya da olayın kesiti olduğunu söyleyen bir kartla açılır (SERI.md, kural 11).
- **Mira'nın konuşması:** akıcı ama tane tane; ses hızı −8% (daha hızlısı yok), saniyede en çok 13 karakter, ders repliği ~130 karakter (SERI.md, kural 12).

## Rol kuralı
Ana karakter ve dersleri veren her zaman Mira'dır.
Analistler hem iş hem teknik analisttir. Her bölümde iş tarafı (BRD, story, iş akışı) ile teknik taraf (ESB, servis, DB, TTD) birlikte görünür. Yan karakterler ancak konu gerektirdiğinde toplantıya katılır.

## Kanal adı: "Kapsam Dışı · Yazılım Mizahı"
Kullanıcı adı önerisi: @kapsamdisi. Her videoda üstte "Kapsam Dışı · Yazılım Mizahı" etiketi, ders slaytında "KAPSAM DIŞI / Yazılım Mizahı" damgası yer alır. Hikâyedeki Agile ekibin adı "Kapsam Dışı Agile" olarak kalır.
Alt başlık: **"Yazılımda yanlışlar, sonda doğrusu"**. Başlık kalıbı: "<Soru ya da olay> | Kapsam Dışı".

## Seri düzeni: her hafta bir sektör
- Bir sektörün serisi **1 hafta (7 bölüm)** sürer ve o hafta boyunca aynı sektörde kalır. Hafta bitince sıradaki sektöre geçilir.
- Her serinin içinde bir sprintin hikâyesi akar: Daily, Planning, Refinement, Review, Retro, defect/incident ve release bölümleri aynı müşteri ve ekiple anlatılır.
- Kadro sabittir (Mira baş karakter; yazılım şirketi ve test ekibi aynı). Müşteri tarafı (PO, iş birimi, yöneticiler) sektöre göre değişir.
- Amaç her sektörde aynıdır: **Agile, Scrum, SDLC ve yazılım şirketi mantığı**. Sektör yalnızca sahnedir; ders her zaman yazılım geliştirme pratiğidir.
- Sektör sırası ve gerekçesi: `SEKTOR-ARASTIRMASI.md`.

| Hafta | Tarih | Sektör | Müşteri (kurgu) | Klasör | Plan |
|---|---|---|---|---|---|
| 1 | 14–21 Aralık 2026 | Telekom: CRM, internet satışı | Telekom şirketi | `telekom/` | hazır |
| 2 | 22–28 Aralık 2026 | Bankacılık: mobil bankacılık uygulaması | banka | `banka/` | taslak |
| 3 | 29 Aralık 2026 – 4 Ocak 2027 | E-ticaret: yılbaşı ve ocak indirimleri | e-ticaret şirketi | `eticaret/` | taslak |
| 4 | 5–11 Ocak 2027 | Havacılık: yolcu uygulaması (sömestr tatili öncesi) | havayolu şirketi | `havayolu/` | taslak |
| 5 | 12–18 Ocak 2027 | Sağlık: özel hastane randevu ve sonuç uygulaması | hastane grubu | `saglik/` | fikir |
| 6 | 19–25 Ocak 2027 | Yemek siparişi ve teslimat | teslimat şirketi | `teslimat/` | fikir |

