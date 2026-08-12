# Production karar ve kurulum kontrol listesi

Bu liste, kod tarafinda hazirlanan sinirlarla urun sahibinin hesap/domain/hukuk
kararlarini ayirir. Gercek secret, token, hesap kimligi veya parola bu dosyaya
yazilmaz.

## Birlikte karar verilecekler

- [ ] Public production domaini ve Studio alt domaini
- [ ] Ucretsiz/reklamli, abonelikli veya ucretli bolum gelir modeli
- [ ] Reklam kullanilacaksa saglayici, CMP ve gosterim yerlesimleri
- [ ] Canli e-posta saglayicisi
- [ ] Cloudflare plan seviyesi ve zorunlu kaynaklarin nihai isimlendirmesi
- [ ] Icerik lisans/provenance standardi ve seri bazli hak kaniti sahibi
- [ ] Veri sorumlusu, yas politikasi, KVKK/GDPR kapsami ve kesin saklama matrisi

Bu kararlar verilene kadar production reklam, abonelik/odeme, public hukuki
metinler ve gercek domain baglantisi kapali/beklemede kalir. Yerel test akislari
calismaya devam eder.

## Kod tarafinda hazir

- [x] Public ve Studio host ayrimi; host-only oturum ve admin-only mutation
- [x] Auth0 web BFF ve Flutter PKCE/Bearer siniri
- [x] D1/R2, responsive medya, Queue/Images ve edge rate-limit readiness kapisi
- [x] Localhosta kilitli resmi Google test reklam birimi ve consent akisi
- [x] Telif bildirimi, gizli takip linki, Studio vaka ve audit yuzeyi
- [x] Teknik veri envanteri, hesap silme ve gecici veri purge politikasi
- [x] Gizlilik guvenli kalite telemetrisi ve build performans butceleri
- [x] SEO/robots/sitemap/JSON-LD ile Associated Domains fail-closed altyapisi

## Domain ve Cloudflare karari sonrasi

- [ ] Public HTTPS domaini ve `studio.<domain>` DNS/proxy kaydini olustur
- [ ] Runtime origin/callback/logout/associated-domain allowlist'lerini exact
  production adresleriyle doldur
- [ ] D1, R2, ana Queue, DLQ, Images, rate-limit namespace ve Cron Trigger'i
  provision et; `npm run deploy:preflight` ve Studio `/qa` kapisini gec
- [ ] R2 yedek kovasi, retention lock ve zamanlanmis export-copy akisini kur
- [ ] Workers Logs politikasi: invocation logs kapali, tracing kapali, dogal
  3/7 gun saklama, harici export kapali; kayitli sorgular ve dusuk hassasiyetli
  5xx e-posta alarmi icin canli smoke yap
- [ ] Canonical/robots/sitemap ve Android/iOS Universal/App Links'i gercek
  domainle canli dogrula

## Servis kararlari sonrasi

- [ ] Canli e-posta adapterini bagla; webhook/suppression/saklama davranisini
  veri envanterine ekle
- [ ] Reklam secilirse production CMP/provider'i, gercek publisher/slot degerini
  ve bolgesel izin sinyalini yerel test sinirindan ayri bagla
- [ ] Abonelik/ucretli bolum secilirse lisans, fiyat, odeme saglayicisi, iade,
  vergi ve App Store/Play politikalarini ayri ADR/contract ile tasarla
- [ ] Apple Developer Program, APNs ve production Android signing/Play App
  Signing saha testlerini tamamla

## Hukuk ve icerik karari sonrasi

- [ ] `docs/legal-release-readiness.md` tablosundaki tum sahiplik alanlarini doldur
- [ ] Public gizlilik/aydinlatma, kosullar, cerez ve telif metinlerini onaylat
- [ ] Telif icin resmi bildirim kanali, cevap hedefi, karsi bildirim ve saklama
  suresini kesinlestir; `docs/copyright-takedown-runbook.md` canli provasini yap
- [ ] Her production serisi icin hak/lisans/provenance kanitini Studio disinda
  yetkili ve erisim kontrollu kayitta tut; kaniti olmayan seriyi yayinlama
- [ ] Bir KVKK/GDPR ilgili kisi talebi ve bir guvenlik olayi masa basi tatbikati yap

## Son cikis kapisi

- [ ] `npm run lint`, `npm test`, `npm run deploy:preflight` yesil
- [ ] Public ve Studio kritik rotalari 1440/1024/768/390/360 px, klavye, ekran
  okuyucu, yavas ag ve bozuk medya senaryosunda gecti
- [ ] Production smoke kanitlari `docs/manual-qa-checklist.md` icinde tarih/ortamla
  kayitli
- [ ] Reklam, odeme veya gercek kullanici verisi icin placeholder/test degeri yok
