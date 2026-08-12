# Telif itirazi ve icerik kaldirma runbook'u

Bu belge Panelya'nin telif bildirimi aldiginda izleyecegi operasyon akisini
tanımlar. Hukuki gorus veya resmi tebligat metni degildir. Production'da
kullanilacak resmi iletisim adresi, kesin cevap sureleri ve vaka saklama suresi
urun sahibi ile hukuk danismani tarafindan onaylanmadan bu belge tamamlanmis
sayilmaz.

## Kabul edilen urun karari

- Hak sahibi veya yetkili temsilci, public `/copyright/report` formundan tek bir
  Panelya URL'si icin bildirim acabilir.
- Yeterince belirli ve ilk bakista makul bir bildirim geldiginde hedef icerik
  inceleme boyunca gecici olarak public erisimden kaldirilir. Mevcut Studio
  akisinda bu, ilgili seri veya bolumun `archived` durumuna alinmasiyla yapilir.
- Bildirim tek basina geri donulemez fiziksel medya silme veya kalici ihlal
  karari degildir. R2 kaynagi, vaka ve audit kaydi inceleme bitene kadar korunur.
- Icerigi saglayan/yukleyen taraf bilgilendirilir ve hak veya lisans kanitiyla
  yanit verme firsati alir. Karsi yanit mevcut vaka kaydiyla iliskilendirilir;
  public yorum veya genel iletisim formuna tasinmaz.
- Bildirim dogrulanirsa icerik yayindan kaldirilmis kalir ve gerekirse kaynak
  medya kontrollu bir silme isine alinir. Bildirim gecersiz, geri cekilmis veya
  hak kanitiyla cozulmus ise icerik yeniden yayinlanabilir.
- Ayni icerik/saglayici icin tekrar eden dogrulanmis ihlaller ayri bir tekrar
  ihlal incelemesine girer; hesap veya tum katalog otomatik olarak silinmez.

## Operator akisi

1. Studio `studio.<domain>/messages#copyright-notices` ekraninda bildirimin tek
   Panelya URL'si, eser aciklamasi, hak sahibi/temsilci rolu ve iki beyanini
   kontrol et. Kimlik belgesi veya gereksiz ozel nitelikli veri isteme.
2. Hedef URL belirsiz, erisilemez veya basvuru acikca eksikse durumu
   `Ek bilgi bekleniyor` yap ve public yanita yalniz gerekli eksigi yaz.
3. Bildirim yeterince belirli ve makulse ilgili seri/bolumu Studio `/content`
   uzerinden `archived` yap. Public katalog, seri ve okuyucu URL'sinin artik
   icerigi sunmadigini gizli pencerede dogrula.
4. Vaka durumunu `Inceleniyor` yap; public yanitta gecici erisim kisitini ve
   incelemenin surdugunu belirt. Basvuranin e-postasi, hak aciklamasi veya serbest
   metni audit metadata'sina kopyalama.
5. Kayitli icerik sorumlusu/yukleyen yoneticiye vaka referansi ve hedef URL ile
   haber ver. Hak/lisans kaynagi, tarih ve kapsam isteyen sinirli bir yanit iste.
6. Kanitlari birlikte incele. Suphede icerik kapali kalir; kalici medya silme
   yalniz karar kaydi ve ikinci operator kontrolunden sonra yapilir.
7. Sonucu vaka kaydina yaz:
   - dogrulandi: `Islem tamamlandi`, icerik kapali kalir;
   - kanit yetersiz/yanlis hedef: `Uygun bulunmadi`, icerik yeniden yayinlanabilir;
   - ek kanit bekleniyor: `Ek bilgi bekleniyor`.
8. Yeniden yayinlama veya kalici kaldirma kararinda hem telif vaka audit kaydini
   hem de ayri icerik durum audit kaydini kontrol et.

## Fail-closed ve veri sinirlari

- Ham durum anahtari, parola, oturum, Auth0 kimligi veya serbest basvuru metni
  log/audit metadata'sina yazilmaz.
- Gizli durum baglantisi 90 gun sonra kapanir; bu, vaka kaydinin otomatik
  silindigi anlamina gelmez.
- Vaka sonuclanmadan kaynak R2 nesnesi fiziksel silinmez. Geri alinamayan silme
  icin yedek/lifecycle etkisi ayrica kontrol edilir.
- Genel destek mesaji telif karari sayilmaz; basvuru sahibine kayitli telif formu
  verilir.
- Resmi tebligat kanali, cevap SLA'i, karsi bildirim formu ve vaka saklama/purge
  suresi production oncesi hukuk onayi bekleyen maddelerdir.

## Production oncesi manuel kanit

- Bir sentetik bildirim ac; gizli durum linkini kaydet.
- Hedef taslak/test icerigini gecici arsivle ve public erisimin kapandigini
  dogrula.
- `Inceleniyor`, `Ek bilgi bekleniyor`, `Islem tamamlandi` ve
  `Uygun bulunmadi` durumlarini ayni gizli linkte dene.
- Gecersiz/sona ermis durum linkinin 404, `no-store`, `no-referrer` ve
  `noindex` kaldigini kontrol et.
- Test icerigini ve vaka kaydini guvenli ilk durumuna getir; sentetik kisi
  verisini saklama karari disinda birakma.
