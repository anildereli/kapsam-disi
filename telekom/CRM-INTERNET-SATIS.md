# Telekom CRM · İnternet Satışı: Uçtan Uca İş Senaryoları

Bu doküman serinin teknik dünyasının referansıdır. Mira ve Selin'in hem iş hem teknik analist olarak bildiği akışı anlatır. Bölüm konuları, hatalar ve mizah buradan çıkar. Sistemler ve kurallar kurgusaldır, ancak gerçek bir telekom CRM'ine benzer şekilde tasarlanmıştır.

## 1. Sistem haritası
**Temel ilke:**
- CRM, müşteri, ürün ve siparişin **ana kaydıdır** (master). **Veri akışı CRM'den başlar** ve ESB üzerinden ayrı sistemlere gider.
- **CRM kurulum yapmaz, fatura hesaplamaz.** Bu işler kendi sistemlerinde yapılır. O sistemler sonucu (durum bilgisini) ESB üzerinden CRM'e geri bildirir.

| Sistem | Ne yapar | CRM'den ne alır / CRM'e ne döner |
|---|---|---|
| **CRM** (ekran + servis) | Müşteri, sepet, teklif, sipariş, BI kaydı; siparişin uçtan uca takibi | Verinin kaynağı |
| **ESB** | Mesaj yönlendirme, dönüşüm, senkron/asenkron çağrı | Tüm akışların ara katmanı |
| **Kurulum Yönetim Sistemi (KYS)** | Kurulumu yönetir: iş emri, randevu, teknisyen ataması, kurulum sonucu | CRM'den **satılan ve nakil bekleyen ürünleri** alır. CRM'e randevu, kurulum tamamlandı/başarısız ve modem seri no bilgisini döner |
| **Faturalama Sistemi** | Fatura hesabı, tarife, indirim, tek seferlik ücret, taahhüt, cayma bedeli, fatura kesimi | CRM'den **faturalanacak ürünleri** (ürün, tarife, indirim, başlangıç tarihi) alır. CRM'e kabul ya da hata döner |
| **Kimlik doğrulama** | TCKN, ad-soyad, doğum tarihi doğrulaması (ör. KPS) | Satış başında sorgu |
| **Adres ve altyapı sorgu** | Adres kodu (ör. UAVT), teknoloji (fiber/VDSL), azami hız, boş port | "Bu adrese hangi internet satılabilir?" |
| **Risk / fraud** | Borç, kara liste, risk skoru | Satışa izin, depozito ya da engel |
| **Ürün kataloğu ve kampanya motoru** | Tarife, hız, taahhüt, uygunluk kuralları, fiyat | Sepette hangi teklifin çıkacağı |
| **Sözleşme / doküman** | Abonelik sözleşmesi, onaylar, e-imza, SMS doğrulama kodu | İmza olmadan sipariş ilerlemez |
| **Stok** | Modem/ONT rezervasyonu, seri numarası, iade | Cihaz rezervasyonu |
| **Provisioning / aktivasyon (ağ)** | Port, hız profili, kullanıcı adı/şifre, statik IP | Kurulumdan sonra hizmetin açılması |
| **Ödeme / tahsilat, Bildirim, Raporlama** | Talimat ve kart; SMS ve e-posta; satış ve prim raporları | Yardımcı akışlar |

## 2. Ana akış (mutlu yol): yeni bireysel müşteriye fiber internet satışı
```mermaid
sequenceDiagram
  participant K as Kanal (bayi/çağrı merkezi/online)
  participant C as CRM
  participant E as ESB
  participant D as Kimlik / Altyapı / Risk / Stok / Provisioning
  participant KYS as Kurulum Yönetim Sistemi
  participant F as Faturalama Sistemi
  K->>C: Müşteri ve adres bilgisi
  C->>E: Kimlik, altyapı ve risk sorguları
  E->>D: Sorgular → uygun, fiber 1000 Mbps, port var
  C->>C: Kampanya motoru → uygun teklifler sepete
  K->>C: Teklif seçimi + onaylar + imza (SMS kodu)
  C->>E: Stok: modem rezerve et
  C->>E: Satılan ürünleri ilet (kurulum talebi)
  E->>KYS: Ürün, adres, müşteri, cihaz
  KYS-->>E: İş emri + randevu
  E-->>C: Randevu bilgisi (CRM'de görünür)
  KYS-->>E: Kurulum tamamlandı (modem seri no)
  E-->>C: Kurulum sonucu
  C->>E: Aktivasyon iste
  E->>D: Provisioning → aktif
  C->>E: Faturalanacak ürünleri ilet (başlangıç = aktivasyon tarihi)
  E->>F: Ürün, tarife, indirim, taahhüt, tek seferlik ücretler
  F-->>E: Kabul
  E-->>C: Sipariş: TAMAMLANDI
```

**Sipariş durumları (CRM'de):** Alındı → Kuruluma iletildi → Randevu verildi → Kurulum tamamlandı → Aktif → Faturalamaya iletildi → Tamamlandı. Durumların hepsi CRM'de görünür; çağrı merkezi müşteriye buradan bilgi verir.

**Temel iş kuralları:**
- Sözleşme onayı ve imza tamamlanmadan sipariş dış sistemlere gönderilmez.
- Kurulum talebi KYS'ye yalnızca CRM'den gider. CRM, iş emrinin içine karışmaz; KYS'nin döndüğü durumu gösterir.
- **Faturalanacak ürünler, aktivasyondan sonra ve aktivasyon tarihiyle** faturalama sistemine iletilir, satış anında değil.
- Stok rezervasyonu belirli bir süre sonra kendiliğinden düşer. Kurulumdan dönen modem seri numarası müşterinin hizmetine bağlanır.
- Aynı adreste açık bir internet siparişi ya da aktif bir abonelik varsa yeni satış yapılmaz; doğru BI, nakil ya da paket değişikliğidir.

## 2b. Diğer BI'larda veri akışı (CRM'den çıkan)
| BI | Kurulum Yönetim Sistemine | Faturalama Sistemine | Diğer |
|---|---|---|---|
| **Satış** | Satılan ürünler (kurulum talebi) | Aktivasyondan sonra faturalanacak ürünler | Stok, provisioning |
| **Nakil** | Nakil bekleyen ürünler (eski adreste sökme, yeni adreste kurulum) | Adres değişikliği; varsa nakil ücreti; gerekirse yeni adrese uygun tarife | Yeni adreste altyapı sorgusu |
| **Ürün iptali** | Açık iş emri varsa iptal; gerekiyorsa cihaz sökme ve iade | Ürünün kapatılması; taahhüt içindeyse cayma bedeli | Stok iadesi, provisioning kapatma |
| **Paket değişikliği** | Genelde gerekmez (teknoloji değişirse gerekir) | Eski ürün kapanır, yeni ürün açılır; kıst hesap | Provisioning: hız profili |
| **Kampanya katılım değişikliği** | Gerekmez | İndirim ve taahhüt değişikliği | Kampanya uygunluk kontrolü |

## 3. Alternatif ve hata senaryoları
| # | Senaryo | Ne olmalı | İlgili sistemler |
|---|---|---|---|
| **Müşteri** | | | |
| 1 | Mevcut IPTV müşterisi internet ekliyor | Mevcut müşteri ve fatura hesabı kullanılır, birleşik paket indirimi uygulanır | CRM, kampanya, faturalama |
| 2 | Kurumsal müşteri | Vergi no ile kayıt, yetkili kişi, kurumsal tarife ve statik IP seçeneği | CRM, kimlik, faturalama |
| 3 | Yabancı uyruklu müşteri | Kimlik doğrulama farklı belgeyle, manuel onay adımı | CRM, doküman |
| 4 | Kimlik doğrulanamadı | Satış durur, kanal uyarılır | Kimlik |
| **Adres ve altyapı** | | | |
| 5 | Adrese altyapı yok | Satış yapılmaz; ilgi/bekleme listesi kaydı açılır | Altyapı, CRM |
| 6 | Fiber yok, VDSL var | Yalnız o hıza uygun teklifler gösterilir | Altyapı, kampanya |
| 7 | Altyapı var, port dolu | Port rezervasyonu ya da bekleme; müşteriye süre bilgisi | Altyapı, provisioning |
| 8 | Adres koda eşleşmiyor | Adres düzeltme adımı; serbest metin adresle satış yapılmaz | Adres |
| 9 | Adreste aktif abonelik var | Yeni satış engellenir; nakil ya da paket değişikliği önerilir | CRM |
| **Risk** | | | |
| 10 | Geçmiş borç var | Borç ödenmeden satış yok ya da depozito | Risk, faturalama |
| 11 | Fraud şüphesi | Sipariş inceleme kuyruğuna düşer | Risk, CRM |
| **Kampanya ve teklif** | | | |
| 12 | Kampanyaya uygun değil (ör. mevcut taahhüt) | Kampanya sepette hiç görünmez ya da gerekçesiyle pasif görünür | Kampanya motoru |
| 13 | Kampanya, sipariş sırasında sona erdi | Fiyat sepete eklendiği anda kilitlenir ya da müşteriye yeniden onaylatılır (kural netleşmeli) | Kampanya, CRM |
| 14 | Kanala özel kampanya (yalnız online) | Diğer kanallarda görünmez | Kampanya, kanal yetkisi |
| 15 | İş birimi "sepete otomatik teklif" istiyor | Öneri olarak gösterilir, müşteri onayıyla eklenir | Kampanya, CRM ekranı |
| **Sözleşme** | | | |
| 16 | SMS doğrulama kodu gelmedi | Kodu yeniden gönderme limiti; alternatif imza yolu | Doküman, bildirim |
| 17 | Onaylardan biri eksik | Sipariş gönderilemez; ekran eksik onayı gösterir | CRM, doküman |
| **Stok ve cihaz** | | | |
| 18 | Modem stokta yok | Sipariş bekler ya da alternatif model; kurulum talebi stok onayı gelince iletilir | Stok, KYS |
| 19 | Müşteri kendi modemini kullanacak | Stok adımı atlanır, cihaz ücreti düşer | Stok, faturalama |
| 20 | Kurulumda modem arızalı çıktı | KYS yeni seri no'yu döner; CRM hizmete bağlar, eski seri iade sürecine girer | KYS, stok, CRM |
| **Kurulum** | | | |
| 21 | Uygun randevu yok | KYS en yakın tarihi döner; CRM gösterir ve müşteriye bildirir | KYS, CRM |
| 22 | Müşteri randevuyu değiştirir | Talep CRM'den KYS'ye iletilir, KYS randevuyu günceller; stok rezervasyon süresi uzatılır | CRM, KYS, stok |
| 23 | Teknisyen gitti, müşteri evde yok | KYS "başarısız ziyaret" döner; yeni randevu; tekrar ederse CRM'de sipariş askıya alınır | KYS, CRM |
| 24 | Bina altyapısı sorunlu | KYS "kurulum yapılamadı" döner; CRM'de sipariş askıda, altyapı ekibine iş | KYS, CRM, altyapı |
| **Aktivasyon ve faturalama** | | | |
| 25 | Provisioning hatası | Otomatik tekrar deneme, sonra manuel kuyruk; fatura başlamaz | Provisioning, ESB |
| 26 | Faturalanacak ürünler iletilirken ESB zaman aşımı | Tekrar deneme; aynı ürünün iki kez iletilmemesi (idempotency); sipariş tutarlı kalır | ESB, faturalama |
| 27 | İnternet açılmadan fatura kesildi | Hata: CRM, faturalanacak ürünleri satış anında iletmiş. Aktivasyondan sonra ve aktivasyon tarihiyle iletilmeli; düzeltme faturası | CRM, faturalama |
| 28 | İlk fatura kıst (gün bazlı) hesaplanır | Ay ortası aktivasyonda kıst ücret | Faturalama |
| **İptal ve iade** | | | |
| 29 | Kurulumdan önce iptal | CRM iptali KYS'ye iletir (iş emri kapanır), stok rezervasyonu bırakılır, port boşaltılır; faturalamaya ürün hiç gitmemiştir | KYS, stok, provisioning, faturalama, provisioning |
| 30 | Cayma / taahhüt içinde iptal | Cayma bedeli hesabı, cihaz iadesi | Faturalama, stok |
| **Kanal** | | | |
| 31 | Bayi satışı | Kanal yetkisi, bayi primi kaydı | CRM, raporlama |
| 32 | Aynı müşteri iki kanaldan aynı anda sipariş açtı | Mükerrer sipariş kontrolü | CRM |

## 4. Analistin çıktıları (her senaryo için)
- **İş analisti şapkası:** BRD, user story, iş akışı, kabul kriterleri (kurallar ve örneklerle).
- **Teknik analist şapkası:**
  - TTD: sequence diagram, ESB servis listesi, request/response alanları, hata kodları;
  - timeout, retry ve idempotency kuralları;
  - etkilenen DB tabloları;
  - ekran (frontend) davranışı.
- **Araçlar:** Jira (story), Confluence (BRD/TTD), SoapUI/Postman (servis doğrulama), SQL Developer (veri kontrolü).

## 5. Bölüm havuzu (bu akıştan doğan mizah)
| Senaryo | Komik durum | Mira'nın dersi |
|---|---|---|
| 27 | "İnternet yok ama fatura geldi!" Çağrı merkezi alarmda | Kabul kriterini uçtan uca yazmak; Definition of Done |
| 26 | ESB zaman aşımı, aynı ürün faturalamaya 3 kez gider, müşteriye 3 fatura | Teknik story, hata senaryoları refinement'ta konuşulur |
| 9 | Murat aynı adrese ikinci kez "yeni satış" yapar | Doğru BI: nakil ya da paket değişikliği; iş kuralı |
| 13 | Kampanya gece 00:00'da biter, sepet yarı yolda kalır | Example Mapping: sınır durumlar |
| 18 + 21 | KYS randevu verir, stokta modem yok, teknisyen eli boş gider | Bağımlılıklar ve sistemler arası kural |
| 15 | "Sepete otomatik teklif" | Seçenek ve bedel, MoSCoW, karar PO'nun |
| 23 | Teknisyen 3. kez kapıda, müşteri yok | Kullanıcı yolculuğu, bildirim; küçük dilim |
| 5 | Altyapı yok ama Ceren'in kampanya afişi asılmış | Ürün hedefi, paydaş yönetimi |
