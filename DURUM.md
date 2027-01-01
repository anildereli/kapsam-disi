# Kapsam Dışı · Yazılım Mizahı: proje durumu (14 Aralık 2026)

Bu dosya, sohbete ara verip başka bir oturumda devam ederken kaldığımız yeri gösterir.

## Kanal
- Ad: **Kapsam Dışı · Yazılım Mizahı**. Kullanıcı adı: **@kapsamdisi.yazilim** (Instagram açıldı; YouTube'da da aynısı kullanılacak, 14 Ara'da boştaydı).
- Biçim: her gün 1 Shorts/Reels (20–40 sn, ~30 sn hedef). Yazılım ekiplerinde yaşanan gerçek hataların mizahı; sonunda Mira doğrusunu anlatır (Scrum Guide 2020, Agile, SDLC).
- Kurallar: `SERI.md` (12 kural). En son eklenenler:
  - **9:** Gerçek kurum yok. Şirketlere harfli ad da yok ("X Telekom" değil, "telekom şirketi").
  - **11:** Her video etkinlik kartıyla açılır.
  - **12:** Mira tane tane konuşur: ses hızı −8%, saniyede en çok 13 karakter, ders repliği en çok ~130 karakter.
- Takvim ve sektör sırası: `TAKVIM.md`. Hafta 1: telekom. Ardından banka, e-ticaret, havacılık, sağlık, teslimat.

## Hazır videolar (onaylandı)
| Gün | Bölüm | Klasör |
|---|---|---|
| Pzt 14 Ara | 01 Davetsiz PO (Daily Scrum) | `telekom/01-davetsiz-po/` |
| Sal 15 Ara | 02 Yılbaşına Yetişsin (acil toplantı) | `telekom/02-yilbasina-yetissin/` |
| Çar 16 Ara | 03 Demo Değil, Review (Sprint Review) | `telekom/03-demo-degil-review/` |
| Cum 18 Ara | 04 SMS Gitti mi? Gitti! (test case tasarımı; kullanıcının gerçek olayı) · onaylandı | `telekom/04-sms-gitti-mi/` |
| Cmt 19 Ara | 05 Sepete Sormadan Koyma (Refinement; sektörsüz, portal sahnesi, yumuşak kamera, 54 sn) · onaylandı | `telekom/05-sepete-sormadan/` |
| Paz 20 Ara | 06 Retro: Her Şey Harikaydı (Start/Stop/Continue panosu, müdür retroda, sorun: test tanımları habersiz değişiyor, 51,9 sn; kapak 30. sn) · onaylandı · Instagram'da paylaşıldı (terminalden) | `telekom/06-retro-her-sey-harika/` |
| Pzt 21 Ara | 07 2 Yazılımcıya 40 Story (Sprint Planning; backlog ekranı, yapay zekâ, Kerem'in unutulan izni; 75,8 sn) · onaylandı · Instagram'da paylaşıldı (terminalden) | `telekom/07-kirk-story/` |
| Cum 25 Ara | 08 Cuma 17:58 Deploy (canlıya çıkış toplantısı; feature flag, olası gelecek sahnesi, Kerem izinde; 84,6 sn; kapak 17,9. sn) · onaylandı · Instagram'da paylaşıldı (terminalden) | `telekom/08-cuma-deploy/` |
| Sal 29 Ara | 09 Küçük Bir Şey (backlog refinement; scope creep, balon, hedef filtresi + al-ver, Product Backlog, Change Request CR-014; Terim #001'in sahnelenmiş hâli; 93,0 sn; kapak 37,0. sn) · onaylandı · Instagram'da paylaşıldı (terminalden) | `telekom/09-kucuk-bir-sey/` |
| Cum 1 Oca | 10 %10'u %15 Yap (acil çağrı; hardcode, feature flag ile iş kuralı parametresi farkı, %150 olası gelecek, yetki/aralık/kayıt/test, her şey parametre değil; Terim #002'nin sahnelenmiş hâli; 100,5 sn; kapak 15,5. sn) · onay bekliyor | `telekom/10-yuzde-on-bes/` |

Her klasörde şunlar var: `.mp4` (−14 LUFS), `kapak.jpg`, `subtitles_tr.srt` ve `yayin.md` (başlık, açıklama, etiketler, saat).

## Hesaplar (sürüyor)
- Instagram: **açıldı, @kapsamdisi.yazilim** (14 Ara). Kalan: biyografi, profil fotoğrafı, profesyonel hesap (metinler `hesap/INSTAGRAM.md`).
- YouTube: mevcut Google hesabında marka hesabı olarak yeni kanal açılacak. Rehber `hesap/youtube-rehber.html`.
- Görseller: `hesap/profil-fotografi.jpg` (1080×1080) ve `hesap/youtube-banner.jpg` (2560×1440).
- Hesapları tarayıcıdan kurmak için ana bilgisayarda yerel bir oturum kartı önerildi: **"Instagram ve YouTube hesaplarını kur"**. Bulut oturumu bilgisayara bağlanamıyor (ANIL, Remote Control bu oturuma kapalı).

## Sıradaki işler
1. Hesaplar açılınca 01 Davetsiz PO ilk paylaşım olacak. Instagram biyografisine YouTube bağlantısı eklenecek.
2. Sıradaki konular: "Fatura Var, Hizmet Yok", "Defect Kimin?" (`telekom/PLAN.md`). Konuşmada "PO" değil "Product Owner" (SERI kural 15); "skram" telaffuzu (16); Planning, Daily ve Retro'da yönetici yok (17). Hepsi etkinlik kartı, sitcom sesi, Paytone One yazı tipi ve −8% Mira ile hazırlanacak.
3. Hafta 2: banka (`banka/PLAN.md`).

## Teknik
- Üretim aracı: Lemo-Opuscar kütüphanesi (`/root/lemo-opuscar`). Her bölüm `build.sh` ile baştan üretilir: ses (edge-tts), müzik, miksaj, kareler, kodlama.
- Önemli: bu dosyalar bulut çalışma alanında duruyor ve oturum kapanınca silinebilir. Kalıcı bir yere yedeklenmeli (GitHub ya da Google Drive).
