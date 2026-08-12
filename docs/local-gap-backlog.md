# Panelya lokal eksik listesi

## P0 - Siradaki ana teslimat

0. Tamamlandi: Studio public siteden ayri hostta calisir (`studio.localhost`; production hedefi `studio.<ana-domain>`), host-only yonetici oturumu kullanir.
1. Tamamlandi: Studio seri/bolum CRUD, taslak-yayin-arsiv durumu, one cikarma ve mutation audit kayitlari.
2. Tamamlandi: public katalog D1 tablolarindan okunur; typed seed baslatma/geri dusus olarak kalir ve API sozlesmesi korunur.
3. Tamamlandi: yerel R2 binding'i ile kapak/panel yukleme, dosya imzasi, MIME, byte ve piksel kontrolu, D1 metadata ve yayinla sinirli public servis.
4. Tamamlandi: panel siralama, Studio'dan yuklenen panel baglantisini R2 kaynagini silmeden kaldirma ve kapak gecmisinden geri yukleme.
5. Tamamlandi: yuklemede 480/768/1200 px WebP islerini D1'e ekleyen, yerelde Studio tarayicisinda isleyen, sonucu R2 varyanti olarak kaydeden ve public/preview `srcset` teslimine baglayan responsive format kuyrugu.
6. Tamamlandi: seri veya tek bolum kapsamli, 30 dakika sureli, iptal edilebilir ve ham anahtari saklanmayan guvenli taslak onizleme baglantisi; taslak R2 medyasi no-store token endpoint'iyle sunulur.

## P1 - Okuyucu ve topluluk

1. Tamamlandi: seri sayfasinda kutuphane/favori butonlarinin aktif durumunu sunucudan gostermek.
2. Tamamlandi: tek seviyeli yorum yanitlari, idempotent yorum begenileri, iki yonlu gorunurluk/etkilesim engeli, hesap ekranindan engel kaldirma ve Studio yanit moderasyonu.
3. Tamamlandi: kutuphaneden bagimsiz seri takibi, yeni bolum bildirim tercihi, ilk yayin gecisinde dogrulanmis takipcilere idempotent yerel outbox fan-out'u. Kalan dis is: canli e-posta/push adapter'i.
4. Tamamlandi: normalize D1 katalog aramasi, tur/durum filtresi, guncelleme/puan/ad siralamasi ve kararli keyset cursor pagination. Mobil API arama sozlesmesi gerekirse ortak contracts PR'i olarak ayrica ele alinacak.

## P1 - Hesap ve guvenlik

1. Tamamlandi: Studio kullanici envanteri, guvenli admin/okuyucu rol degisikligi, kendi rolunu ve son admini koruma, rol degisikliginde oturum kapatma.
2. Tamamlandi: 24 saatlik tek kullanimlik admin daveti, yenileme/iptal/kabul akisi; production public kaydinda otomatik admin yetkisinin kaldirilmasi ve sifir admin kosullu tek seferlik Studio bootstrap.
3. Tamamlandi: bildirim adapter fabrikasi, tanimsiz modda fail-closed davranis ve outbox ham baglanti/guvenlik verisi icin 24 saat/48 saat/30 gunluk saklama-purge politikasi. Kesin teknik TTL'i olan oturum/token/preview/kota/outbox kayitlari gunluk Worker Cron'u ve Studio admin yedek tetikleyicisiyle fiziksel temizlenir. Production kimlik saglayicisi Auth0 ve mobil PKCE oturumu ADR-039 ile secildi; mobil runtime/canli Android turu ile web BFF callback, host-only cookie, exact logout ve acik hesap baglama kaynak siniri tamamlandi. Confidential web + Management M2M kurulumunun secretsiz on kontrol ve canli QA sirasi `docs/auth0-live-provisioning.md` runbook'unda hazirdir. D1'deki 27 tablo, R2, Auth0, Workers Logs, FCM, cihaz-yerel veri ve mevcut silme/saklama davranisi `docs/privacy-data-inventory.md` icinde teknik envantere baglandi. Kalan dis is: canli e-posta saglayicisi, hukuk karari gerektiren kesin saklama/purge matrisi ve public KVKK/GDPR metinlerinin hukuk onayi.
4. Tamamlandi: Auth0 bagli web `Hesabim` arayuzu ortak JSON hesap yuzeyine
   baglandi. Profil, salt okunur e-posta/dogrulama durumu, sifre yenileme, web/native
   oturumlar, engeller ve yapilandirilmis silme etkileri ekranda gercek
   endpointleri kullanir. E-posta degistirme gorunur kapsamdan kaldirilmistir;
   capability `unavailable`, ilgili endpointler fail-closed kalir. Hesap silme
   PKCE S256 taze dogrulama callback'iyle tamamlanir.
5. Tamamlandi: mevcut uzun pencere kotalarini atomik D1 sayaciyla kesinlestirme; production'da Cloudflare Rate Limiting binding'ini lokasyon bazli ani trafik kalkani olarak one ekleyen fail-closed hibrit adapter.
6. Tamamlandi: idle session timeout ve yuksek riskli islemlerde yeniden kimlik dogrulama politikasi. Production Auth0 admin MFA/step-up ayari gercek tenant smoke testinde ayrica dogrulanacak.
7. Contract-first teslim ve web runtime tamamlandi (ADR-047): web ve Flutter icin ortak
   `Hesabim` kapsami profil, salt okunur e-posta, provider-yonetimli sifre, birlesik
   web/native oturumlar, engellenen hesaplar ve Auth0 kimligini de kapsayan
   hesap silmedir. Reauthentication kaniti dahil schema/OpenAPI/fixture
   OpenAPI `1.4.1` teslimindedir. AccountActor, Auth0 Management API adapteri,
   session envanteri, PKCE/JWE yeniden dogrulama ve idempotent silme saga'si
   `main`dedir. Mobil local PBKDF2 form endpoint'lerini kopyalamaz. Mobil HTTP
   repository entegrasyonu `codex/mobile` dalinda tamamlandi: uretilen DTO'lar,
   `HttpAccountRepository`, amaca-bagli reauthentication akisi ve alti ekranin
   gercek uclara baglanmasi dahil. Kalan is canli QA turudur; Android'de alti
   okuma/mutation akisi dogrulandi, iOS turu suruyor. Oturum envanteri ve sifre
   yenileme akislari `ACCOUNT_RUNTIME_SECRET` ve Auth0 Management M2M
   degiskenleri saglanana kadar 503 fail-closed doner; mobilde `scope=others`
   ayrica current-device gateway eslemesi teslimine baglidir.

## P1 - Operasyon ve gelir

0. Tamamlandi: genel iletisimden ayrilan, dosya/kimlik belgesi istemeyen telif bildirimi; 90 gunluk hashli gizli durum baglantisi; Studio durum/public yanit yonetimi ve audit kaydi. Urun karari ADR-055 ile kayda gecti: yeterince belirli/makul bildirimde hedef icerik inceleme boyunca geri alinabilir bicimde arsivlenir, icerik sorumlusuna hak/lisans kanitiyla yanit firsati verilir; bildirim tek basina fiziksel medya silmez. Operator akisi `docs/copyright-takedown-runbook.md` icindedir. Kalan dis is: resmi tebligat, kesin cevap hedefi, karsi bildirim formu ve production saklama/purge suresini hukuk incelemesiyle kesinlestirmek.
1. Tamamlandi: cihaz-yerel reklam tercihi, onaydan once sifir Google istegi, footer/gizlilikten tercih degistirme ve localhosta kilitli test/canli ortam siniri. Kalan dis is: production reklam saglayicisi secilirse sertifikali CMP/provider, bolgesel onay sinyali, hukuki metin ve gercek publisher/slot yapilandirmasini ayri incelemeyle baglamak.
2. Tamamlandi: kimliksiz Core Web Vitals/genel istemci hata allowlist'i, GPC/DNT
   siniri, tokenli rotalari maskeleyen same-origin kalite endpoint'i, calisan
   route/global hata kurtarma ekranlari ve CI build boyut butceleri. Kalan dis
   is: urun analitigi olay sozlugu/dashboard/saklama politikasi, onayli hata
   izleme adapteri ve consent'e bagli reklam gorunurluk olcumu.
3. Tamamlandi: filtrelenebilir, cursor tabanli ve guvenli metadata allowlist'i kullanan Studio audit ekrani.
4. Tamamlandi: D1 Time Travel + uzun sureli SQL export, ayri immutable R2 yedek kovasi, surumlu kurtarma paketi verifier'i ve izole geri yukleme tatbikati runbook'u. Kalan dis is: production yedek kovasi/kimligi, retention lock ve zamanlanmis export-copy workflow'unu provision edip `QA-OPS-02` tatbikatini calistirmak.
5. Tamamlandi: request-host uyumlu canonical URL'ler, public/Studio ayri robots politikasi, yalniz indexlenebilir yayin rotalarini iceren D1 tabanli sitemap ve guvenli ComicSeries/ComicIssue JSON-LD. Kalan dis is: production domainiyle `QA-SEO-01` arama motoru smoke ve Search Console kaydi.
6. Tamamlandi: D1/R2/Images/Queue/rate-limit binding ve runtime modlarini secret sizdirmadan denetleyen Studio platform readiness kapisi. Kalan dis is: gercek Queue consumer/DLQ ve edge namespace provision/smoke testi.

## P2

1. Tamamlandi: GPT Image ile ozgun `Yarınki Ses` pilotunun 18/18 panel uretimi, QA ve public okuyucu yayini.
2. Web akisi sabitlendikten sonra Flutter mobil uygulamasi (ADR-019).
3. Deep link, cevrimdisi okuma ve push bildirimleri.

## Su anda tamamlanan etkilesim yuzeyi

- Giris/uyelik geri ve kapat kontrolleri.
- Footer'daki tum kurumsal ve yasal rotalar.
- Lokal iletisim formu ve Studio mesaj durumu yonetimi.
- Lokal telif bildirimi, gizli durum takibi ve Studio vaka degerlendirmesi.
- Studio seri/bolum icerik yonetimi, R2 medya yukleme, D1 yayin akisi ve reklam laboratuvari.
- Studio medya ekraninda kalici responsive turetme kuyrugu, hata/yeniden deneme durumu ve varyant envanteri.
- Studio kullanici/rol yonetimi ve guvenli metadata gosteren audit gunlugu.
- Studio yonetici daveti, yerel outbox teslimi ve production ilk-yonetici bootstrap siniri.
- Studio seri/bolum ekranindan guvenli taslak onizleme baglantisi uretme, durumunu gorme ve iptal etme.
- Yerel e-posta outbox adaptoru, e-posta dogrulama ve sifre sifirlama.
- Studio outbox saklama ozeti, suresi dolan kayitlari admin-only temizleme ve vendor-bagimsiz bildirim adapter secimi.
- E-posta degistirme altyapisi gelecekteki ayri urun karari icin korunur; mevcut arayuzde kapali ve fail-closed.
- Aktif oturum listesi, tekil/toplu oturum kapatma ve auth rate limit.
- Puanlama, yorum, spoiler gizleme, raporlama ve Studio moderasyon kuyrugu.
- Tek seviyeli yorum yanitlari, yorum begenileri, kullanici engelleme/engel kaldirma ve Studio yanit moderasyonu.
- Gorunur disabled/placeholder aksiyonlarin kaldirilmasi.
