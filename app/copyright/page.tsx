import type { Metadata } from "next";
import { InfoPage } from "../components/InfoPage";

export const metadata: Metadata = { title: "Telif Bildirimi — Panelya", alternates: { canonical: "/copyright" } };
export default function CopyrightPage() {
  return <InfoPage kicker="Hak sahipliği" title="Telif bildirimi" intro="Hak sahibiysen ve Panelya'daki bir içeriğin izinsiz kullanıldığını düşünüyorsan kayıtlı inceleme sürecini başlatabilirsin." actions={[{ href: "/copyright/report", label: "Telif bildirimi gönder", primary: true }, { href: "/publishing-principles", label: "Yayın ilkelerini oku" }]} sections={[
    { title: "Gerekli bilgiler", items: ["Hak sahibinin veya yetkili temsilcinin adı ve e-postası", "Korunan eserin ayırt edici açıklaması", "İncelenecek tekil Panelya URL'si", "Varsa özgün eser veya yetki kaynağı bağlantısı", "Hak sahipliği ve iyi niyet beyanı"] },
    { title: "İnceleme ve geçici kaldırma", paragraphs: ["Her bildirim bir referans koduyla kaydedilir. Gönderimden sonra verilen gizli bağlantı üzerinden bildirimin alındığını, incelendiğini, ek bilgi beklediğini veya sonuçlandığını görebilirsin.", "Hedefi açık ve ilk bakışta makul bir bildirimde ilgili içerik inceleme boyunca geçici olarak erişimden kaldırılabilir. Bu adım fiziksel dosyayı silmez veya tek başına kalıcı ihlal kararı oluşturmaz; içeriği sağlayan tarafa hak veya lisans kanıtıyla yanıt verme fırsatı tanınır.", "Bildirim doğrulanırsa içerik kapalı kalır. Bildirim geçersiz, geri çekilmiş veya hak kanıtıyla çözülmüşse içerik yeniden yayınlanabilir. Başvuru sahibi sonucu aynı gizli durum bağlantısından izler."] },
    { title: "Veri ve kötüye kullanım sınırı", paragraphs: ["Formda dosya yüklemesi ve kimlik belgesi istemiyoruz. İnceleme için gerekli olmayan özel nitelikli kişisel verileri gönderme.", "Yanıltıcı veya başkasını susturmayı amaçlayan bildirimler kabul edilmez. Resmî tebligat kanalı, kesin yanıt süresi, karşı bildirim formu ve hukuki saklama süresi production öncesinde hukuk danışmanıyla kesinleştirilir."] },
  ]} />;
}
