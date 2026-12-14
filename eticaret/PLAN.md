# E-ticaret serisi · Hafta 3 (29 Aralık 2026 – 4 Ocak 2027) · e-ticaret şirketi · TASLAK
Müşteri: bir **e-ticaret şirketi** (kurgu). yazılım şirketi, e-ticaret şirketinin web sitesini, mobil uygulamasını, sepet ve ödeme akışını, stok ve kargo entegrasyonlarını geliştirir. Hafta, yılbaşı ve ocak indirimlerinin en yoğun günlerine denk gelir.

**Kadro:** Mira, Selin, Kerem, Orkun, Tarık Bey, mimar Levent; test ekibinden Ayşe ve Ahmet.
**Müşteri tarafı (bu seriye özel):**
- Kaan · PO
- Derya Hanım · Kategori ve Kampanya Müdürü: "%90 indirim, ama sadece gece 3'te."
- Oğuz · Lojistik: kargo firmasıyla entegrasyonun sahibi.

Hikâye: **Sprint 12, "Yılbaşı Gecesi İndirimi".**

| Gün | Bölüm | Scrum / SDLC anı | Mizah | Mira'nın dersi | Kaynak |
|---|---|---|---|---|---|
| Sal 29 | **Sepetteydi, Stok Yok** | Incident | İki kişi son ürünü aynı anda alır, ikisine de "Siparişiniz alındı" | Eşzamanlılık: stok ayırma ve iyimser kilit; kabul kriterine yarış durumu yazılır | Martin Fowler, PoEAA: Optimistic Offline Lock |
| Çar 30 | **Gece 00:00'da Bitecek** | Refinement | Kampanya bitince sepetteki fiyat ne olacak? Kimse bilmiyor | Kurallar ve örnekler: "Saat 23:59:59'da sepete ekleyen 00:00:01'de öderse?" | Example Mapping (Matt Wynne, Cucumber) |
| Per 31 | **Site Çöktü, Kampanya Başarılı** | Yük testi | Trafik 20 katına çıkar; Tarık Bey: "Sunucu ekleyin" | Yoğunluk önceden ölçülür: yük testi, kapasite planı, kademeli kuyruk | Google SRE Book: Handling Overload |
| Cum 1 | **Bütün Ekip Tatilde** | Sürdürülebilir hız | 1 Ocak sabahı nöbet listesi boş çıkar | Sürdürülebilir tempo ve önceden yazılmış nöbet planı | Agile Manifesto ilkeleri; Google SRE: On-call |
| Cmt 2 | **İade Butonu Nerede?** | Sprint Review | Review'da herkes satış rakamına bakar, iade ekranını kimse açmaz | Review'da Increment kullanıcı gözüyle incelenir; Product Backlog birlikte uyarlanır | Scrum Guide 2020 |
| Paz 3 | **Kargo "Yolda", Paket Depoda** | Entegrasyon defect'i | Kargo durumu yanlış eşlenmiş; lojistik ile yazılım birbirini suçlar | Entegrasyon sözleşmesi ve sözleşme testi; suçlamasız kök neden | Martin Fowler: Contract Test; Google SRE: Blameless Postmortem |
| Pzt 4 | **Ocak İndirimi de Yetişsin** | Sprint Planning | Derya Hanım: "Ocak indirimi de bu sprintte." | Ne kadar iş alınacağını Developer'lar kapasiteye göre seçer; Sprint Goal tek ve net olur | Scrum Guide 2020 |
