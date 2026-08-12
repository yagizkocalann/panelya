# KVKK/GDPR ve production hukuk hazirligi

Bu belge teknik hazirlik listesidir; hukuki gorus veya production aydinlatma
metni degildir. Panelya'nin kodda gercekten yaptigi islemleri
`docs/privacy-data-inventory.md` kaynak alarak hukuk/urun kararina tasir.

## Kavramlar

- **KVKK**, Turkiye'deki 6698 sayili Kisisel Verilerin Korunmasi Kanunu ve ilgili
  ikincil duzenlemeler icin kullanilan kisa addir.
- **GDPR**, Avrupa Birligi Genel Veri Koruma Tuzugu'dur. AB'deki kisilere hizmet
  sunma veya davranislarini izleme gibi bir kapsam olusursa Panelya icin de
  degerlendirilir.
- Ikisi de yalniz bir `Gizlilik` sayfasi yazmaktan ibaret degildir. Hangi verinin
  neden, hangi hukuki sartla, ne kadar sureyle, kimlerle ve hangi ulkeye
  aktarilarak islendigi; kullanici taleplerinin nasil karsilandigi ve guvenlik
  tedbirleri birlikte ele alinir.

Resmi baslangic kaynaklari:

- KVKK aydinlatma yukumlulugu:
  https://www.kvkk.gov.tr/Icerik/2033/Aydinlatma-Yukumlulugu-
- KVKK ilgili kisi haklari:
  https://www.kvkk.gov.tr/Icerik/2036/Ilgili-Kisinin-Haklari
- Avrupa Komisyonu GDPR haklari:
  https://commission.europa.eu/law/law-topic/data-protection/reform/rights-citizens/how-my-personal-data-protected/how-should-my-consent-be-requested_en

## Teknik olarak hazir olanlar

- D1, R2, Auth0, Cloudflare Logs, FCM, cihaz-yerel veri ve dis servis sinirlari
  teknik envanterde tablo bazinda kayitli.
- Hesap ozeti, profil, salt okunur e-posta, oturumlar, engeller ve hesap silme
  akislarinin veri etkileri tanimli.
- Gecici oturum/token/preview/kota/outbox verileri icin surumlu otomatik purge
  ve Studio yedek tetikleyicisi var.
- Kalite telemetrisi serbest metin, e-posta, kullanici/oturum kimligi, IP,
  user-agent, referrer, query/hash, token ve stack kabul etmeyen allowlist ile
  sinirli; GPC/DNT durumunda istek gondermiyor.
- Reklam testi localhost ve resmi test birimiyle sinirli; production reklam
  modu karar verilene kadar kapali ve fail-closed.
- Telif bildirimi genel iletisimden ayri, hashli gizli durum linkli ve
  admin/audit sinirli.

## Urun sahibinin dolduracagi kararlar

| Karar | Neden gerekli | Production girdisi |
| --- | --- | --- |
| Veri sorumlusu | Aydinlatmada kimlik ve irtibat belirtilir | Gercek/tuzel kisi unvani, adres ve basvuru kanali |
| Kullanici kitlesi ve yas | Cocuklara yonelik hizmet ek yukumluluk dogurabilir | Asgari yas, ebeveyn onayi ve moderasyon karari |
| Isleme amaci ve hukuki sebep | Her veri akisi amac ve dayanakla eslesir | Hesap, guvenlik, okuma, topluluk, telif, bildirim bazinda onayli matris |
| Aktarimlar | Auth0/Cloudflare/Firebase/e-posta/reklam veriyi isleyebilir | Saglayici, bolge/ulke, alt hizmet ve sozlesme listesi |
| Saklama/purge | Veri gerekenden uzun tutulamaz | Iletisim, telif, moderasyon, audit, davet, silme saga'si ve yedek sureleri |
| Ilgili kisi basvurusu | Erisim, duzeltme, silme ve itiraz talepleri isletilir | E-posta/form, kimlik dogrulama, cevap sorumlusu ve sure |
| Cerez/reklam | Zorunlu olmayan depolama ve reklam ayri karar ister | CMP/provider, bolge sinyali, ret/geri cekme akisi |
| Ihlal yonetimi | Olay tespiti, sinirlama ve bildirim sorumlulugu vardir | Incident sahibi, erisim rolleri, bildirim ve kanit runbook'u |

## Hazirlanacak public paket

Asagidaki metinler veri sorumlusu, domain ve harici servisler kesinlesince
`app/privacy`, `app/terms`, `app/contact` ve ilgili formlara uyarlanir:

1. Islem bazli KVKK aydinlatma metinleri: hesap, iletisim, telif, topluluk ve
   bildirim tercihleri icin gerekli yerde katmanli ama ayri bilgilendirme.
2. Genel gizlilik bildirimi: veri kategorileri, amac, aktarim, saklama, haklar ve
   basvuru kanali.
3. Cerez/yerel depolama ve varsa reklam/CMP metni.
4. Kullanım kosullari, topluluk kurallari ve telif itiraz/kaldirma politikasi.
5. Veri sahibi talep ve guvenlik olayi ic operasyon adimlari.

Acik riza gereken bir akista aydinlatma ile onay ayni metin/onay kutusuna
birbirine baglanmaz. Aydinlatma, kullanicinin talebinden veya onayindan bagimsiz
olarak erisilebilir olur.
