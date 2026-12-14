# Havayolu serisi · Hafta 4 (5–11 Ocak 2027) · havayolu şirketi yolcu uygulaması · TASLAK
Müşteri: bir **havayolu şirketi** (kurgu). yazılım şirketi, havayolu şirketinin web ve mobil yolcu uygulamasını geliştirir: bilet arama ve satış, koltuk seçimi, ek bagaj, online check-in, biniş kartı, mil programı, rötar ve iptal bildirimleri. Hafta, sömestr tatili öncesi yoğunluğa hazırlıkla geçer.

**Kadro:** Mira, Selin, Kerem, Orkun, Tarık Bey, mimar Levent; test ekibinden Ayşe ve Ahmet.
**Müşteri tarafı (bu seriye özel):**
- Pelin Hanım · PO
- Kaptan Sinan · Operasyon, eski pilot: her şeyi kontrol listesiyle yapar.
- Nehir · Yer Hizmetleri: kapıda yolcuyla yüz yüze olan kişi.

Hikâye: **Sprint 15, "Tatil Öncesi Hızlı Check-in".**

| Gün | Bölüm | Scrum / SDLC anı | Mizah | Mira'nın dersi | Kaynak |
|---|---|---|---|---|---|
| Pzt 5 | **ŞÜKRÜ Değil SUKRU** | Test / defect | Biniş kartında "?UKR? ÇA?LAYAN" çıkar; düzeltince "istanbul" büyük harfe yanlış çevrilir | Türkçe karakter ve yerel ayar (locale) testi; bilet adı standarda göre A–Z ile yazılır | IATA BCBP standardı; Jeff Atwood: "What's Wrong With Turkey?" |
| Sal 6 | **Gece Yarısı Uçuşu** | Refinement | 23:50 kalkış, 01:10 iniş; uygulama "−22 saat" gösterir | Zaman UTC saklanır, ekranda yerel saate çevrilir; kabul kriterine saat dilimi örneği yazılır | ISO 8601; IETF RFC 3339 |
| Çar 7 | **Kontrol Listesi Pilotlar İçin mi?** | Definition of Done | Kaptan Sinan toplantıyı kontrol listesiyle açar, ekip güler; release'te 3 adım unutulur | DoD bir kontrol listesidir: "bitti" herkes için aynı anlama gelir | Scrum Guide 2020; Atul Gawande, The Checklist Manifesto |
| Per 8 | **13. Sıra Yok** | Defect | 13. sıra olmadığı için herkesin koltuğu bir kayar | Varsayımları somut örneklerle doğrula | Example Mapping (Matt Wynne) |
| Cum 9 | **Bayram Trafiği** | Kapasite | Tatil akşamı herkes aynı anda check-in yapar, uygulama düşer | Yük testi, kapasite planı, kademeli kuyruk | Google SRE Book: Handling Overload |
| Cmt 10 | **Suçlu Kim?** | Retro / postmortem | Rötar bildirimi uçak indikten sonra gider; herkes birbirini işaret eder | Suçlamasız olay sonrası inceleme; havacılıktaki "adil kültür" yazılıma da uyar | Google SRE: Blameless Postmortem; Sidney Dekker, Just Culture |
| Paz 11 | **Kapıda Değişiklik** | Sprint Review | Nehir Review'a katılır ve kapıdaki gerçek sorunu anlatır; ekip ilk kez kullanıcıyı dinler | Review paydaşlarla birlikte yapılır; geri bildirim Product Backlog'u değiştirir | Scrum Guide 2020 |
