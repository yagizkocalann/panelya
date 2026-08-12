# Panelya manuel QA ve kullanici test kuyrugu

Bu dosya, otomatik testlerden gecmis olsa bile urun sahibi tarafindan sonradan elle denenmesi gereken gorunur akislarin kalici kaydidir. Yeni veya degisen her feature buraya eklenir. Parola, token, gercek e-posta, API anahtari veya baska hassas veri yazilmaz.

Durumlar:

- `BEKLIYOR`: Kullanici testi henuz yapilmadi veya yeni surumden sonra tekrar gerekli.
- `GECTI`: Kullanici akisi elle dogruladi; tarih ve kisa not eklenir.
- `BLOKE`: Testi engelleyen servis, veri veya ortam eksigi var.

## Aktif canli tur devam noktasi

2026-07-30 Auth0 web Hesabim turunda production hesap ozeti, gorunen ad
guncellemesi ve sifre yenileme e-postasi dogrulandi. Canli deneme ve urun
degerlendirmesi sonrasinda e-posta degistirme gorunur kapsamdan kaldirildi;
e-posta salt okunur gosterilir ve capability tum providerlarda `unavailable`
doner. 2026-08-01 Chrome turunda Auth0 database hesabi `/account` ekraninda
1440/1024/768/390/360 px genisliklerde yeniden acildi; e-posta degistirme
formu/aksiyonu yoktu, dogrulanmis e-posta ve sifre yenileme aksiyonu gorundu,
yatay tasma, 44 px alti buton veya console uyari/hatasi bulunmadi.

2026-08-01 turunda eski `K Chrome Mobile` oturumu tekil olarak kapatildi; mevcut
web ve iOS oturumlari korundu. Yalniz bu tur icin olusturulan disposable Auth0
database hesabi taze PKCE yeniden dogrulamasindan sonra uygulama icinden silindi;
yerel kayit `deleted`, silme istegi `completed`, bagli provider kimligi ve aktif
oturum sayisi sifir olarak dogrulandi. Ayni e-postali Google girisi yerel hesaba
sessizce birlestirilmeden guvenli baglama uyarisi ile reddedildi.

2026-08-02 mobil canli QA turunda repo kokunde Git disi `.dev.vars` hic
bulunmadi (bir onceki turun kurulumu, kural geregi tur sonunda silinmisti) ve
bu oturumda hicbir emulator/simulator/dev sunucusu calisir durumda degildi.
Talimat "yoksa olusturma" oldugu icin dosya OLUSTURULMADI; bunun yerine
`scripts/verify-mobile-account-live-readiness.mjs` (`npm run
mobile-account:preflight`) eklendi. Bu script secret DEGER yazdirmadan yalniz
hangi degisken ADLARININ eksik oldugunu raporlar ve `tests/mobile-account-preflight.test.mjs`
ile `npm test` icinden kapsanir. Bu oturumda script'in kendisi (bos yapilandirmayla)
calistirilip AUTH0_GATEWAY_ENABLED, AUTH0_ISSUER, AUTH0_MOBILE_CLIENT_ID,
AUTH0_AUDIENCE, AUTH0_MOBILE_REDIRECT_URIS, ACCOUNT_RUNTIME_SECRET,
AUTH0_MANAGEMENT_CLIENT_ID, AUTH0_MANAGEMENT_CLIENT_SECRET,
AUTH0_MANAGEMENT_AUDIENCE ve AUTH0_DATABASE_CONNECTION adlarinin hepsinin eksik
oldugunu dogruladi; bu, canli mobil hesap yonetimi QA'sinin bu oturumda HIC
yapilamadigi anlamina gelir (onceki turlarda dogrulanmis 6 akis dahil,
cunku gateway'in kendisi bile `AUTH0_GATEWAY_ENABLED` olmadan acilmiyor). Sahte
sonuc uretilmedi; asagidaki "Mobil hesap yonetimi canli QA adim adim
yonergesi" bolumu bir sonraki turun ayni ortami sifirdan kurmasi icin
eklendi.

2026-08-02 (ikinci tur — iOS push capability): Xcode Push Notifications
capability'sinin ürettiği **iki** kayıt da artık repoda: `Runner.entitlements`
içinde `aps-environment` ve `project.pbxproj` içinde
`SystemCapabilities -> com.apple.Push.enabled = 1`. Preflight'a
`push-capability-registered` kontrolü eklendi ve tüm bloke edici kontroller
artık **OK**.

ANCAK canlı cihaz QA'sı **YİNE YAPILMADI** ve aşağıdaki QA maddeleri
tamamlanmış SAYILMAZ. İki bağımsız kapı var:

1. **Ücretsiz Apple hesabı.** `xcodebuild -allowProvisioningUpdates` ile
   gerçek provisioning denendi; Apple şu hatayı döndü: *"Personal development
   teams ... do not support the Associated Domains and Push Notifications
   capabilities."* Ücretli Apple Developer Program üyeliği olmadan imzalı
   cihaz build'i alınamaz.
2. **Fiziksel iPhone hâlâ erişilemez** (`devicectl` → `unavailable`).

Ayrıca tespit edildi: imzalı cihaz build'i **ADR-053'ten (Associated Domains)
beri kırık** — değişiklik öncesi de aynı hata alınıyordu. CI yalnız
`analyze`/`test` çalıştırdığı ve `--no-codesign` imzalamayı atladığı için fark
edilmemişti. `flutter build ios --debug --no-codesign` çalışmaya devam ediyor.

2026-08-02 iOS push canlı QA turunda `xcrun xctrace list devices` iki eşleşmiş
fiziksel iPhone gösterdi ("Yağız iPhone'u", "kca") ama ikisi de "Devices
Offline" altındaydı; `flutter devices` her ikisi için de "Ensure the device is
unlocked and attached with a cable or associated with the same local area
network as this Mac." hatası verdi (code -27, Developer Mode kablosuz için
kapalı). Yani hiçbir fiziksel cihaz bu oturumda ERİŞİLEBİLİR değildi — APNs
teslimi/deep-link açılışı yine canlı doğrulanamadı (bkz.
`docs/mobile-web-handoff-findings.md` #5). Sahte sonuç üretilmedi; bunun
yerine `scripts/verify-ios-push-readiness.mjs`
(`npm run ios-push:preflight`) eklendi — statik proje dosyalarını (Info.plist,
project.pbxproj, `Runner.entitlements`, `GoogleService-Info.plist` varlığı)
secret göstermeden denetler. Bu turda çalıştırıldığında **`Runner.entitlements`
hiç yok ve `project.pbxproj`de `CODE_SIGN_ENTITLEMENTS` build ayarı hiç
kayıtlı değil** bulundu — yani Push Notifications capability Xcode tarafında
hiç eklenmemiş; bu, gerçek cihazda APNs kaydının bugün büyük olasılıkla
başarısız olacağı anlamına gelir ve önceki turlarda hiç yazılı olarak
belirtilmemiş somut bir eksikti. Ayrıca `waitForApnsToken`/abonelik retry
mantığının (token geç gelirse, hiç gelmezse, çift başarısızlıkta) ve
`notificationTaps` soğuk-başlangıç/arka-plan birleştirmesinin o zamana kadar
HİÇ otomatik testi yoktu; bu turda `withApnsRetry`/`notificationTapStream`/
`resolveDeepLink`/`isAuthorizedStatus` olarak Firebase eklenti sınırının
dışına çıkarılıp `apps/mobile/test/features/push/data/` altına eklendi (bkz.
aşağıdaki "iOS push canlı QA adım adım yönergesi").

Kullanici `nerede kalmistik` dediginde kalan canli kontroller su sirayla devam
eder:

1. Ayri e-postali veya acikca baglanmis Google test hesabinda provider capability
   gorunumu, salt okunur e-posta ve provider-managed sifre metni. Development localhost
   consent ekrani uygulama-ozel Auth0 ayariyla kaldirildi ve canli gecti;
   production HTTPS consent kontrolu ayri tutulur.
2. Mobil `ACCOUNT_MANAGEMENT_ENABLED=true` turu icin Git disi `.dev.vars`
   yeniden kurulmali (bkz. asagidaki adim adim yonerge) ve oturum envanteri,
   sifre yenileme, `scope=others`, yeniden dogrulama basari/iptal yollari ve
   disposable hesapla silme mobil istemciden canli calistirilmali.
3. iOS push canlı QA turu: gerçek bir iPhone kablo/Wi-Fi üzerinden erişilebilir
   hale geldiğinde aşağıdaki "iOS push canlı QA adım adım yönergesi" bölümü
   baştan sona uygulanmalı (bildirim izni, APNs token bekleme, topic
   aboneliği, gerçek teslimat, deep-link açılışı; ön planda/arka planda/kapalı
   üç durumda).

## Oncelikli hatirlatma kuyrugu

| ID | Durum | Feature | Nerede | Elle test edilecek ana sonuc |
| --- | --- | --- | --- | --- |
| QA-ADM-01 | BEKLIYOR | Yonetici davetini kabul etme | `http://studio.localhost:3000/users` -> `/outbox` | Yeni, hesabi olmayan test adresine davet olustur; outbox'tan ac; parola belirle; Studio'ya yeni admin olarak girildigini ve davetin `Kabul edildi` oldugunu dogrula. 2026-07-19 ajan turunda davet olusturma ve outbox kaydi dogrulandi; token acilmadi ve yeni yonetici kabul akisi kullanici testine birakildi. |
| QA-ADM-02 | BEKLIYOR | Davet yenileme ve iptal | `http://studio.localhost:3000/users` | Yenilenen eski baglantinin calismadigini; iptal edilen davetin kabul edilemedigini dogrula. 2026-07-19 ajan turunda yenileme ve iptal mutationlari, son `revoked` durumu ve audit olaylari dogrulandi; eski/yeni tokenlarla kabul reddi ayrica test edilecek. |
| QA-AUTH-01 | BEKLIYOR | Kayit, giris, cikis | Public `/register`, `/login`, `/account` | Mobil ve PC'de geri/kapat kontrolleri, hata mesajlari ve oturum gecisleri calismali. 2026-07-30 yerel fallback `/login` ekrani 1440/1024/768/390/360 px'te yatay tasma, console uyari/hatasi veya 44 px alti gorunur aksiyon olmadan tarayicida dogrulandi. 2026-08-01 canli turunda mevcut Auth0 SSO oturumunun `/register` baslangicini atlayip eski kimlikle callback'e dondugu bulundu; kayit authorize istegine `screen_hint=signup` ile birlikte `prompt=login` eklenerek duzeltildi ve mevcut SSO varken Auth0 `/u/signup` ekraninin acildigi canli dogrulandi. Production Auth0 ekran gecisinin kalanlari QA-AUTH-05 turunda bekliyor. |
| QA-AUTH-02 | GECTI | E-posta dogrulama ve sifre sifirlama | Public auth ekranlari + Studio `/outbox` | 2026-08-12 yerel canli turunda sentetik hesap dogrulama baglantisi tek kullanimli calisti; ikinci acilis reddedildi. Sifre sifirlama yeni parolayi kabul etti, hedef hesabin iki eski oturumunu kapatti ve kullanilmis baglantiyi reddetti. Ikinci sifirlama anahtari D1'de suresi dolmus yapildiginda form acilmadi. Ham parola veya anahtar log/audit kaydina yazilmadi; sentetik hesap, outbox ve token kalintilari tur sonunda temizlendi. |
| QA-AUTH-05 | BEKLIYOR | Production Auth0 web + Flutter oturumu | Auth0 development tenant ve mobil gateway hazir; web BFF icin confidential Regular Web Application callback/logout allowlist'i ve Git disi runtime degerleri gerekir. Public `/login`, `/register`, `/api/auth/web/callback`, `/api/auth/config`, `/api/auth/me`, Flutter `panelya://auth/callback` | Sistem tarayicisinda PKCE girisi tamamlanmali; allowlist disindaki redirect URI token ucunda reddedilmeli; secret istemciye acilmamali; access token 15 dakikayi asmamali; refresh sirasinda token donmeli; eski refresh reuse butun aileyi kapatip yeniden giris istemeli; revoke sonrasi secure storage temizlenmeli; web host-only cookie mobilde taklit edilmemeli; ID token API tarafinda 401 olmali; provider subject ham bicimde D1/audit/loglarda gorunmemeli; ayni e-postali yerel hesap sessizce birlesmemeli; yeniden dogrulanmis yerel oturum + ayni dogrulanmis Auth0 e-postasiyla acik baglama calismali; web cikisi hem Panelya cookie'sini hem Auth0 SSO oturumunu kapatmali; admin claim'i D1 rolu olmadan Studio erisimi vermemeli. 2026-07-29 Auth0 development tenantinda database connection uzerinden yeni hesap kaydi, mevcut hesapla giris, sifre sifirlama e-postasi, yeni sifre belirleme ve yeni sifreyle tekrar giris urun sahibi tarafindan dogrulandi. Ayni tarihte Android sistem tarayicisi callback, token exchange, refresh, revoke ve secure storage turu mobil ekip tarafindan canli dogrulandi. 2026-07-30 web BFF state/nonce/PKCE, encrypted path-scoped cookie, callback fail-closed, exact SSO logout ve acik provider baglama kaynak/otomatik test sinirinda tamamlandi; gercek confidential web istemcisiyle canli tarayici turu bekliyor. |
| QA-AUTH-06 | BEKLIYOR | Production Auth0 consent ekrani atlama | Ayri production `Panelya Web` first-party uygulamasi + `Panelya API` Access Settings; on kosul: callback/logout listelerinde yalniz gercek HTTPS public origin bulunur, `localhost` bulunmaz ve `Allow Skipping User Consent` aciktir | Yeni bir son kullanici ilk giriste `Authorize App` consent ekrani gormeden Universal Login'den Panelya callback'ine donmeli. 2026-07-30 development `Panelya Web` uygulamasinda `Override tenant setting` acilip `Non-Verifiable Callback URI End-User Confirmation` yalniz localhost QA icin kapatildi; yeni login islemi consent ekrani gostermeden `/account` rotasina dondu. Production uygulamasinda bu localhost istisnasi kullanilmayacak; HTTPS smoke testi tamamlanana kadar madde bekliyor. |
| QA-ACC-05 | BEKLIYOR | Ortak production Hesabim (ADR-047) | Contract-first schema/OpenAPI/fixture ve web runtime main'e girdikten sonra; web `/account`, ortak `/api/account/*`, Android/iOS `Hesabim`; on kosul: bir Auth0 database ve bir Google test hesabi, Auth0 Management M2M izinleri, `ACCOUNT_RUNTIME_SECRET`; confidential web uygulamasinda `/api/auth/web/callback` ile `/account/reauthentication/callback` exact redirect allowlist'i | Iki platform ayni hesap yeteneklerini gostermeli. E-posta salt okunur olmali; e-posta degistirme formu/aksiyonu gorunmemeli ve `emailChange` capability'si `unavailable` olmali. Database kullanicisi sifre yenileme e-postasi isteyebilmeli; sosyal hesapta yerel sifre formu olmamali. Hesap silme taze Auth0 dogrulamasi olmadan reddedilmeli; PKCE/state/nonce/verifier tekrar kullanimi fail-closed olmali. Oturum listesi web/native kayitlarini birlestirmeli; tekil/toplu iptal calismali, native mevcut cihaz dogru isaretlenmeli ve ham provider credential/token acilmamali. Engellenen hesaplar iki platformda ayni olmali. Silme uygulama icinden baslatilmali, Auth0 kimligi ile Panelya verisini birlikte kapatmali ve yarim kalan temizleme idempotent tekrar edilebilmeli. 2026-07-30 mobil `codex/mobile@e596c6b` presentation turunda 6 ekran ve yayin korumasi dogrulandi. Ayni tarihte web `codex/account-runtime` dalinda ortak AccountActor, tum contract route'lari, PKCE/JWE tek kullanimli reauthentication, Management API adapteri, session/block ve silme saga'si kaynak/test seviyesinde tamamlandi; lint temiz, 56/56 web testi yesil. Yerel gercek tarayici turunda sentetik hesap kaydi, `/account` acilisi, profil guncelleme bildirimi, `/account/sessions` mevcut cihaz gorunumu ve uygulama ici hesap silme dogrulandi. Ayrica bellek ici cookie ile ortak hesap ozeti, JSON profil guncelleme ve bos engel listesi cevaplari 200/contract sekliyle; `ACCOUNT_RUNTIME_SECRET` eksikken production session ucunun 503 `service_unavailable` ile fail-closed kalmasi dogrulandi. 2026-07-30 web production arayuzu profil, sifre yenileme, birlesik oturum, engel ve yapilandirilmis silme endpointlerine baglandi; callback code adres cubugundan temizlenir, verifier/session action yalniz `sessionStorage` kullanir ve silme ikinci acik onay ile idempotency anahtari ister. Sentetik hesap ve QA kalintisi birakilmadi. Canli turdan once Git disi runtime dosyasini secret degeri yazdirmadan denetleyen `npm run auth0:preflight` kapisi eklendi; eksik ikinci web callback'i, native callback, M2M alani veya kisa hesap anahtari fail-closed reddedilir. 2026-07-30 Android canli turunda `codex/mobile@2179d20` ile hesap ozeti, profil mutation'i, silme etkileri, bos engel listesi, reauthentication start ve kullanici iptal yolu dogrulandi; auth code/tokene ait hassas deger kaydedilmedi. Sure dolmus access tokeni `not_authenticated + reauthenticate` yanitinda bir kez refresh edilip istek tekrarlandi; yukleme hatalari server `errorDescription` metnini korudu. 2026-08-01 devam turunda eski bir oturum tekil kapatildi ve mevcut web/iOS oturumlari korundu. Ayni e-postali Google girisi sessiz birlestirme yerine guvenli baglama uyarisi verdi. Disposable database hesabinin taze PKCE yeniden dogrulamali silme akisi tamamlandi; D1'de kullanici `deleted`, istek `completed`, bagli provider kimligi ve oturum sayisi sifirlandi. Canli e-posta degistirme denemesi sonrasi urun karariyla aksiyon tamamen kaldirildi; ayri/baglanmis Google hesapta salt okunur e-posta ve provider-managed sifre gorunumu bekliyor. 2026-08-02 mobil canli QA turunda Git disi `.dev.vars` bu oturumda hic kurulu degildi ve calisir emulator/dev sunucu yoktu; talimat geregi dosya olusturulmadi, bu yuzden oturum envanteri, sifre yenileme, `scope=others`, reauthentication basari/iptal yollari ve disposable hesapla silme bu oturumda YENIDEN dogrulanamadi (sahte sonuc uretilmedi). Bunun yerine secret deger yazdirmadan yalniz eksik degisken ADLARINI raporlayan `npm run mobile-account:preflight` (`scripts/verify-mobile-account-live-readiness.mjs`, `tests/mobile-account-preflight.test.mjs` ile `npm test` icinde kapsanir) eklendi ve calistirildiginda AUTH0_GATEWAY_ENABLED, AUTH0_ISSUER, AUTH0_MOBILE_CLIENT_ID, AUTH0_AUDIENCE, AUTH0_MOBILE_REDIRECT_URIS, ACCOUNT_RUNTIME_SECRET, AUTH0_MANAGEMENT_CLIENT_ID, AUTH0_MANAGEMENT_CLIENT_SECRET, AUTH0_MANAGEMENT_AUDIENCE ve AUTH0_DATABASE_CONNECTION adlarinin hepsinin eksik oldugunu dogruladi. Adim adim yeniden kurulum yonergesi asagida "Mobil hesap yonetimi canli QA adim adim yonergesi" basligi altindadir. |
| QA-CONT-01 | BEKLIYOR | Seri ve bolum yayin akisi | Studio `/content` | Taslak seri/bolum publicte gorunmemeli; yayinlandiginda katalog, seri ve okuyucuya gelmeli; arsivde tekrar kalkmali. |
| QA-NEW-01 | BEKLIYOR | Otomatik yeni seri penceresi | Studio `/content` + public `/` ve `/new-series`; on kosul: izole test serisi ve D1 zamanini guvenle degistirebilen yerel ortam | Studio formunda manuel `Yeni seri` secimi olmamali. Seri ilk kez yayinlaninca ana sayfada ve `/new-series` rotasinda `Yeni seri` rozetiyle gorunmeli; `published_at` 29 gun onceye alindiginda kalmali, tam 30 gun onceye alindiginda iki ekrandan da kaybolmali. Arsivleyip yeniden yayinlamak ilk yayin zamanini yenilememeli. Iki sayfa 1440/1024/768/390/360 px'te tasmamali; yeni seri kalmadiginda ana sayfadaki bolum gizlenmeli ve ayri route acik bos durum gostermeli. |
| QA-MED-01 | BEKLIYOR | Kapak/panel yukleme ve responsive turetme | Studio `/media` ve bolum editoru | Gecersiz dosya reddedilmeli; gecerli gorsel yuklenmeli; 480/768/1200 kuyrugu tamamlanmali ve okuyucu uygun `srcset` varligini kullanmali. |
| QA-MED-02 | BEKLIYOR | Production responsive kuyruk teslimi | Studio `/media` + Cloudflare Queue test ortami | `cloudflare_queue` modunda is teslim edilmeli ve worker varyanti tamamlamali; eksik binding'de basarili gorunmemeli; yeniden gonderme ayni varyanti cogaltmamalidir. |
| QA-PREV-01 | BEKLIYOR | Guvenli taslak onizleme | Studio seri/bolum editoru | Link taslagi gostermeli; kapsam disi medya acilmamali; iptal ve 30 dakika bitisinden sonra link calismamali. 2026-07-19 ajan turunda olusturma, yalniz taslak bolumu gosterme, noindex/no-referrer ve iptal sonrasi aktif token sayisinin sifirlanmasi dogrulandi; dogal 30 dakika bitisi beklenmedi. |
| QA-COMM-01 | BEKLIYOR | Puan, yorum, spoiler ve raporlama | Public seri sayfasi + Studio `/moderation` | Yorum ekle/guncelle/sil, spoiler gizleme, rapor, gizleme/yayinlama ve rapor cozum akislarini iki farkli test hesapla dene. |
| QA-COMM-02 | BEKLIYOR | Yorum yaniti, begeni ve kullanici engelleme | Public seri sayfasi + `/account` + Studio `/moderation`; on kosul: e-postasi dogrulanmis iki test hesabi | A hesabi B'nin yorumunu begenip geri alabilmeli ve tek seviyeli yanit yazip silebilmeli. B engellenince iki hesap birbirinin yorum/yanitlarini gormemeli ve etkilesim reddedilmeli; `/account`tan engel kaldirilinca icerik geri gelmeli. Admin yaniti gizleyip yeniden yayinlayabilmeli. 1440/1024/768/390/360 px'te aksiyonlar ulasilabilir ve en az 44 px olmali. |
| QA-COPY-01 | BEKLIYOR | Telif bildirimi ve gizli durum takibi | Public `/copyright` -> `/copyright/report`; Studio `/messages`; on kosul: yerel admin hesabi | Tek bir Panelya URL'siyle bildirim gonder; gizli durum linkini kaydet; Studio'da `Inceleniyor`, `Ek bilgi bekleniyor`, `Islem tamamlandi` ve `Uygun bulunmadi` durumlarini public yanitla guncelle. Link yalniz referans/durum/yanit gostermeli, Studio'daki e-posta ve hak aciklamasini sizdirmamali; gecersiz link 404 ve no-store/no-referrer/noindex olmali. 1440/1024/768/390/360 px'te form, durum ve Studio kartlari tasma yapmamali, kontroller en az 44 px olmali. 2026-07-19 ajan turunda sentetik bildirimin Studio durumu/yaniti degistirilip ilk haline alindi; D1 son durumu ve audit dogrulandi. Tum durumlarin ayni gizli linkte sirali public gorunumu kullanici testinde kaldi. |
| QA-FOL-01 | BEKLIYOR | Kutuphane, favori, takip ve yeni bolum bildirimi | Public seri sayfasi + `/library`; Studio `/content` + `/outbox` | Iki test hesapla kutuphane/favori aktif durumlarini, takipten bagimsizligini ve bildirim tercihini dogrula. Yayindaki seriye ilk kez yeni bolum yayinlandiginda yalniz tercihi acik ve dogrulanmis takipci icin tek `Yeni bolum` outbox kaydi olusmali; yeniden kaydetme kopya uretmemeli. |
| QA-LIB-01 | BEKLIYOR | Ortak kutuphane/favori JSON API (ADR-048) | Web `/library`, `GET /api/library`, `POST/DELETE /api/library/:slug`; Android/iOS kutuphane ekrani; on kosul: ayni Auth0 okuyucu hesabi, en az iki yayinlanmis seri, mobil access tokeninda `read:library write:library` scope'lari | Web formundan bir seriyi `reading` ve favori yap; ayni hesapla mobil GET cevabinda ayni tam durum, public kart metadata'si ve server sirasi gorunmeli. Mobil `POST` ile `paused + false` tam durumu yazinca web yenilemede aynisi gorunmeli; ikinci ayni POST kopya olusturmamali. `DELETE` ilkinde `removed:true`, tekrarinda `removed:false` donmeli ve webden kayit kalkmali. Scope'suz Bearer 403 `insufficient_scope`, anonim istek 401 vermeli; cookie mutation'i cross-origin reddedilmeli. Cevaplarda panel, storage/Queue/Studio metadata'si veya token bulunmamali. 1440/1024/768/390/360 px ve ekran okuyucu/klavye turu mobil entegrasyondan sonra tamamlanacak. |
| QA-PROGRESS-01 | BEKLIYOR | Ortak okuma ilerlemesi JSON API (ADR-049) | Web okuyucu, `GET/POST /api/progress`; Android/iOS okuyucu; on kosul: ayni Auth0 okuyucu hesabi, en az iki bolumlu yayinlanmis seri, mobil access tokeninda `write:progress` scope'u | Webde bir bolumu yaklasik %40'a kadar oku; ayni hesapla mobil GET cevabinda ayni seri/bolum, tam sayi yuzde, public ozet ve ISO sunucu zamani gorunmeli. Mobil baska bir tam konum POST edince web hesap kutuphanesi yenilemede son konumu gostermeli. %100 yaziminda tamamlanan bolum korunmali ve sonraki bolum karari seri detay sirasi ile verilmeli. Anonim web POST 204 olup cihaz ici ilerlemeyi korumali, anonim GET 401; scope'suz Bearer 403, cookie cross-origin POST reddedilmeli. Gecersiz/ek alanli body 400, yayinda olmayan seri/bolum 404 olmali; cevaplarda panel, storage/Queue/Studio metadata'si veya token bulunmamali. |
| QA-PUSH-01 | BLOKE | Flutter yeni bolum push bildirimi | Firebase projesi ve iki native uygulama yapilandirildiktan sonra; Flutter bildirim tercihi + Studio `/content` | Kullanici izin verdiginde mobil `panelya-new-episodes` FCM konusuna abone olmali, izin kapatildiginda konudan cikmali. Ilk kez yayinlanan bolum tek topic mesaji uretmeli; bildirime dokunmak `panelya://series/:slug/read/:episodeSlug` ile dogru okuyucuyu acmali. Taslak, yeniden kaydetme veya arsivleme bildirim uretmemeli. `PUSH_DELIVERY_MODE=disabled` dis istek yapmamali; bilinmeyen mod veya eksik FCM yapilandirmasi basarili gorunmemeli. Push hatasi bolum yayinini ya da e-posta outbox fan-out'unu geri almamali ve Studio audit kaydinda gorunmeli. 2026-07-29 mobil saha turunda `codex/mobile@04e31c2` ile Pixel 8 API 34 emulatorunde gercek Firebase topic aboneligi, sistem bildirim tepsisine teslim ve arka plandaki bildirime dokununca `gece-vardiyasi/bolum-3` okuyucusuna dogrudan acilis dogrulandi; `flutter analyze` temiz ve 363/363 test gecti. iOS APNs ile fiziksel Android/iOS cihaz testi tamamlanana kadar madde blokeli kalir. |
| QA-NAV-01 | BEKLIYOR | Ana sayfa, katalog ve yeni bolum bilgi mimarisi | Public `/`, `/catalog`, `/new-episodes`; eski `/updates` ve `/?view=catalog&q=ses` | Ana sayfa yalniz editorial vitrin olarak kalmali; header'da Kesfet veya Yeni bolumler baglantisi bulunmamali. En ustteki tur dizini acilip kapanmali, footer ile ayni turleri gostermeli ve baglantilar `/catalog`a gitmeli. Haftanin hikayesinden sonra Yeni Seriler, onun altinda Yeni Eklenen Bolumler gorunmeli. Yeni bolum CTA'si `/new-episodes`a gitmeli; `/updates` ayni rotaya, eski katalog URL'si arama ve filtreleri kaybetmeden `/catalog`a yonlenmeli. Iki kart akisi kompakt kalmali. Uc sayfa 1440/1024/768/390/360 px'te tasmamali, gorunur tum link ve butonlar calismali, console hata vermemeli. 2026-07-23 ajan turunda tur dizininin acik/kapali hali, footer ile 12/12 link esitligi, Bilim Kurgu seciminin katalog filtresine yansimasi, `/new-episodes` CTA'si, `/updates` yonlendirmesi, dort bolum ve dort seri karti, bes viewport, 44 px hedefler ve bos console dogrulandi. Ayni tarihte Yeni Seriler -> Yeni Eklenen Bolumler sirasi da bes viewportta tekrar dogrulandi; urun sahibi gorunur akisi ayrica onaylayacak. |
| QA-CAT-01 | BEKLIYOR | Katalog arama, filtre, siralama ve numarali sayfalama | `http://localhost:3000/catalog`; on kosul: sayfalama icin en az 33 yayinlanmis seri | Ilk sayfada varsayilan 8 seri gorunmeli. 8/16/32 secimleri filtreleri koruyup ilk sayfaya donmali; numarali sayfalar mevcut arama, tur, durum, siralama ve boyutu korumali, seri tekrari olmamali. Ana sayfadaki tur dizininden bir tur secildiginde katalogtaki Tur alani secilen degeri gostermeli. Metin yazarken sonuc degismemeli; Enter veya `Ara` ile arama uygulanmali. 1440/1024/768/390/360 px'te form, boyut secimi ve sayfa numaralari ulasilabilir ve en az 44 px olmali; console hata vermemeli. |
| QA-DATA-01 | BEKLIYOR | Yerel 100 serilik dummy katalog | Development varsayimiyla public `/catalog`, `/new-series`, `/new-episodes` ve Studio `/content`; production benzeri kontrolde `LOCAL_DUMMY_CATALOG=false` | Yerelde toplam 100 seri, 92 `yerel-demo-` kaydi ve her dummy icin bir bolum gorunmeli. Kartlarda tone tabanli prosedurel kapak olmali; `/new-episodes` en fazla 100 kaydi gostermeli. 8/16/32 sayfalama en az dort sayfaya ulasmali. `LOCAL_DUMMY_CATALOG=false` ile yeniden baslatilan temiz production benzeri veritabaninda dummy slug, creator veya sitemap girdisi bulunmamali. Dummy kayitlar gerçek icerik gibi production'a tasinmamali. 2026-07-23 ajan turunda public katalogda toplam 100 seri, `/new-series` ve `/new-episodes` ekranlarinda 100'er kart, 1440/1024/768/390/360 px'te tasmasiz yerlesim, 44 px hedefler ve bos console dogrulandi. Production-benzeri kapali bayrak ile temiz veritabani kontrolu kullanici testinde kaldi. |
| QA-ROLE-01 | GECTI | Kullanici rol yonetimi | Studio `/users` | 2026-07-19 turunda kendi rolunu degistirememe, son admin korumasi ve sentetik okuyucunun admin/okuyucu gecisi dogrulandi. 2026-08-12 turunda hedef okuyucu icin aktif oturum olusturulup rol degistirildi; D1 rolu guncellendi ve hedefin tum oturumlari kapandi. Sentetik hesap ve audit kalintilari temizlendi. |
| QA-SEC-01 | BEKLIYOR | Atomik ve dagitik rate-limit | Studio `/qa`; public `/login`, `/register`, `/forgot-password`; Studio yonetici mutation'lari | Yerelde `d1_strict` etiketi gorunmeli ve kota tam sinirda reddetmeli. Production testinde `cloudflare_hybrid` etiketi gorunmeli; eksik binding fail-closed olmali ve hesap varligi sizmamali. |
| QA-SEC-02 | GECTI | Idle timeout, host kapsami ve yeniden dogrulama | Public `/account/sessions`; Studio `/users`, `/outbox`, `/messages`, seri/bolum editoru; on kosul: yerel admin hesabi | 2026-08-12 yerel canli turunda public ve Studio icin ayri sentetik oturumlar olusturuldu. Studio idle zamani 30 dakika disina alindiginda `/qa` girise yonlendi ve yalniz Studio oturumu silindi; public oturum korundu. `authenticated_at` 10 dakika disina alindiginda hassas aksiyonlar parola dogrulamaya dondu, yanlis parola reddedildi, dogru parola mevcut Studio token hashini dondurup aksiyonlari geri getirdi. Rol degisikligi hedef oturumlari kapatti. Ham parola veya session token console/audit kaydinda gorunmedi. Onceki bes viewport taramasi bu formlarda 44 px/focus sinirini kapsar; sentetik hesap ve oturumlar temizlendi. |
| QA-SEC-03 | BEKLIYOR | Firebase istemci API anahtari kisitlari ve GitHub secret-scanning uyarilari | Google Cloud Console API Credentials + GitHub Security secret-scanning alerts `#1` ve `#2` | Android istemci anahtari yalniz `com.panelya.panelya_mobile` ile debug, release ve Play App Signing SHA-1 sertifikalarina; iOS istemci anahtari yalniz `com.panelya.panelyaMobile` bundle kimligine kisitlanmali. Her iki anahtarin API allowlist'i yalniz gerekli Firebase API'lerini icermeli; Firebase Rules ve App Check ayri olarak dogrulanmali. 2026-07-30 Android debug paket + SHA-1 uygulama kisiti sonrasinda temiz kurulumda Firebase baslatma, bildirim izni, FCM kaydi ve `panelya-new-episodes` topic senkronu canli gecti; `fcmregistrations.googleapis.com` reddi veya kuyrukta kalan islem olmadi. iOS anahtarina bundle kisiti eklendi ancak fiziksel iOS/APNs smoke bekliyor. Gercek config dosyalari `codex/mobile@c1d65e6` ile Git takibinden cikarildi; GitHub uyarilari `#1` ve `#2`, Firebase'e ozgu API allowlist'i ve uygulama kisitlari aciklanarak `Won't fix` durumunda kapatildi. Release/Play App Signing SHA-1, fiziksel iOS turu, Firebase Rules ve App Check kontrolleri tamamlanana kadar madde bekliyor. |
| QA-OPS-01 | BEKLIYOR | Production platform hazirligi | `npm run deploy:preflight -- --env-file <git-disindaki-dosya>` + Studio `/qa` + `/api/admin/platform-readiness` + Cloudflare deployment kaynagi | Production runtime on kontrolu secret degerlerini acmadan gecmeli. Production profili otomatik D1/R2/Images/Queue/rate-limit kontrollerini gecmeli; consumer retry ve DLQ ayari ayrica gorulmeli; eksik binding 503 vermeli. 2026-08-02 kaynak seviyesinde exact HTTPS public/Studio host ciftini, dummy katalog kapanisini, production modlarini, Auth0 callbacklerini, bootstrap uzunlugunu ve push fail-closed sinirini denetleyen deploy kapisi eklendi; gercek domain ve hesap-ozel Cloudflare kaynaklari olmadigi icin canli adim bekliyor. |
| QA-OPS-02 | BEKLIYOR | D1/R2 yedek ve geri yukleme tatbikati | `docs/backup-restore-runbook.md` + izole D1/R2 test kaynaklari | Kurtarma paketi verifier'dan gecmeli; yeni D1 ve ayri R2 test kovasina geri donmeli; katalog/medya smoke gecmeli; eski oturum, token, preview ve davetler kullanilamamali. |
| QA-OPS-03 | BEKLIYOR | Gecici veri Cron ve admin yedek bakimi | `docs/transient-data-maintenance.md` + production Worker Cron + Studio `/qa`; on kosul: sentetik suresi dolmus ve aktif kayit cifti | `17 3 * * *` UTC Cron tetikleyicisi gorunmeli; scheduled handler yalniz suresi dolmus kaydi silmeli. Studio yedek dugmesi admin, yakin kimlik dogrulama, same-origin ve rate-limit istemeli; audit/log yalniz toplam sayi ve politika surumu tasimali. Aktif oturum/token/preview ile hukuk karari bekleyen audit, iletisim, telif, katkilar, davet gecmisi ve hesap silme kayitlari korunmali. 2026-08-02 yerel Chrome ve in-app tarayici turunda yetkisiz `/qa` istegi `return_to=/qa` tasiyan Studio giris rotasina console uyari/hatasi olmadan yonlendi. Ayni tarihte yetkili Chrome turunda Studio ozetinde 73 suresi dolmus teknik kayit goruldu; yedek dugme bunlari temizleyip `admin.transient_data_purged` audit olayina yalniz `deletedCount=73` ve `policyVersion=1` yazdi. Sentetik aktif kota kovasi korunurken suresi dolmus cift silindi. Ayrica yerel `/cdn-cgi/handler/scheduled` ucu `200 ok` verdi; ayri Cron sentetik ciftinde yalniz suresi dolan kayit silindi. `/qa` 1440/1024/768/390/360 px'te yatay tasma ve 44 px alti gorunur hedef olmadan, focus/reduced-motion kurallari ve bos console hata kaydiyla gecti; sentetik QA kalintilari temizlendi. Production Worker panelindeki Cron Trigger ve son basarili calisma kaniti bekliyor. |
| QA-OBS-01 | GECTI | Gizlilik guvenli kalite sinyali ve hata kurtarma | Public `/`, `/catalog`, `/api/quality`; on kosul: varsayilan `QUALITY_TELEMETRY_MODE=disabled`, ayrica izole ortamda `cloudflare_logs` | Normal gezinmede console hatasi ve gorunur UI farki olmamali. Gecerli allowlist olayi disabled modda `204`; ek/hassas alanli govde `400`, cross-origin `403`, 2 KiB ustu `413` donmeli. GPC veya DNT acikken tarayici kalite istegi gondermemeli. Izole log modunda query/hash, preview/telif takip tokeni, hata mesaji/stack, user/session/e-posta/IP/user-agent/referrer gorunmemeli. Route/global hata ekranlari teknik ayrinti gostermeden `Tekrar dene` ve `Ana sayfaya don` aksiyonlarini; 1440/1024/768/390/360 px, klavye ve en az 44 px hedefle sunmali. `npm run perf:budget` build ciktisinda gecmeli. 2026-08-02 yerel turunda `/` 1440 px ve `/catalog` 390 px gorunumleri yatay tasma, 44 px alti gorunur hedef veya console uyari/hatasi olmadan gecti. Endpoint sirasiyla gecerli/ek alan/cross-origin/buyuk govde/yanlis MIME icin `204/400/403/413/415` dondu; build butcesi gecti. Ayni tarihte GPC ve DNT durumlarinin istek govdesini olusturmadan durdurdugu gercek istemci hazirlama fonksiyonuyla kilitlendi; izole `cloudflare_logs` rotasi `204` verdi ve allowlist serializer'i query/hash, token ve hassas alanlari log satirina almadi. Route ve global kurtarma ekranlari 1440/1024/768/390/360 px'te yatay tasma olmadan, `role=alert`, gorunur klavye focusu ve 44 px eylemlerle gecti. |
| QA-OBS-02 | BLOKE | Production Cloudflare log saklama ve alarm politikasi | Cloudflare Workers & Pages -> production Worker -> Observability ve Notifications; on kosul: Sites project ID, canli production Worker, proxy arkasinda public HTTPS domain ve e-posta bildirim kanali | Derlenmis Worker `observability.enabled=true`, `invocation_logs=false`, custom log sampling `%100` olmali; tracing kapali kalmali. `panelya.quality` custom kaydinda yalniz `eventType/schemaVersion/kind/name/path/value/rating` gorunmeli; otomatik request metadata'si, e-posta, IP, user-agent, referrer, token, query/hash ve stack gorunmemeli. Free planda 3 gun/Paid planda 7 gun dogal saklama ve harici export olmadigi teyit edilmeli. `Panelya - istemci hatalari`, `Panelya - kotu web vitals` ve `Panelya - Worker 5xx` sorgulari kaydedilmeli; dusuk trafikte `Low sensitivity` 5xx e-posta alarmi sentetik smoke ile teslim edilmeli. 2026-08-02 kod ve runbook hazirlandi; `.openai/hosting.json` henuz `project_id` tasimadigi ve Sites hesabinda proje bulunmadigi icin canli dashboard/notification adimlari bloke. |
| QA-SEO-01 | BEKLIYOR | Public SEO ve tarama siniri | On kosul: test/production `PUBLIC_SITE_ORIGIN` gercek public domaine ayarli. Public `/robots.txt`, `/sitemap.xml`, `/`, bir seri ve bir okuyucu URL'si; Studio `/robots.txt` | Canonical URL'ler public domaine gitmeli; sitemap yalniz indexlenebilir kurumsal/seri rotalarini icermeli; okuyucu `noindex,follow`, Studio robots ise tum taramayi kapatmali; seri JSON-LD yayin verisiyle uyusmali. |
| QA-SEO-02 | TAMAMLANDI | Ana sayfa SEO aciklamasi ve genisletilmis footer | Public `/`, `/catalog`, seri ve kurumsal sayfalar | 2026-07-19 gercek Chrome turunda ana sayfa dogal SEO metni ve D1'den gelen kategori, bilgi, hesap ve yasal footer gruplari dogrulandi. 1440/1024/768/390/360 px'te tasma ve 44 px alti hedef yok; 26 baglanti gorunur ve route testi gecti. Uygulama magazasi placeholder'i ve reklamsiz iddiasi yok; console uyari/hata kaydi bos. Katalog 2026-07-23 itibariyla kalici `/catalog` rotasina tasindi; yeni route turu QA-NAV-01'de bekliyor. |
| QA-MOB-01 | BEKLIYOR | Flutter responsive medya varyanti entegrasyonu | `packages/contracts` fixture testleri + mobil keşif, seri ve okuyucu ekranları; ön koşul: responsive medya contract PR'ı `main` üzerinde ve mobil branch güncel | Dart codegen/parser opsiyonel `coverImageVariants` ve panel `image.variants` alanlarını okumalı; cihaz uygun hazır genişliği seçmeli, liste boş/yoksa kaynak URL'ye düşmeli. Storage key, Queue/Studio alanı görünmemeli; 480/768/1200 seçenekleri ekran/DPR ihtiyacını aşmadan seçilmeli ve eksik varyant okumayı bozmamalı. |
| QA-MOB-02 | BEKLIYOR | Flutter editorial keşif ve katalog ayrımı | `GET /api/discovery` + mobil `/`, `/catalog`, `/new-series`, `/new-episodes`; ön koşul: discovery contract main'de ve mobil branch güncel | Ana ekranda açılır türler, haftanın hikâyesi, varsa okumaya devam, Yeni Seriler ve Yeni Eklenen Bölümler bu sırada görünmeli. Tür seçimi katalog filtresini seçili açmalı; iki Tümünü Gör aksiyonu doğru listeye gitmeli. Yeni seri 30 gün hesabı ve bölüm sırası cihazda tahmin edilmemeli, API sırası korunmalı. Yerel 100 seri API'den gelmeli; mobil fixture/raster kopyası olmamalı. Telefon/tablet/büyük yazıda 44 px, safe area, geri hareketi, semantics, loading/empty/error/retry ve overflow kontrol edilmeli. |
| QA-MOB-03 | BEKLIYOR | Flutter okuyucu geri navigasyonu (pop/pushReplacement) ve anasayfa kısayolu | Mobil `/series/:slug`, `/series/:slug/read/:episodeSlug`, `/catalog`, `/new-series`, `/new-episodes`; ön koşul: mobil branch güncel, `flutter run` ile gerçek cihaz/simulator | Kök neden: okuyucudaki "seriye dön" ve önceki/sonraki bölüm aksiyonları `context.go(...)` kullanıyordu, bu da push yığınını yeniden kuruyor ve kullanıcının geldiği ekranlara (seri, keşif, katalog) dönüşünü kırıyordu. Düzeltme: "seriye dön" artık yığında önceki sayfa varsa gerçek `pop()` yapar (yoksa, örn. deep-link ile doğrudan girişte, güvenli `go()` düşüşü korunur); bölüm N->N+1/N-1 geçişleri `pushReplacement()` kullanır (yığına yeni sayfa eklemez, altındaki geçmişi bozmaz). Test akışı: Keşif -> bir seriye dokun -> bir bölüme dokun -> okuyucuda "seriye dön"e dokun (seri ekranına, AYNI scroll konumuyla dönmeli) -> sistem geri tuşuna bas (keşfe dönmeli). Tekrar seriye gir -> okuyucuya gir -> "sonraki bölüm"e dokun -> sistem geri tuşuna bas (bölüm N'e değil, doğrudan altındaki ekrana dönmeli). Katalog, Yeni Seriler, Yeni Eklenen Bölümler ve okuyucunun (yükleniyor/hata/başarı) AppBar'ındaki yeni ev ikonu her zaman `/`'e gitmeli, en az 44x44 ve tooltip ile erişilebilir olmalı. 2026-07-23 ajan turunda Android emülatörde (Pixel 8 API 34, gerçek dokunuşlarla) tüm bu adımlar doğrulandı; iOS simulator bu oturumun sandbox'ında dokunma otomasyonu çalıştıramadığı için iOS/fiziksel cihazda tekrar denenmesi kullanıcı testinde kaldı. |
| QA-MOB-04 | BEKLIYOR | Android release imza fail-closed davranisi (ADR-051) | `apps/mobile/android/app/build.gradle.kts`; on kosul: gercek bir test keystore'u (production keystore DEGIL) veya `PANELYA_ANDROID_*` ortam degiskenleri elle olusturulur, sonra silinir | `android/key.properties` ve `PANELYA_ANDROID_*` ortam degiskenlerinin HICBIRI yokken `flutter build appbundle --release` ve `flutter build apk --release` komutlarinin, hangi property/env adinin eksik oldugunu soyleyen (deger yazdirmayan) acik bir `GradleException` ile durdugu; ayni sartlarda `flutter build apk --debug`'in basarili kaldigi manuel denenmeli. Sonra gecici bir test keystore'u (`keytool` ile uretilen, gercek yayinla ilgisi olmayan) `key.properties` veya ortam degiskenleriyle saglanip release build'in basariyla imzalandigi ve olusan AAB/APK'nin o test anahtariyla imzali oldugu (`jarsigner -verify` veya benzeri) dogrulanmali; test keystore'u ve `key.properties` tur sonunda silinmeli, hicbir sekilde commit edilmemeli. |
| QA-MOB-05 | BLOKE | Universal Links (iOS) / App Links (Android) canli acilis (ADR-053) | Production domain, Apple Team ID ve Android release SHA-256 parmak izi netlestikten sonra; `UNIVERSAL_LINK_HOSTS` dart-define, `APPLE_TEAM_ID`/`APPLE_BUNDLE_ID`/`ANDROID_PACKAGE_NAME`/`ANDROID_SHA256_FINGERPRINTS` web ortam degiskenleri, Android `PANELYA_ANDROID_APP_LINK_HOST`, iOS `Runner.entitlements`teki gercek `applinks:` girisi + Xcode "Associated Domains" capability onayi gerekir | Production domain uzerinde bir seri/bolum linkine (mesaj/not uygulamasi gibi harici bir yuzeyden) dokununca uygulama dogrudan acilmali (tarayici degil, "hangi uygulamayla ac" secici dialogu YOK); izin verilmeyen/bilinmeyen bir host veya desteklenmeyen path keşfe düşmeli, crash/bos ekran olmamali. `panelya://auth/callback` (ADR-039) bu degisiklikten ETKİLENMEDEN calismaya devam etmeli. iOS: Ayarlar > [Uygulama] > "Open in Safari/Panelya" secenegi dogru gorunmeli; `/.well-known/apple-app-site-association` gercek appID ile sunulmali. Android: `adb shell pm get-app-links com.panelya.panelya_mobile` verified/domain-verified gostermeli; `/.well-known/assetlinks.json` gercek paket adi/parmak iziyle sunulmali. Bu depoda hicbir gercek domain/Team ID/SHA-256 degeri olmadigindan bu madde uc dis bagimlilik netlesene kadar BLOKE kalir; kod/altyapi tarafi (host allowlist fail-closed tasarim, Android/iOS manifest/entitlements iskeleti, web AASA/assetlinks route handler'lari, deploy preflight) kaynak/otomatik test seviyesinde tamamlandi (bkz. `tests/associated-domains.test.mjs`, `tests/associated-domains-preflight.test.mjs`, `apps/mobile/test/app/router/router_test.dart` "Universal Links" grubu). |
| QA-ADS-01 | BEKLIYOR | Google resmi test reklami | Public reklam alanlari + Studio `/ads` | Yalniz resmi Google test birimi gorunmeli; gercek publisher veya tiklama otomasyonu olmamali. |
| QA-ADS-02 | BEKLIYOR | Reklam izni ve ortam siniri | Temiz tarayici profiliyle public `/`, `/privacy`, footer ve Studio `/ads`; on kosul: DevTools Network kaydi acik | Ilk acilista Google GPT/DoubleClick istegi olmamali. `Yalniz gerekli` seciminde alan izin verilmedi durumunda kalmali; footer veya gizlilikten tercihler yeniden acilmali. `Test reklamina izin ver` sonrasinda yalniz resmi ornek birim yuklenmeli. Izin geri cekilince sayfa yenilenmeli ve yeni Google istegi olmamali. 1440/1024/768/390/360 px'te panel tasmamali, klavyeyle ulasilmali ve hedefler en az 44 px olmali. Localhost disi hostta test modu `disabled` kalmali. 2026-07-20 ajan turunda public ilk ziyaret/ret/izin/geri cekme, sifir-bir-sifir GPT script gecisi, footer ve gizlilikten yeniden acma, bes viewport, 44 px ve gorunur klavye focusu dogrulandi; Studio login hostunda ret ve sifir script dogrulandi. Yetkili Studio `/ads` gorunumu ile DevTools Network kaydi kullanici testinde kaldi. |
| QA-STU-06 | GECTI | Outbox saklama ve temizleme | Studio `/outbox` | 2026-08-12 yerel canli turunda bir eski acilmis ve bir aktif siradaki sentetik kayit olusturuldu. Ekran yalniz eski kaydi temizlenebilir saydi; admin islemi 1 eski kaydi sildi, aktif kaydi korudu ve sayisal audit olayi olusturdu. Ardindan genel gecici veri bakimi 3 oturum, 1 hesap anahtari ve 4 suresi dolmus kota kovasini (toplam 8) temizledi; aktif public oturum korunarak ayri idle senaryosunda dogrulandi. Turun sentetik outbox kayitlari daha sonra tamamen temizlendi. |
| QA-STU-07 | TAMAMLANDI | Yayin hazirlik ozeti ve toplu panel islemleri | Studio seri ve bolum editoru; on kosul: en az uc panelli bir taslak bolum, panellerin en az ikisi Studio medyasi | 2026-07-19 gercek Chrome turunda seri ve bolum hazirlik ozetleri, zorunlu yayin onayi, yayinlama ve ilk duruma geri alma dogrulandi. Iki WebP panel Studio'ya yuklendi; 480/768 px boyutlarinda dort responsive varyant tarayicida uretildi. Iki panel topluca yukari ve asagi tasindi, kendi goreli siralari korundu ve baslangic sirasi geri alindi. Toplu kaldirma onaysizken kapali kaldi; acik onayla iki Studio baglantisi kaldirildi, bolumde bir panel birakildi, iki kaynak medya ile dort varyant envanterde korundu ve audit olaylari yazildi. WebP boyut basliginin byte sirasi hatasi bu turda bulunup duzeltildi. |
| QA-RESP-01 | BEKLIYOR | Responsive genel tur | Public ana/seri/okuyucu, auth ve Studio; on kosul: public okuyucu ve ayri Studio admin oturumu | 2026-07-19 gercek tarayici/ajan turunda public ana, katalog, seri, okuyucu, auth, hesap ve kutuphane akislarinda yatay tasma veya 44 px alti hedef bulunmadi; mobilde kaybolan `Kutuphane` ust menu aksiyonu bulundu, duzeltildi ve 390/360 px'te 44x44 hedefle tiklanarak dogrulandi. Yetkili Studio `/`, `/content`, `/media`, `/messages`, `/ads`, `/outbox`, `/moderation`, `/users`, `/audit` ve `/qa` ekranlari 1440/1024/768/390/360 px'te toplam 50 gorunumde tarandi; yatay tasma, 44 px alti gorunur hedef veya console warning/error bulunmadi. Chrome kontrol katmaninda tam Tab/focus sirasi guvenilir bicimde surulemedigi icin klavye turu kullanici testinde kaldi. |
| QA-READ-01 | BEKLIYOR | Uzun bolum performansi ve devam konumu | Public uzun okuyucu route'u; on kosul: en az 15 gorselli bolum ve tarayici ag yavaslatma profili | Ilk panel oncelikli, ekran disi paneller lazy kalmali; ayrilan oran nedeniyle gorsel geldikce sayfa sicrama yapmamali. Orta konumdan seri sayfasina donup mobil `Devam et` ile acinca ayni yuzdeye gelmeli. Yavas agda iskelet, eksik/404 panelde alt metin ve `Tekrar dene` gorunmeli; console hatasi ve yatay tasma olmamali. 2026-07-19 yerel 390 px turunda 18 panelin ilk ikisi yuklu, 16'si ertelenmis basladi; %33 konumu geri yuklendi ve 7 panel ekran disinda lazy kaldi. Gercek ag throttling ve 404 yaniti kullanici testinde tamamlanacak. |
| QA-READ-02 | BEKLIYOR | Seri kapagi ve bolum baslangici ayrimi | Public katalog/seri sayfasi ve ayni serinin okuyucu route'u; Flutter seri/okuyucu ekranlari | Seri kapagi katalog karti ile seri detayinda gorunmeli. Bolume girildiginde otomatik baslik karti veya seri kapagi tekrar etmemeli; okuyucu govdesi dogrudan manifestteki ilk panelle baslamali. Editorial acilis kapagi gerekiyorsa Studio'da gercek ilk panel olarak yuklenmeli. Web ve Flutter ayni ayrimi korumali. 2026-07-28 ajan turunda yerel Lookism kapagi seri detayinda 3:4 poster alaninda, okuyucu ise otomatik giris karti olmadan ilk panelle 1440/1024/768/390/360 px'te ve bos console ile dogrulandi; urun sahibi gorunur akisi ayrica onaylayacak. |

## Mobil hesap yonetimi canli QA adim adim yonergesi (ACCOUNT_MANAGEMENT_ENABLED)

Bu yonerge, `ACCOUNT_MANAGEMENT_ENABLED=true` ile derlenmis Flutter
istemcisinde `Hesabim` yonetim ekranlarinin (ADR-047) canli QA turunu bir
sonraki ajan/kullanicinin sifirdan tekrar kurabilmesi icin adim adim
tanimlar. Hicbir adim gercek parola veya secret degeri istemez/yazdirmaz.

### 0. On kosul: ortam kurulumu

1. Repo kokunde Git disi (`\.gitignore` kapsaminda) `.dev.vars` dosyasini
   olustur; en az su adlari doldur (degerler bu dosyaya, hicbir loga veya
   commit'e YAZILMAZ): `AUTH0_GATEWAY_ENABLED=true`, `AUTH0_ISSUER`,
   `AUTH0_MOBILE_CLIENT_ID`, `AUTH0_AUDIENCE`, `AUTH0_MOBILE_REDIRECT_URIS`
   (icinde `panelya://auth/callback` olmali), `ACCOUNT_RUNTIME_SECRET` (en az
   32 karakter), `AUTH0_MANAGEMENT_CLIENT_ID`, `AUTH0_MANAGEMENT_CLIENT_SECRET`,
   `AUTH0_MANAGEMENT_AUDIENCE` (`https://<tenant>/api/v2/`),
   `AUTH0_DATABASE_CONNECTION`.
2. Dogrula: `PATH=/opt/homebrew/opt/node@22/bin:$PATH npm run
   mobile-account:preflight`. Sifir cikis kodu ve "SONUÇ: Mobil hesap
   yönetimi canlı QA turuna hazır." beklenir; script hicbir secret DEGERINI
   yazdirmaz, yalniz eksik alan adlarini raporlar.
3. `npm run dev` ile web/API sunucusunu baslat.
4. Android emulator/gercek cihazda mobil uygulamayi
   `--dart-define=AUTH_ENABLED=true --dart-define=ACCOUNT_MANAGEMENT_ENABLED=true`
   ile calistir; API base URL'inin adim 3'teki sunucuyu gosterdigini dogrula.

### 1. Giris

Sistem tarayicisinda Auth0 login'i tamamla. Parola formu cikarsa (mevcut
tarayici oturumu yoksa) TUR BURADA DURUR ve "parola gerekiyor, dis kapi"
olarak kaydedilir — parola girilmez, kullaniciya sorulmaz. Yalniz zaten acik
bir tarayici oturumunun gosterdigi "Authorize App" onay ekranina basilabilir.

### 2. Akis sirasi ve beklenen endpoint/status

| # | Akis | Beklenen endpoint | Beklenen status | Kontrol |
| --- | --- | --- | --- | --- |
| 1 | Hesap ozeti | `GET /api/account` | 200 | Profil/e-posta/yetenekler dogru gorunur |
| 2 | Profil guncelleme | `PATCH /api/account/profile` | 200 | Yeni ad ekranda ve `GET /api/account` tekrarinda kalici |
| 3 | Aktif oturumlar | `GET /api/account/sessions` | 200 (ACCOUNT_RUNTIME_SECRET kuruluysa), eksikse 503 `service_unavailable` | Mevcut cihaz `current:true`; web/native kayitlar birlesik |
| 4 | Tek oturum kapatma | `DELETE /api/account/sessions/:id` | 200/204 | Hedef DISI bir eski oturumla dene; liste yenilenince satir kaybolur |
| 5 | Diger tum oturumlari kapatma | `POST /api/account/sessions/revoke` (`scope=others`) | 200 beklenir; bilinen sinir geregi 503 donebilir (bkz. `docs/mobile-web-handoff-findings.md` #2) | 503 donerse istemci sunucu mesajini oldugu gibi gostermeli, sahte basari YOK |
| 6 | Sifre yenileme e-postasi | `POST /api/account/password-reset` | 202 | Yalniz Auth0 database hesabinda gorunur; sosyal hesapta aksiyon hic gorunmemeli (`provider_managed`) |
| 7 | Engellenen hesaplar | `GET /api/account/blocks` | 200 | Bos liste kabul edilir |
| 8 | Yeniden dogrulama IPTAL yolu | `POST /api/account/reauthentication/start` sonrasi Auth0 ekraninda geri/iptal | `complete` hic cagrilmaz | Istemci hatasiz iptal gosterir, mutation tetiklenmez |
| 9 | Yeniden dogrulama BASARI yolu | `POST /api/account/reauthentication/start` -> Auth0 `max_age=0` tamamlanir -> `POST /api/account/reauthentication/complete` | 200 | Donen token ekranda/logda gorunmez, en cok 10 dakika ve tek kullanimlik |
| 10 | Hesap silme | `POST /api/account/deletion` | 202 (pending) veya 200 (completed) | YALNIZ disposable/test Auth0 hesabiyla; gercek kisisel hesapla ASLA calistirilmaz. D1'de kullanici `deleted`, bagli provider kimligi ve oturum sayisi sifir olmali |

### 3. 401 + refresh kaniti

Access token suresi dolduğunda (15 dakika) sunucu logunda (ANSI escape
oldugu icin MUTLAKA `grep -a` ile) ayni istek zinciri icin `401` -> `POST
/api/auth/mobile/token` -> `200` sirasinin goruldugunu dogrula. Sayimlari
"oncesi/sonrasi farki" olarak yap, mutlak sayi varsayma. Istemci ikinci
401'de kullaniciyi yeniden girise yonlendirmeli.

### 4. Temizlik

Tur bitince: `.dev.vars` dosyasini SEN olusturduysan sil (onceki bir turdan
kalmissa SILME). Sen baslattiysan emulator/simulator/dev sunucu/logcat
yakalamayi kapat. Disposable hesap silindiyse ekstra temizlik gerekmez;
silinemediyse Auth0 dashboard'undan manuel temizle. Gercek kisisel hesap
ASLA silinmez.

## iOS push canlı QA adım adım yönergesi

Bu yönerge, iOS push bildirimlerinin (yeni bölüm duyuruları,
`panelya-new-episodes` FCM konusu) bir sonraki ajan/kullanıcı tarafından
GERÇEK bir iPhone erişilebilir olduğunda baştan sona canlı doğrulanabilmesi
içindir. APNs Simulator'da HİÇ çalışmaz (bkz.
`docs/mobile-web-handoff-findings.md` #5); bu yüzden bu bölümdeki hiçbir adım
Simulator'da "geçti" sayılamaz — Simulator sonucu fiziksel APNs başarısı
olarak RAPORLANMAZ.

### 0. Ön koşullar (hepsi eksiksiz olmalı)

1. **Apple Developer Program üyeliği** (ücretli, aktif) — proje takımı için.
2. Xcode'da `Runner` hedefi → **Signing & Capabilities** → **Push
   Notifications** capability eklenmiş olmalı (bu, `Runner.entitlements`
   dosyasını ve `project.pbxproj`de `CODE_SIGN_ENTITLEMENTS` build ayarını
   OTOMATİK üretir — depo bunu elle içermez).
3. Bu capability ile eşleşen, Push Notifications destekleyen GEÇERLİ bir
   provisioning profile (Development veya Distribution, projenin
   `DEVELOPMENT_TEAM`'iyle eşleşen).
4. **APNs Auth Key (.p8) + Key ID + Team ID** Firebase Console → proje →
   Project settings → **Cloud Messaging** → **Apple app configuration**
   altına yüklenmiş olmalı. Bu olmadan Firebase, APNs'e teslim edemez (FCM
   konuya abone olsa bile bildirim cihaza ULAŞMAZ).
5. `apps/mobile/ios/Runner/GoogleService-Info.plist` yerinde (bkz.
   `docs/mobile-firebase-config.md`).
6. Fiziksel bir iPhone, kilidi AÇIK, kabloyla (veya Developer Mode açık
   kablosuz) bağlı. Doğrula:
   `xcrun xctrace list devices` çıktısında cihaz "Devices Offline" DEĞİL,
   üst "Devices" bölümünde görünmeli; `cd apps/mobile && flutter devices`
   cihazı gerçek bir satır olarak listelemeli ("Ensure the device is
   unlocked and attached with a cable" hatası ERİŞİLEMEZ demektir, bu turu
   BAŞLATMA).
7. Statik ön kontrol: `PATH=/opt/homebrew/opt/node@22/bin:$PATH npm run
   ios-push:preflight`. Sıfır çıkış kodu beklenir; script yalnız depodaki
   dosyaların VAR/YOK durumunu raporlar (adım 1-4'ü DOĞRULAYAMAZ — bunlar
   Apple/Firebase Console'da elle kontrol edilmeli), hiçbir secret/API
   anahtarı yazdırmaz.

### 1. Kurulum ve izin

1. `cd apps/mobile && flutter run --release -d <cihaz-id>` (push kaydı
   genelde debug modda da çalışır ama gerçek APNs environment'ı release'e
   daha yakındır; ikisi de denenebilir, hangisiyle test edildiği kayda
   geçirilir).
2. İlk açılışta sistem bildirim izni diyaloğu çıkmalı ("Panelya İldirim
   Göndermek İstiyor" — Türkçe sistem metni cihaz diline göre değişir).
   İzin VER.
3. **Beklenen:** `bootstrap()` izin verildikten hemen sonra
   `subscribeToNewEpisodes()`'i dener; APNs token henüz gelmemişse
   (`waitForApnsToken`, en fazla 8×250ms) sessizce bekler, token gelince
   abonelik TAMAMLANIR. Bunu doğrulamak için Xcode/Console.app cihaz
   loglarında `apns-token-not-set` hatasının (varsa) ardından başarılı bir
   `subscribeToTopic` çağrısı görülmeli — konsol logu secret İÇERMEZ, yalnız
   hata kodları/mesajları görünür.
4. **Bildirimler ekranından el ile kontrol:** `/notifications` ekranını aç,
   anahtarın AÇIK (izin verildi + tercih açık) göründüğünü doğrula. Anahtarı
   kapatıp tekrar aç — her iki yönde de `PushSubscriptionUnavailableException`
   fırlamadığını (fırlarsa SnackBar'da dürüst mesaj göründüğünü) doğrula.

### 2. Gerçek bildirim teslimatı ve deep-link açılışı — üç uygulama durumu

Her durumda backend'den (veya Firebase Console → Cloud Messaging → "Konuya
gönder" → `panelya-new-episodes`) gerçek bir test mesajı GÖNDER; mesajın
`data.deepLink` alanı `panelya://series/<slug>/read/<episodeSlug>` biçiminde
GERÇEK bir seri/bölüme işaret etmeli (bkz.
`lib/features/push/domain/push_notification_repository.dart` →
`deepLinkDataKey`).

| # | Uygulama durumu | Adım | Beklenen sonuç |
| --- | --- | --- | --- |
| 1 | **Ön planda** | Uygulama açıkken bildirim gönder | v1 kapsamı ön plan bildirimlerini sistem bandında GÖSTERMEZ (bkz. `push_notification_repository.dart` doc yorumu — `flutter_local_notifications` gerektirir, ayrı iş); bu davranış BEKLENEN'dir, hata değildir. Uygulamanın çökmediğini/donmadığını doğrula. |
| 2 | **Arka planda** (Home tuşuna basılmış, uygulama süreci hâlâ canlı) | Bildirim gönder, sistem bildirim bandına dokun | Uygulama ön plana gelir, `FirebaseMessaging.onMessageOpenedApp` üzerinden `notificationTapStream` deep-link'i çözer, go_router doğru seri/bölüm okuyucusuna GİDER (yanlış bölüm değil, TAM eşleşen slug). |
| 3 | **Kapalı** (uygulama tamamen sonlandırılmış — task switcher'dan kaydırılmış) | Bildirim gönder, sistem bildirimine dokun | Soğuk başlangıç: `getInitialMessage()` bekleyen bildirimi döner, `notificationTapStream` bunu İLK ÖNCE yayınlar (KAYBOLMAZ), uygulama açılışında doğrudan ilgili okuyucuya gider. |

### 3. Temizlik

Test amaçlı gönderilen bildirimlerin gerçek kullanıcı segmentine gitmediğini
doğrula (yalnız test cihazı/geliştirici Firebase projesi). Cihazda bildirim
izni testin sonunda isteğe bağlı geri alınabilir; bu depoya/commit'e hiçbir
cihaz token'ı veya Firebase kimlik bilgisi yazılmaz.

## 2026-07-19 gercek tarayici ajan turu

- Public: arama, tur filtresi, siralama, seri karti, bolume giris, tema, otomatik kaydirma ve devam konumu gorunur kontrollerle denendi.
- Hesap: kayit hata durumu ve basarili kayit, yanlis/dogru parola ile giris, cikis, profil adi kaydetme/geri alma, e-posta dogrulama istegi ve oturum listesi denendi.
- Kutuphane: ekleme, favori, takip, yeni bolum bildirimi, okuma durumu ve kaldigin yer akislari denendi.
- Formlar: iletisim ve sentetik telif bildirimi gonderildi; gizli telif durum sayfasi noindex/no-store davranisiyla acildi.
- Responsive: public ana, seri, hesap, kutuphane ve uzun okuyucu 1440/1024/768/390/360 px'te tarandi; mobil kutuphane navigasyon regresyonu bu turda bulunup duzeltildi.
- Reklam: yalniz Google'in resmi test reklami yuklendi; reklama tiklanmadi.
- Studio: seri ve bolum hazirlik ozeti, zorunlu yayin onayi, yayinlama/geri alma, guvenli taslak onizleme ve iptal, telif/iletisim durumu, rol degisikligi, davet yenileme/iptal, moderasyon ve audit gorunur kontrollerle denendi; D1 son durumlari ilk guvenli hallerine dondu.
- Studio responsive: 10 route bes viewportta toplam 50 gorunumle tarandi; yatay tasma, 44 px alti hedef veya console warning/error bulunmadi.
- Medya ve toplu panel: iki WebP kaynak yuklendi, dort responsive varyant uretildi; toplu yukari/asagi tasima ve acik onayli toplu baglanti kaldirma calisti. Kaynaklar/varyantlar R2 envanterinde korundu ve bolumde en az bir panel kaldi.

## 2026-08-12 web release-readiness turu

- Public baglanti tarayicisi ana sayfadan baslayarak 240 ayni-origin HTML/yonlendirme URL'sini denedi: 238 adet `200`, 2 adet beklenen `307`, `4xx/5xx` veya fetch hatasi yok. Kuyruk siniri nedeniyle kesfedilen ek 156 URL bu turda tekrar taranmadi; kritik route matrisi tarayicida ayrica acildi.
- Public `/`, `/catalog`, `/new-series`, `/new-episodes`, tum kurumsal/yasal sayfalar, Lookism uzun seri ve okuyucu rotasi tek `h1`, yatay tasmasiz gorunum, kirik gorsel olmadan acildi. Telif formundaki 20 px checkbox'larin etiket tiklama yuzeyi 718x44 px oldugu icin 44 px hedef sinirini karsiladi. Console warning/error yoktu.
- Yetkili Studio `/`, `/content`, `/messages`, `/ads`, `/outbox`, `/moderation`, `/users`, `/audit`, `/qa` ve `/media` rotalari yatay tasma, kirik gorsel, 44 px alti gorunur form kontrolu veya console warning/error olmadan acildi.
- Lookism uzun okuyucusu 63 panel ve 126 bin px uzeri dokuman yuksekligiyle acildi; ayrilmis panel alanlari ve lazy gorsel davranisi korundu, kirik gorsel ve console warning/error gorulmedi. Tarayici kontrol katmani `localStorage` ve ag throttling profilini acmadigi icin gercek yavas ag, zorlanmis 404 paneli ve cihaz-yerel ilerleme anahtarinin ham degeri bu turda yeniden olculemedi; mevcut otomatik reader sozlesmesi ve 2026-07-19 bes viewport kaniti gecerlidir.
- Yerel QA turunda 3 sentetik kullanici, 2 sentetik yonetici daveti, 9 sentetik outbox kaydi ve bu hesaplara ait 16 audit olayi yalniz acik e-posta allowlist'iyle silindi; ayni e-postalar icin kalan kullanici/davet/outbox sayisi sifirdir. Ayrica policy-expired 1 outbox ve 8 teknik gecici kayit Studio bakim akislariyla silinmisti; bunlarin geri yuklenmesi beklenmez.

## Tam feature matrisi

### Public okuma

- [ ] `QA-PUB-01` Ana sayfa arama ve tur filtresi dogru kartlari getiriyor.
- [ ] `QA-PUB-02` Seri sayfasi basla/devam et, bolum listesi ve topluluk alanini bagliyor.
- [ ] `QA-PUB-03` Okuyucu onceki/sonraki, ilerleme, tema ve dikey panel akisinda calisiyor.
- [ ] `QA-PUB-04` Bilinmeyen seri/bolum 404; hakkimizda, iletisim ve yasal footer linkleri calisiyor.
- [ ] `QA-PUB-05` Kutuphane, favori ve hesaplar arasi okuma ilerlemesi korunuyor.
- [ ] `QA-PUB-06` Public canonical, robots, sitemap ve ComicSeries JSON-LD ayni production origin'ini kullaniyor; taslak, Studio, API, hesap ve okuyucu URL'leri sitemap'e sizmiyor.
- [ ] `QA-PUB-07` Seri sayfasinda kutuphane/favori/takip aktif durumu hesaba gore server-render ediliyor; yeni bolum tercihi `/library` uzerinden de yonetiliyor ve ilk yayin bildirimi idempotent kaliyor.
- [ ] `QA-PUB-08` Katalog kesfinde normalize arama, tur/durum filtresi, guncelleme/puan/ad siralamasi, 8/16/32 sayfa boyutu ve numarali sayfalama ayni D1 yayin kumesinde kararli kaliyor.
- [ ] `QA-PUB-09` Uzun okuyucuda panel oranlari CLS'yi onluyor; lazy yukleme, eksik gorsel geri donusu ve cihaz devam konumu yavas agda calisiyor.
- [ ] `QA-PUB-10` Seri kapagi katalog/seri detayinda kalirken okuyucu govdesi otomatik giris kapagi olmadan ilk EpisodeAsset ile basliyor.

### Hesap ve guvenlik

- [ ] `QA-ACC-01` Profil adi kaydi, salt okunur e-posta/dogrulama durumu ve provider-yonetimli sifre aciklamasi dogru gorunuyor; e-posta degistirme aksiyonu yok.
- [ ] `QA-ACC-02` Sifre degisikligi ve hesap silme dogru parola ister; oturum/veri etkileri beklenen gibi.
- [ ] `QA-ACC-03` Aktif oturum listesi, tek oturum ve diger tum oturumlari kapatma calisiyor.
- [ ] `QA-ACC-04` Hassas auth uclarinda rate-limit mesaji gorunuyor ve hesap varligini sizdirmiyor.
- [ ] `QA-ACC-05` Eszamanli istekler atomik D1 kotasini asamiyor; Cloudflare edge reddi D1 mutation'ina ulasmadan istegi durduruyor.

### Topluluk

- [ ] `QA-COMM-01` Degerlendirme, spoiler, rapor ve yorum moderasyonu iki dogrulanmis hesapla calisiyor.
- [ ] `QA-COMM-02` Yanit/begeni/engelleme/engel kaldirma ve Studio yanit moderasyonu iki dogrulanmis hesapla calisiyor; engel global ban etkisi yaratmiyor.

### Studio operasyonu

- [ ] `QA-STU-01` Public oturum Studio'ya otomatik gecmiyor; Studio host-only oturum istiyor.
- [ ] `QA-STU-02` Icerik CRUD, panel siralama/kaldirma ve kapak geri yukleme audit kaydi olusturuyor.
- [ ] `QA-STU-03` Iletisim kutusunda mesaj durumu degisiyor; kullanici girdisi guvenli gosteriliyor.
- [ ] `QA-STU-04` Audit filtreleri ve sayfalama calisiyor; token/parola/serbest hassas metadata gorunmuyor.
- [ ] `QA-STU-05` Outbox dogrulama, sifirlama, guvenlik bildirimi ve yonetici davetini dogru etiketliyor.
- [ ] `QA-STU-06` Outbox saklama ozeti dogru sayilari gosteriyor; yalniz politika suresi dolan sentetik kayitlar temizleniyor ve audit olayi olusuyor.
- [ ] `QA-STU-07` Responsive kuyruk modu Studio'da dogru etiketleniyor; teslim hatasi hassas ayrinti sizdirmiyor ve yeniden gonderme yalniz gercek bekleyen production isleri varken gorunuyor.
- [ ] `QA-STU-08` Platform readiness ucu public hostta 404, oturumsuz Studio isteginde 401, eksik zorunlu binding'de 503 ve otomatik kontroller hazirken 200 donuyor; cevap secret veya hesap kaynak kimligi icermiyor.
- [ ] `QA-STU-09` Studio `/qa`, D1/R2 kurtarma tatbikatini `QA-OPS-02` olarak kalici hatirlatir; runbook disinda destructive restore aksiyonu sunmaz.
- [ ] `QA-STU-10` Telif bildirimi genel mesajdan ayri listelenir; durum/public yanit guncellemesi audit olayi uretir ve serbest basvuru metni audit metadata'sina sizmaz.

## Test kaydi formati

Bir madde tamamlandiginda satir veya checkbox yanina su formati ekle:

`GECTI - YYYY-AA-GG - ortam/viewport - kisa sonuc notu`

Bir hata bulunursa ilgili ID'yi issue/branch/commit mesajinda kullan. Duzeltme merge edildiginde madde tekrar `BEKLIYOR` durumuna alinir; boylece regresyon testi unutulmaz.
