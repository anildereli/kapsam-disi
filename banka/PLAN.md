# Banka serisi · Hafta 2 (22–28 Aralık 2026) · banka mobil bankacılık · TASLAK
Müşteri: bir **banka** (kurgu). yazılım şirketi, bankanın iOS ve Android mobil bankacılık uygulamasını geliştirir: para transferi, kartlar, kredi başvurusu, bildirimler, biyometrik giriş. Arkada eski bir ana bankacılık sistemi (core banking) ve gece çalışan gün sonu işleri vardır. Testi test ekibi yapar.

**Kadro:** Mira (Analist / SM), Selin, Kerem ve Orkun (full-stack, mobil dahil), Tarık Bey, mimar Levent; test ekibinden Ayşe ve Ahmet.
**Müşteri tarafı (bu seriye özel):**
- Ozan · PO: "Rakip yapmış, biz de yapalım."
- Güler Hanım · Uyum: her şeye "regülasyon" der.
- Burak · Bilgi Güvenliği: release'ten bir gün önce sızma testi raporu getirir.
- Sevda Hanım · Dijital Kanallar Direktörü (yönetici)

Hikâye: **Sprint 7, yılbaşı öncesi "Kolay Transfer" özelliği.** Hafta bir sprintin akışını izler.

| Gün | Bölüm | Scrum / SDLC anı | Mizah | Mira'nın dersi | Kaynak |
|---|---|---|---|---|---|
| Sal 22 | **Para İki Kere Gitti** | Incident + Daily | Müşteri "Gönder"e iki kez basar, havale iki kez gider. Ops "yazılım", yazılım "kullanıcı" der | İdempotency: her işleme benzersiz bir anahtar; tekrar gelen istek ikinci kez işlenmez | Stripe API Docs: Idempotent requests |
| Çar 23 | **Rakip Yapmış** | Refinement | Ozan rakibin ekran görüntüsüyle gelir: "Aynısı, cuma." | Önce "Neden?" ve kullanıcı ihtiyacı; story bir konuşma davetidir (3C); INVEST ile küçük dilim | Ron Jeffries 3C; Bill Wake INVEST |
| Per 24 | **Güvenliğe Sonra Bakarız** | Definition of Done | Burak release'ten bir gün önce 14 bulguluk sızma testi raporu getirir | Güvenlik DoD'nin parçasıdır, son kontrol değil; gereksinimler baştan yazılır | OWASP MASVS; Scrum Guide 2020 |
| Cum 25 | **Yarın Sabah Herkeste Olsun** | Release | Sevda Hanım özelliğin sabah 9'da herkeste olmasını ister; mağaza onayı bekleniyor | Kademeli yayın (%1 → %100) ve özellik bayrağı: kod yayında, özellik kapalı kalabilir | Apple Phased Release; Google Play Staged Rollouts; Martin Fowler: Feature Toggles |
| Cmt 26 | **Eski Sürüm Kullananlar** | Defect mi CR mı? | Uygulamaya 1 yıldız yağar: API değişmiş, 2 yıllık sürüm çalışmıyor | API sürümlenir, geriye uyumluluk korunur; kıran değişiklik duyurulur | semver.org |
| Paz 27 | **Sadece Bir Popup** | Sprint Review | Her girişte kampanya popup'ı; Review'da Ozan "bir tane daha" der | Review'da Increment incelenir ve veriye bakılır; varsayım küçük bir deneyle (A/B) ölçülür | Scrum Guide 2020; Eric Ries, The Lean Startup |
| Pzt 28 | **Erişilebilirlik Sonra** | Retro | "Ekran okuyucu kullanan kaç kişi var ki?" Retroda konu yine ertelenir | Erişilebilirlik herkes içindir; retrodan çıkan iyileştirme sahibiyle birlikte sonraki Sprint Backlog'a girer | W3C WCAG 2.2; Scrum Guide 2020 |
