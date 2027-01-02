## Round 1553 — 10 başarısız girişte hesap kilidi

- [x] #4435 10 başarısız parola denemesinde hesap Kilitli olur; Kullanıcılar Durum altında `Başarısız Giriş:{sayı}` yazar. Yönetici kaydı kilidi açar.
- [x] Prod öncesi: Taleplerim/Giden 30 sn yenilemesi sayfalı kalır; kilitli hesabın açık bearer oturumu 401 olur.

## Round 1552 — iç ağ paging, son tarih popup, LDAP günlük yeni kullanıcı

- [x] #4367 İç ağ ve public IP’de gridler `pageSize` ile sayfalanır; `pageSize` yoksa tam dizi kalır.
- [x] #4431 Tek düzenlemeden sonra `(Ad)` tıklanınca Son tarihi düzenleyenler popup’ı açılır.
- [x] #4432 Ldap Günlük Sync planlanan saatte yeni aktif LDAP kullanıcılarını yazılıma ekler.

## Public IP grid paging

- [x] İç ağda tam liste kalır; belediye ağı dışından gelen grid istekleri sunucuda sayfalanır.

## Round 1551 — Son tarihi düzenleyenler popup

- [x] #4431 `(Düzenleyenler)` satırında düzenleme zamanının sağına yeşil ok + yeni son tarih; tarih puntosu `0.8rem`.

## Lumespec Mobil demo

- [x] Cihazdaki teslim kaydıyla güncel durumu, hedef müdürlüğü ve tamamlanmış talebin sonuç notunu göster.
- [x] Yönlendirilen mobil kaydı aynı VT numarasıyla müdür onayı ve personel atama akışına bağla.
- [x] Mobil Uygulama kanalından gelen örnek bildirimin başlığını, açıklamasını ve olay adresini operatör formunda ayrı göster.

## Sekme rozeti — menüde yoksa (N) yok

- [x] Operatör sekme sayısı sol menü WhatsApp yanıt rozetiyle aynı; rozet 0 ise başlıkta `(N)` yok.

## VT sayacı — başvuru bilgilendirme numarasını görmüyor

- [x] `basvuruYap` VT numarasını sosyal + başvuru + bilgilendirme max+1 verir (VT-2026-1506 / 1458 çakışması).

## Round 1550 — pie popup satır sayısı = dilim

- [x] Birim pie drilldown birimi SQL’de süzer; tavan 4000 (önce 200/600 kesip birim bakıyordu).

## Round 1549 — e-Devlet pie grid + bilgilendirilme mükerrer

- [x] #4396 Vatandaş pie popup gridleri `SourceType=EDevlet` işlerini gösterir.
- [x] #4426 Cevap Onayı detayında Bilgi İstenen Mahalleler / Alınacak Aksiyon bir kez.

## Round 1548 — e-Devlet adres title case, harita pin

- [x] Talep/Öneri Adres Bilgileri: kelime başı büyük; Konum Linki yok (Cevap Onayı `incoming` context).
- [x] Vatandaş Talep Haritası e-Devlet işlerini pinler.

## Round 1547 — e-Devlet SMS talebinizin, Vatandaş Adres Bilgisi

- [x] Talep/Öneri SMS: `e-Devlet talebinizin`.
- [x] Vatandaş Adres Bilgisi / Adresi Gör yalnız İletişim Adresi (`BasvuranAcikAdres`).

## Round 1546 — e-Devlet Adres Tarifi 5/A

- [x] Ham `IcKapiNo` (`5/A`) Adres Tarifi'nde kaybolmasın; dönüşüm `Hane No:` öneki yazar.

## Round 1545 — e-Devlet SOAP saati +3

- [x] SOAP `FormatSoap` Türkiye duvar saatini `Z` ile gönderir; `+03:00` e-Devlet'te 3 saat eksik görünüyordu.

## Round 1544 — e-Devlet adres, SMS, cevap onayı

- [x] Adres Tarifi iletişim adresi değil; yalnız hane no. Konum Linki tüm e-Devlet detay popup'larında gizli.
- [x] SMS yalnız TR numaralarına. Talep metni `e-Devlet talebiniz`; Bilgilendirilme `e-Devlet`.
- [x] Cevabı Gönder: `CitizenTerminalEdevletReplySent` SMS'ten bağımsız yazılır (VT-2026-1441 ISLEMDE kök nedeni).

## Round 1543 — prod öncesi review düzeltmeleri

- [x] WhatsApp medya sınırı sorgusu UTC (Npgsql `+03:00` offset istisnası, medyalı webhook 500).
- [x] Reddedilen medya `LastMessageAt`'i geriye çekmez.
- [x] Tamamlanan/işlemde/işleme alınan mahalle grafikleri `MergeNeighborhoodCounts` (duplicate key 500).

## Round 1542 — Engellenenler başlık yazısı

- [x] Engellenenler grid başlık yazısı `0.86rem` → `0.8rem`.

## Round 1541 — popup sebep etiketi, Engellenenler genişliği

- [x] Yönlendiren popup'ında `Yönlendirme Sebebi:` (yeni anahtar `jobs.forward.popupReasonLabel`; eski anahtar locale'de `Talep Yönlenme Sebebi`).
- [x] Engellenenler penceresi `64rem`; `data-table` min `58rem` olduğundan İşlem kolonu tam görünür.

## Round 1540 — iade edilen yönlendirilmiş talep

- [x] İade Edilen Talepler gridinde yönlendirilmiş talepte tıklanabilir `(Yönlendirilen Talep)` rozeti (`hasInterDepartmentForward`).
- [x] Detayda Yönlendirme Sebebi iade sonrası da görünür: `JobDetailResponse.ForwardReason` son yönlendirme denetim kaydından.

## Round 1539 — Engellenenler başlık rengi, yönlendirme sebebi turuncu

- [x] Engellenenler grid başlığı Vatandaş Talepleri renginde, yazı ve yükseklik biraz küçük; kullanıcı/personel ortalı.
- [x] Yönlendiren popup'ı: `Yönlendirme Sebebi:` ve turuncu sebep.

## Round 1538 — logo kaldırıldı, yönlendiren saat alt satırda, Engellenenler grid

- [x] T- numaralarındaki kurum logosu tamamen kaldırıldı (kart sahibi vazgeçti).
- [x] Yönlendiren popup ve detayda tarih/saat kullanıcı adının alt satırında; detay etiketi `Birimler Arası` / `Talebi Yönlendiren` iki satır.
- [x] Engellenenler zebra grid: Sıra, sıralama + sütun filtresi, İşlem başlığı.
- [x] Engeli Kaldır onay popup'ı: başlık çizgisi, açıklama, Vazgeç + yeşil Onayla (liste ve detay menüsü).
- [x] `Engellenmiş` etiketi kırmızı zemin beyaz yazı.

## Round 1537 — mühür kırpma, yönlendiren satırları, engel listesi

- [x] T- logosu popup logosundan, kanal ikonu boyunda; yatay logoda yalnız mühür görünür.
- [x] Yönlendirilen Talep popup'ı: solda birim/kişi/`tarih • saat`, sağda `Yönlendirme sebebi:`.
- [x] Detay Talep Bilgileri: Talep Yapılan Birim altında turuncu Birimler Arası Talebi Yönlendiren ve Yönlendirme Sebebi.
- [x] e-Devlet Tümü'de Onayla yok.
- [x] Engelleme Sebebi `(Max 100 karakter)` ibaresi.
- [x] Engellenenler: arama biraz yüksek, 5 kayıtta scroll, altta sayfalama (varsayılan 5).
- [x] WhatsApp listesinde engelli başlığın sağında kırmızı çerçeveli `Engellenmiş`.

## Round 1536 — logo boyu, e-Devlet dilimi, durum pill, engel sebebi

- [x] Kurum içi T- logosu `0.8rem` yeşil nokta değil, yaklaşık `1.2rem` mühür.
- [x] e-Devlet pie dilimi `sourceType.EDevlet` kanal çözümünden önce listelenir.
- [x] Birime Gelen'e giden rolde e-Devlet dilimi yalnız e-Devlet taleplerini açar.
- [x] Mahalle grafiklerinde büyük/küçük harf aynı anahtar 500 vermez.
- [x] e-Devlet Tümü Durum kolonu Vatandaş Talepleri pill, tarih ve `(Geciken)` düzenidir.
- [x] Engelleme Sebebi zorunlu, en fazla 100 karakter, kırmızı yıldız.
- [x] Engel toast'ları `Numara engellendi.` ve `Numara engeli kaldırıldı.`.
- [x] Engellenenler biraz daha dar; adsız satırda telefon; personel solda kullanıcı ikonu.

## Round 1535 — yönlendirme, logo, e-Devlet durum, medya sınırı, engel sebebi

- [x] Vatandaş talebi detayında Birimler Arası Talebi Yönlendiren; grid rozeti aynı bilgiyi açar.
- [x] Kurum içi T- numaralarının solunda kurum logosu.
- [x] e-Devlet ilgili görev detayında Açıklama yok.
- [x] e-Devlet Tümü gridinde Son Tarih'ten sonra Durum.
- [x] Vatandaş Talep Kanalları e-Devlet dilimi talepleri listeler; Talep Etiketi kolonu yok.
- [x] Aynı Türkiye dakikasında 10'dan sonraki WhatsApp medyası iletilmez.
- [x] Engelleme Sebebi kaydedilir; Engellenenler listesinde görünür.

## Round 1534 — e-Devlet mahalle, telefon, SMS ve saat

- [x] Bilgilendirme görev ve gelen detayında Adres Bilgileri yok.
- [x] İptal olmayan bilgilendirmede Bilgi İstenen Mahalleler, Alınacak Aksiyon'ın üstünde.
- [x] Talep/öneri detayında dolu Ev Telefonu, İş Telefonu ve Faks görünür.
- [x] Son durum SMS'i yalnız Cevabı Gönder'de gider.
- [x] e-Devlet TAMAMLANDI / IPTAL, Cevabı Gönder kaydına kadar ISLEMDE kalır.
- [x] SOAP tarihleri Türkiye saatiyle (`+03:00`) gider.

## Round 1533 — ad kutusu punto, e-Devlet başlık harfi

- [x] Vatandaş Bilgi Listesi düzenlemede ad kutusu `0.9rem`.
- [x] e-Devlet Cevap Onayı detay başlığı büyük harfe çevrilmez.

## Round 1532 — onay bekleyen görev eki

- [x] Sms Onayı ve e-Devlet Cevap Onayı Onay Bekleyen detayında Görev Ekleri ve Ekle yoktur.

## Round 1531 — ad, rozet, başlık, giden not

- [x] Vatandaş Bilgi Listesi düzenlemede ad değişir; WhatsApp ve bağlı taleplere yazılır.
- [x] e-Devlet Cevap Onayı sol menüde Onay Bekleyen rozeti gösterir.
- [x] e-Devlet vatandaş adı kelime başı büyük yazılır.
- [x] Sms Onayı ve e-Devlet Cevap Onayı detay başlıkları sayfa adıdır.
- [x] Cevabı Gönder sonrası giden mesaj notu ve ileten görünür.

## Round 1530 — SMS ve e-Devlet onay metni

- [x] Sms Onayı ve e-Devlet Cevap Onayı onay penceresi vatandaşa gönderileceğini yazar.

## Round 1529 — e-Devlet vatandaş SMS

- [x] e-Devlet, İşleme Alındı / Yapılmakta / Plana Alındı olunca çağrı SMS şablonunu gönderir.
- [x] Mesajı Onayla ve Cevabı Gönder tamamlanma SMS'ini iletir; aynı metin tekrar gitmez.

## Round 1528 — e-Devlet cevap onayı kapısı

- [x] e-Devlet talebi, Mesaj Onayı'nda Mesajı Onayla denmeden e-Devlet Cevap Onayı'na düşmez.
- [x] Onay sonrası Onay Bekleyen; Cevabı Gönder sonrası Onaylanan.

## Round 1527 — etiket, yazdır, mesaj onayı

- [x] Vatandaş Talepleri'nde e-Devlet Talep Etiketi kapalı.
- [x] e-Devlet ve e-Devlet Cevap Onayı detayında Yazdır yok.
- [x] Mesaj Onayı tamamlanan ve iptal edilen e-Devlet taleplerini de listeler.
- [x] Anlık LDAP'da birim adı yeşil, kullanıcılar değil.

## Round 1526 — tüm mahalle ve yeşil LDAP

- [x] Tüm mahalleler seçiliyse Bilgi İstenen Mahalleler değeri Tümü.
- [x] Anlık LDAP yeni birim satırı yeşil.

## Round 1525 — gelen bilgilendirme aksiyonu

- [x] Birime gelen bilgilendirme detayında Yönetici Notu yok.
- [x] Talep Bilgileri'nin son satırı Alınacak Aksiyon.

## Round 1524 — e-Devlet grid telefon

- [x] e-Devlet gridinde Vatandaş Adı alt satırında Telefon No; numara adın altında (Sms Onayı ile aynı).

## Round 1523 — mahalle kaydırma, görev ikonu, LDAP kullanıcı

- [x] Bilgi İstenen Mahalleler 10 satırı geçince kayar.
- [x] Birime gelen bilgilendirme detayında adres ve ek kutusu yok.
- [x] Görev listesinde e-Devlet ikonu ve VT numarası.
- [x] Görev detayında Alınacak Aksiyon, Görevi Yapan'ın altında.
- [x] Anlık LDAP yeni birim satırında kullanıcılar parantez içinde.

## Round 1522 — e-Devlet cevap chip, mahalle yazımı, adres kutusu

- [x] e-Devlet Cevap Onayı chip'leri Onay Bekleyen ve Onaylanan.
- [x] Bilgilendirilme detayında Adres Bilgileri ve Talep Ekleri yok.
- [x] Bilgi İstenen Mahalleler kelime başı büyük.
- [ ] Public IP grid sayfalama kartı kapsamı net değil; Doing'de bırakıldı.

## Round 1521 — e-Devlet cevap onayı ve iptal

- [x] Vatandaş Talepleri e-Devlet chip'inde kırmızı sayaç yok.
- [x] e-Devlet Cevap Onayı, Sms Onayı'nın altında; yetki varsayılan kapalı.
- [x] Cevabı Gönder SMS göndermez.
- [x] Bilgilendirilme iptali yeni talep; aksiyon kırmızı, mahalle satırı yok.
- [x] Normal bilgilendirmede turuncu Bilgi İstenen Mahalleler, Alınacak Aksiyon'un üstünde.

## Round 1520 — onay bekleyen e-Devlet detayı

- [x] Vatandaş Talepleri'nde onay bekleyen e-Devlet Detaylar, sayfadan ayrılmadan popup açar.

## Round 1519 — e-Devlet çerçeve, popup ve adres

- [x] Birime gelen e-Devlet Talep Yeri, operatör birimi kendi birim değilse yeşil çerçevelidir.
- [x] Vatandaş Talepleri'nde onay bekleyen e-Devlet Detaylar popup açar.
- [x] e-Devlet mahalle ve cadde/sokak kelime başı büyüktür.
- [x] Hane no Adres Tarifi'nde `Hane No:{değer}` yazılır.

## Round 1518 — e-Devlet liste, buton ve birim

- [x] Vatandaş Talepleri e-Devlet süzgeci tüm kayıtları gerçek VT numarasıyla listeler.
- [x] e-Devlet detayında Yazışmaya Git, Düzenle ve İptal Et yok; bekleyen popup'ta Yazdır var.
- [x] İade edilen e-Devlet satırında e-Devlet ikonu var.
- [x] Birime gelen e-Devlet satırında Talep Yeri operatörün birimidir.

## Round 1517 — bilgilendirme aksiyonu ve e-Devlet kanal listesi

- [x] Bilgilendirilme detayında adres satırı yerine yeşil Alınacak Aksiyon metni var; Başvuru Türü yok.
- [x] Vatandaş Talepleri e-Devlet süzgeci işe dönüşmüş e-Devlet taleplerini listeler.

## Round 1516 — e-Devlet son tarih ve öneri yazımı

- [x] Onaylanan gridde Son Tarih, işin son tarihidir.
- [x] Başvuru türü `Oneri` detayda `Öneri` yazılır.

## Round 1515 — e-Devlet numara, detay ve süreç rengi

- [x] Hedef birimin gelen listesinde e-Devlet VT numarası görünür.
- [x] Onaylanan detayda Müdürlükler, Görevler, Denetim İzi ve Yazışmaya Git yok.
- [x] (Önerilen) birim adının bir boşluk sağında.
- [x] Süreçte Onay Bekleyen açık mavi.
- [x] Grid İşlemler sütununda İptal Et yok.
- [x] Bekleyen detay başlığı `e-Devlet Vatandaş Talebi`.

## Round 1514 — e-Devlet onay, adres ve detay düzeltmeleri

- [x] Adres Bul mahalle ve cadde/sokakta da karakter sınırı olmadan arar.
- [x] Operatör e-Devlet kaydını kendi birimi dışındaki birime onaylayabilir.
- [x] e-posta satırı `Vatandaş / e-Posta` ve yalnız adres değeridir.
- [x] Talep/öneri Adresi Gör iletişim adresini düz metin ve kelime başı büyük gösterir.
- [x] Bekleyen detayda logo altı çizgi, talep ekleri zemini ve tam genişlik adres başlıkları.
- [x] Adres Tarifi kelime başı büyük; talep/öneride de Süreç zaman çizelgesi.
- [x] Birim atama metni `seçiniz`; personel atama metni `seçiniz`.
- [x] Testte VT-2026-196 ve VT-2026-197 Onay Bekleyen.

## Round 1513 — e-Devlet birim atama, adres ve detay

- [x] Adres Bul; mahalle/cadde 3 karakter, kapı no kısıtsız.
- [x] e-Devlet detayında konum linki ve yönetici notu yok; başlık e-Devlet; VT numarası; e-posta satırı.
- [x] Onayla ve Birime Ata; bilgilendirmede (Önerilen).
- [x] Onaylanan gridde Gittiği Yer; Sıra sütunu genişledi.
- [x] Bilgilendirme VT numarası, başlığı ve Süreç kolonu.
- [x] Mahalle, cadde, bina no ve hane no iş adresine; dosya talep ekine.

## Round 1512 — e-Devlet hiza, detay ve adres ara

- [x] e-Devlet İşlemler butonları yan yana.
- [x] Banner'da Ara'nın solunda Adres Ara; yalnız mahalle, cadde/sokak veya no. Bildirim popup'ı hariç.
- [x] e-Devlet Detaylar popup'ı vatandaş talebi detayıyla aynı kabuk.
- [x] Gridde Vatandaş Adı, Talep Tarihi'nden önce.

## Round 1511 — e-Devlet numara, işlemler ve onay rozeti

- [x] e-Devlet talep no vatandaş VT sırasının devamı; ED sayacından baştan verilmez (#4315).
- [x] Detaylar popup'ı diğer talep detaylarıyla aynı kabuk (#yeni).
- [x] İşlemler: Detaylar, Onayla, İptal Et (#yeni).
- [x] Son Tarih, Onay Bekleyen satırında açık mavi takvim rozeti (#4314).
- [x] Bekleyen e-Devlet sayısı sol menü rozeti.
- [x] Mesaj Onayı Tümü gridinde Onay Bekleyen metninin solunda aynı ikon.
- [x] Talep No solunda e-Devlet ikonu.

## Round 1510 — e-Devlet aktif, menü ve başvuru grid'i

- [x] Yapılandırılmış e-Devlet (SOAP veya OAuth) Ayarlar'da Aktif görünür (#4312).
- [x] Aktif e-Devlet sol menüde WhatsApp'ın hemen altında (#4313).
- [x] e-Devlet sayfası Birime Gelen Talepler grid'i; Onay Bekleyen / Onaylanan / Tümü (#4314).
- [x] Vatandaş talep no `VT-yıl-sıra` olarak takip numarasından gelir (#4315).
- [x] Detayda Başvuru Türü: seçilen tip veya Bilgilendirilme İsteği (#4316).
- [x] Talep başlığı her kayıtta `e-Devlet Vatandaş Talebi`; açıklama SOAP detayından gelir (#4321).

## Round 1509 — son giriş ortala

- [x] Kullanıcılar gridinde Durum altındaki son giriş tarihi ve saati sütunda ortalanır (#4300).

## Round 1508 — log arama görünümü ve son giriş bullet

- [x] Log sayfası arama kutusu Kullanıcılar aramasıyla aynı görünür (#4301).
- [x] Kullanıcılar gridinde son giriş tarihi ile saati aynı satırdaysa aralarında küçük bullet vardır; saat alt satırdaysa bullet yoktur (#4300).

## Round 1507 — ek rol, son giriş, log araması, LDAP pasif

- [x] Kullanıcılar ek rol menüsünün son satırı Sistem Yöneticisi (#4299).
- [x] Kullanıcılar gridinde Durum altında son başarılı giriş tarihi ve saati (#4300).
- [x] Log araması sekme çubuğunun altında; griddeki tüm metin aranır (#4301).
- [x] LDAP’ta kapatılan hesap senkronda pasifleşir, oturumu kapanır, atama listesinde görünmez (#4302).

## Round 1506 — çözme süresi gün ve onay bekleyen listede planlanan

- [x] Anasayfa `Personelimin Görevi Çözme Süresi` pastası başlık ve ortalama değeri gün cinsinden (#4294).
- [x] Vatandaş Talepleri / Onay Bekleyen kutusu açılan gridde İşleme Alındı ile birlikte açık planlı talepler de listelenir (#4295).

## Round 1505 — Whatsapp Mesaj Logları banner arama ve tarih aralığı

- [x] Whatsapp Mesaj Logları sayfasında banner sağ altına `Ara...`, `Başlangıç tarihi` ve `Bitiş tarihi` bileşenleri diğer banner'larla aynı hizada ve mantıkta eklendi (#4292).

## Round 1504 — F5 WAF JSON emoji bloklaması ve HTML yanıt koruması

- [x] `fetchWithCredentials` JSON gövdelerinde 4-byte emoji/surrogate pair dizilerini silmeden `[[U+1F64F]]` ASCII token'ına kodlar ve `ExceptionMiddleware` bunları tekrar gerçek UTF-8 emojiye çevirir; `ensureOk` HTML blok yanıtlarında `Unexpected token '<'` yerine Türkçe hata mesajı gösterir.

## Round 1503 — BSUID konuşmadan talep açılırken vatandaş adı aktarımı

- [x] WhatsApp sağ panelinden telefon/isim girilip doğrudan Talep Oluştur'a basıldığında güncel isim ve telefon popup'a aktarılır; BSUID (`TR....`) asla vatandaş adı olarak doldurulmaz veya kaydedilmez; WhatsApp Mesaj Logları Talep Oluşturan sekmesinde de BSUID adlar filtrelenir.

## Round 1502 — Çağrı talebi adres başlığı yanıp sönen yeşil

- [x] Talep Oluştur → Vatandaş Çağrı Talebi Oluştur bölümünde "Talebin Adres Bilgisi (İsteğe Bağlı)" başlığı yanıp sönen yeşil renkte (#4290).

## Round 1501 — çift telefonla talep

- [x] Ülke kodlu ve ülke kodsuz konuşma bir aradaysa talep ülke kodlu satıra bağlanır; kayıt 500 dönmez.

## Round 1500 — Plana Al onayı hızı

- [x] Birime Gelen Plana Al onayındaki Onayla, mesaj gönderimini ve liste yenilemesini beklemiyor.

## Round 1499 — Birime Gelen Plana Al

- [x] Birim müdürü, birim sorumlusu ve vatandaş talep yöneticisi Birime Gelen vatandaş talebini Plana Al onayından sonra plana alır.

## Round 1498 — dönem büyütmesi geri

- [x] Standart / vatandaş yöneticisi dönem düğmeleri önceki küçük boyuta döndü.

## Round 1497 — dönem boyu, plan mesajı

- [x] Standart / vatandaş yöneticisi dönem düğmeleri biraz büyük, tek satır.
- [x] Vatandaş talebi Plana Al onayında otomatik mesaj cümlesi.
- [x] 24 saat sonrası Plana Alındı mesajı Beklemede; Düzenle yok, Plana Alan Personel.

## Round 1496 — mobil dönem, harita tıklama

- [x] Standart ve vatandaş yöneticisinde Özel, Yıllık'ın sağında tek satır.
- [x] Harita işaretinin tıklama alanı görselin üstünde.

## Round 1495 — mobil anasayfa

- [x] Telefonda Gecikti mi, Tüm Talepler ile aynı satırda.
- [x] Arama altındaki kutu kartları 2'şer; pasta grafikler tek sütun.

## Round 1494 — birim görev rozeti, onay sonrası durum

- [x] Birimdeki Görevler menüsünde Bekleyen sayısı kırmızı rozet.
- [x] Planlı talep personel atanıp onaylandıktan sonra Süreç Durum Yapılmakta.

## Round 1493 — süreç durumu, pasta, mesaj logu

- [x] Planlı talepte Süreç'ten Durum katmanı kalktı; plana alan adı Plana Alındı'nın sağında.
- [x] Birime Gelen, Birimden Giden ve Taleplerim pastalarına altın Plana Alınan dilimi.
- [x] Numarasız WhatsApp kaydında mesaj logu telefon hizasında kullanıcı adı.

## WhatsApp system balonu

- [x] Meta `type: system` gövdesiz gelince konuşmaya yazılmaz; eski `[system]` balonu gizlenir. Gövde varsa o metin kalır.

## Round 1492 — onay etiketleri, plana alan, mobil çipler

- [x] Talep Eden Birim / Yönetici Onayı ve Hedef Birim / Yönetici Onayı.
- [x] Plana Alan satırı, Süreç'te Plana Alındı saati onaydan sonra da kalır, Durum yanında adı.
- [x] Mobil banner altı çipler satırda 3 buton.

## Round 1491 — onaylayan etiketleri

- [x] Sahip birim yöneticisi onayladıysa etiket iki satır: Talebi Onaylayan / Birim Yöneticisi.
- [x] Hedef birim yöneticisi onayladıysa Talep Bilgileri'ne adı eklenir. Vatandaş talebinde etiket değişmez.

## Round 1490 — Birim İçi Proje Mi satırı

- [x] Birim İçi Talep Oluştur Proje Mi açık liste yazısı ve satırı biraz kısaldı.

## Round 1489 — Proje Mi satırı

- [x] Üst düzey Talep Oluştur Proje Mi açık liste yazısı ve satırı biraz kısaldı.

## Round 1488 — çıkış logu, birim araması, öncelik satırı

- [x] Çıkış, oturum çerezinden okunup Sistem Log'a ve syslog'a yazılır.
- [x] Tüm Birimler ve Talebin Gideceği Birim menüsünün ilk satırı arama.
- [x] Talebin Gideceği Birim satırları biraz kısaldı; üst düzey Öncelik menüsü bir kademe daha kısa.

## Round 1487 — menü satırı, düzenle, giriş/çıkış, WhatsApp rengi

- [x] Tüm Birimler, adres ve öncelik açık liste satırları biraz daha kısaldı.
- [x] Hedef birim onaylamadan üst düzey yönetici talebinde Düzenle görünür.
- [x] Giriş ve çıkış Sistem Log'a yazılır ve syslog'a iletilir.
- [x] WhatsApp vatandaş talebi konuşmasında durum renkleri WhatsApp sayfasıyla aynı.

## Round 1486 — birim dropdown ve adres satırı

- [x] Üst düzey yönetici Taleplerim Tüm Birimler menüsü standart dropdown.
- [x] Talep Oluştur Mahalle/Cadde/No açık liste yazısı ve satırı biraz küçüldü.

## Round 1485 — Birimden Giden chip sırası

- [x] Geciken ile Yapılmakta Olan yer değiştirdi: Yapılmakta Olan, sonra Geciken.

## Round 1484 — chip yazıları, taslak sekmesi, operatör ikonu

- [x] Taslak Mesajlar sekmesi Meta/Taslak Mesajlar.
- [x] Vatandaş Talep Operatörü sol menüde telefon ikonu.
- [x] Taleplerim, Gelen, Giden, Görevlerim ve Birimdeki Görevler chip yazıları kısaldı.

## Round 1483 — sosyal medya sekmesi tek satır

- [x] Sosyal Medya Entegrasyonu sekmesi yine tek satır. Vatandaş Takip iki satır kalır.

## Round 1482 — ayar sekmeleri

- [x] Sosyal Medya Entegrasyonu sekmesi iki satır.
- [x] Banner sekmeleri biraz daha alçak; yalnız iki satırlıların yazısı biraz küçük.

## Round 1481 — mahalle dilimi, syslog, ayar sekmesi, işlem sırası

- [x] Anasayfa - Birimler mahalle dilimi popup'ı pastadaki vatandaş taleplerini de listeler.
- [x] Syslog açıksa denetim kaydı kayıt anında sunucuya gider.
- [x] Ayarlar sekmesi: Vatandaş Takip / Otomatik Mesaj Yönlendirme.
- [x] Onayla, Tamamla, Plana Al, İptal sonrası hedef gridde son işlem en üstte.

## Round 1480 — Plana Alındı sayaç, pasta ve harita

- [x] Sistem yöneticisi ek rolü varsa birim müdürü Personelimin Görevleri personel butonunda görür.

- [x] Planlanan chip sayaç rozeti, `{Plan Notu}` kalktı, Plana Al satırındaki butonlar biraz büyüdü.
- [x] Vatandaş Talepleri pastasında süresi geçmiş planlı iş de Plana Alındı diliminde. Drilldown durumu Plana Alındı.
- [x] Vatandaş haritası: İşleme Alındı açık mavi, Geciken kırmızı.

## Round 1479 — Plana Alındı görünüm

- [x] Beyaz chip / pill / buton yazısı, gelen gridde planlı satır, süreç altın halka ve çizgi.
- [x] Vatandaş Talepleri pastasında Plana Alındı dilimi; Açık ve Tüm pastalarda yeni dilim yok.
- [x] Vatandaş haritası renkleri; Ekrana Yansıt açıkken önceki sekmede ses yok.

## Round 1478 — Plana Alındı

- [x] #4218–#4224: Plana Al butonu ve onay, altın grid/Süreç, Planlanan chip, ayarlarda Yapılmakta yerine Plana Alındı kutusu, vatandaş filtresi, geciken altın kalır, açık pastada yeni dilim yok.

## Round 1477 — user id telefon kutusu

- [x] Telefonsuz WhatsApp sohbetinde Türkiye seçiliyken numara yazıldıkça `XXX XXX XX XX`. Başka ülkede basılan rakam kutuda durur.

## Round 1476 — yönlendir butonu yazısı geri

- [x] #4206: Bugünkü iki satır ve küçük punto geri alındı. Buton yine tek satır `Talebi Yönlendir`.

## Round 1475 — yönlendir butonu yazısı

- [x] #4206: Farklı Birime / Talebi Yönlendir yazısı 11px. Buton yüksekliği aynı.

## Round 1474 — yönlendir yüksekliği, telefon zıplaması, menü çizgisi

- [x] #4206: Farklı Birime / Talebi Yönlendir butonu eski yüksekliğe döndü, yazı biraz küçüldü.
- [x] #4210: Telefon kutusu yalnız telefonsuz sohbette çağrı formu gibi. Numarası olan sohbette sabit. Konuşma değişince kutu görünüp kaybolmaz.
- [x] Kullanıcı adı yoksa başlık durur, değer `-`. Gelen kullanıcı adı alanı günceller.
- [x] #4207: İnce çizgiler durur. Personelimin Görevleri altında 1 ince + 1 kalın çizgi.

## Round 1473 — WhatsApp kimlik ekranı, menü çizgisi, yönlendir, destek

- [x] #4215: Vatandaş Bilgileri'nde WhatsApp Profil Adı ve User ID alanları gizli; log ve kolonlarda durur.
- [x] #4209: Telefonsuz gelen sohbette Vatandaş Adı boş; profil adı kutuya yazılmaz.
- [x] #4210: Telefonsuz sohbette Telefon No, çağrı formundaki ülke kodu + `5XX XXX XX XX`.
- [x] #4211: Telefon boşsa etiketinde `*`, Talep Oluştur pasif, imleçte telefon zorunlu uyarısı.
- [x] #4212: Liste, sohbet ve başlıkta user id yok; kullanıcı adı görünür. Ad ve telefon kaydedilince standart isim + telefon.
- [x] #4206: Talebi Yönlendir butonu iki satır: Farklı Birime / Talebi Yönlendir.
- [x] #4137: Çözümü Onayla sonrası liste Çözümlendi sekmesine geçer.
- [x] #4207: Mobilde Ekrana Yansıt satırı ve çizgileri yok. Müdürde Personelimin Görevleri altında iki çizgi.
- [x] #6acf72cd: WhatsApp Kullanıcı Adı yoksa alanda `-`. Sonraki webhook kullanıcı adını yazınca o ad görünür.

## Round 1472 — onay filtresinde satır etiketi

- [x] #4205: Mesaj Onayı Bekleyen chip'inde ikisi birden olan satır Mesaj Onayı Bekleyen yazar. Diğer listelerde Yanıt bekliyor durur.

## Round 1471 — WhatsApp liste durumu önceliği

- [x] #4204: WhatsApp listesinde hem Yanıt bekliyor hem Mesaj Onayı Bekleyen ise satırda Yanıt bekliyor görünür.

## Round 1470 — sistem yöneticisi talep oluştur lisansı

- [x] #4202: Sistem Yöneticisinde Talep Oluştur lisansa göre açılır. Yalnız vatandaş: çağrı talebi. Yalnız kurum içi: Birim İçi ve Birim Dışı. İkisi birden: üçü.

## Round 1469 — destek numarası biçimi

- [x] #4196: Merkez DESTEK no `TIRE-2026-000034` ekranda `Tire-2026-34`.

## Round 1468 — talep başlığı kolonları geri alındı

- [x] #4198: WhatsApp mesaj logunda Talebi Oluşturan sağındaki Talep Başlığı kolonu kalktı.
- [x] #4199: Vatandaş Talepleri gridinde Talep Etiketi ve etiket seçici geri geldi.

## Round 1467 — ekran oturumu, destek, grid, syslog

- [x] #4194: Ekrana yansıt yenilemesi cookie oturumunu kaydırır, diğer sekmenin hareketsizlik sayacını sıfırlar.
- [x] #4196: Destek numarası merkezi DESTEK no (`centralTicketNo`).
- [x] #4195: `waiting_customer` "Sizden çözüm onayı bekleniyor", turuncu pill, beyaz yazı.
- [x] #4197: Ayarlar Destek Talepleri sekme düğmesi kalktı.
- [x] #4198: WhatsApp mesaj logunda Talebi Oluşturan'ın sağında Talep Başlığı.
- [x] #4199: Vatandaş Talepleri gridinde Talep Etiketi yerine Talep Başlığı.
- [x] #4200: Syslog TCP seçiliyse TCP, değilse UDP gider.

## Round 1466 — üst düzey Taleplerim pie

- [x] Anasayfa - Birimler: Üst Düzey Yönetici'de Taleplerim pie'ı e-Devlet'in yanına geri geldi.

## Round 1464 — iade tarihi, Yazışmaya Git WhatsApp hedefi

- [x] İade Edilen Talepler Yönlendirilen/Tümü İade Tarihi "Belirsiz" yerine operatöre iade zamanı (audit log).
- [x] Telefon kanallı VT'de Yazışmaya Git yanıtı, WhatsApp thread'i yanıtlanmış olsa da WhatsApp'a Beklemede düşer.

## Round 1463 — oluşturan personel puntosu

- [x] #4187: Vatandaş talep tarihinin altındaki personel adı biraz büyüdü.

## Round 1462 — ayraç, oluşturan, telefon punto

- [x] #4185: Talep Oluşturan butonunun önünde | ayracı.
- [x] #4187: Vatandaş Talepleri tarihinin altında talebi oluşturan personel.
- [x] #4188: Whatsapp Mesaj Logları telefon numarası biraz küçük.

## Round 1461 — gittiği yer, kanal ikonu, destek yıldızı

- [x] #4183: Talep Oluşturan gridinde Talebi Oluşturan ardından Gittiği Yer (hedef birim).
- [x] #4184: Ekrana Yansıt'ta vatandaş kanal ikonu Talep No'nun solunda.
- [x] #4147: Destek popup'ında karakter uyarıları kalktı; Konu ve Açıklama kırmızı yıldızlı.

## Round 1460 — zoom ipucu satırı ve oluşturan rengi

- [x] #4176: Zoom ipucu iki satır: CTRL+Mouse Orta Tuş / zoom yapabilirsiniz.
- [x] #4182: Talebi Oluşturan yazı rengi açık maviden eski haline döndü.

## Round 1459 — zoom ipucu ve talep no

- [x] #4176: Görsel önizlemede İndir'in solunda beyaz zoom ipucu.
- [x] #4182: Talep Oluşturan gridinde VT no biraz büyük, kanal ikonu solda, oluşturan açık mavi.

## Round 1458 — zoom tavanı ve talep oluşturan logu

- [x] #4181: Fotoğraf önizleme tavanı 2x’ten 2.25x’e çıktı.
- [x] #4182: Whatsapp Mesaj Logları sonunda Talep Oluşturan; Tümü tablosu tasarımında VT listesi.

## Round 1457 — yönetici notu ve önizleme zoom

- [x] #4179: Birime Gelen vatandaş detayında Yönetici Notu kartı kurum içi ile aynı.
- [x] #4178: Yönetici notunun yalnız ilk harfi büyük.
- [x] #4177: Yönetici notu tarihi biraz küçük ve yeşil.
- [x] #4175: Ctrl+tekerlek ve Ctrl+artı/eksi ile zoom.
- [x] #4180: Önizleme alt çubuğu zoom seviyesine göre dolar.

## Round 1456 — önizleme büyütmesi azaltıldı

- [x] #4175: Fotoğraf büyütmesi görünen boyuta göre; tıklama 1.5x, adım 0.25, tavan 2x.

## Round 1455 — fotoğraf önizlemede büyüt

- [x] #4175: WhatsApp fotoğraf önizlemesinde üzerine gelince büyüteç; büyüt ve küçült.

## Round 1454 — operatör WA paneli ve rutin dosya

- [x] #4172: Operatör WhatsApp bildirim penceresi yalnız Yanıt bekleyen konuşmaları listeler.
- [x] #4173: Rutin görev dosya uzantısı küçük harf.
- [x] #4174: Rutin görev fotoğraf ekine yeşil Ön İzle, Sil'in solunda.

## Round 1453 — Lumespec destek alanları, durum ve yazışma

- [x] #4165: Gönder öncelik, kişi, birim ve ekleri destek.lumespec.com'a yollar. Cevap ve Çözümlendi durumu detay Yazışma / grid'e gelir.

## Round 1452 — kilitliyken gönder kapalı

- [x] #4170: konuşma kilitliyken Mesaj Gönder butonu (metin olsa da) kapalı.

## Round 1451 — gönderince mesaj kutusu temizlensin

- [x] #4170: WhatsApp mesajı gönderilince textbox boşalır.

## Round 1450 — log tarih punto, yazışma kutusu beklemesi, tuş gecikmesi

- [x] #4164: log grid Tarih yazısı biraz küçük.
- [x] #4158: kilitli konuşmaya geçince şablon satırı ve mesaj kutusu hemen durur; Bağlı talep yok yalnız detay sonrası.
- [x] #4169: yazarken tuş başına okundu çağrısı ve sayfa render'ı yok.

## Round 1449 — kilit anında, uyarı rengi, gönder imleci, log tarih genişliği

- [x] #4158: başka konuşmaya geçince kilit butonu liste bilgisinden hemen görünür.
- [x] #4166: kilit yokken Mesajı İlet imleci el.
- [x] #4163: Mesaj Gönder ipucu 250ms sonra.
- [x] #4167/#4168: kilit uyarısı kırmızı "Mesaj kilitlenmiştir."; açma yeşil "Mesaj kilidi açılmıştır."
- [x] #4164: Vatandaşa Giden SMS ve Mail Log Tarih kolonu biraz geniş.

## Round 1448 — destek detay Önizle sağa, gönder ipucu

- [x] #4162: Lumespec destek detayında ek satırı tek kolon; dosya adı genişler, Önizle sağda.
- [x] #4158: yapılan işlem Trello kartına yorum olarak yazıldı (kod değişmedi).
- [x] #4163: Mesajı İlet hover'ında kilit yoksa "Mesaj Gönder".
- [x] #4164: Log grid Tarih hücresinde saat önünde dairesel bullet.

- [x] #4162: Lumespec destek detayında ek satırı tek kolon; dosya adı genişler, Önizle sağda.
- [x] #4158: yapılan işlem Trello kartına yorum olarak yazıldı (kod değişmedi).

## Round 1447 — Talep Tarihi, grid punto, kilit butonu, tooltip yönü

- [x] Lumespec grid başlığı yeniden Talep Tarihi.
- [x] Grid hücre verisi Vatandaş Talepleri ile aynı: numara, DateCell, semibold konu/açıklama.
- [x] Kilitlenince buton renk animasyonu olmadan hemen Kilidi Aç.
- [x] Kilidi açamayan kullanıcı: Mesajı İlet tooltip yukarı ve üstte; Kilidi Aç ve Talep Oluştur aşağı.

## Round 1446 — Destek Tarihi ve Çözümlenme Tarihi

- [x] Grid Talep Tarihi başlığı Destek Tarihi.
- [x] Çözümlendi ve Tümü: İşlemler solunda Çözümlenme Tarihi; bekleyende `-`.
- [x] Detayda Çözümlendi ise Talep Durumu altında Çözümlenme Tarihi. `ResolvedAtUtc`.

## Round 1445 — çerçeve kalınlığı, gönder tooltip, ad kolonu

- [x] Dosya Ekle / İptal çerçevesi tek çizgi (`ring-0`).
- [x] Kilitleyen tooltip yalnız gönder butonunda, yukarı.
- [x] İade grid Vatandaş Adı kolonu `12.5rem`.

## Round 1444 — destek oluştur, iade kolonu, kilit tooltip, durum rengi

- [x] Oluştur popup: Dosya Ekle sol ve İptal alt çerçevesi görünür; dosya adları butonun sağında; 3. ekte scroll.
- [x] İade Tarihi kolonu biraz geniş (`min-w-[11.5rem]`).
- [x] Kilit tooltip yalnız açamayan kullanıcıda, aşağı, diğerinin üstünde.
- [x] Çözüm Bekleyen pill açık mavi. Destek detay başlık çizgisi biraz yukarı.

## Round 1443 — #4117 / #4151 / #4150 / #4154 / #4116

- [x] #4117/#4116: Destek detayında Destek No ve öncelik etiketiz, sağa yaslı (numara üstte); Talep Durumu `text-xs`.
- [x] #4154: Lumespec grid Talep Durumu `StatusPill`.
- [x] #4151: İade Edilen Talepler kolonu `returnedToOperatorAtUtc` (İade Tarihi); filtre/arama/sıra aynı alan.
- [x] #4150: kilitliyken hover Ban overlay yok; `Kilitleyen` CSS tooltip hemen görünür.
- [x] Doğrulama: frontend build + lint (0 error, 12 mevcut uyarı).

## Round 1425 — #6ac2a924 r2 (Birimler e-Devlet pie popup grid başlığı)

- [x] Kök neden: popup gövdesi `overflow-y-auto` → `.detail-modal-shell > .overflow-y-auto { transform: translateZ(0) }` kuralına takılıyor; transform'lu kap içinde `thead th` gradyanı (`background-attachment: fixed`) her sütunda ayrı boyanıyor, başlık bloklu görünüyordu. Ayrıca `jobs-table` (min-width 82rem) + `table-wrap desktop-panel-scroll` gereksiz yatay kaydırma ve çerçeve farkı yaratıyordu.
- [x] Düzeltme: `DashboardEDevletPlansModal` gövdesi ve tablo sınıfları diğer pie popup'larıyla (`DashboardChartDrilldownModal`) birebir: gövde `overflow-hidden px-4 pb-4 pt-4`, wrap yalnız `dashboard-drilldown-table-wrap`, tabloda `jobs-table` yok.
- [x] Doğrulama: `tsc -b` + lint (0 error) + build; derlenmiş CSS ile deney sayfasında referans ve e-Devlet tablosu yan yana: transform'lu üst kap yok, yatay taşma yok, başlık yüksekliği (42px) ve çerçeve (1px) aynı.

## Round 1424 — 12 kart (e-Devlet popup cilası, Düzenleyenler işlem geçmişi, Birimler anasayfa pie'ları, Birim Talep Haritası kaldırıldı)

- [x] #6ac20f3b r4: popup tarih bullet'ı bir önceki boyuta döndü (`DateTimeText dotClassName="size-[5px]"`; gridlerde 3.5px kalır).
- [x] #6ac2138158 r2: `Düzenleyen` değeri 1 düzenlemede de `Düzenleyenler` butonu; popup'ta her düzenleme için kişi, tarih, `İşlem` (Düzenleme/Pasife Alma/Aktife Alma) ve değişiklik satırları (`Alan: eski → yeni`), en altta `Oluşturma`. Yeni kolonlar `action`, `changesummary` (migration `AddEDevletPlanEditActionAndSummary`); eski kayıtlarda yalnız alan adları görünür.
- [x] #6ac21380 / #6ac20fb5 / #6ac27783: popup kartlarında başlık altı çizgileri hizalı (`align-content:start` — kart boyları eşitlenince satırlar yayılıyordu); edit dropdown `2.1rem`; İptal butonu `secondary` (çerçeveli).
- [x] #6ac2765c: Birimler gridi Sorumlular hücresi ortalı.
- [x] #6ac27946: Birim Talep Haritası kaldırıldı (rota, menü, sayfa dosyası, `departmentRequestMap` yetki anahtarı); `CitizenRequestMap` bileşeni ve `dashboard-department-map-pins` API'si duruyor.
- [x] #6ac2796f: Ekrana Yansıt açıkken/açılırken bildirim sesi yok (`muteNewRecordSoundWhileMounted` + `suppressNewRecordSound`).
- [x] #6ac27c9b: Vatandaşa giden durum mesajında `{VatandaşTalepBaşlığı}` her kelimenin ilk harfi büyük (`CitizenJobStatusLabelHelper`); SMS mesai-dışı şablonu değişmedi.
- [x] Anasayfa - Birimler (Üst Düzey Yönetici): #6ac278bb Taleplerim pie'ı kalktı; #6ac2799b Mahallelerdeki Tüm Talepler (Vatandaş Paneli ile aynı birleşik pie, aynı veri); #6ac0ccf8 yeni `e-Devlet Günlük Faaliyet Planları` pie'ı (dönemdeki planlar birime göre) → birime tıklayınca o birimin planları popup'ı. Backend: `dashboard.charts.edevletActivityPlans` (yalnız Reporter), `GET /reports/dashboard-edevlet-plans` (Reporter/SystemAdmin).
- [x] Doğrulama: `tsc -b` + lint (0 error), `dotnet build` 0 error. Görsel/uçtan uca denenmedi.

## Round 1423 — #6ac24605 / #6ac20f3b r3 / #6ac24d2d / #6ac24eb9

- [x] #6ac24605 (yalnız mobil): e-Devlet plan detay popup'ı Taleplerim detay popup'ıyla aynı boyut (`calc(100vw - 0.5rem)` genişlik, `min(72.9dvh, 42.3rem)` yükseklik).
- [x] #6ac20f3b r3 / #6ac24eb9: tarih-saat arası bullet artık küçük dairesel nokta (`size-[3.5px]`, yeni `ui/date-time-text.tsx`); popup'ta kullanılıyor. `DateCell` da aynı bileşeni kullanır → `DateCell` kullanan tüm gridlerde saatten önce bullet. `DateCell` kullanmayan, kendi tarih metnini basan hücreler değişmedi.
- [x] #6ac24d2d: Planlar Listesi Adres Bilgisi boşsa tek `—`; yalnız dolu satır(lar) gösterilir.
- [x] Doğrulama: `tsc -b` + lint (0 error). Görsel/mobil ölçüm yapılmadı.

## Round 1422 — #6ac21381 / #6ac20f3b r2 / #6ac2171f / #6ac2171e / #6ac217b1 / #6ac2171c / #6ac2187b

- [x] #6ac21381 Düzenleyen: yeni tablo `edevletdailyactivityplanedits` (migration `AddEDevletDailyActivityPlanEdits`; kim, ne zaman, hangi alanlar). Güncellemede yalnız gerçekten değişen alanlar (Faaliyet Tipi/Durum/Mahalle/Cadde-Sokak/Açıklama) kaydedilir. Popup: düzenleme varsa Durum altında `Düzenleyen` + `Düzenleme Tarihi` (son düzenleme); 1'den fazla düzenleme varsa Düzenleyen yerine `Düzenleyenler` butonu → liste popup'ı (kişi, tarih, değişen alanlar). Dokunulmamış açıklama yeniden biçimlendirilmez (sahte değişiklik kaydı olmasın).
- [x] #6ac20f3b r2: Faaliyet Bilgileri: `Oluşturan Birim` (üstte), `Oluşturan` → `Oluşturan Personel`, Tarih'te `gg.aa.yyyy • ss:dd` bullet (backend `DepartmentName`).
- [x] #6ac2171f: Adres Bilgileri satırları daha alçak (`.edevlet-plan-detail-address`). #6ac2171e: Kaydet butonu yeşil (`variant=success`). #6ac217b1: Kaydet ikonu zaten vardı (`Save`), değişiklik gerekmedi. #6ac2171c: popup çok az küçük (`.edevlet-plan-detail-shell` 63vw/72dvh).
- [x] #6ac2187b: Planlar Listesi grid: Mahalle + Cadde/Sokak sütunları kalktı → `Adres Bilgisi` (Mahalle üstte, Cadde/Sokak altta) + sağında `Durum` pill'i (Aktif yeşil, Pasif kırmızı; Talepler `StatusPill` tasarımı). Durum etiketi `İptal Edildi` → `Pasif` (popup dahil).
- [x] Doğrulama: `tsc -b` + lint (0 error), `dotnet build` 0 error. Görsel ölçüm yapılmadı.

## Round 1421 — #6ac212f9 / #6ac21373 / #6ac21383 (plan detay popup cilası)

- [x] Durum `Aktif` metni yeşil (`text-green-600`, yalnız görüntüleme modunda; İptal Edildi renksiz).
- [x] Düzenle modunda dropdown tetikleyicisi çok az alçak (`.edevlet-plan-detail-edit .field-select` `2.6rem` → `2.3rem`).
- [x] `Adres` → `Adres Bilgileri`; üç kartın başlıkları aynı `job-detail-card-title--spread` yapısı (başlık altı çizgiler hizalı); Açıklama ortada, Adres Bilgileri sağda (yer değişti).
- [x] Doğrulama: `tsc -b` + lint (0 error). Çizgi hizası/ölçü tarayıcıda ölçülmedi.

## Round 1420 — #6ac20f3b / #6ac2121c / #6ac21252

- [x] Planlar Listesi grid İşlemler: Düzenle ve İptal Et kaldırıldı, yalnız Detaylar (kullanılmayan iptal/navigate kodu temizlendi; `/edevlet/activity-plan?planId=` rotası duruyor).
- [x] Detaylar popup'ı: Faaliyet Bilgileri'nin ilk satırı `Oluşturan` (backend `EDevletDailyActivityPlanResponse.CreatedByDisplayName`, yalnız GetById'de dolar).
- [x] Faaliyet tarihi bugünden önceyse popup'ta `Düzenle` görünmez (yerel gün karşılaştırması).
- [x] Doğrulama: `tsc -b` + lint (0 error), `dotnet build` 0 error. Görsel/uçtan uca denenmedi.

## Round 1419 — #3979 r5 / #4067 r6 / #4077 r2 / #6ac20d67 / #6ac20baf / #6ac20c40

- [x] #3979 / #4067 — e-Devlet Planı Oluştur Düzenle simgesi biraz daha küçük (`size-4` → `0.9375rem`, masaüstü + mobil, `shrink-0`).
- [x] #4077 r2 / #6ac20d67 — Planlar Listesi `Detaylar` popup'ı Talepler popup düzenine: 3 kart yan yana (Faaliyet Bilgileri / Adres / Açıklama), `Konum` → `Adres`, Açık Adres satırı kalktı, Faaliyet No satırı kalktı ve Faaliyet Bilgileri başlığının sağına yaslı. Başlıkta (X'in solu): Yazdır, onun solunda koyu turkuaz Düzenle. Düzenle: Faaliyet Tipi, Durum, Mahalle, Cadde/Sokak, Açıklama popup içinde değişir; Kaydet/Vazgeç. Backend: `UpdateEDevletDailyActivityPlanRequest.Status` (opsiyonel) — iptal plan yalnız Aktif'e döndürülürken düzenlenebilir.
- [x] #6ac20baf / #6ac20c40 — Migration `NormalizeRequestTagAndTemplateNames` (yalnız veri): etiket adı ilk harf büyük (TR i/ı elle), aynı adlı etiketler birleşir (en eski kalır, `socialmessages.tags` içindeki adlar buna çevrilir, fazlalar silinir — eşleşmeyenler de), Kişisel şablon adının yalnız ilk harfi büyür. SQL geçici Postgres'te sahte veriyle denendi.
- [x] Doğrulama: `tsc -b` + lint (0 error), `dotnet build` 0 error. Popup tarayıcıda görsel denenmedi (API yok).

## Round 1418 — #3985 r3 (Dosya ekle sonrası 5-10 sn kilitlenme)

- [x] Kök neden: Windows Chrome'un klasik `<input type="file">` diyaloğu, belediye ağı dışındayken erişilemeyen ağ konumlarını/son klasörü çözerken sayfayı kilitliyor — JS tarafında düzeltilemez (r1 remount, r2 pointer unlock yetmedi). Çözüm: `showOpenFilePicker` (`utils/attachmentFilePicker.ts`): asenkron, `startIn: 'documents'`, uzantı filtresi korunur; desteklenmiyorsa (Safari/Firefox/http) eski input'a düşer. Uygulandı: Talep Oluştur (`CreateRequestPage`) ve `AttachmentSection`. Diğer input'lar (CitizenRequestModal, TasksPage, RoutineTask, ConversationPanel, FAB, Settings) değişmedi.
- [x] Doğrulama: `tsc -b` + lint (0 error, 13 mevcut warning). Gerçek Windows + ağ dışı denemesi kullanıcıda.

## Round 1417 — #6ac0cd78 (e-Devlet Planları Listesi Detaylar)

- [x] e-Devlet Günlük Faaliyet Planları Listesi gridinde İşlemler sütununa `Detaylar` butonu (FileText ikonu, Düzenle/İptal Et'in solunda). Tıklayınca Talepler detay popup'ıyla aynı kabukta (`detail-modal-shell`, başlık+marka+kırmızı kapat) `EDevletActivityPlanDetailModal`: Faaliyet Bilgileri (no, tip, tarih, durum), Konum (mahalle, cadde/sokak, açık adres), Açıklama. Veri `getEDevletDailyActivityPlan`; yeni backend yok. İptal edilmiş planda da Detaylar açılır.
- [x] Doğrulama: `tsc -b` + lint (0 error, 13 mevcut warning). Görsel ölçüm yapılmadı.

## Round 1416 — #3979 r4 / #4067 r5 / #4075

- [x] #3979 / #4067 — Düzenle simgesi bir miktar daha küçüldü (`1.05rem` → `size-4`, Ekle/Sil ikonlarıyla aynı; `shrink-0` korundu).
- [x] #4075 — Talep etiketi adının ilk harfi büyük kaydedilir (`ensureLeadingCapitalTr`); Kişisel şablonda ad zaten `normalizeTitleCaseField` ile büyük başlar, Şablon Mesaj metninin ilk harfi de büyütülür (geri kalanı olduğu gibi). Karşılaştırma/kayıt normalize edilmiş değerle.
- [x] Doğrulama: `tsc -b` + lint (0 error, 13 mevcut hook warning).

## Round 1415 — #3971 / #3976 / #3978 r3 / #3979 r3 / #4067 r4 / #4074

- [x] #3979 / #4067 — Düzenle simgesi çok az küçüldü (`1.15rem` → `1.05rem`, masaüstü ve mobil).
- [x] #4074 — Faaliyet Tipi dropdown'ında arama kutusu (`searchable`).
- [x] #3978 r3 — Aynı faaliyet tipi adı eklenemez: başlık çizgili bilgi popup'ı (`buildDuplicateNameDialog`), düzenlenen tipin kendi adı hariç.
- [x] #3971 — Talep etiketleri ve Kişisel şablon mesajlar popup'larında aynı ad eklenemez: aynı popup; şablonda düzenlenen kaydın kendi adı hariç. Karşılaştırma TR küçük harf, boşluk yok sayılır (`utils/duplicateNameDialog.ts`). Yalnız frontend kontrolü (backend benzersizlik kuralı yok).
- [x] #3976 — Etiket ve şablon eklenince sağ altta `Etiket eklendi.` / `Şablon eklendi.` toast'ı (kartta "Faaliyet Tipi eklendi" yazıyordu; her biri kendi adıyla).
- [x] Doğrulama: `tsc -b` + lint (0 error, 13 mevcut hook warning).

## Round 1414 — Yeniden açılan #3977 r2 / #3978 r2 / #3979 r2 / #3981 r2 / #4067 r3

- [x] #3979 / #4067 r3 — Düzenle simgesi boyutu: kök neden simgenin flex düzeninde ezilmesiydi (5.7px); tüm tip butonu simgelerine `shrink-0`, Düzenle simgesi `1.15rem` (ölçüm: 5.7px → 17px). Masaüstü buton genişliği `6.25rem` → `6.75rem`.
- [x] #3981 r2 / #4073 — Tip butonu yüksekliği: mobil `2rem`, masaüstü `2.1rem` (ölçüldü: 28.8px / 30.2px, zoom 0.9).
- [x] #3978 r2 — Faaliyet Planı Oluştur / Kaydet `min-h-12` (48px); mobilde `3.1rem` kuralı geçerli.
- [~] #3977 r2 — Tip eklendi toast'ı: kodda hata bulunamadı (aynı `emitPageToast` yolu); testtim'de eski PWA önbelleği şüphesi, doğrulama kullanıcıda.
- [x] Doğrulama: `tsc -b` + lint (0 error, 13 mevcut hook warning); derlenmiş CSS ile deney sayfasında masaüstü ve 390px ölçüldü.

## Round 1413 — Doing'e eklenen #3977 / #3978 / #3979 / #3981 / #4037 r2 / #4067 r2 / #4073 r2

- [x] #3979 / #4067 — e-Devlet Düzenle butonu ikonu büyüdü (`size-3.5` → `size-4`, masaüstü ve mobil).
- [x] #3981 (mobil) — Ekle/Düzenle/Sil yüksekliği `2.35rem` → `2.15rem`; #4073 (masaüstü) aynı butonlar `2.25rem`.
- [x] #3978 — Faaliyet Planı Oluştur / Kaydet butonu `min-h-14` → `3.25rem` (mobilde `3.1rem` kalır).
- [x] #3977 — Faaliyet Tipi eklenince sağ altta `Faaliyet tipi eklendi.` toast (`emitPageToast`); güncelle/sil için toast eklenmedi.
- [x] #4037 r2 — Kullanıcılar ve Birimler gridleri zebra (`data-table--zebra`).
- [x] Doğrulama: `tsc -b` + lint (0 error, 13 mevcut hook warning).

## Round 1412 — Doing'e eklenen #4037 / #4061 r2 / #4062 r2 / #4067-#4069 r2 / #4073

- [x] #4037 — Birimler gridinde ilk sütun `Sıra` (`departments-table` nth-child genişlikleri kaydırıldı, boş durum colSpan 5).
- [x] #4061 r2 — FAB halka animasyonu biraz daha yavaş (2.3s → 2.8s; üç FAB).
- [x] #4062 r2 — Mobil e-Devlet banner alt yazısı biraz daha küçük (`0.75rem`).
- [x] #4068 r2 — Faaliyet Tipi `Ekle` butonu yeşil (`variant="success"`).
- [x] #4073 — Masaüstü: Faaliyet Tipi / Faaliyet Tipi Ekle etiketleri aynı hizada (`items-start`), Ekle/Düzenle/Sil textbox'ın sağında eşit genişlik (`6.25rem`); mobil değişmedi.
- [x] #4067 — Mobil: Ekle/Düzenle/Sil satırı eşit üçe bölüp kaplar, yükseklik `2.35rem`; #4069 mobil Faaliyet Planı Oluştur butonu daha alçak (`3.1rem`).
- [x] Doğrulama: `tsc -b` + lint (0 error, 13 mevcut hook warning).

## Round 1411 — Doing'e eklenen #4057 r2 / #4060 r2 / #4061-#4072

- [x] #4057 r2 — e-Devlet liste kolon sırası: Faaliyet No, Faaliyet Tipi, Açıklama, Tarih, Mahalle, Cadde/Sokak; #4070 Tarih kolonu `min-width:11rem`.
- [x] #4060 r2 — Halka animasyonu biraz yavaşladı (1.8s → 2.3s); #4061 Kurum İçi Mesajlar FAB'ında da aynı animasyon (zümrüt renk, `--fab-ripple-rgb`).
- [x] #4064 — `Geçmiş Faaliyet` → `Geçmiş Faaliyetler`; #4065 banner 1. satır (kicker) seçili butonun metni.
- [x] #4063 (mobil) — chip'ler 3 sütun tek satır, küçük; #4062 (mobil) banner alt yazısı küçük (`edevlet-banner-subtitle`, iki sayfa).
- [x] #4066 — Faaliyet Tipi Sil onay popup'ı (başlık çizgili, `İptal`/`Sil`); #4071/#4072 Düzenle ve İptal Et popup başlıklarına çizgi.
- [x] #4067 (mobil) — Faaliyet Tipi Ekle textbox tam satır, altında Ekle/Düzenle/Sil; #4069 (mobil) form placeholder'ları biraz küçük.
- [x] #4068 — Ekle (koyu turkuaz, `Plus`) ve Sil (`Trash2`) butonlarına ikon.
- [x] Doğrulama: `tsc -b` + lint (0 error, 13 mevcut hook warning).

## Round 1410 — Doing'e eklenen #4054 r2 / #4056-#4060

- [x] #4054 r2 — Açıklama placeholder `Faaliyet açıklamasını giriniz...`.
- [x] #4059 — WhatsApp: aynı birime daha önce gönderilmiş ve henüz incelenmemişse İncelemeye Gönder popup'ı "…'ne zaten gönderilmiştir. Mesaj henüz incelenmemiştir." (birim yeşil), Onayla yok, tek `Kapat` (`pendingDepartmentReviewDepartmentIds`).
- [x] #4057 — e-Devlet liste kolon sırası: Faaliyet No, Faaliyet Tipi, Tarih, Açıklama, Mahalle, Cadde/Sokak.
- [x] #4056 — e-Devlet oluştur: Adres Bilgisi `*` yok; Mahalle zorunlu değil (seçilirse Cadde zorunlu). Backend validator `Neighborhood` kuralı kaldırıldı, `Street` yalnız mahalle varsa zorunlu.
- [x] #4058 — `Faaliyet Tipi Ekle` ve `Açıklama` başlıklarından sonra ipucuyla arasına boşluk (`ml-1`).
- [x] #4060 — Bildirim varken WhatsApp bildirim FAB'ı ve İncelenmesi Gereken Mesaj FAB'ında dışa doğru yayılan halka animasyonu (`fab-notify-ripple`, reduced-motion'da kapalı).
- [x] Doğrulama: `tsc -b` + lint (0 error, 13 mevcut hook warning), `dotnet build` temiz.

## Round 1409 — Doing'e eklenen #4044 / #4045 / #4046-#4055

- [x] #4045 — Görev detayı Süreç: Yapılmakta'ya alınmış görev yeniden Tamamlandı/İptal olduysa ikinci `Durum Değişikliği` satırı (Yapılmakta → Tamamlanan/İptal), aynı tasarım.
- [x] #4044 — Görev Ekleri: birden fazla ek varsa yükseklik `max-h-[5.25rem]`.
- [x] #4049 — e-Devlet Faaliyet Planları Listesi grid başlık zemini diğer gridler gibi tek şerit (`edevlet-plans-table` ortak başlık CSS listelerine eklendi).
- [x] #4046/#4047 — Liste chip'leri: Günlük yeşil (`scope-chip--completed`), Geçmiş turuncu (`--overdue`), sonuna `Tümü` (`view=all`). İki kart çelişiyordu (mavi/yeşil); sonraki karttaki yeşil uygulandı.
- [x] #4048 — İki e-Devlet banner alt yazısı `text-sm`.
- [x] #4054 — Faaliyet tipi placeholder `Faaliyet tipi seçiniz`; #4050 Faaliyet Tipi `SingleSelectDropdown`.
- [x] #4051 — Açıklama ipucu `(max 400 karakter) *`; limit 100→400 (FE + backend validator).
- [x] #4053 — `Faaliyet Tipi Ekle (max 100 karakter)`; limit 50→100 (FE + backend).
- [x] #4052 — Adres: Mahalle `SingleSelectDropdown`, Cadde/Sokak `CbsStreetNoDropdowns hideStreetNo`; `(Max 50 Karakter)` kalktı.
- [x] #4055 — Faaliyet tipi adı ve Açıklama blur'da yalnız ilk harf büyük (`toSentenceCaseTr`).
- [ ] #4036 — popup titreme: kullanıcı doğrulaması bekleniyor.
- [x] Doğrulama: `tsc -b` + lint (0 error, 13 mevcut hook warning), `dotnet build` temiz.

## Round 1408 — Doing'e eklenen #4036 / #4039 / #4040 / #4041 / #4042 / #4043

- [x] #4043 — Talep Yönlenme Sebebi satırında yalnız sebep (birim adı ve `/` kaldırıldı); JobsPage + TasksPage.
- [x] #4039 — Yeniden yönlendirilmiş (`forwardCount >= 2`) talepte Talep Yönlenme Sebebi satırı yok.
- [x] #4042 — Talep Yapılan Birim: 1 kez yönlendirilmişse yönlendiren birim (`forwardedFromDepartmentName`), yeniden yönlendirilmişse gönderilen (güncel hedef) birim. `JobDetailResponse.ForwardCount/ForwardedFromDepartmentName` (audit `JobTargetForwarded` `Details` içindeki `From=`).
- [x] #4041 — Bildirimlerde `Talep No: ` / `Vatandaş Talep No: ` öneki kaldırıldı (`GetNotificationsQuery`).
- [x] #4040 — Onayla ve Personel Ata: personel listesi varsa personel seçilmeden Onayla pasif (JobsPage + IncomingRequestsPage).
- [~] #4036 — Detay popup'ında kaydırma titremesi: yerelde yeniden üretilemedi; kaydırma gövdesi kendi katmanına alındı (`will-change/translateZ`). Testtim'de doğrulanmadı — sürerse kart yeniden açılmalı.
- [x] Doğrulama: `tsc -b` + lint (0 error, 13 mevcut hook warning), `dotnet build` temiz.

## Round 1407 — Doing'e eklenen #4005 r3 / #4038

- [x] #4005 r3 — FAB aralığı kök neden: boş `WhatsAppDepartmentReviewFab` sarmalayıcı div'i flex öğesi olarak WA ile Kurum İçi arasına ikinci boşluk ekliyordu. `.fixed-fab-stack > div:empty { display:none }`; WA panel `right` değerleri bir boşluk kadar telafi edildi. Önceki turdaki citizen gap değişikliği geri alındı (0.75rem).
- [x] #4038 — Birim dışı talep: hedef birim talebi talep sahibine geri yönlendirirse sahip birim 1 kez daha yönlendirebilir. Backend `ForwardJobTargetCommand`: sahibe yönlendirme serbest, max yönlendirme 1 (ilki sahibe ise 2; `JobTargetForwarded` denetim kayıtlarından sayılır). FE: `forwardedBackToOwnerDetail`, ilk yönlendirmede sahip birim seçenekte.
- [x] Doğrulama: `tsc -b` + lint (0 error, 13 mevcut hook warning), `dotnet build` temiz.

## Round 1406 — Doing'e eklenen #4005 r2 / #4033 / #4034 / #4035

- [x] #4005 r2 — Vatandaş Paneli: WhatsApp FAB ile Kurum İçi Mesajlar FAB arası `0.75rem → 0.5rem`; WA paneli aynı yerde kalsın diye `right` telafisi.
- [x] #4035 — Vatandaş Bilgi Listesi popup Durum alt tarihi Vatandaş Talepleri gridiyle aynı (`getCitizenGridStatusDateUtc`); `CitizenConversationTicketDto.TargetApprovedAtUtc` eklendi.
- [x] #4034 — Detay popup'larında pasif butonlar gizlendi (MyRequestDetailHeader, JobsPage detay header, TasksPage detay Yönlendir/Durum Değiştir). Grid satırlarındaki pasif butonlar kalır.
- [x] #4033 — Birim dışı talep: hedef birim yöneticisi onayladıysa talep sahibi tarafı iptal edemez; backend `CancelJobCommand` kuralı + Taleplerim detayında İptal Et gizli (`isDepartmentOutgoingTargetApprovedDetail` genişledi).
- [ ] #4025 r2 — kullanıcı Done'a taşımayı bekliyor (önceki tur).
- [x] Doğrulama: frontend `tsc -b` + lint (0 error, 13 mevcut hook warning), `dotnet build` temiz.

## Round 1405 — Doing'e eklenen #4025 r2

- [x] #4025 r2 — Yönetici Notu silme popup başlığı `Notu Sil`, altında ayırıcı çizgi (`titleDivider`).
- [x] Doğrulama: `tsc -b` + lint (0 error, 13 mevcut hook warning).

## Round 1404 — Doing'e eklenen #3991 r5 / #4022 r2 / #4023 / #4024 / #4025 / #4026-#4031 / #3983 / #4032

- [x] #3991 r5 — Onaylanan grid İşlemler sütunu sabit `8.75rem`; artan genişlik diğer sütunlara dağılır.
- [x] #4022 r2 — Taleplerim düzenleme: Cadde/Sokak biraz geniş, No biraz dar, `(max 400 karakter)` kaldırıldı.
- [x] #4023 — Yönetici Notu textbox yazı boyutu `0.8125rem`.
- [x] #4025 — Not varsa `Değiştir` ve `Sil` ayrı butonlar, not kutusunun sağ altında (`ManagerNotesSection`).
- [x] #4024 — Çok notlu Yönetici Notu: yeni `jobmanagernotes` tablosu (job+yazar tekil), her yönetici yalnız kendi notunu ekler/değiştirir/siler; başlık satırı `Ad · tarih`, altında not. `Job.ManagerNote` salt-okunur tüketiciler için birleşik metin. Migration mevcut notları taşır.
- [x] #4031 / #4030 / #4026 / #4027 / #4028 / #4029 — Sayfa Yetkileri: `PAGE_ROLE_RESTRICTIONS` ile izin verilen roller dışındaki hücreler Pasif + disabled (normalize'da zorla kapanır).
- [x] #3983 — Ekrana Yansıt: Sistem Yöneticisi + adında "Bilgi İşlem" geçen birimin Birim Yöneticisi/Sorumluları; etiket altı `(Sadece Bilgi İşlem)`.
- [x] #4032 — Birim Yöneticisi anasayfası: `Mahallelerdeki Tüm Talepler` pie (yalnız kendi birimleri, drilldown dahil); sıra Gelen, Giden, Mahalle, Taleplerim, Vatandaş Talep Kanalları, Görevlerim.
- [x] Doğrulama: frontend build + lint (0 error, 13 mevcut hook warning), `dotnet build` temiz. Yerel DB/Docker yok: migration SQL ve ekranlar testtim'de doğrulanacak.

## Round 1403 — Doing'e eklenen #4020 / #4021 / #4022 / #3991 r4 / #4011

- [x] #4020 — Grid Durum "Onay Bekleyen" hapı, aktif "Onay Bekleyen Talepler" butonuyla aynı gri tona alındı (`getStatusPillClass` pendingApproval).
- [x] #4021 — Birime Gelen sayfasında yalnız nav rozeti artışı ses çalar; liste kimliği hook'u kaldırıldı (sekme/filtre değişince çift ses).
- [x] #4022 — Taleplerim detay: Düzenle koyu turkuaz, Adres Bilgileri düzenleme düzeni VT Düzenle ile aynı, Dosya ekle butonu biraz küçük (`myRequestsEditStyle`).
- [x] #3991 r4 — Onaylanan grid başlık yüksekliği: boş durum `colSpan` 9 yerine 8 (kök neden); wrapper header gradient yaması kaldırıldı.
- [x] #4011 — Yönetici Notu "Not Ekle" pasifken soluk değil (`disabled:opacity-100`, JobsPage).
- [x] Doğrulama: frontend build + lint (0 error, 13 mevcut hook warning).

## Round 1402 — Doing'e eklenen #3991 r3 / #4019

- [x] #3991 r3 — Birime Gelen Onaylanan grid başlık zemini tablo sütunları kısa kalsa da panelin sağ kenarına uzatıldı.
- [x] #4019 — Birime Gelen Yapılmakta gridinde Görevi Yapan değeri çok az büyütüldü.
- [x] Doğrulama: frontend build + lint (0 error, 13 mevcut hook warning); frontend incelemesinde bulgu yok.

## Round 1401 — Doing'e eklenen #4018

- [x] #4018 — Birimden Giden sayfasında nav rozeti ve liste yenilemesinin çift ses üretmesi engellendi; yeni kayıt sesi sayfa hook'undan tek kez çalıyor.
- [x] Doğrulama: frontend build + lint (0 error, 13 mevcut hook warning); frontend incelemesinde bulgu yok.

## Round 1400 — Doing'e eklenen #4015 / #4016 / #4017

- [x] #4015 — Birimden Giden Yapılmakta gridinden Görevi Yapan sütunu kaldırıldı.
- [x] #4016 — Birimden Giden Bekleyen gridinden Son Tarih sütunu kaldırıldı.
- [x] #4017 — Son tarih seçilmeyen onay bekleyen taleplere oluşturma anından varsayılan SLA son tarihi atanıyor.
- [x] Doğrulama: backend build + 287 test; frontend build + lint (0 error, 13 mevcut hook warning); backend/frontend incelemesinde bulgu yok.

## Round 1399 — Doing: #4005 / #3994 / #4009–#4014 / #4002 / #4008

- [x] #4005 — WhatsApp ve kurum içi mesaj FAB aralığı azaltıldı.
- [x] #3994 — Dönem altı kutular daraltıldı, başlıklar büyütüldü.
- [x] #4009 — Birim dışı sahip onayında yönetici dışındaki kullanıcıya uygun bildirim başlığı.
- [x] #4012 — Yönetici notu için görev sahibi/atanan kişinin bildirim sayacı feed ile hizalandı; kendi notu gizli.
- [x] #4013 — İlgili görevlerde Süreç ve Görev Bilgileri başlık çizgileri hizalandı.
- [x] #4014 — Taleplerim Tamamlanan detayında Düzenle gizlendi.
- [x] #4010 — Yönetici Notu, Görevi Atayan Yönetici altında ayrı satır.
- [x] #4011 — Not Ekle boşken de yeşil; boş not kaydı pasif kalır.
- [x] #4002 — Birim talebi adres etiketlerinin alt çizgileri hücre genişliğinde.
- [x] #4008 — Onay Bekleyen dışındaki eksik durum tarihleri ve aktif tarih renkleri düzeltildi.
- [x] Doğrulama: backend build + 286 test; frontend build + lint (0 error, 13 mevcut hook warning); gstack inceleme bulguları düzeltildi.
- [x] Testtim deploy: `367f53ed` ile tamamlandı; health/database sağlıklı.

## Round 1398 — #3999 / #3991 r2 / #4006 / #4007

- [x] `6abea98f` / #3999 — Taleplerim Birim Dışı Onay Bekleyen, Giden aynı chip’te.
- [x] `6abe9fc7` / #3991 — Gelen Onaylanan header paging gibi tam genişlik.
- [x] `6abeb215` / #4006 — Bildirim: Birim Dışı Talep oluşturuldu.
- [x] `6abeb281` / #4007 — Bildirim başlıklarının sonuna nokta.

## Round 1397 — #3994 r2 / #4001 r2 / #4003 / #4004 / #4005

- [x] `6abea2d2` / #3994 — Anasayfa dönem altı personel kutuları daha geniş.
- [x] `6abeabb7` / #4001 — Yapılmakta detay Düzenle: MyRequestDetailModal `onEdit` kapalı.
- [x] `6abeaf61` / #4003 — Rutin Görev Oluştur: Başlık → Görev Başlığı.
- [x] `6abeafaf` / #4004 — WA / kurum içi FAB biraz yukarı.
- [x] `6abeaff6` / #4005 — Vatandaş Paneli FAB kaydır düğmesiyle çakışmaz.

## Round 1396 — #4000 / #4001 / #4002

- [x] `6abeaa72` / #4000 — Talep Oluştur’da bildirim sesi yok.
- [x] `6abeabb7` / #4001 — Taleplerim Yapılmakta detayda Düzenle yok.
- [x] `6abeac27` / #4002 — Birim içi/dışı Adres başlıkları vatandaş ile aynı sola hiza.

## Round 1395 — #3985 r2 / #3990–#3998

- [x] `6abe8394` / #3985 — Dosya ekle: overlay input + cancel/focus pointer unlock.
- [x] `6abe987b` / #3990 — Gelen Yapılmakta/Geciken/Tümü İşlemler: yalnız Detaylar.
- [x] `6abe9fc7` / #3991 — Gelen Onaylanan header sağ köşe + dar İşlemler.
- [x] `6abea0b6` / #3992 — Gelen Tamamlanan Görevi Yapan değeri biraz büyük.
- [x] `6abea2bf` / #3993 — Anasayfa altı kalın menü çizgisi.
- [x] `6abea2d2` / #3994 — Anasayfa dönem kutucuk başlığı taşmaz.
- [x] `6abea453` / #3995 — Giden'den aynı birim talepleri çıktı; gelen'de kalır.
- [x] `6abea5ef` / #3996 — Gelen banner alt yazı durumlarına göre.
- [x] `6abea7b3` / #3997 — (OPSİYONEL) → (İSTEĞE BAĞLI).
- [x] `6abea806` / #3998 — Talep Oluştur ana başlıkları biraz küçük.

## Round 1394 — #3988 / #3989 / #3985 / #3984 / #3986 / #3987

- [x] `6abe94d2` / #3988 — Birimden Giden Onaylanan chip: Birim Dışı Onay Bekleyen Talepler.
- [x] `6abe97fc` / #3989 — Giden Geciken Durum: Yapılmakta (Geciken) + küçük punto.
- [x] `6abe8394` / #3985 — Dosya ekle iptal sonrası input remount; Trello yorumu.
- [x] `6abe82eb` / #3984 — Ekrana Yansıt: Görev No soluna Talep No.
- [x] `6abe8be7` / #3986 — Gelen Onaylanan'dan İşleme Alındı çıktı.
- [x] `6abe8fc8` / #3987 — Yerel kullanıcı e-posta/parola autofill kapalı, placeholder görünür.

## Round 1393 — #3975

- [x] `6abe58f8` / #3975 — Mesaj Onayı Notu Düzenle sonrası açık popup Güncellenen/Güncelleyen satırlarını yeniler.

## Round 1392 — testtim ayrı lisans bundle

- [x] Testtim `CCC_LICENSE_BUNDLE_ID_PREFIX=com.lumespec.ccc.testtim` — prod `com.lumespec.ccc` kalır.

## Round 1391 — #3966 r5

- [x] `6abe10ee` / #3966 — Mesaj Onayı Bekleyen Tamamlama Notu Görevlerim Kaydet sonrası task.Notes.

## Round 1390 — #3974 r2 / #3960 r2 / #3966 r4

- [x] `6abe31fe` / #3974 — Yönlendirilen Birim = Durum Tamamlanan StatusPill.
- [x] `6abdfa8f` / #3960 — Görev eki yoksa Görev Eki Düzenleyen yok.
- [x] `6abe10ee` / #3966 — Görevlerim Tamamlama Notu Kaydet sonrası task.Notes.

## Round 1389 — #3970 r3 / #3974 / #3960 / #3968 / #3966 r3

- [x] `6abe1f32` / #3970 — Tümü'nden Yönlendirilen Birim/Notu kalktı; İade Sebebi Geldiği Yer'in sağında.
- [x] `6abe31fe` / #3974 — Yönlendirilen Birim değeri yeşil çerçevede.
- [x] `6abdfa8f` / #3960 — Mesaj Onayı Bekleyen detayda Görev Eki Sil/Ekle + Görev Eki Düzenleyen.
- [x] `6abe1bdc` / #3968 — Hedef yönetici onayladıysa iade detayında İptal yok.
- [x] `6abe10ee` / #3966 — Görevlerim textarea altındaki Düzenle kalktı; Kaydet notu yazar.

## Round 1388 — #3966 r2 / #3970 / #3973 / #3972 / #3969

- [x] `6abe10ee` / #3966 — Görevlerim onaysız not textarea altında koyu turkuaz Düzenle kaydeder.
- [x] `6abe1f32` / #3970 — İade Yönlendirilen/Tümü: İade Sebebi soluna Yönlendirilen Birim + Yönlendirme Notu.
- [x] `6abe236e` / #3973 — İade / Sms Onayı / Vatandaş Talepleri banner kicker = seçili chip.
- [x] `6abe2353` / #3972 — Hedef yönetici onayından sonra yönlendirilen talep listeden düşmez.
- [x] `6abe1ec4` / #3969 — Operatörün yönlendirdiği talep Yönlendirilen ve Tümü'nde görünür.

## Round 1387 — #3962 / #3966 / #3965

- [x] `6abe06b3` / #3962 — Görevlerim not düzenlemesi Mesaj Onayı'nda Güncellenen/Güncelleyen satırı açmaz; yalnız Notu Düzenle açar.
- [x] `6abe10ee` / #3966 — Görevlerim satır içi not textarea dar ve sola dayalı; Sil/Ekle biraz daha geniş.
- [x] `6abe100c` / #3965 — İade detayından operatör iptali yetki + modal hata; popup kapanır.

## Round 1386 — #3956 reopen / #3961 / #3957

- [x] `6abd087a` / #3956 — İade detayından iptal Bekleyen'den düşer, Tümü'ye gider; popup kapanır; yönlendir/düzenle/vatandaş mesaj satırları yok.
- [x] `6abdfb8d` / #3961 — Görevlerim onaysız not Düzenle satır içi; ek Sil/Ekle.
- [x] `6abdf1e1` / #3957 — WA balonunda http(s) link yeni sekmede açılır.

## Round 1385 — #3956 returned cancelled

- [x] `6abd087a` / #3956 — İade Bekleyen'den iptal düşer; Tümü detayında yönlendir/düzenle ve vatandaş mesaj satırları yok.

## Round 1384 — #3953 Graph fallback

- [x] `6abca3c1` / #3953 — WA görseli NAS+yerel yokken Meta Graph'tan geliyordu; uzak depo varken Graph kapandı.

## Round 1383 — #3953 remote-only WA media

- [x] `6abca3c1` / #3953 reopen — NAS/FTP doluysa WA gelen medya yalnız uzak sunucuda; başarılı yüklemeden sonra yerel silinir; GetMedia NAS/FTP okur.

## Round 1382 — SMS chips / NAS title / WA media / LDAP mail

- [x] `6abc1d0d` / #3949 — Mesai dışı yönetici SMS: ilk kutu + `{VatandaşTalepNo} no'lu {VatandaşTalepBaşlığı}` + ikinci kutu.
- [x] `6abc1d5f` / #3950 — Mesai dışı personel SMS: ilk kutu + `{GörevNo} no'lu {GörevBaşlığı}` + ikinci kutu; gönderimde görev verisi.
- [x] `6abc1dfa` / #3951 — Geciken personel SMS orta jetonları `{GörevNo} no'lu {GörevBaşlığı}`.
- [x] `6abca245` / #3952 — Dosya sunucusu başlığı sosyal medya eklerini kapsayacak şekilde güncellendi.
- [x] `6abca3c1` / #3953 — WA gelen medya NAS/FTP'de `{kanal}/{numara}/{dosya}`; webhook'u bekletmez.
- [x] `6abcb0e7` / #3954 — LDAP `mail` boşsa e-posta `"-"`, UPN kullanılmaz.

## Round 1381 — #3945 more pad

- [x] `6abc052c` / #3945 — Toggle açıkken dropdown altında boşluk `min-h-8` → `min-h-16`.

## Round 1380 — #3945 dropdown pad / #3948 apply

- [x] `6abc052c` / #3945 — Toggle açıkken dropdown altında çok az boşluk (`min-h-8`).
- [x] `6abc127f` / #3948 — SMTP arka plan zaten 7822b670; convert sonrası gereksiz ikinci update kaldırıldı.

## Round 1379 — #3945 dropdown / #3948 create latency

- [x] `6abc052c` / #3945 — Hariç tutulanlar: toggle açıkken dropdown helper’ın hemen altında.
- [x] `6abc127f` / #3948 — WA talep oluştur: SMTP/SMS/Graph HTTP’yi bekletmez.

## Round 1378 — #3945 spacer / #3946 task tokens

- [x] `6abc052c` / #3945 — Hariç tutulanlar: yardımcı metinden sonra boşluk (`min-h-20`).
- [x] `6abc05ff` / #3946 — Görev mailinde `{GörevNo}`/`{GörevBaşlığı}` görev no + görev başlığı dolar.

## Round 1377 — #3945 revert / #3947

- [x] `6abc052c` / #3945 — Hariç tutulanlar kutu yüksekliği eşitlemesi geri alındı.
- [x] `6abc08cf` / #3947 — Sayfa Yetkileri: Ayarlar, Log, Kullanıcılar, Birimler (sol menü sırası).

## Round 1376 — #3946

- [x] `6abc05ff` / #3946 — Görev ve geciken görev mail kutularında jeton {GörevNo}/{GörevBaşlığı}.

## Round 1375 — #3945

- [x] `6abc052c` / #3945 — Hariç tutulan kullanıcılar kutusu, geciken talep kutusuyla aynı yükseklik.

## Round 1374 — #3940 r4 / #3938 r4

- [x] `6abbf93e` / #3940 — Telefon No değeri `0.88rem` (çok az küçültüldü).
- [x] `6abbf86d` / #3938 — e-Posta değeri `0.88rem` (çok az küçültüldü).

## Round 1373 — #3941

- [x] `6abbfe71` / #3941 — Görevlerin Mail Gönderimi başlığı altına helper: görev sahibine gidecek mail konusu ve içeriği.

## Round 1372 — #3940 r3 / #3938 r3 / #3942 r2

- [x] `6abbf93e` / #3940 — Telefon No başlığı `0.7rem`, numara `0.95rem`.
- [x] `6abbf86d` / #3938 — e-Posta başlığı `0.7rem`, değer `0.95rem`.
- [x] `6abbfef5` / #3942 — Gelen talep kutu başlığı `text-lg` (diğer kutularla aynı).

## Round 1371 — #3943 / #3944

- [x] `6abbff99` / #3943 — Gelen talep kutusunun sağına Görevlerin Mail Gönderimi (atama maili, ayrı şablon).
- [x] `6abc0070` / #3944 — Hariç tutulan kullanıcılar kutusu en alta alındı.

## Round 1370 — #3940 r2 / #3938 r2 / #3942

- [x] `6abbf93e` / #3940 — Kurum içi SMS: Telefon No başlığı biraz küçük, numara biraz büyük.
- [x] `6abbf86d` / #3938 — Mail Log: e-Posta başlığı biraz küçük, e-posta değeri biraz büyük.
- [x] `6abbfef5` / #3942 — Mail Bildirimi ilk kutu başlığı: Birime Gelen Taleplerin Mail Gönderimi.

## Round 1369 — #3938 / #3940 / #3939

- [x] `6abbf86d` / #3938 — Mail Log: Mail Adresi kolonu kalktı; e-Posta Personel Adı altında.
- [x] `6abbf93e` / #3940 — Kurum İçi SMS: Telefon No kolonu kalktı; numara Personel Adı altında.
- [x] `6abbf909` / #3939 — Sol menü: Birimler ile Log yer değiştirdi (Ayarlar, Log, Kullanıcılar, Birimler).

## Round 1368 — #3935 / #3936 / #3937

- [x] `6abbf5cc` / #3935 — Aynı e-posta birden çok kullanıcıya; uniqueness uyarısı kaldırıldı.
- [x] `6abbf756` / #3936 — Geçmişte gecikmiş taleplere geciken mail gitmez (imleç).
- [x] `6abbf7a7` / #3937 — Mail Log: Mail İçeriği sağına İşlem (Başarılı/Başarısız).

## Round 1367 — #3934

- [x] `6abbef0f` / #3934 — Gelen talep maili: alıcı e-posta boşsa sessiz atlama yok; mail loguna hata satırı.

## Round 1366 — #3933

- [x] `6abbda1e` / #3933 — Mail içeriği jetonu `{TalepNo} no'lu {TalepBaşlığı}`; gönderimde talep başlığı dolar.

## Round 1365 — #3929 / #3930 / #3931 / #3932

- [x] `6abbbd12` / #3929 — Mail içeriği textarea yüksekliği + satır sonu.
- [x] `6abbc3f5` / #3930 — Log'da Mail Log sekmesi (`mailoutboundlogs`).
- [x] `6abbc54f` / #3931 — Kurum içi SMS Tür: Geciken / Mesai dışı (yönetici/personel yok).
- [x] `6abbc62a` / #3932 — Kurum içi SMS: Talep No, Personel Adı, Telefon No, Tarih.

## Round 1364 — #3921 reopen / #3926 / #3927 / #3928

- [x] `6abbadf0` / #3921 — Hariç tutulan kullanıcı dropdown satır yüksekliği ve punto küçültüldü.
- [x] `6abbb863` / #3926 — Mail Bildirimi başlığı sağında Aktif/Pasif (varsayılan pasif).
- [x] `6abbb8c1` / #3927 — Hariç tutulan / geciken talep / geciken görev kutularına Kaydet.
- [x] `6abbb9b0` / #3928 — Mail Bildirimi | Hariç tutulan ve Geciken talep | Geciken görev 2×2.

## Round 1363b — #3925 / #3924

- [x] `6abbb040` / #3925 — Geciken Görevlerin Mail Gönderimi kutusu (varsayılan pasif) + `{TalepNo}`.
- [x] `6abbaf54` / #3924 — Geciken görev maili: müdür/sorumlu/VTY başkasına atadıysa görev sahibine.

## Round 1363 — #3915 r3 / #3920 / #3918 / #3921 / #3919 / #3922 / #3923

- [x] `6abb9000` / #3915 — Test e-posta Gönder popup'ı hemen kapanır.
- [x] `6abbabf7` / #3920 — Ayarlar'da yönlendirme sağına Mail Bildirimi sekmesi + `{TalepNo}` şablonları.
- [x] `6abba63e` / #3918 — Birime gelen talep maili müdür / sorumlu / VTY.
- [x] `6abbadf0` / #3921 — Hariç tutulan kullanıcılar kutusu (varsayılan pasif).
- [x] `6abbaab9` / #3919 — Müdür/sorumlu/VTY başkasına atayınca görev sahibine mail.
- [x] `6abbaec3` / #3922 — Geciken talepler mail kutusu + şablon (varsayılan pasif).
- [x] `6abbaf1e` / #3923 — Geciken talep maili müdür / sorumlu / VTY.

## Round 1362 — #3916 r2 / #3915 r2

- [x] `6abb91a7` / #3916 — Kullanıcılar grid e-Posta başlık rengi beyaz.
- [x] `6abb9000` / #3915 — SMTP test `Failure sending mail.` → MailKit STARTTLS + Türkçe hata.

## Round 1361 — #3913 / #3916 / #3915 / #3914 / #3912

- [x] `6abb8ce8` / #3913 — Vatandaş Paneli + Ayarlar sağ alt FAB biraz yukarı.
- [x] `6abb91a7` / #3916 — Kullanıcılar grid: Cep Telefonu No altında e-Posta; LDAP salt okunur.
- [x] `6abb9000` / #3915 — Test e-postası gönder: alıcı popup + başlık altı çizgi.
- [x] `6abb8d79` / #3914 — Kurum İçi Mesajlar kutusu yalnız internal lisans açıkken.
- [x] `6abb7d4c` / #3912 — 24s kapalı otomatik durum: Beklemede + Düzenle / Onaylayan Personel / Mesajı Gönder.

## Round 1360 — #3912 r2 24s Pending butonları

- [x] `6abb7d4c` / #3912 — 24s kapalı talep WA'sı Beklemede: Düzenle, Onaylayan Personel, Mesajı Gönder.

## Round 1359 — #3909 r2 / #3906 / #3912

- [x] `6abb6ed4` / #3909 — Mail SMTP Default/Specify yok; Kullanıcı Adı / Parola / Gönderen adresi.
- [x] `6abb64a2` / #3906 — Gönderen adresinden sonra SMTP test satırı + deneme e-postası API.
- [x] `6abb7d4c` / #3912 — 24s penceresi kapalıyken otomatik talep WA'sı gönderilmez (Failed balon yok).

## Round 1358 — #3908 r2 Gecikti mi?

- [x] `6abb6d8b` / #3908 — Liste checkbox etiketi `Gecikti Mi` → `Gecikti mi?`

## Round 1357 — #3911 / #3909 / #3910 / #3908

- [x] `6abb73a4` / #3911 — Tamamlama Notunu Düzenle başlığı küçük punto.
- [x] `6abb6ed4` / #3909 — Ayarlar Kurum: Syslog sağında Mail Bildirimi kutusu + SMTP formu.
- [x] `6abb7344` / #3910 — Görevlerim onaysız düzenlemede split satır yok; Tamamlama Notu yeşil güncellenir.
- [x] `6abb6d8b` / #3908 — Birime Gelen / Görevlerim / Birimdeki / Personelimin chip'lerden sonra Gecikti Mi.

## Round 1356 — #3905 r2 / #3907 r2

- [x] `6abb62ee` / #3905 — Tamamlama Notu Güncelleyen başlık + değer yeşil (`tone: completion`).
- [x] `6abb64ab` / #3907 — Görevlerim onaysız Tamamlama Notu Düzenle koyu turkuaz `#007985`.

## Round 1355 — #3904 r2 Birime Gelen Yapılmakta tarihi

- [x] `6abb55ff` / #3904 — Birime Gelen kendi `toExternalRow`'unda `targetApprovedAtUtc` yoktu; Hedef onay tarihi artık Durum altında.

## Round 1354 — Trello Doing (2 web)

- [x] `6abb64ab` / #3907 — Görevlerim detay: onaylanmamış Tamamlama Notu için Düzenle (yalnız not).
- [x] `6abb62ee` / #3905 — Mesaj Onayı detay: düzenlenen not → Güncellenen Tamamlama Notu + Güncelleyen.

## Round 1353 — Trello Doing (3 web)

- [x] `6abb525f` / #3903 — WA Talep Oluştur: TR sabit hat (`+90 232…`) Sierra Leone sanılmasın.
- [x] `6abb4e9c` / #3902 — Birime Gelen + Vatandaş Talepleri Yapılmakta tarihi = hedef yönetici onayı.
- [x] `6abb55ff` / #3904 — Görevlerim / Birimdeki / Personelimin Yapılmakta tarihi = aynı onay.

## Round 1352 — #3901 Sistemde ara talep başlığı

- [x] `6aba5e9c` — Vatandaş işi arama sonucunda talep başlığı (`job.title`) durum satırının sağında yeşil (`--color-primary`).

## Round 1351 — #3897 r4 `d97545b2`

- [x] `6aba230c` — Sistemde ara vatandaş işi (Operatör + diğer yetkiler, Birime Gelen dahil): başlık adı, sağda VT, alt satır telefon.

## Round 1350 — Trello Doing (4 web) `c88c84dd`

- [x] `6aba3dfb` — Sistemde ara ad/telefon contains (`+90`, `0554`).
- [x] `6aba230c` r3 — VT no sonuç başlığının **sağında**.
- [x] `6aba3f35` / #3899 — Geciken SMS: cursor atlaması kalktı; 1 dk poll + son tarih değişince hemen; Trello yorumu yazıldı.
- [x] `6aba449a` — Kurum İçi Giden SMS grid `OverdueManager`/`OverdueStaff`.

## Round 1349 — #3896/#3897 reopen + Görev detay Son Tarih düzenleyenler (`f77f9308`)

- [x] Görevlerim detay Süreç `Son Tarih` yanında `(Ad)` / `(Düzenleyenler)` — `TaskDetailResponse.DueDateChanges`, paylaşımlı `JobDueDateChangeResolver`.
- [x] `#3896` r2 / `6aba1ee8` — aktif durum tarihi `text-inherit` (koyu pill'de beyaz).
- [x] `#3897` r2 / `6aba230c` — Sistemde ara Vatandaş Talepleri başlığında `VT-…` numarası.
- [x] Mesaj Onayı reopen Süreç Durum vatandaş etiketi (`d92e26db`, kullanıcı isteği VT-2026-374).

## Round 1348 — Trello Doing (2 web)

- [x] `#3896` / `6aba1ee8` — Grid Durum alt satır: İşleme Alındı/Yapılmakta `updatedAtUtc` (`getCitizenGridStatusDateUtc`).
- [x] `#3897` / `6aba230c` — Sistemde ara vatandaş job listesi + `/social?jobId=` detay; mesaj dedupe.

## Round 1347 — Trello Doing (1 web)

- [x] `#3894` / `6aba0634` — Vatandaş Talepleri grid varsayılan sıra `statusAtUtc` desc (Durum zamanı).

## Round 1346 — Trello Doing (2 web)

- [x] `#3893` / `6ab9f723` — Mobil grid: yönlendirilen talepte Talep No altı rozet + öncelik satırı `table-number-cell--forwarded`.
- [x] `#3892` / `6ab98510` — Görevlerim detay: bekleyen `(Ek süre talebi Ad)`; onayda Son Tarih başlığında `(onaylayan)`.

## Round 1345 — #3887/#3890 ikinci reopen kök neden

- #3887: «Vatandaşa Gönderilecek» satırı rozet padding'i yüzünden 2 px taşıp 3 satıra kırılıyordu; satırlar `whitespace-nowrap` (testtim'de DOM ölçümüyle doğrulandı).
- #3890: Görev son tarihi değişince görev + talep senkron audit'i aynı saniyede 2 satır üretiyordu → tek düzenlemede ad yerine «Düzenleyenler». Aynı aktör ≤10 sn tek satır.
- Yan bulgu: `/notifications/unread-count` 500 (`ShouldCountAuditAsUnread` LINQ'ta çevrilemiyor, 11 Eylül'den beri); kural belleğe alındı.

## Round 1340 — mobil mesai saat kutuları

- Ayarlar Kurum Mesai saatleri: ≤1023px açılış/kapanış saat kutuları daraltıldı, kart dışına taşmaz (#6ab94626).

## Round 1339 — Trello Doing (2 web)

- Zamanlı Yedek popup başlığının altında çizgi (#6ab661d0).
- Whatsapp Mesaj Logları mobilde sütunlar içeriğe açılır, yatay kayar; başlıklar üst üste binmez (#6ab94034).

## Round 1338 — mobil grid başlığı tek parça

- ≤1023px grid başlık gradienti `thead`'de, hücreler saydam. Hücre başına gradient sütunları bloklara ayırıyordu.

## Round 1337 — WhatsApp liste saati (gelen mesaj)

- Liste saati ve sırası konuşmada görünen son balondur; vatandaşın bugün yazdığı mesaj da sayılır. Eskiden yalnız giden balona bakılıyordu.

## Round 1336 — iPhone saat kutusunda klavye

- Başlama saatinde iPhone klavyesi yazarken kapanmasın. Masaüstü imleç davranışı aynı.

## Round 1335 — zamanlı yedek saati maskesi

- Başlama saatinde `:` kaybolmaz. Boş haneler `_` olur (`__:__`, `1_:__`, `13:2_`).

## Round 1334 — zamanlı yedek saati soldan sağa

- Başlama saati rakamları soldan sağa birikir. Tarayıcı saat kutusunun sağdan sola yazması kalktı.

## Round 1333 — zamanlı yedek saat listesini geri al

- Popup başlığında çizgi yok. Özel saat/dakika listesi kalktı; yeniden tarayıcı saat kutusu.

## Round 1332 — zamanlı yedek linki, çizgi geri al, bildirim sayfalama sola

- Zamanlı Yedek popup başlık çizgisi ve saat listesi el imleci geri alındı.
- Anahtar açıkken sağında «Gün ve Saatleri değiştir» popup'ı açar.
- Bildirim modalı sayfa numarası ve okları sola dayalı.

## Round 1331 — WhatsApp liste saati (onaylanan otomatik mesaj)

- Operatörün gönderdiği Tamamlandı/İptal şablonu, güncellenen saatiyle listeyi sıralar.
- Serbest bırakma konuşma detayıyla aynı (`JobId` veya `SourceRefId`). Açık konuşma liste saatini balondan yazar.

## Round 1330 — yedek saat imleci, bildirim sayfalama, mesai dışı kutu

- Zamanlı Yedek başlığı altı çizgi; saat seçiminde el imleci.
- Bildirim modalı sayfa numarası ve okları bar içinde kalır.
- Yalnız mesai dışı SMS kutuları 8.75rem; geciken kutular 12rem.

## Round 1329 — SMS kutusu, zamanlı yedek, geciken SMS

- Mesai dışı ve geciken SMS kutuları 12rem → 10rem.
- Veritabanı yedeği: Zamanlı Yedek anahtarı, saat + gün popup, günde bir kez.
- Geciken SMS yalnız imleçten sonra geciken talep numarasına bir kez.

## Round 1328 — iPhone grid başlık rengi

- ≤1023px grid thead `background-attachment: fixed` kapatıldı. iPhone Safari/Chrome siyah bant basıyordu.

## Round 1327 — 1680×1050 sol menü rozeti

- Bildirim sayısı satırın sağına sabitlendi. Zoom layout'u büyütmüyor; sayı scrollport'ta kesilmiyor.

## Round 1326 — WhatsApp liste saati (Beklemede)

- Görünen Beklemede giden balonun saati listeye yazılır. Gizli terminal onay balonu yazılmaz.

## Round 1325 — Trello Doing (1 web)

- WhatsApp listesinde gün içi saat, açık konuşmadaki son iletilen mesajın saatidir.

## Round 1324 — Trello Doing (2 web)

- WhatsApp konuşma listesi son karşıya iletilen mesaja göre sıralanır; saat o mesajın saatidir.
- Dün ise listede `Dün`, daha eskiyse tarih yazılır.

## Round 1323 — Trello Doing (1 web)

- Whatsapp Mesaj Logları açıkken bildirim sesi çalmaz.

## Round 1322 — Trello Doing (1 web)

- Whatsapp Mesaj Logları: Gittiği Yer ve İnceleyen Personel yalnız Mesaj İncelemeye Gönderen filtresinde.

## Round 1321 — Trello Doing (1 web)

- Whatsapp Mesaj Logları: Mesaj İncelemeye Gönderen butonu seçilince kırmızı.
- İşlemi Yapan ardından Gittiği Yer ve İnceleyen Personel.

## Round 1320 — Trello Doing (3 web)

- Whatsapp Mesaj Logları durum çerçevesi biraz yükseldi.
- Mesajı İleten tıklanınca yazışma açılır; iletilen kayıt işaretlenir.
- Vatandaş Paneli Gecikti mi?: geciken talep mahalle, birim, etiket ve kanal pie'larında da görünür.

## Round 1319 — Trello Doing (4 web)

- Whatsapp Mesaj Logları: ad, durum ve yapan biraz dar; İşlem Tarihi daha geniş.
- Durum yazısı beyaz. Mesaj Onayı turuncusu Yapılmakta (Geciken) ile aynı.
- Mobilde Tüm Talep Durumları biraz genişledi.

## Round 1318 — Trello Doing (5 web)

- Whatsapp Mesaj Logları: İşlem Tarihi biraz geniş. Mesaj Onayı çerçevesi turuncu.
- Seçili filtre: Yanıt Verildi Yapan mavi, Mesaj Onayı turuncu, Mesajı İleten yeşil.
- Mobil Vatandaş Talepleri: Mobil Uygulama üst satır çipi ile aynı boy. Gecikti / Yönetici Onayı satırında üst boşluk.

## Round 1317 — Trello Doing (5 web)

- Mobilde yalnız Mobil Uygulama ve Tüm Talep Durumları biraz küçüldü.
- Whatsapp Mesaj Logları: seçili filtre bannerın ilk satırı. Başlık diğer gridlerle aynı yeşil.
- Durum çerçevesi yeşil / mavi / turkuaz. İşlem Tarihi takvim ikonlu, saniyesiz.

## Round 1316 — Trello Doing (10 web)

- Mobil Vatandaş Talepleri: Mobil Uygulama ve durum seçiminin e-Devlet ile aynı genişliği geri alındı. Yönetici Onayı etiketi sola tam satırda kaldı.
- Sayfa adı Whatsapp Mesaj Logları. Butonlar banner altında; grid filtre, sıralama ve sayfalama kullanır.
- Sütunlar: Sıra, Vatandaş Adı / Telefon No, Durum, İşlemi Yapan, İşlem Tarihi. Mesajı İleten iletilmiş WA kaydından gelir.
- Log gridlerinin ilk sütunu Sıra. Vatandaşa Giden SMS’te Talep No, Vatandaş Adı’nın solunda.

## Round 1315 — Trello Doing (9 web)

- Mobil Vatandaş Talepleri: Yönetici Onayı etiketi sola; Mobil Uygulama ve durum seçimi e-Devlet ile aynı genişlik.
- WhatsApp giden balonda İşleme Alındı sarı.
- Whatsapp Mesaj Onay Logları sayfası (Operatör, vatandaş lisansı).
- Tamamlandı/İptal ve düzenlenmeden iletilen mesajda Vatandaşa Giden Mesajı İleten.
- Log: Talep No/Görev No + Başlık; vatandaş SMS ilk sütun Vatandaş Adı.

## Yedek Kaydet — SMB girişi invariant kültür

- Kaydet, istek kültürü `tr` iken NTLMv2 `tim` → `TİM` yaptığı için doğru parolada da `STATUS_LOGON_FAILURE` dönüyordu. Oturum artık `RunWithInvariantCulture` içinde.

## Yedek parolası — Kaydet kutudaki değeri gönderir

- Kaydet, parola kutusundaki yazılmış değeri okur. Maske veya boş alan eski parolayı korur.
- Test sunucusundan `tim` ile paylaşım `Tire Iletisim Merkezi` / `testtim/veritabani_yedek` yazıldı.

## Round 1314 — Trello Doing (2 web)

- **#6ab421db:** Mobil sol menü soldan sağa kayarak açılır.
- **#6ab42290:** Mobil Çıkış butonu yalnız genişlikte biraz büyür.

## Round 1313 — Trello Doing (1 web)

- **#6ab40f1e:** Otomatik giden balonun üst başlığında kurum ve birim adı siyah. Gövde boyanmaz.

## Round 1312 — Trello Doing (2 web)

- **#6ab3e0ea:** Otomatik giden balonda kurum ve birim adının siyah rengi geri alındı.
- **#6ab3e40e:** Mobilde İleten Operatör üst satırdaysa veya saat alt satırdaysa kırılan bullet gizlenir.

## Round 1311 — Trello Doing (4 web)

- **#6ab3e0ea:** Otomatik giden balonda kurum adı ve birim adı siyah.
- **#6ab3e40e:** Mobilde İleten Operatör 10px, satır kırılmaz. Masaüstü aynı.
- **#6ab3e58a:** `Yapılan İş:` İleten Operatör ile aynı renk.
- **#6ab3e50e:** `Tamamlandı` İleten Operatör ile aynı renk.

## Round 1310 — Trello Doing (3 web)

- **#6ab3da96:** `/whatsapp` giden balonda İşleme Alındı mavi, Yapılmakta turuncu, Tamamlandı turkuaz, İptal Edildi kırmızı.
- **#6ab3db77:** Aynı balonda `Yapılan İş:` turkuaz, `Not:` kırmızı.
- **#6ab3c335:** Yedek sunucusu alan sırası ek sunucusundaki NAS bloğuyla aynı; bağlantı testi en altta.

## Round 1309 — Trello Doing (2 web)

- **#6ab3ae37:** Yedek sunucusu etiket `IP Adresi / Sunucu`. Paylaşım Adı altında Kök Klasör ve NAS bağlantı testi.
- **#6ab3b441:** Kaydet, paylaşımda `veritabani_yedek` klasörünü açar ve sıkıştırılmış yedeği içine yazar.

## Round 1308 — Trello Doing (1 web)

- **#6ab3665d:** Mobil WhatsApp balonunda birim · ad ve vatandaş adı 13px’ten 12px. Masaüstü ve telefon satırı aynı.

## Round 1307 — Trello Doing (1 web, reopen)

- **#6ab362d3:** Mobilde İncelemeye Gönder şablon satırına çıkmaz; genişliği alttaki mesaj kutusuyla aynı. Masaüstü değişmedi.

## Round 1306 — Trello Doing (1 web)

- **#6ab362d3:** Mobilde İncelemeye Gönder, alttaki mesaj kutusunun genişliğinde. Masaüstü değişmedi.

## Round 1305 — 1680×1050 sol menü rozeti

- Sol menü bildirim sayısı, sidebar zoom ters ölçeği yüzünden 1680×1050'de kesiliyordu. Rozet ölçüsü layout'ta ayrılıyor; görsel boy aynı.

## Round 1304 — Trello Doing (2 web, geri al)

- **#6ab28cfa:** Görevlerim'deki `Yapılmakta Olan Görevlerim` chip'i kaldırıldı. Bekleyen'in sağı yine Geciken.
- **#6ab28d84:** Birimdeki Görevler'deki `Yapılmakta Olan Görevler` chip'i kaldırıldı.

## Round 1303 — Trello Doing (4 web)

- **#6ab2811c:** `Mesaj incelendi` metninde operatör adı turuncu. Onaylayan adı yeşil kalır.
- **#6ab28cfa:** Görevlerim'de 2. chip `Yapılmakta Olan Görevlerim`; seçiliyken mavi.
- **#6ab28d84:** Birimdeki Görevler'de 2. chip `Yapılmakta Olan Görevler`; seçiliyken mavi.
- **#6ab28e14:** Geciken Görevlerim ve Geciken Görevler gridinde Durum, İşlemler'in solunda.

## Round 1302 — Trello Doing (1 web)

- **#6ab26b77:** Masaüstünde İncelemeye Gönder, Dosya ekle ile aynı satırda. Mobilde alt satırda kalır.

## Round 1301 — Trello Doing (1 web, reopen)

- **#6ab26637:** `Mesaj incelendi` açıklaması `incelemesi tamamlandı.` yerine `incelendi.` ile biter. Eski kayıtlar da aynı bitişe çekilir.

## Round 1300 — Trello Doing (2 web)

- **#6ab2637a reopen:** Yapılmakta altındaki cümle 24 saat sonra / hızlı tamamlanma metniyle değişti.
- **#6ab26637:** Zil metni `{Birim} {{onaylayan}} tarafından {operatör} personelinin ilettiği mesaj incelemesi tamamlandı.`

## Round 1299 — Trello Doing (3 web)

- **#6ab2627f reopen:** İncelendi Yap onayından sonra `Mesaj incelendi` incelemeye gönderen operatörün zilinde kalır.
- **#6ab2637a:** Ayarlar → Yapılmakta başlığının altında 24 saat / Meta kısıtı cümlesi.
- **#6ab265c7:** Aynı bildirim sayfa yenilenmeden zil listesine düşer.

## Round 1298 — Trello Doing (1 web)

- **#6ab2627f:** İncelendi Yap sonrası aynı `Mesaj incelendi` kaydı, incelemeye gönderen Vatandaş Talep Operatörünün ziline de düşer.

## Round 1297 — Trello Doing (3 web)

- **#6ab25e9f:** İnceleme balonu yalnız hedef birimin müdür, sorumlu ve VTY’sinde.
- **#6ab25af6:** Bu üçünde düğme `İncelendi Yap`.
- **#6ab25b70:** Zil metni `{Birim} {{kullanıcı}} tarafından mesaj incelemesi tamamlandı.`; kullanıcı adı yeşil.

## Round 1296 — Trello Doing (1 web)

- **#6ab23fb0:** İncelemeye Gönder açılan listesinde birim adı biraz sağa (sol padding 0.75rem).

## Round 1295 — Trello Doing (1 web)

- **#6ab23f79:** İncelemeye Gönder tetikleyicisinin solunda yeşil göz ikonu. Placeholder rengi slate-700.

## Round 1294 — Trello Doing (1 web, reopen)

- **#6ab23883 reopen:** `Mesaj incelendi` birim müdürünün zil listesinde. Köşe uyarısı yok. Operatör ziline gitmez.

## Round 1293 — Trello Doing (2 web)

- **#6ab23754:** İnceleme balonunda ad ve birim, İncelemeye Gönder'e basan operatöründür.
- **#6ab23883:** Müdür İncelendi Yap onaylayınca o operatörün zil listesine `Mesaj incelendi` düşer.

## Round 1292 — Trello Doing (1 web)

- **#6ab23335:** Masaüstünde İncelemeye Gönder açılan paneli +48px (önce +24). Mobil tetikleyiciyle aynı genişlikte kalır.

## Round 1291 — Trello Doing (1 web)

- **#6ab220c0:** Sorumlu / VTY `Bildirimi Temizle` yalnız kendi balonunu kapatır. Müdür `İncelendi Yap` onaylarsa bildirim sorumludan ve VTY'den de düşer.

## Round 1290 — Trello Doing (3 web)

- **#6ab21e10:** Vatandaşa Giden Cevaplar → Yapılmakta başlığında Aktif/Pasif. Pasifken Yapılmakta mesajı WhatsApp ve çağrı SMS'ine gitmez.
- **#6ab2212a:** WhatsApp dropdown placeholder `İncelemeye Gönder`.
- **#6ab221a7:** İncelemeye Gönder balonu birim sorumlusuna ve Vatandaş Talep Yöneticisine de gider; X altında `Bildirimi Temizle` (popup yok). Müdür `İncelendi Yap` + onay.

## Round 1289 — Trello Doing (2 web)

- **#6ab19450:** mobil (`≤1023px`) inceleme paneli dropdown ile aynı genişlikte; +24px yalnız masaüstü.
- **#6ab19108 reopen:** onay metni `Mesajı incelediğinizi onaylıyor musunuz?`

## Round 1288 — Trello Doing (3 web)

- **#6ab19108:** İncelemeyi Onayla metni `Mesaj incelemesini tamamladığınızı onaylıyor musunuz?`
- **#6ab18e55 reopen:** Vatandaş Talebi Oluştur popup'ından Mesajı İncelemeye Gönder kaldırıldı.
- **#6ab190a5 reopen:** placeholder rengi Dosya ekle ile aynı (`slate-700`).

## Round 1287 — Trello Doing (2 web)

- **#6ab190a5:** "Mesajı İncelemeye Gönder" kapalı placeholder metni siyah.
- **#6ab18e55 reopen:** talep oluşturma popup'ında dropdown alt satıra düşmez; Dosya ekle ile aynı satır.

## Round 1286 — Trello Doing (2 web)

- **#6ab18bd1:** WhatsApp baloncuğunda `İncelendi Yap` önce onay popup'ı açar (`İncelemeyi Onayla`,
  alt çizgi, `Mesaj incelemesi tamamlanmıştır. Onaylıyor musunuz?`). `Onayla` mevcut acknowledge'i çalıştırır.
- **#6ab18e55:** WhatsApp `Vatandaş Talebi Oluştur` popup'ında `Dosya ekle`nin sağında
  `Mesajı İncelemeye Gönder` dropdown'u (konuşma sayfasıyla aynı onay ve rozet).

## Round 1268 — Trello Doing (2 web, 1 mobil atlandı)

- **#6aa917e4:** Meta pazarlama deney grubu (`130472` / `part of an experiment`) `deliveryerror` metni
  Türkçeye çevrildi — BE `WhatsAppDeliveryErrorFormatter` + FE `formatWhatsAppDeliveryError`.
- **#6aaf7d54 reopen:** Mobil Uygulama Yetki modül kartları layout genişliğinin yarısı (`repeat(2, 1fr)`);
  `<900px` tek sütun.
- **Atlandı Doing'de:** `Tim mobil app de…` geciken talep drilldown (#6aa297c2) — `ccc_mobile`.

## Round 1267 — Trello Doing (4 kart: 1 BE medya arşivi, 3 web)

- **#6aac5ca5:** Gelen WA medyası webhook anında `uploads/` altına arşivlenir
  (`ReceiveWhatsAppWebhookCommand.ArchiveMediaAsync` + `ConversationLocalMediaStore` +
  `WhatsAppClient.DownloadMediaAsync`); `SocialMessagesController.GetMedia` yerel-önce okur ve
  Graph yanıtını ilk erişimde diske alır. Meta ~7-8 gün sonra 404 döndüğü için eski önizlemeler
  "Medya yüklenemedi" veriyordu. Sertleştirme: uzantı yalnız MIME beyaz listesinden (statik
  `uploads/` + `.html`/`.svg` = XSS), indirmede 20 s timeout + 25 MB tavan + `ResponseHeadersRead`,
  benzersiz `.tmp` adı, yinelenen teslimde `RetryMissingMediaArchivesAsync` telafisi.
- **#6a9c2d57:** Banner tarih butonunda ilk açılışta dikey scrollbar çakması — `DateTimePicker`
  panel konumu artık `useLayoutEffect` içinde doğrudan `dropdownRef.current.style`'a yazılıyor
  (state ile stil verince panel bir frame akış içinde kalıyordu).
- **#6aadd676:** WA bildirim FAB paneli dikey yığında (`--vt-only`, kaydır düğmesi yok) sağ
  kenardan taşıyordu → `right: -0.75rem`.
- **#6aaf7d54:** Mobil Uygulama Yetki matrisi düzenlenebilir checkbox'lara döndü; kalıcı alan
  `TenantSetting.MobileRolePageAccessJson` (migration `20260920190000`), `PUT
  /admin/tenants/{id}/mobile-role-page-access`, mobil uygulama `/auth/profile` yanıtından okur.
  Gridde sütunu olmayan rol/sayfa çifti (Manager × vatandaş, Reporter × kurum içi) normalize
  sırasında koşulsuz `false`; sütun listesi tek kaynak `mobileRolesForModule(module)`.

## Round 1266 — Trello Doing (1 web, #3692 3. tur)

- **#3692:** WA Vatandaş Talebi Oluştur — `Mahalle seçiniz` placeholder `Cadde seçiniz` ile aynı `0.64rem`.
- **Kök neden:** placeholder metni `SingleSelectDropdown` iç `span.truncate`'inde. Cadde/No kuralı
  yalnız dış `span.text-slate-400`'ü `0.72rem !important` yapıyordu → iç span `0.64rem`'e düşüyordu;
  Mahalle kuralı iç span'i de `0.72rem !important` ile sabitlediği için küçülmüyordu. Önceki iki tur
  `0.72 → 0.68 → 0.64` ile yalnız Cadde'yi küçültüp farkı büyütmüştü. İki kural da iç+dış span'i
  `0.64rem` alıyor.

## Round 1265 — Trello Doing (1 web)

- **#6aad1118:** Vatandaş Talepleri — Gecikti mi yanına Yönetici Onayı Bekleyen mi checkbox + grid filtresi.

## Round 1264 — Trello loop tick (1 web WA)

- **#6aad2479:** WA liste + detay başlık avatar `bg-emerald-200` (hafif koyu yeşil).

## Round 1263 — Trello Doing (1 web WA revert)

- **#6aad1118 revert:** kart "yaptığın değişikliği geri al" — telefon-only koyu yeşil avatar (liste + detay + CSS) geri alındı.

## Round 1262 — Trello Doing (1 web WA reopen)

- **#6aad1118 reopen:** telefon-only sol liste satırı avatar `bg-emerald-700`; detay başlık `emerald-800` + CSS modifier (önceki yalnız header Tailwind yeterli değildi — kart sol listeyi işaret ediyordu).

## Round 1261 — Trello Doing (2 web WA)

- **#6aad1654:** 24s penceresi kapalı Beklemede `Mesajı Gönder` → yalnız Meta şablon uyarısı (onay dialogu yok); `ConversationPanel` + `/whatsapp`.
- **#6aad1118:** Telefon-only konuşma detay header avatar `bg-emerald-700`.
- Atlandı Doing'de: Tim mobil harita renkleri + Mobil Uygulama Yetki.

## Round 1260 — iPhone görev eki yükleme (prod log analizi)

- **Kök neden:** iPhone Safari XHR multipart isteği sunucuya ulaşmıyordu (`onerror`); prod nginx'te `POST /attachments/tasks` iPhone kaydı yok.
- **Düzeltme:** `uploadAttachmentWithProgress` — `await` öncesi `File.slice` snapshot; iOS'ta `fetch`+credentials; masaüstü XHR progress korunur; Türkçe `errors.attachmentUploadFailed`.

## Round 1256 — WA VT Cadde placeholder

- **Cadde seçiniz** kapalı placeholder punto No seçiniz ile aynı (0.72rem); seçili Cadde 0.78rem (#3555).

## Round 1255 — Trello Doing (1 web)

- **VT detay Yazışmaya Git:** `WhatsAppConversationModal` (Bilgi Listesi ile aynı); `/whatsapp` yönlendirme kaldırıldı.
- develop `61b0d468`, testtim deploy.

## Round 1254 — hotfix

- **WA şablon balonu:** başlıktaki `<` DOMParser kesmesi düzeltildi (`richTextToPlainText`).
- develop `a3e3a4e1`, testtim deploy.

## Round 1253 — Trello Doing (1 web reopen)

- **WA tamamlanma eki:** `VT-… no'lu talebinizin eki gönderilmiştir.` (nokta); eski caption okumada yükseltilir.
- develop `2bdb3bd2`, testtim deploy.

## Round 1220 — Trello Doing (15 web)

- **#3692:** WA adres placeholder `0.68rem` (önceki commit doğrulandı).
- **#3705:** Vatandaş Bilgi Listesi arama X kırmızı.
- **#3704/#3653:** WA banner mobil başlık / masaüstü alt başlık hizası.
- **#3703:** Yönlendirilen talep detayda Vatandaş Talebi rozeti gizle.
- **#3697:** İade detay Talep Etiketi ayrı zebra satır.
- **#3702:** Otomatik İşleme Alındı WA pending onay kaldırıldı.
- **#3708:** Harita sarı İşleme Alındı + durum filtresi + Tümü.
- **#3701:** İşleme Alındı şablon satır sonu koruma (FE normalize + BE TrimStart).
- **#3710–#3713:** İade grid sekmeleri, kolonlar, crash fix (lazy JobsPage).
- **#3441:** Personelimin görevleri çip wrap.
- **#3670:** SMS grid Mesaj İçeriği 3 satır + tooltip.
- develop `ee5e08bf`, testtim deploy.

## Round 1189 — Trello Doing (2 web)

- **#3619 reopen-2:** X ikonu `right-2` + `pr-7`.
- **#3621:** arama yükseklik `h-[1.25rem]`.

## Round 1188 — Trello Doing (1 web reopen)

- **#3620:** mesai dışı self-assign — yönetici SMS ilk atamaya ertelendi; self-assign yalnız görev SMS.

## Round 1187 — Trello Doing (3 web reopen)

- **#3613:** Engellenenler arama genişlik/yükseklik + placeholder.
- **#3618:** arama `text-[0.8125rem]`.
- **#3619:** X `right-1`.

## Round 1186 — Trello Doing (4 web)

- **#3613 reopen:** Engellenenler arama genişlik/yükseklik placeholder için.
- **#3618:** arama yazı boyutu `text-xs`.
- **#3619:** X ikonu sola (`right-2`).
- **#3620:** mesai dışı self-assign → yalnız görev SMS.

## Round 1185 — Trello Doing (2 web)

- **#3613:** Engellenenler arama dar + placeholder **Telefon No, vatandaş adı...**.
- **#3614:** Arama doluysa kırmızı X + pointer temizle.
- Atlandı: Tim mobil #3595.

## Round 1184 — Trello Doing (3 web)

- **#3613:** Engellenenler arama + >5 scroll.
- **#3612:** etiket `min-h-[2.25rem]` reopen.
- **#3594:** placeholder `0.44rem` reopen.
- Atlandı: Tim mobil #3595.

## Round 1183 — Trello Doing (4 web reopen)

- **#3608:** dizin Durum `0.70rem`.
- **#3559:** Engellenenler `leading-snug` descender fix.
- **#3612:** VT Düzenle adres etiketleri yukarı (`min-h-[2.75rem]`).
- **#3594:** placeholder `0.48rem`.

## Round 1182 — Trello Doing (1 web reopen)

- **#3559:** Engellenenler vatandaş adı + engelleyen çerçevesi üst hizada.

## Round 1181 — Trello Doing (6 web reopen)

- **#3594:** Adres Tarifi placeholder `0.52rem`; max hint başlığın hemen sağında.
- **#3608:** Dizin Detaylar Durum unlayered `0.68rem`.
- **#3611:** VT grid Talep Etiketi menü = tetikleyici genişliği.
- **#3597:** VT Düzenle etiket kaydı `operatorSocialEdit` ile tüm VT rolleri.
- **#3559:** Engellenenler engelleyen/tarih çerçevesi dar.
- **#3609:** Harita listesi başlığı **Harita Konumu Olan Vatandaş Talepleri**.
- Atlandı: 2 Tim mobil (#3595/#3600); Doing’de 4 Tim mobil kaldı.

## Round 1180 — Trello Doing (7 web reopen)

- **#3559:** Engellenenler çerçeve oval (`rounded-full`).
- **#3594:** VT Düzenle menü = tetikleyici; Adres Tarifi başlık satırı + sağda max hint; placeholder küçük.
- **#3597:** VT Düzenle’de Talep Etiketi tüm rollerde görünür.
- **#3608:** Dizin Detaylar Durum unlayered `0.66rem`.
- **#3607:** Çağrı telefon + ülke kodu `0.875rem`.
- **#3609:** Harita liste başlığı = dizin `DetailModalTitle` stili.
- **#3606:** Kullanıcılar grid cep `5XX XXX XX XX`.

## Round 1179 — Trello Doing (12 web)

- **#3602:** Mesai dışı talep SMS: sahip birim 7/24 olsa bile hedef birim kapalıysa gider.
- **#3605:** VT Düzenle (turkuaz, kilitli alanlar) sayfayı açan her rolde.
- **#3597:** VT Düzenle Talep Etiketi sağa; menü = tetikleyici genişliği.
- **#3594:** No `6.75rem` / −40/+48; Adres Tarifi placeholder `0.56rem`; Konum Linki üst hiza + `0.70rem`.
- **#3559:** Engellenenler Yapılmakta-stili açık mavi dolgu.
- **#3604:** Ayarlar başlığı `Vatandaşa Giden SMS Gönderimi "İşleme Alındı" Durumu`.
- **#3582:** Mesai dışı yönetici başlığı iki satır (müdür/sorumlu/VTY).
- **#3610:** WA arama `+90` / `+49` ülke kodunu telefon sanır.
- **#3609:** Harita liste popup = Vatandaş Bilgi Listesi Detaylar boyutu.
- **#3608:** Dizin Detaylar Durum biraz küçük (`0.70rem`).
- **#3607:** Çağrı Telefon No yazısı biraz küçük (`0.8125rem`).
- **#3606:** Kullanıcılar cep `5XX XXX XX XX`.
- Atlandı: 6 Tim mobil (#3591/#3600/#3599/#3596/#3595/#3598).

## Round 1178 — Trello Doing (5 web)

- **#3601:** Mesai dışı görev SMS: atanan VTY/sorumlu ikinci SMS alır; müdür atlanır; personel aynı.
- **#3597:** Operatör VT Düzenle yalnız adres / ekler / öncelik / etiket.
- **#3594:** Operatör adres: menü −32/+36, Adres Tarifi başlık %50, sağda Konum Linki, placeholder `0.60rem`.
- **#3559:** Engellenenler: parantez yok, çerçeve, tarih ortalı.
- **#3585:** Çağrı adres menü satırı biraz daha kısa.
- Atlandı: 6 Tim mobil (#3591/#3600/#3599/#3596/#3595/#3598).

## Round 1177 — Trello Doing (1 web)

- **#3594:** Operatör VT Düzenle: Mahalle/Cadde menü −20px, No +24px; Adres Tarifi 2× yükseklik; placeholder `0.66rem`.
- Atlandı: #3591 Tim mobil.

## Round 1176 — Trello Doing (4 web, reopen)

- **#3559:** Engellenenler engelleyen+tarih tek parantez; tarih `0.625rem`; grid Durum istif.
- **#3578:** Ülke açık listede bayrak/metin biraz küçük (`16×12` / `0.78rem`).
- **#3585:** Çağrı Mahalle/Cadde/No menü satır metni biraz aşağı.
- **#3584:** Vatandaş-only Talep Oluştur ikonu `size-4`.

## Round 1175 — Trello Doing (7 web)

- **#3584:** Vatandaş-only lisansında Talep Oluştur çağrı ikonu açık mavi (`text-sky-400`).
- **#3589:** Adres Tarifi max 100 → 400 (hint + `maxLength` + BE validators).
- **#3588:** Operatör + Vatandaş Talepleri Düzenle koyu turkuaz; Adres Tarifi alt satır; menüler dar.
- **#3585:** Çağrı Mahalle/Cadde/No menü `0.75rem`, satır daha kısa.
- **#3583:** WA Talep oluştur No açık menü `+36px` (önceki +72).
- **#3578:** Ülke açık paneli 320 → 256 (−20%).
- **#3559:** Engellenenler: engelleyen Engeli Kaldır solunda, tarih altında; numara `0.75rem`.
- Atlandı: 6 Tim mobil kart (#3495/#3592/#3593/#3591/#3590/#3493).

## Round 1174 — Trello Doing (11 web)

- **#3564:** Tümü grid Onay Bekleyen `0.875rem`.
- **#3559:** Engellenenler ad/numara Ban hizası; kayıtlı adde numara aynı punto; tarih `(tarih)`.
- **#3578:** Kapalı ülke tetikleyicide bayrak + `+kod`; dropdown biraz geniş, numara dar.
- **#3579:** Çağrı telefonu ITU hane kuralı (mevcut `getPhoneNsnLength`).
- **#3580:** Ülke değişince Telefon No temizlenir.
- **#3581:** TR giriş gösterimi `XXX XXX XX XX`.
- **#3583:** WA Talep oluştur Mahalle/Cadde açık menü +32px sağa.
- **#3585:** Çağrı Mahalle/Cadde/No menü punto `0.6875rem`.
- **#3584:** Yalnız vatandaş lisansında Talep Oluştur = çağrı ikonu.
- **#3586:** Detaylar Düzenle Cadde/No CBS dropdown; mahalle sonrası `*`.
- **#3587:** Görevlerim / Birimdeki / Personelimin detayında Düzenle yok.

## Round 1173 — Trello Doing (7 web)

- **#3560:** Engellenenler tarihi alt satırda biraz küçük (`0.6875rem`).
- **#3559:** Ad/numara yukarı hizası geri alındı; Ban ikonu `size-3`.
- **#3574:** Detaylar Telefon No `0.72rem`.
- **#3575:** Çağrı telefonu seçilen ülkenin ITU hane aralığına uyum.
- **#3576:** Ülke listesinde bayrak görseli; kapalı tetikleyicide yalnız bayrak.
- **#3577:** Ülke listesinde 2. sıra Almanya.
- **#3564:** Tümü grid Onay Bekleyen `0.8125rem`.

## Round 1172 — Trello Doing (15 web)

- **#3559:** Engellenenler ad/numara Ban ile `items-center` + `leading-none`.
- **#3560:** Engelleyen adı aynı satır; tarih alt satır, `•` yok, mavi.
- **#3491:** WhatsApp sayfa kabuğu sağdan dar (`padding-inline-end: 3rem`).
- **#3562:** Sıradan Talep Bilgileri'nden Tamamlama/İptal Notu Onaylayan + Vatandaşa Giden Mesaj kalktı; İptal Notu durur.
- **#3563/#3565:** Mesaj Onayı Görev/Talep Bilgileri'nde outbound; yoksa açık mavi Onay Bekleyen.
- **#3564:** Tümü grid `Onay Bekleyen` `text-sky-500 text-[0.75rem]`.
- **#3566:** WhatsApp OG görseli giriş logosu `/tire-belediyesi-logo.png`.
- **#3567/#3568:** WA profil + Talep Oluştur `+90 5XX…`; etiket Telefon No.
- **#3569–#3572:** Çağrı formunda ülke kodu; TR `5XX XXX XX XX`, diğer boş; ipucu yok.
- **#3573:** Grid/detay telefonları `+90 5XX XXX XX XX`.

## Round 1171 — Trello Doing (8 web)

- **#3555:** WA Talep oluştur seçili Cadde metni Mahalle ile aynı (`0.78rem`).
- **#3551:** Talep/Görev Bilgileri başlık kanalı `0.74rem` / `size-3.5`.
- **#3491:** FAB biraz sola (`right-5`) ve aşağı; çerçeveye değmez.
- **#3559:** Engellenenler Ban ikonu solda; adsız satırda numara tek.
- **#3545:** WA profil No açık menü sola genişler.
- **#3554:** WA Talep oluştur No açık menü sağa genişler.
- **#3560:** Engellenenler'de mavi `(engelleyen • tarih)`.
- **#3561:** Engel kaldırma actor+zaman `CitizenConversation` kolonlarında.

## Round 1170 — Trello Doing (7 web)

- **#3491:** WhatsApp bildirim FAB `right-3` (çerçeveye değmez).
- **#3547:** Çağrı Vatandaş Adres: Mahalle geniş, Cadde dar.
- **#3545:** WA profil Cadde menü = Mahalle tetikleyici genişliği.
- **#3471:** Sidebar/content zoom pencereyle sürekli küçülür; 1920 %70 kilit yok.
- **#3559:** Engeli Kaldır sağ border görünsün (buton solda).
- **#3554:** WA oluştur No `6.15rem`, Konum Linki dar.
- **#3558:** Kullanıcılar rol listesinde Sorumlu Müdür'ün altında.

## Round 1169 — Trello Doing (8 web)

- **#3551:** Talep/Görev Bilgileri başlık kanalı `0.68rem` / `size-3`.
- **#3547:** Çağrı Cadde daha dar, No daha geniş.
- **#3541:** Banner `operatörüne` sonrası virgül yok.
- **#3555:** WA Talep oluştur seçili Mahalle metni küçük.
- **#3554:** WA Talep oluştur Cadde dar, No geniş.
- **#3545:** WA profil Cadde −10% / No +10%; menü = trigger.
- **#3550:** Sırala → Engellenenler popup + Engeli Kaldır.
- **#3556:** İletim yokken outbound başlık yeşil değil; değer açık mavi Onay Bekleyen.

## Round 1168 — Trello Doing (8 web)

- **#3549:** Numarayı Engelle confirm başlığı altında çizgi (`titleDivider`).
- **#3552:** Vatandaşa Giden Mesaj yalnız iletilmiş outbound; release/`ResolveAsync` yedeği yok.
- **#3538:** WA Talep oluştur Cadde/Sokak Mahalle ölçeğinde daralır; `/ Sokak` alt satıra inmez; No daha çok küçülür.
- **#3545:** WA profil Cadde/Sokak −25%, No +25%.
- **#3541:** Banner `Mesaj gönderimi onayladığında…`.
- **#3547:** Çağrı formu Cadde biraz dar, No biraz geniş.
- **#3551:** Görev Bilgileri'nde kanal ikonu Öncelik solunda.
- **#3553:** WA adres kaydı konuşma/numara bazlı; taslak sızıntısı yok.

## Round 1167 — İptal outbound operatör Not: (#3524)

- Operatör `Not:` sonrası metni değiştirdiyse Detaylar'da yalnız o ifade.
- `Not:` silindiyse düzenlenmiş gövdenin tamamı; İptal Notu yedeğine düşülmez.

## Round 1166 — Görevsiz iptal VT outbound (VT-2026-36)

- Görevi oluşmamış iptal Detaylar'da Vatandaşa Giden Mesaj satırı Talep Bilgileri listesine alındı.
- `isCitizenRequestJob` VT numarası olan ExternalUnit kaydı da vatandaş sayar.
- WA çözücü `Not:` etiketini düşürür; SentAt < release olsa da iletilmiş iptal gövdesini okur.

## Round 1165 — Vatandaşa Giden Mesaj Detaylar'a geri

- Kök: FE satırı yalnız `citizenOutboundMessage.trim()` doluyken çiziyordu; `ResolveOutboundDisplayNoteAsync`
  (release + Sent/Delivered + `durumu "Tamamlandı"`) çoğu kayıtta null → başlık/veri kayboluyordu.
  ExternalUnit kaynaklı VT'de BE hiç doldurmuyordu.
- Fix: `JobCitizenRequestHelper` + release/`ResolveAsync` fallback; Detaylar'da satır her zaman
  (to-send hariç); değer outbound → release notu → `—`.

## Round 1164 — Trello Doing (21 CCC)

- **#3530:** Mesaj Onayı Yapan adı `0.8rem !important`; tarih `0.68rem`.
- **#3489:** Talep Kanalı ad/telefon altında yok; Öncelik yanında durur.
- **#3531:** Operatör sekmesi `(N)` + sayılı favicon (N=1 dahil).
- **#3537:** WA menü Numarayı Engelle; `IsBlocked` inbound yutulur.
- **#3475:** Tamamlama/İptal Notu değeri justify.
- **#3536:** Detayda Vatandaşa Giden Mesaj (iletilmiş terminal).
- **#3538/#3545/#3547:** Mahalle dar, Cadde geniş, No küçük (WA popup/profil + çağrı).
- **#3442:** Sidebar rozet zoom telafisi + overflow kesilmesin.
- **#3445:** 1440 Birime Gelen işlem butonları sarmalansın.
- **#3515/#3539/#3492:** Tamamlama/İptal Notu Onaylayan; Talebi İptal Eden yok.
- **#3540/#3541:** Mesaj Onayı chip sesi yok; banner metni güncel.
- **#3542/#3543:** Grid kanal ikonu küçük; Durum tarih+saat aynı satır.
- **#3544/#3548:** WA ses yalnız Operator; Operator due-date bildirimi yok.
- **#3546:** Vatandaş Adı etiketinden “(max 50 karakter)” kaldırıldı.

## Round 1163 — Çağrı-önce sonra WhatsApp talebi

- Aynı numarada önce çağrı VT'si varsa WA Talep oluştur yanıt hedefi (`pickReply`) olmadığı için kapanıyor veya mevcut kaydı dönüştürmeye çalışıyordu.
- Açık konuşmada Talep oluştur her zaman durur; mevcut VT varsa yeni WhatsApp SocialMessage + Job (`forceNew`).

## Round 1162 — Trello Doing (#3529/#3530/#2798/#3531/#3489/#3535)

- **#3529:** Görev popup Talep Bilgileri'nden `Talebi Onaylayan` geri alındı.
- **#3530:** Mesaj Onayı Yapan adı `0.8rem`; tarih `0.68rem` durur.
- **#2798:** WA profil PUT boş string ile silmez (`allowClear`) — zaten `48578a44`.
- **#3531:** Operatör sekmesinde okunmamış WA rozeti; adet >1 ise sayı; konuşma görünce sıfırlanır.
- **#3489:** Detay popup Talep Kanalı değer + ikon biraz küçültüldü.
- **#3535:** SMS Onayı Giden/Tümü varsayılan sıralama SMS Onay Tarihi en yeni üstte.

## Round 1161 — Kayıtlı Vatandaş Bilgileri talep oluşturunca silinmesin

- Canlı: WA Kaydet sonrası Talep oluştur bazen ad/adresi siliyordu (eksik/boş profil PUT).
- Profil PUT boş string ile kayıtlı alanı silmez; silme yalnız `allowClear` (WA/dizin Kaydet).

## Round 1160 — Çağrı VT aynı telefonun WA adresini ezmesin

- Çağrı formu `updateCitizenConversationProfile` ile mahalle/cadde/no yazıyordu; WA Vatandaş Bilgileri değişiyordu.
- Talep adresi yalnız Job'da kalır; kayıtlı WA profil adresi çağrı oluşturunca dokunulmaz.

## Round 1159 — WA yazısına çağrı SMS'i gitmesin (Gizem Kabalar)

- Canlı: çağrı sonrası WA yazıldı; VT-124 Phone açıldı, İşleme Alındı SMS gitti, WA "Yanıt bekliyor".
- Bildirim/yanıt yanıtlanmamış WA thread'ine yönlenir; liste yönü yalnız WA entry.
- WA Talep oluştur işsiz thread'i dönüştürür; WhatsApp→Phone update yasak.

## Round 1158 — WA kayıtlı Vatandaş Bilgileri talep oluşturunca silinmesin

- Canlı: profil Kaydet sonrası Talep Oluştur (özellikle etiket) PUT tam replace ile ad/adresi siliyordu.
- Convert/UpdateJob kayıtlı adı ezmez (yalnız boş doldurur). Talep formu profil PUT yazmaz.
- Profil PUT kısmi; WA panel boş sunucu yanıtında dolu taslağı korur.

## Round 1157 — Mesai dışı VTY SMS vatandaş kaynağı

- 10.09 prod: müdür 4 anlık SMS, VTY yalnız 19:45 görev atamasında 1 personel SMS.
- Kök: #3472 `RequestType==Citizen` kapısı WA/çağrı `ExternalUnit` VT'sinde VTY'yi eliyordu.
- Fix: `JobCitizenRequestHelper.IsCitizenRequest` — hedef birim VTY'si açılışta yönetici SMS'i alır; gerçek Manual ExternalUnit ve diğer birim VTY'si dışarıda.

## Round 1156 — WA + çağrı aynı vatandaş, ayrı VT

- Aynı telefon hem WhatsApp hem çağrı merkezi talebi açabilir; iki ayrı Job/kanal.
- WA Talep oluştur her zaman WhatsApp; çağrı formu WA mesajını Phone'a çevirmez.
- Profil PUT kısmi (etiket adı silmez); çağrı bağlanır, dolu WA adı ezilmez.

## Round 1155 — Trello Doing 2 kart (#3472/#3473)

- **#3472:** Yazışmaya Git popup — Yazdır yanında Ara; konuşma içi arama (WhatsApp kalıbı).
- **#3473:** WhatsApp konuşma arama placeholder `Mesajlarda ara…`.
- Push + prod deploy. Done: 2.

## Round 1154 — Mesai dışı VTY SMS toplu gönderim düzeltmesi (#3472)

- **Kök neden:** `ExternalUnit` + `SocialMessage` talep oluşturulunca tüm VTY'lere mesai dışı SMS (prod 17:31, talep 84/2026).
- **Fix-1:** VTY broadcast yalnız `JobRequestType.Citizen` (ExternalUnit hariç) — prod `23f7c35f`.
- **Fix-2:** VTY SMS yalnız hedef birimde `CanWorkInDepartment` olan VTY'lere (tenant'taki tüm VTY değil).
- Test: 7 unit test. `UserRoleAccess.IsCitizenRequestManagerInDepartmentAsync` eklendi.

## Round 1153 — Prod ops #3472 Park → İklim birim migrasyonu

- **#3472:** Park ve Bahçeler Birimi → İklim Değişikliği ve Sıfır Atık Müdürlüğü (prod DB).
  - 1 talep hedefi (71/2026), 1 görev (72/2026), 1 sosyal mesaj, 4 kullanıcı birincil birim, 1 ek atama temizlendi.
  - Park birimi silindi; audit log eklendi.
  - Script: `scripts/ops/migrate-park-bahceler-to-iklim-prod.sql`
- Kod deploy yok (yalnızca prod SQL). Done: 1.

## Round 1152 — Trello İşler 2 kart (#3469/#3470)

- **#3469:** Birime Gelen Talebi İptal Et popup — VT-only yönetici onay hint.
- **#3470:** Görevsiz vatandaş talebi iptali → Mesaj Onayı `to-send` (ReleasedAtUtc sıfır, Rejected+CancelReason, notifier gate).
- **Atlandı:** #3471 (düşün/tasarım).
- Push: `ca068097` (develop). Testtim deploy. Prod: yok. Done: 2.

## Round 1151 — Trello Doing 6 kart (#3460/#3462/#3464 reopen + #3465/#3466/#3468)

- **#3462 reopen:** `.detail-text-justified` kaldırıldı (justify geri al).
- **#3464 reopen:** `isCitizenOnlyLicense` İptal Et gizleme geri al.
- **#3460 reopen:** Tamamla popup — VT-only hint, etiket üstü boşluksuz.
- **#3468:** İptal popup — VT-only yönetici onay hint.
- **#3466:** Tamamlama/iptal/durum/yönlendirme/onay notları 400 karakter FE+BE.
- **#3465:** Dashboard full view müdür/sorumlu — Tüm Talepler + Gecikti mi?
- Push: `61022bcd` (develop). Testtim deploy: SSH timeout (192.168.0.37). Prod: yok. Done: 6.

## Round 1139 — Trello Doing 6 kart (#3418–#3424)

- **#3418:** Mobilde `/whatsapp` sayfasında sağ alt WA FAB gizlendi (`hideWhatsAppFabOnMobile`).
- **#3420:** WA arama kutusu mobil yükseklik küçültüldü (`.whatsapp-conversation-search`).
- **#3421:** Mobilde şablon mesajlar + dosya ekle butonları küçültüldü.
- **#3422:** WA talep oluştur popup mobil taşma — shell/form `min-w-0`, overflow, padding.
- **#3423:** Mobilde WA talep popup'ta mesajlaşma kolonu gizlendi; form Vatandaş adı ile başlar.
- **#3424:** Web oturum — idle 9s; aktivitede kayan deadline; BE cookie/token/SignalR 9s; Trello yorumu.
- **Atlandı:** #3425 Tim mobil app (Doing'de bırakıldı).
- Push: `f634e798` (develop). Testtim deploy denendi — sunucuda git checkout yok (VPN/kurulum). Done: 6.

- **#3417 reopen:** WA banner tarih tıklamasında scroll çubuğu flicker — desktop-page-fill + main overflow hidden (WA); scrollbar-gutter stable.
- Push: `c8ca7f41` (develop). Testtim deploy. Done.

## Round 1137 — Trello Doing 1 kart (#3417)

- **#3417:** WA banner tarih chip tıklamasında kayma — focus scroll-into-view engellendi (`preventFocusScroll`); `mt-auto` → `self-center`.
- Push: `674f9dda` (develop). Testtim deploy. Done.

## Round 1136 — Trello Doing 1 kart (#3416)

- **#3416:** Lumespec Destek popup Mesaj placeholder → "Destek talebinizi kısaca açıklayınız..."
- Push: `2b1bd6d6` (develop). Testtim deploy. Done.

## Round 1135 — Trello Doing 1 kart (#3390 reopen)

- **#3390 reopen:** WA ses merkezi `useWhatsAppInboundMessageSound` — her inbound mesajda `(citizenConversationId, lastMessageAt)` dedupe; zaten yanıt bekleyen konuşmada da ses; Fab/sayfa çift ses yok.
- Push: `c1611ef1` (develop). Testtim deploy. Done.

## Round 1134 — Trello Doing 3 kart (#3390/#3395/#3415)

- **#3390 reopen:** WA SignalR anında ses (poll hook kaldırıldı).
- **#3415:** WA sayfasında gereksiz poll/Fab sesi engellendi.
- **#3395 reopen:** Parola hint "içermelidir." kaldırıldı.
- Push: `5834980e` (develop). Testtim deploy. Done.

## Round 1133 — Trello Doing 5 kart (#3390/#3395/#3412–#3414)

- **#3414:** WA talep oluşturma ses fix (submit suppress).
- **#3390 reopen:** WA nav girişinde rozet sesi yok.
- **#3412:** Yerel kullanıcı Birim/Rol dropdown 200px.
- **#3413:** Yeni Kullanıcı form scroll kaldırıldı.
- **#3395 reopen:** Parola hint "min 8 karakter".
- Push: `3eecab85` (develop). Testtim deploy. Done.

## Round 1132 — Trello Doing 1 kart (#3411)

- **#3411:** Mesai dışı SMS kutuları başlık `text-lg` (text-xl'den küçültüldü).
- Push: `1e1538db` (develop). Testtim deploy. Done.

## Round 1131 — Trello Doing 5 kart (#3390/#3395/#3406/#3407/#3409)

- **#3390:** Anlık bildirim sesi + WA talep oluşturma susturma; outgoing-requests ses; nav rozet senkronu.
- **#3407:** WA header Yanıt Verildi etiketi kaldırıldı.
- **#3406:** Yanıt Verildi Yap buton text boyutu (11px/12px).
- **#3409:** Ayarlar mesai dışı SMS kutuları yan yana.
- **#3395 reopen:** Parola hint i18n doğrulandı (kod zaten doğruydu).
- Push: `1385f09f` (develop). Testtim deploy. Done.

## Round 1130 — Trello Doing 2 kart (#3404/#3405)

- **#3404:** Lumespec Destek popup başlık altı çizgi; Konu/Mesaj alanları ~0.875rem.
- **#3405:** Popup genişliği `max-w-sm` → `max-w-[26rem]`.
- Push: `cc26b86c` (develop). Testtim deploy. Done.

## Round 1129 — Trello Doing 1 kart (#3403)

- **#3403:** Users Rol + Ek roller menüsünde Operatör Standart altında; iki satırlı etiket + pre-line wrap.
- Push: `1a408a8a` (develop). Testtim deploy. Done.

## Round 1122 — Trello Doing 3 kart (#3378/#3379/#3380)

- **#3378/#3379:** Konuşmada ara Beklemede pending mesajları rozet metniyle eşleşir.
- **#3380:** Konuşmada ara min 3 karakter.
- Push: `6efc45fc`.

## Round 1121 — Trello Doing 2 kart (#3363/#3381)

- **#3363 retry:** WA gri başlık phone-only `text-[13px] font-bold` (12px→13px).
- **#3381:** WA gri başlık alt satır telefon `text-[11px]` (10px→11px, ad kayıtlı).
- Push: `3cb6a9be`.

## Round 1119 — Trello Doing 3 kart (#3375/#3363/#3374)

- **#3375:** Birime Gelen oluşturan `0.80rem`.
- **#3363 retry:** WA gri başlık phone-only dikey hizası.
- **#3374:** Birimler/Kullanıcılar default pageSize 10.
- Push: `1006c075`.

## Round 1109 — Mesaj Onayı outbound, WA footer, Dosya ekle, Birime Gelen lisans

- **#3356:** Mesaj Onayı detay popup'ta `Vatandaşa Giden Mesaj` yalnız iletim sonrası (`outboundPlain`).
- **#3354 reopen:** WA filtre chip satırı `gap-2`.
- **#3355:** Birime Gelen Birim İçi/Dışı chip'leri `isModuleUsable('internal')` ile.
- **#3357:** Dosya ekle progress bar kaldırıldı (WA, ConversationPanel, AttachmentSection, FAB).
- **#3358:** Dosya seçimi sonrası input reset `setTimeout` ile; `holdAtZero` kaldırıldı.
- **#3359:** WA Mesaj yazın `min-h-[3.5rem]`; Birim/Kurum İçi `h-[2.125rem]`.
- Atlandı: #3360 `tim mobil app'de`.

## Round 1108b — harita bugünkü değişiklikler geri alındı

- Vatandaş Talep Haritası `289932ed` (31 Ağu) haline döndü: zoom 12, CBS mahalle overlay yok, Google native mahalle etiketleri durur.
- #3351 reopen ve bugünkü zoom/etiket denemeleri geri alındı.

## Round 1108 — WA etiket/chip/FAB, harita mahalle etiketi reopen

- **#3353:** `CitizenRequestModal` Etiket seçiniz / Etiket ekle `10px` + `h-7`.
- **#3351 reopen:** CBS mahalle etiketleri `9px` geri; Google native mahalle kapalı.
- **#3354:** WA filtre chip satırı `gap-1.5`.
- **#3352 reopen:** WA bildirim paneli biraz sağa (`-2.5/-6rem`).

## Round 1107 — WA FAB sola, harita mahalle etiketi

- **#3352:** WhatsApp bildirim paneli biraz sola (`-4.25/-7.75` → `-3/-6.5rem`).
- **#3351:** Vatandaş haritada mahalle/yerleşim etiketleri kapalı (Google karo fontu küçültülemez); cadde etiketleri durur.
- Atlandı: #3343 #3344 #3346 `tim mobil app'de`.

## Round 1106 — WA rozet sağa, vatandaş harita zoom

- **#3348:** `/whatsapp` Yanıt bekliyor (ve onay) chip rozeti `-right-1.5`.
- **#3351:** Vatandaş Talep Haritası başlangıç zoom 12.5; birim haritası 12 durur.
- Atlandı: #3343 #3344 #3346 `tim mobil app'de`.

## Round 1105 — ham WA yanıt kutusu

- `/whatsapp` talebi olmayan sohbette de mesaj yazılır; Talep Oluştur isteğe bağlı. `Bağlı talep yok` composer’ı kilitlemez.

## Round 1104 — WA VT yok, dropdown yönü, rozet

- **#3349/#3350:** Ham WA mesajı VT üretmez; dizin/Vatandaş Talepleri yalnız talep olunca. Mevcut VT-2026-1/2/3 numarası temizlenir.
- **#3332:** Kullanıcılar/Birimler grid dropdown scroll üstte aşağı, altta yukarı.
- **#3348:** Yanıt bekliyor rozeti `-top-2`.
- Atlandı: #3343 #3344 #3346 `tim mobil app'de`.

## Round 1103d — WA chip sığdırma

- Üç chip `text-xs` + `h-7` + `px-1.5`; overflow-x-auto kaldırıldı (Mesaj Onayı Bekleyen + rozet kesilmesin).

## Round 1103c — WA chip rozet kesilmesi

- **#3348 follow-up:** `overflow-x-auto` satırına `pt-2 pr-2`; rozet padding içinde, daire kesilmez.

## Round 1103b — WA chip %30 küçültme

- **#3348 follow-up:** Tümü / Yanıt bekliyor / Mesaj Onayı Bekleyen `h-11` → `h-[1.925rem]` (%30).

## Round 1103 — WA filtre chip yüksekliği

- **#3348:** `/whatsapp` Tümü / Yanıt bekliyor / Mesaj Onayı Bekleyen `h-11` + `text-sm` (nowrap durur).
- Atlandı: #3343 #3344 #3346 `tim mobil app'de`.

## Round 1102 — boş metin, WA chip, grid dropdown, form zıplaması, iç mesaj FAB

- **#3345:** Vatandaş Talepleri boş grid `Henüz vatandaş talebi bulunmuyor.`
- **#3347:** `/whatsapp` «Yanıt Verildi Yap» kaldırıldı (chip overlap).
- **#3337:** Kullanıcı/Birim Ekle grid’i reload gibi yapmıyordu: URL scroll reset + fill class + arama silme. Trello yorum.
- **#3330:** WA Tümü / Yanıt bekliyor / Mesaj Onayı Bekleyen `nowrap` + sıkı padding.
- **#3341:** Dizin boş `Talebi olan vatandaş bilgisi bulunamadı.`
- **#3342:** Kurum İçi Mesajlar FAB yalnız `internal` lisans.
- **#3332:** Grid dropdown portal + `forceDown` (aşağı, grid üstünde).
- Atlandı: #3343 #3344 #3346 `tim mobil app'de`.

## Round 1101 — kullanıcı toast, Başkanlık, grid dropdown, e-Devlet lisans, WA rozet

- **#3339:** Yerel kullanıcı oluşturunca sağ alt yeşil `emitPageToast`.
- **#3335:** Gizli Administration `Başkanlık` eşleşmesi grid'e yükseltilir; Türkçe ad karşılaştırması.
- **#3332:** Kullanıcılar/Birimler grid dropdown alta sığmazsa yukarı açılır.
- **#3337:** e-Devlet sayfa satırları + rol kolonu citizen veya kurum içi lisansla görünür.
- **#3334:** Birim düzenle/Yönetici Ata müdür dropdown seçiliye tekrar tıklayınca temizlenir.
- **#3330:** Mesaj Onayı Bekleyen daraltıldı; rozet sağ üstte (Yanıt bekliyor ile aynı).
- **#3333:** LDAP birim adı Türkçe tekil; dropdown ve toplu eklemede aynı addan bir kayıt.

## Round 1100 — punto reopen, WA Mesaj Onayı filtresi, etiket satırı

- **#3327:** JobsPage vatandaş satırına `--citizen-contact`; mobil Telefon No `0.56rem` (önce class yoktu, 0.68 görünmedi).
- **#3331/#3323/#3321:** Harita + pie Talep/VT No `0.86rem`; tarih `0.74` durur.
- **#3328:** Dizin Talep Kanalı `0.76` / ikon `0.80`.
- **#3330:** `/whatsapp` Yanıt bekliyor yanına Mesaj Onayı Bekleyen (`hasPendingMessageApproval`, otomatik Beklemede dahil).
- **#3329:** Çağrı Talebi Talep Etiketi input + seçiniz + ekle aynı satır; Etiket ekle `0.78rem`.
- **#3326:** Doing — Tim Mobil sayfa listesi yok.
- Atlandı: #3324 #3325.

## Round 1099 — punto reopen: İlçe admin-surface, telefon secondary, No büyüt

- **#3317:** İlçe liste `0.70rem` **unlayered** — `.admin-surface-menu` 0.95rem eziyordu.
- **#3327:** Mobil yalnız Telefon No (`.stacked-field-value__secondary`) `0.68rem`.
- **#3303:** Harita VT No `0.78rem` (ikon size-4), Ad `0.78rem`.
- **#3323:** Birim harita Talep No `0.78rem`.
- **#3321:** Pie Talep No `0.78rem`; tarih `0.74rem` durur.
- **#3328:** Dizin tarih `0.76rem`, kanal `0.68`/`0.70`.
- **#3326:** Doing — Tim Mobil sayfa listesi yok.
- Atlandı: #3324 #3325.

## Round 1098 — punto, pie çerçeve, Birim Talebi, adres hiza

- **#3322/#3323:** Birim/vatandaş harita liste Talep/VT No + tarih `0.74rem`.
- **#3303:** Harita liste Ad + Telefon `0.74rem`.
- **#3290:** Dizin Talep Kanalı `0.64` / ikon `0.66`.
- **#3317:** Ayarlar İlçe dropdown satır `0.70rem`.
- **#3315:** Talep Oluşturan Birimler pie Gittiği Yer yeşil çerçeve.
- **#3313:** LDAP açık liste Ara... `0.62rem`.
- **#3316:** Grid thead `0.74rem`.
- **#3321/#3320:** Pie Talep/VT No + tarih `0.74rem`.
- **#3314:** Pie Detaylar başlığı `Birim Talebi`.
- **#3319:** Adres Tarifi=Mahalle, Konum Linki=Cadde sol düşey.
- **#3318:** Detaylar popup başlığı `0.80rem`.
- **#3327:** Mobil (≤1023) Talep/Görev Bilgileri değer `0.72rem`.
- **#3326:** Doing’de bırakıldı — Tim Mobil sayfa listesi yok.
- Atlandı: #3324 #3325 (`tim mobil app'de`).

## Round 1097 — birim dışı Süreç sahip onay

- **#3309:** Birim dışı (vatandaş değil) Süreç’te Talebin Birim Yöneticisi Onay Tarihi; pie/Reporter dahil. Birim içi #1654 gizlemesi durur.

## Round 1096 — 6 web kart: LDAP placeholder/satır, pie Gittiği Yer, kanal/harita punto

- **#3307:** LDAP eşleşmeyen placeholder `span` `0.68rem` (admin-surface 0.95rem eziyordu).
- **#3313:** LDAP eşleşmeyen açık liste satır `min-height` 1.85rem.
- **#3302:** Gittiği Yer **başlık** küçültmesi geri alındı.
- **#3312:** Üç talep pie Gittiği Yer **hücresi** (çerçeve) `0.70rem`.
- **#3290:** dizin Detaylar Talep Kanalı `0.60rem` / ikon `0.62rem`.
- **#3303:** Vatandaş harita liste Ad + Telefon `0.72rem`.

## Round 1095 — 7 web kart: pie Durum/Gittiği Yer, harita punto, LDAP, Adresi Gör, Talep Kanalı

- **#3302:** Birimler üç talep pie popup’ta Gittiği Yer başlığı `0.70rem`.
- **#3310:** Tamamlanan/Yapılmakta/Onay Bekleyen Talepler + Tamamlanan/Yapılmakta Projeler pie’de Durum sütunu yok.
- **#3303:** Vatandaş harita liste Ad + Telefon `0.70rem`.
- **#3307:** LDAP formu açılınca eşleşmeyen dropdown (anlık senkron şart değil); placeholder `0.72rem`.
- **#3308:** Ldap Günlük Sync Kaydet yok; saat değişince kaydedilir.
- **#3311:** Adresi Gör değerler sola hizalı.
- **#3290:** dizin Detaylar Talep Kanalı `0.56rem` unlayered (önce 767px medyada kaldığı için masaüstünde olmamıştı).

## Round 1094 — 8 web kart: mesai dışı SMS, LDAP, pie Gittiği Yer, Sms etiketi, harita punto

- **#3305/#3306:** Personel mesai dışı SMS kutusu + yönetici/personel Aktif anahtar; kapalıysa SMS yok.
- **#3307:** LDAP çekiminden sonra eşleşmeyen-kullanıcı dropdown (boş olsa da); daha dar, küçük punto.
- **#3301/#3302:** Birimler Tamamlanan/Yapılmakta/Onay Bekleyen pie Birim → Gittiği Yer çerçeve.
- **#3304:** Sms Onayı detayında boş Talep Etiketi satırı yok.
- **#3303:** Vatandaş harita liste Ad + Telefon `0.68rem`.
- **#3298:** Kullanıcılar Ldap Günlük Sync Aktif + saat; API günlük `SyncDirectoryCommand` (TR saati).

## Round 1093 — 3 web kart: kanal punto, Adresi Gör No hizası

- **#3290:** dizin Detaylar Talep Kanalı metin `0.64` → `0.60rem` (ikon `0.62` durur).
- **#3299:** Adresi Gör Adres Tarifi `padding-top` 1.1rem kaldırıldı; No ile aynı hiza.
- **#3300:** mobil Adresi Gör 2×2 aralık popup’ı kaplar (`space-evenly`); No ile aynı hiza.

## Round 1092 — 8 web kart: WA header, scroll, Adresi Gör, pie Mahalle/çizgi, harita yukarı

- **#3295:** WA konuşma header’dan `Talep Sayısı | Görev Sahibi` satırı silindi.
- **#3290:** dizin Detaylar Talep Kanalı `font-weight` 500.
- **#3297:** dizin Detaylar + harita liste/pin scroll pie `hscroll` içinde; popup kenar scrollbar yok.
- **#3296:** pie drilldown son satır altı `border-bottom` (kısa sayfa).
- **#3294:** Birimlerde Açık / Tüm Talepler pie’de Mahalle sütunu yok.
- **#3280:** +/−/reset/SV `bottom` 0.7→1.15rem (yukarı); `right` 1.15 durur.
- **#3273:** dizin başlığı zaten tüm genişlikte Telefon No (1091).
- **#3293:** Adresi Gör 2×2 Mahalle|Cadde / No|Adres Tarifi (mobil dahil).
- **Atlandı:** #3292 Tim mobil app Vatandaşlar sayfalama.

## Round 1091 — 6 web kart: dizin Telefon No, harita pin Durum, kontroller, kanal, pie tarih

- **#3273:** dizin grid başlığı tüm genişlikte Telefon No (masaüstü NUMARA reopen; viewport CSS yetmedi).
- **#3284:** mobil dizin Telefon No **değeri** `0.70rem` (başlık durur).
- **#3291:** harita pin popup (`--map-pin`) İşleme Alındı/Yapılmakta `0.74rem`; `(Geciken)` durur; dizin Detaylar Durum değişmez.
- **#3280:** +/−/reset/SV `right` 0.7 → 1.15rem (köşe `bottom` 0.7; FAB offset yok).
- **#3290:** dizin Detaylar Talep Kanalı `0.64rem` / ikon `0.62rem`.
- **#3289:** pie drilldown Talep Tarihi (`.date-cell`) `font-weight: 500` (Başlık 500 durur).
- **Atlandı:** #3292 Tim mobil app Vatandaşlar sayfalama.

## Round 1090 — 4 web kart: harita köşe/yükseklik, Gittiği Yer punto, dizin Telefon No, pie Başlık

- **#3280:** +/−/reset/SV harita sağ alt köşe `0.7rem`; kutu `min(33.5rem, 60vh)` (FAB offset kaldırıldı).
- **#3286:** birim haritası liste Gittiği Yer çerçevesi masaüstü `0.68rem`.
- **#3273:** dizin başlığı ≤1023 Telefon No (unlayered; Tailwind `md` iPad’de Numara bırakıyordu).
- **#3289:** pie drilldown Başlık `font-weight: 500` (sayfa grid semibold durur).

## Round 1089 — 7 web kart: harita Gittiği Yer, pie/harita Durum, dizin Telefon No, SLA, FAB

- **#3286:** birim haritası Talepleri Listele Gittiği Yer = yeşil `FramedDepartmentStack` (vatandaş listesinde sütun yok).
- **#3288:** pie drilldown thead `font-weight` 700 → 600 (harita liste 700).
- **#3287/#3285:** pie + harita liste İşleme Alındı/Yapılmakta `0.74rem`; `(Geciken)` durur.
- **#3273:** Vatandaş Bilgi Listesi mobil başlık Telefon No; masaüstü Numara.
- **#3281:** SLA hafta sonu Türkiye saati; Pazar 08:37 + 48 iş saati = Çarşamba 08:37 (UTC 02:37 değil).
- **#3280:** harita FAB dikey; kontroller <1024 tek FAB, ≥1024 üç FAB üstünde.

## Round 1088 — 2 web kart: harita telefon format, Sms Onayı punto retry

- **#3282:** harita Talepleri Listele / konumu olmayan Telefon No `xxx xxx xx xx`.
- **#3283:** Sms Onayı masaüstü stacked telefon `0.72rem` (0.80 yetmedi; `text-sm` kaldırıldı).

## Round 1087 — 4 web kart: Sms telefon, Talep Kanalı, harita Telefon No

- **#3283:** Sms Onayı stacked telefon masaüstü `0.80rem` (unlayered).
- **#3273:** Sms Onayı stacked telefon mobil `0.70rem` (0.78 yetmedi).
- **#3271:** Bilgi listesi detay Talep Kanalı `0.70rem` / ikon `0.68rem`.
- **#3282:** harita Talepleri Listele Telefon No = VT grid (`slate-500 tabular-nums` + `0.72rem`).

## Round 1086 — 5 web kart: SLA yorum, harita FAB, outbound, hedef iptal, iç iptal

- **#3281:** VT-2026-161 son tarih = 48 iş saati UTC + hafta sonu durdurma (yorum).
- **#3280:** ≥768 harita kontrolleri tek FAB yüksekliği (footer+gap+WA+0.35rem).
- **#3278:** Vatandaşa Giden Mesaj yalnız vatandaş talebinde.
- **#3277:** CancelJob hedef müdür = `ManagesDepartmentAsync`.
- **#3276:** Birime Gelen birim içi onaylı İptal Et pasif.

## Round 1085 — 3 web kart: harita FAB, İptal toast, Cadde/No

- **#3261:** ≥768 harita kontrolleri unlayered; footer+WA+kaydır üstünde (2 FAB yüksekliği).
- **#3275:** Birime Gelen İptal Et → kırmızı `Talep iptal edildi.` toast, reload öncesi.
- **#3274:** mobil adres 1 kolon + tüm başlıklar sol eksen (3 kolon merdivenini kır).

## Round 1084 — 2 web kart: Cadde/No hiza, renkli pill

- **#3274:** mobil görev detay Cadde/Sokak + No `translateX` sıfır; `--task`/`--three-cards` unlayered.
- **#3257:** renkli grid pill Durum/Tip `0.58`, birim `0.60`, son tarih `0.74`. Düz metin yok.

## Round 1083 — 5 web kart: Telefon No başlık/punto, kanal, Yapılan İş başlık

- **#3272:** Vatandaş Talepleri grid başlığı Numara → Telefon No.
- **#3252:** mobil Telefon No hücresi `0.72rem` (VT + harita liste); Talep No 0.52 durur.
- **#3273:** mobil Sms Onayı stacked telefon `0.78rem`.
- **#3271:** mobil bilgi listesi Talep Kanalı unlayered `0.62rem` / ikon `0.60rem` (img+svg).
- **#3270:** Vatandaşa Giden Mesaj başlığı durur; değer not (Yapılan İş: yok); CRLF extract.
- **Atlandı:** #3232 Tim mobil cluster 14.9.

## Round 1082 — 7 web kart: Onayla toast, harita FAB, Yapılan İş, etiket, kanal, VT no

- **#3252:** mobil Vatandaş Talepleri + harita Talepleri Listele numara `0.52rem` (diğer gridler 0.58).
- **#3254/#3264:** Toast `reload()` öncesi + `assign` yolu + `z-[400]` (modal üstü). Trello karta yazıldı.
- **#3261:** ≥768 harita +/−/reset/SV, FAB satırının üstünde (`footer+gap+FAB+0.35rem`).
- **#3270:** Vatandaşa Giden Mesaj’dan `Yapılan İş:` şablon etiketi düşer; not kalır.
- **#3268:** mobil Etiket ekle yazısı `0.70rem`.
- **#3271:** mobil Vatandaş Bilgi Listesi detay grid Talep Kanalı değer+ikon küçük.
- **Atlandı:** #3232 Tim mobil app (poll anında Doing’de yoktu).

## Round 1081 — 10 web kart: Onayla toast, YENİ, etiket, cadde, grid/FAB, pie scroll

- **#3269:** mobil pie lejant sayısı ile dikey scroll arası `padding-right: 0.65rem`.
- **#3254/#3264:** Onayla toast `emitPageToast` (AppShell) — `reload()` yerel Toast’ı öldürüyordu; grid + detay, Birime Gelen + Birimden Giden.
- **#3251:** mobil YENİ `0.66rem` (taşmaz).
- **#3268:** Talep Etiketi: seçiniz kendi satırında; altında dropdown + Etiket Ekle.
- **#3267:** Talep oluştur Cadde/No Rutin Görev gibi; Konum Linki alt satır.
- **#3252:** mobil numara `0.58rem`. **#3262:** mobil başlık `0.70rem`.
- **#3263:** masaüstü Oluşturan / `.grid-stack-secondary` `0.74rem`.
- **#3261:** masaüstü WA + kurum içi FAB = kaydır `2.75rem`.
- **Atlandı:** #3232/#3265/#3266/#3255 Tim mobil app.

## Round 1080 — 6 web kart: başlık/numara, renkli pill, YENİ, Geciken, metrik

- **#3252/#3256:** mobil tüm grid + pie popup başlık (`.cell-title`) ve numara (`__value`) `0.64rem`.
- **#3257:** renkli arka planlı veri büyütüldü — Durum/Tip `0.54rem`, birim çerçevesi `0.56rem`, son tarih `0.70rem`. Düz metin dokunulmadı.
- **#3251:** mobil YENİ 0.64rem satırda kayboluyordu → `0.72rem` + overflow visible.
- **#3226:** Durum alt satır `(Geciken)` `0.50rem` (`.grid-status-overdue-sub`).
- **#3258:** dönem kartı alt satır (`(Birim İçi/Dışı)`, Bekleyen, Onay Bekleyen) `0.58rem`.
- **Atlandı:** #3248/#3255/#3232/#3259/#3260 Tim/mobil app.

## Round 1079 — 7 kart: pie thead, Onayla toast, YENİ/Durum, yönlendiren, harita

- **#3252:** Mobil thead küçültmesi yalnız pie drilldown popup; sayfa grid thead 0.68rem'e döndü (önceki tur tüm gridleri küçültmüştü).
- **#3254:** Taleplerim / Birime Gelen Onayla sonrası sağ alt toast (`Talep onaylandı.` / kapatma).
- **#3226:** Durum/Görev Tipi 0.46rem; `StatusPill`'e `status-pill` sınıfı eklendi (önceki CSS tutmuyordu).
- **#3225:** masaüstü YENİ 0.68rem (0.64 fazlaydı). **#3251:** mobil YENİ 0.64rem.
- **#3253:** Talebi Yönlendiren yalnız mobilde gizlenir; masaüstü durur.
- **#3245:** harita default kontroller FAB + 0.15rem (hala yüksekti).

## Round 1078 — 10 kart: yönlendiren satırı, not yapışması, placeholder, harita/grid

- **#3253:** İlgili Görev Detayları'nda vatandaş talebinde Talebi Yönlendiren etiket+değer yok. Talep Yeri/Oluşturan (vatandaş olmayan) durur.
- **#3250:** `{Tamamlama Notu}` / `{İptal Notu}` birim ekinden sonra boş satır yok — tek boşluk. Eski `\n\n{token}` okunurken düşer.
- **#3249:** Talep oluştur Açıklama — silince `:empty` placeholder geri gelir (contenteditable `<br>` temizlenir).
- **#3234:** WA başlık placeholder `0.76rem`. **#3225:** masaüstü YENİ `0.64rem`. **#3226:** mobil Durum/Görev Tipi `0.50rem`. **#3252:** mobil thead `0.60rem`.
- **#3243:** SV FAB panelleri sola (`right: calc(100% + 0.7rem)`). **#3244:** pegman `translate(-3.15rem, -0.45rem)`. **#3245:** masaüstü kontroller `+ 0.85rem`.
- **#3248/#3247/#3232 Tim mobil app atlandı.**

## Round 1077 — 11 kart: not token, harita FAB, grid/banner, WA geçiş

- **#3246:** Kutucuk değişince gri pulse iskelet + footer/profil zıplaması. İskelet silindi; detay null edilmez; footer min-height kilitli.
- **#3239:** `BuildStatusMessage(null)` token'ı boşaltıyordu → not kayboluyordu; null token bırakır, `ApplyTerminalNote` yerleştirir. **#3232 Tim mobil app atlandı.**
- **#3245:** masaüstü harita +/−/reset/pegman FAB üstüne alındı. **#3244:** SV pegman Google − solunda. **#3243:** SV'de sohbet FAB'leri kaydır düğmesinin üst satırında.
- **#3226:** yeşil birim çerçevesi mobil `0.50rem`. **#3225:** masaüstü secondary `0.82rem`. **#3241:** Görevi Yapan `grid-stack-secondary`.
- **#3231:** banner kicker `0.65rem` < title `0.82rem`. **#3242:** yönlendiren kullanıcı `0.66rem`. **#3234:** WA başlık placeholder `0.68rem`.

## Round 1076 — 19 kart: WA hitabı, Yazışmaya Git, ayarlar, grid/detay/pie

- **#3236:** Tamamlandı/İptal detayında Yazışmaya Git yalnız SystemAdmin + Operator.
- **#3235:** Harita SuperCluster maxZoom 13→14, 2. tıklama zoom 16→17. **#3232 Tim mobil app atlandı.**
- **#3233:** WhatsAppClient + manuel reply/pending/caption hitap eklemez.
- **#3221:** Ayarlar routing sekmesinden çıkınca kaydedilmemiş taslak geri alınır.
- **#3222:** Not-sonrası textarea silindi; `{Tamamlama Notu}`/`{İptal Notu}` chip kaldı.
- **#3220:** `{GönderilenBirim}` ek textarea Enter satır sonunu korur.
- **#3234:** WA Talep Oluştur placeholder'ları.
- **#3217:** masaüstü No `-` sola hizası geri alındı. **#3218:** mobil No `1.65rem` sağa.
- **#3230/#3228/#3229/#3231:** detay aynı satır, değer punto, Vatandaş Adı/Telefon stack, banner title `0.75rem`.
- **#3225/#3226/#3227/#3224/#3223/#3206:** grid/pie/metrik puntoları.
- **#3237:** Street View sol üst adres kartı yüksekliği (`gm-iv-address` min 4.75rem).
- **#3238:** Street View açıkken +/−/başlangıç ikonları gizli; pegman biraz sola.

## Round 1075 — 8 kart: login bar, Kaydet, not token, adres No, metrik/pie/grid

- **#3219:** Login masaüstü yeşil panel alt barı `lg:pb-8` / `2xl:pb-10` — "Yetkili personel..." biraz aşağı.
- **#3209:** Ayarlar Kaydet butonları "Kaydediliyor..." yazmaz, disabled olmaz; çift tıklama `citizenAutoReplySaving` guard ile durur.
- **#3215:** Tamamlandı `{Tamamlama Notu}` + textarea, İptal `{İptal Notu}` + textarea. Gönderimde token notla değişir; token yoksa eski `AppendSmsTerminalNote`. Kaydet `\n\n` ile token'ı birimden ayırır (not birim adına yapışmaz). Birim boş satırı nottan önce uygulanır.
- **#3217 / #3218:** yalnız `my-request-detail-bottom--incoming`: masaüstünde boş No `-` sola; mobilde No `0.85rem` sağa (Cadde/Sokak'tan uzak).
- **#3216:** anasayfa alt satır `(Birim İçi/Dışı)`, punto `0.64rem`.
- **#3207:** mobil grid alt satır / Durum / Son Tarih `0.58rem` (`.grid-stack-secondary`).
- **#3206:** mobil pie başlık `0.88rem`, lejant `0.66rem`.

## Round 1074 — 12 kart: SMS hitabı, telefon girişi, mobil ölçüler

- **#3213 / #3214 (SMS hitabı):** `SmsGateway` her SMS'e varsayılan "Değerli vatandaşımız," ekliyordu → mesai dışı **yönetici** SMS'inde vatandaş hitabı çıkıyor, vatandaş SMS'inde tenant'ın çok satırlı hitabı tek satıra düşüyordu. Ağ geçidi saf taşıyıcı yapıldı; hitap `CitizenJobStatusNotifier` içinde `GreetingFor(statusLabel)` ile kuruluyor ve `ResponseContent`'e de aynı metin yazılıyor. Yeni test: çok satırlı hitap korunur.
- **#3205 / #3210 / #3211 (telefon):** `sanitizeMobilePhoneInput` — ilk hane 5 değilse yazılmaz, `0…`/`90…` yapıştırması önek atılarak kabul, 10 hane; placeholder `5XXXXXXXXX` (Kullanıcılar yeni + Düzenle, Çağrı Talebi, talep detay düzenleme).
- **#3212:** gridview Düzenle Ünvan placeholder `Ünvan giriniz...` (`users.jobTitleRowPlaceholder`).
- **#3209:** iki Kaydet butonu tek bayrağı paylaşıyordu → `citizenAutoReplySavingScope` ile yalnız basılan buton "Kaydediliyor..." oluyor.
- **#3143:** boş adres `-`'si artık ortalı değil, başlığın SOL kenarında (mobil + masaüstü). Ortalı kolonlarda kutu `fit-content` + `justify-self: center`; zaten sola/sağa yaslı kutular ve `--peek` daraltılmıyor.
- **#3206 / #3135 / #3207 / #3208:** mobil pie başlık 0.8rem + lejant 0.58rem (max-height formülü güncel), Çıkış 1.95rem, grid satırı dikey padding 0.34rem; anasayfa metrik ikonu `size-8`/`size-3.5` + `pl-2.5`/`gap-2`.
- **Review düzeltmeleri (push öncesi):** (1) BLOCKER — hitap artık `ResponseContent`'e yazıldığı için tekrar-gönderim kilidi eski (hitapsız) kayıtları "yeni metin" sayıyordu → operatör ikinci kez basınca ücretli SMS tekrar giderdi; kilit hem `outboundContent` hem hitapsız `content` ile karşılaştırılıyor. (2) HIGH — telefon input'larındaki `maxLength={10}` yapıştırmayı `onChange`'den önce kırpıyordu (`0532…` → 9 haneli kayıt); beş alandan da kaldırıldı, tavan yalnız `sanitizeMobilePhoneInput` içinde.

## Round 1073 — Vatandaşa Giden Cevaplar hitabı durum bazlı

- **STATUS:** Dört kart tek `greeting` alanını paylaşıyordu → birine yazınca dördü değişiyordu. Backend'e `greetings` (durum bazlı, boşsa genele düşer) eklendi; notifier hitabı `GreetingFor(statusLabel)` ile çözüyor. 4 yeni test.

## Round 1072 — mobil paging barı gerçekten küçülsün

- **STATUS:** Eski kural `.table-pagination` hedefliyordu (DOM'da yok) → ölü CSS, silindi. Gerçek sınıf `.table-pagination-bar` ile punto/kontroller küçültüldü, `nowrap` + `max-height: none` ile tek satıra sığdı (taşan "1" düzeldi).

## Round 1071 — mobil Görev Bilgileri Talep Yeri / Oluşturan iki satır

- **STATUS:** Bu satır `StackedFieldLabel` kullanmıyordu (tek satır metin). Mobilde etiket iki satıra bölündü, satır `--task-location` ızgarasıyla değer satırlarıyla hizalandı; masaüstü değişmedi.

## Round 1070 — mobil Adres Bilgileri tek sol eksen + ortalı tire

- **STATUS:** mobil blok `--task` merkez kurallarını yenemiyordu (özgüllük). Tüm başlıklar sola/tek eksene alındı; boş satırda kutu `fit-content` + `:has(.address-empty-dash)` ile `-` başlık altında ortalı. `--peek` korunuyor.

## Round 1069 — Sistemde ara kanal ikonu gerçekten görünsün

- **STATUS:** kanal `requestType === 'Citizen'` şartına bağlıydı; WhatsApp talebi `ExternalUnit` olduğu için null dönüyordu. `isCitizenRequestJob` + sourceType yedeği; ikon başlık span’ı içine alındı.

## Round 1068 — mobil WA Birim seçiniz gerçek yükseklik

- **STATUS:** `height` 1.15rem yetmiyordu çünkü `.field-select` `min-height` ~2rem eziyordu. Mobil `0.95rem` + min-height/max-height/padding-block 0; chevron küçüldü.

## Round 1067 — anasayfa kutucuk + pie yatay boşluk

- **STATUS:** yönetici 6’lı metrik `gap-x-3` → `gap-x-8` (oklar buradaydı); pie ızgara `gap-x-12` → `gap-x-16`. Daire/lejant boyutu değişmedi.

## Round 1066 — mobil pie max 5 satır, Çıkış

- **STATUS:** mobil lejant 5 satır tavanı sıkı (button text-sm ezildi + calc max-height); JS scroll >5; Çıkış 1.75rem.

## Round 1065 — pie iç weight, mobil lejant 5 satır, Çıkış

- **STATUS:** desktop pie iç 700/500; mobil lejant gap 0.45rem + max 5 satır; Çıkış 1.65rem. TIM Doing’de.

## Round 1064 — placeholder light, pie iç yazı, lejant, Çıkış

- **STATUS:** header ara placeholder font-light; desktop pie iç 18.5/800 + 13.5/600; mobil iç 19.5/12.5; lejant gap 0.38rem; Çıkış 1.45rem. TIM Doing’de.

## Round 1063 — pie aralık/iç yazı, lejant, Çıkış, thead geri alma

- **STATUS:** pie gap-x-12; desktop iç sayı/toplam büyüdü; mobil lejant 0.3rem; Çıkış 1.25rem + ikon gap 0.2rem; #6a928f47 thead/grid gizleme geri alındı. TIM Doing’de.

## Round 1062 — pie 110px, lejant/arama/banner, Çıkış, thead flash

- **STATUS:** Desktop pie 110px; pie kart gap-x-8; mobil lejant gap 0.22rem (5 satır); banner page-title 500; sayfa Ara 1.8rem; mobil Çıkış 0.95rem height; Sistemde ara thead `local` + grid gizleme. TIM kartlar Doing’de.

## Round 1061 — pie 100px, lejant kompakt, banner, Başlama tarihi

- **STATUS:** Desktop pie 100px; mobil lejant küçük + sıkı gap; banner title küçüldü; bildirim Başlama tarihi; arama bullet; Çıkış/Geri/WA; header ara yüksekliği +2px.

## Round 1060 — arama Job durumu, kanal ikonu, chrome retry

- **STATUS:** Sistemde ara VT durumu bağlı Job’dan (Tamamlandı); manager kanal ikonu social fetch; harita Ara dashboard genişliği; pie/banner/Çıkış/Geri/WA/takvim/Atatürk; metrik title case; TIM Doing’de.

## Round 1059 — arama durum düzeltmesi, banner tarih yok, mobil chrome

- **STATUS:** Sistemde ara İşe dönüştürüldü yok; banner Ara tarih eşleşmez; Canlı harita gizli; müdür Bekleyen; pie toplam/dot; bildirim sağ hiza; `Geciken Taleplerim` nowrap; TIM kartlar Doing’de bırakıldı.

## Round 1058 — arama durum/kanal, örtüşen pin, 6’lı metrik, mobil chrome

- **STATUS:** Sistemde ara kanal+durum ve bağlı talep no; vatandaş kanal ikonu Phone yedek; aynı CBS pinleri ~10 m kayar; yönetici 6 metrik tek satır; kicker/metrik title case; bildirim/WA/login/nav mobil düzeltmeleri.

## Round 1057 — Sistemde ara, harita, pie, mobil görünüm

- **STATUS:** Arama alanları/kanal ikonları; harita araması Dönem altında + cluster flicker yok; pie tek arama; rastgele yeşil yok; mobil/desktop chrome.

## Round 1056 — arama 3 harf sıkılaştırma, bildirim buton yüksekliği, başlık punto

- **STATUS:** Dizin 1–2 harfte sayfa atmaz; harf/rakam eşiği. Modal Tümünü sil/okundu h-7 medium; Bildirimleri Sil compact; bildirim ifadeleri medium.

## Round 1055 — arama eşiği pie/panel, talep placeholder, rutin Son Tarih, bildirim UI

- **STATUS:** Arama 3 karakter pie+panel; Talep Oluştur Öncelik/tarih/yapan/Mahalle 0.88rem; rutin Son Tarih; zil Tümünü sil yalnız modal; onay başlığı yeşil Evet; bildirim semibold.

## Round 1054 — arama eşiği, dizin telefon, gelen tür chip, bildirim sil, placeholder/login

- **STATUS:** Harita/dizin arama 3 karakter; adsız dizin adı formatlı telefon; Birime Gelen Birim İçi/Dışı chip; bildirim Tümünü sil; VT grid Numara; Talep Oluştur placeholder 0.875rem; login başlık ağırlığı.



- **STATUS:** Search lejant satırında liste butonlarıyla hizalı; onay tarih etiketleri sade; Onay Bekleyen (Geciken); Mahalle placeholder 0.875rem; Hitap tekrar dört kolonda paylaşılıyor.

## Round 1052 — harita/panel arama, outbound yeşil, toast, pie sola

- **STATUS:** Vatandaş/birim harita lejant altı arama; Vatandaş Paneli dönem altı arama; Ayarlar Hitap tek kutu; outbound otomatik yeşil; Talep Oluştur toast; mobil pie paging sola.

## Round 1050 — mobil pie popup paging

- **STATUS:** ≤767px drilldown paging iki satır; butonlar yeşil bar içinde.

## Round 1049 — Sayfa Yetkileri thead gradient

- **STATUS:** `.role-matrix-table` diğer yönetim grid’leri gibi `background-attachment: fixed`.

## Round 1048 — #3058 Talep Etiketleri pie başlığı

- **STATUS:** Vatandaş pie `dashboard.charts.requestTags` TR başlığı çoğul.

## Round 1047 — #3054/#3055/#3056 vatandaş/birim pie başlık+sıra

- **STATUS:** Açık Talepler başlıkları; vatandaş pie mahalle→birim Tamamlanan/Açık/Tüm; birimler Tamamlanan/Yapılmakta/Onay.

## Round 1046 — #3036 WhatsApp panel X sağ hiza

- **STATUS:** Bildirim varken X + Bildirimi Temizle sağa yaslı.

## Round 1045 — #3000 Bildirimi Temizle underline reopen

- **STATUS:** Hover underline span + !important (button Tailwind çizmez).

## Round 1044 — #3000 Bildirimi Temizle hover underline

- **STATUS:** Hover’da yalnız altı çizili; renk sabit.

## Round 1043 — #3000 Bildirimi Temizle hover geri

- **STATUS:** Hover renk/underline yok; link rengi sabit.

## Round 1042 — #3016/#3017/#3000/#3024/#3025

- **STATUS:** Onaylanan/Tamamlanan UI; Bildirimi Temizle açık hover; kenar-aç/pie paging geri alındı.

## Round 1041 — #3025/#3024 mobil menü swipe + pie paging

- **STATUS:** Sol kenar sağa kaydırınca menü açılır; pie drilldown paging iki satır kesilmez.

## Round 1040 — #3000 Bildirimi Temizle hover

- **STATUS:** Link hover renk + underline.

## Round 1039 — #3000 WhatsApp FAB Bildirimi Temizle

- **STATUS:** Panel X altında Bildirimi Temizle; liste boş boş duruma düşer.

## Round 1038 — #2988 İşleme Alındı (Geciken) alt satır

- **STATUS:** Grid Durum’da `(Geciken)` alt satır; detay tek satır kalır.

## Round 1037 — #2979 hiza + #2918 İşleme Alındı (Geciken)

- **STATUS:** Mahalle Tamamlanan / açık pie sırası; geciken İşleme Alındı grid+detay turkuaz metin.

## Round 1036 — #2965/#2979 vatandaş pie entity + açık birleşik

- **STATUS:** Tüm Talepler dilimleri mahalle/birim; İşleme+Yapılmakta tek pie; Tamamlanan duruyor.

## Round 1035 — #2977/#2978 harita Geciken + detay İşleme Alındı (Geciken)

- **STATUS:** Vatandaş haritası overdue `Geciken`; detayda Gecikti mi Evet + İşleme Alındı yanına (Geciken).

## Round 1034 — #2965 birleşik pie drilldown

- **STATUS:** Mahalle/Birim tüm talepler pie dilimi popup grid + Mahalle kolonu.

## Round 1033 — #6a8d51c0 vatandaş pie geri

- **STATUS:** Mahalle/birim durum pie’ları vatandaş anasayfada yeniden görünür.

## Round 1032 — #2952/#2911/#2910/#2935/#2936/#2937

- **STATUS:** Kurum recaptcha/yedek yer değişimi; hitap textarea; mesai dışı SMS kısaldı; vatandaş pie birleşik mahalle/birim.

## Round 1031 — #2915/#2913/#2914/#2917/#2916

- **STATUS:** Konum Linki; DB yedek NAS; WhatsApp Mesajları; VT modal başlığı; ek sunucu başlığı.

## Round 1030 — #2914 WhatsApp Mesajlar

- **STATUS:** Banner `WhatsApp Mesajlar`; sol panel `Mesajlar`.

## Round 1029 — #2911 revert

- **STATUS:** Vatandaşa Giden Cevaplar ilk textarea yüksekliği ve trailing NL koruması geri alındı.

## Round 1028 — #2912/#2911/#2910

- **STATUS:** Şablon Türü Çağrı + küçük menü; vatandaş gövde textarea + trailing NL; mesai dışı `min-h-64`.

## Round 1027 — #2910 mesai dışı SMS textarea yüksekliği

- **STATUS:** Bildirim Mesajı `min-h-40`.

## Round 1026 — #2905/#2907/#2908/#2909/#2903/#2904/#2899

- **STATUS:** implementing after-hours SMS send + LDAP mobile/dept + toast/title.

## Round 1025 — #2906/#2902 + #2899 reopen placeholder

- **STATUS:** #2902/#2906 `49b80b17`; #2899 Adres Tarifi placeholder 0.86rem (WA VT 0.82).

## Round 1020 tick — #2860 revert detay İşleme Alındı (Geciken)

- **STATUS:** pushed `ecdf6480`; 1 kart Done; Doing: 0.

## Round 1019 tick — #2887 subtitle + #2890 mahalle/birim İşleme Alınan + #2875 dosya buton

- **STATUS:** pushed `1a996ce1`; 3 kart Done; Doing: 0.

## Round 1018 tick — 10 kart pie/WA/banner/dosya/detay

- **STATUS:** pushed `9fd53b9f`; 10 kart Done; Doing: 0.

## Round 1017 tick — #2870 accept jpeg + #2882 Yapılmakta (Geciken) + #2875 WA placeholder

- **STATUS:** pushed `a15ae11d`; 3 kart Done; Doing: 0.

## Round 1016 tick — #2882 Geciken İşleme Alındı (Geciken) + #2870 accept uzantı

- **STATUS:** pushed `43e7f73c`; 2 kart Done; Doing: 0.

## Round 1015 tick — #2881 pie drilldown paging sabit

- **STATUS:** pushed `87b9bed6`; 1 kart Done; Doing: 0.

## Round 1014 tick — #2880 İşleme Alındı (Geciken) Tümü grid

- **STATUS:** pushed `3297ddd5`; Birime Gelen Tümü: son tarihi geçmiş İşleme Alındı alt satır `(Geciken)`.

## Round 1013 tick — #2870 reopen accept mükerrer uzantı sil

- **STATUS:** pushed; 1 kart Done; Doing: 0.

## Round 1012 tick — #2859/#2848/#2870 reopen grid + pie + accept

- **STATUS:** `380a3fb8` pushed; 3 kart Done; Doing: 0.

## Round 1011 tick — #2868/#2877/#2879 Rutin hizası + takvim

- **STATUS:** `d68ed5bb` pushed; 3 kart Done; Doing: 0.

## Round 1010 tick — #2859 Geciken grid Yapılmakta alt satır

- **STATUS:** `5a25974e` pushed; 1 kart Done; Doing: 2 yeni.

## Round 1009 tick — #2868/#2875 takvim ay + süreç Durum

## Round 1008 tick — #2870/#2876 reopen accept + dosya alanı yüksek

- **STATUS:** `c5aa0f1a` pushed; 2 kart Done; Doing: 1 (#2875?).

## Round 1007 tick — #2879 Cadde/Mahalle + #2877 Rutin dosya revert

- **STATUS:** `9ba3c2c5` pushed; 2 kart Done; Doing: 2 yeni.

## Round 1006 tick — #2869/#2868 reopen Gecikti mi zebra + takvim ay

- **STATUS:** `b8cdf281` pushed; 2 kart Done; Doing: 0.

## Round 1005 tick — #2869/#2878/#2849 Gecikti mi + WA placeholder

- **STATUS:** `60f9f716` pushed; 3 kart Done; Doing: 0.

## Round 1004 tick — #2868/#2873/#2875/#2876/#2877

- **STATUS:** `579d4560` pushed; 5 kart Done; Doing: 3.

## Round 1003 tick — #2869 Gecikti mi satır hizası

- **#2869 reopen:** `JobProcessTimeline` Gecikti mi ikon kaldır; etiket hizası.
- **STATUS:** `fe4db113` pushed; 1 kart Done; Doing: 2 yeni kart.

## Round 1002 tick — #2852/#2862/#2868/#2874/#2863 WA UI ve takvim

- **#2852:** Numaranın Talepleri yeşil ikon + buton yüksekliği.
- **#2862:** WA VT popup balon `11.5px`.
- **#2868:** DateTimePicker ay satırı ortada (gruplu nav).
- **#2874:** Birim Dışı `forceUp` takvim.
- **#2863:** Grid Yönlendirilen Talep `12px`.
- **STATUS:** `9b2d0471` pushed; 5 kart Done.

## Round 1001 tick — #2867/#2848/#2849/#2873 dosya yükleme ve adres CSS

- **#2867 reopen:** File input label dışına; progress bar tüm yükleme yüzeylerinde geri.
- **#2848 reopen:** `attachmentAccept.ts` MIME + deduped uzantılar; `video/mp4` yok.
- **#2849 reopen:** WA VT popup placeholder `0.78rem`.
- **#2873:** Vatandaş Çağrı `citizen-call-address-street-row` genişlik.
- **STATUS:** `d929749b` pushed; 4 kart Done; Doing: 4 yeni kart.

## Round 1000 tick — #2872/#2848 reopen + grid thead gradient

- [x] `6a8550fc` — WA Yapılmakta tıklanınca grid geciken Yapılmakta dahil (#2872).
- [x] `6a847723` — Dosya accept MIME+uzantı geri; yalnız m4v alias (`video/mp4`) kaldırıldı (#2848 reopen).
- [x] Grid thead gradient: `social-messages-table` + `citizen-directory-tickets-table` (#r447).

## Round 999 — #2845–#2871 reopen (20 kart: VT durum, UI düzeltmeler)

- [x] `6a852ee7` — WA İşleme Alınan filtresi geciken İşleme Alındı dahil (#2865).
- [x] `6a84aa39` — WA header Numaranın Talepleri ClipboardList ikonu (#2852).
- [x] `6a8533a4` — Süreç timeline Gecikti mi? satırı zebra + sağ hizada (#2869).
- [x] `6a84c976` — WA VT popup balon metni biraz büyük (#2862).
- [x] `6a847723` / `6a853532` — accept yalnız uzantı; m4v/mükerrer gider (#2848/#2870).
- [x] `6a8537e4` — Reporter menü Birimler üstü ayraç (#2871).
- [x] `6a847368` — Operator menü Vatandaş Paneli (#2845).
- [x] `6a84c780` — Vatandaş Çağrı Mahalle sağında Cadde/No (#2861).
- [x] `6a8477b1` — WA VT Cadde/No placeholder Mahalle boyutu (#2849).
- [x] `6a84c32a` / `6a84ada7` — Geciken grid + pie drilldown sınıflama (#2859/#2853).
- [x] `6a81b23c` — K ikonu aşağı (#2757).
- [x] `6a8531b7` / `6a84cc4a` — Takvim ay ortada; yükseklik küçük (#2868/#2864).
- [x] `6a853162` — Dosya ekle progress bar UI kaldırıldı (#2867).
- [x] `6a84ca1b` — Yönlendirilen Talep metni büyütüldü (#2863).
- [x] `6a84ae00` — Taleplerim Geciken Durum sütunu geri alındı (#2854 revert).
- [x] `6a852f45` / `6a84b188` — WA/Kurum içi paging alt satır (#2866/#2857).

## Round 998 — #2851–#2864 (19 kart: VT durum, WA/grid UI, progress)

- [x] `6a84ada7` — Pie: İşleme Alındı (Geciken) → İşleme Alınan, Yapılmakta değil.
- [x] `6a84b1ae` — WA / Kurum İçi FAB yalnız biri açık (`floatingChatFabCoordinator`).
- [x] `6a84a9d9` — WA konuşma listesi İşleme Alınan sayısı (BE sınıflama).
- [x] `6a84c780` / `6a83551b` — Dosya progress seçim sonrası, yükleme % senkronu.
- [x] `6a84aeba` — Vatandaş Çağrı Açıklama yüksekliği azaltıldı.
- [x] `6a847368` — Talebin Adres Cadde genişliği = Vatandaş Adres.
- [x] `6a847723` — Dosya accept: 3gp kaldırıldı.
- [x] `6a8477b1` / `6a81b23c` — WA VT popup Cadde/No placeholder; K ikonu yukarı hizalı.
- [x] `6a84c573` — Geciken İşleme Alındı ≠ Yapılmakta (FE+BE).
- [x] `6a84c32a` — Geciken-only gridlerde `(Geciken)` alt satırı gizli.
- [x] `6a84ae9d` — Detay Süreç altında Gecikti mi.
- [x] `6a84aa39` — WA header Numaranın Talepleri butonu.
- [x] `6a84ae00` — Taleplerim Geciken grid Durum sütunu.
- [x] `6a84b188` — Kurum İçi paging alt satır görünür.
- [x] `6a84ca1b` — (Yönlendirilen Talep) text küçük.
- [x] `6a84c976` — WA VT popup konuşma metni küçük/sağa yakın.
- [x] `6a84cc4a` — Takvim popup biraz küçük (272px).

## Round 997 — #2828/#2829/#2830 (Geciken grid + Onay chip rozeti)
- [x] `6a836c9a` — Birime Gelen Geciken grid: Durum sütunu Son Tarih öncesi.
- [x] `6a836d10` — Birime Gelen Onay Bekleyen scope chip rozeti kaldırıldı (sol menüde kalır).
- [x] `6a836c3e` — Birimden Giden Geciken: Oluşturan yok; Gittiği Yer sonrası Durum.

## Round 996 — #2827 (badge sayıları tam gösterim)
- [x] `6a836a52` — `99+` kısaltması kaldırıldı; sol menü, zil, WA/İç mesaj FAB, scope chip rozetleri tam sayı.

## Round 995 — #2820/#2823/#2825/#2826 (Birime Gelen nav + Onaylanmış grid)
- [x] `6a83549f` — Sol menü Birime Gelen badge = Onay Bekleyen grid (`useIncomingPendingApprovalCount`).
- [x] `6a835b70` — Nav sayısı Onay Bekleyen grid ile hizalı (dashboard `pendingApprovalCount` değil).
- [x] `6a836034` — Onaylanmış grid: Son Tarih kaldırıldı, Durum eklendi.
- [x] `6a8360df` — Onaylanmış: tamamlanmış/iptal/yapılmakta hariç (Birime Gelen + Birimden Giden).

## Round 994 — #2817 reopen/#2818 reopen/#2822 reopen/#2824
- [x] `6a834f17` — Yönetici Geciken Görevlerim: pie/kutucuk = `GET /tasks?scope=mine` (birim kümesi sapması giderildi).
- [x] `6a83508b` — Yönetici Geciken Taleplerim: pie/kutucuk = `GET /jobs?scope=mine` (yalnız ExternalUnit sapması giderildi).
- [x] `6a835a7f` — İşleme Alındı/Yapılmakta grid pill biraz daha büyük (#2822 reopen).
- [x] `6a835e95` — Grid thead + paging sabit yükseklik; `background-attachment:fixed` kaldırıldı (#2824).

## Round 993 — #2823/#2822 (Birime Gelen Onay + Durum pill boyutu)
- [x] `6a835b70` — Onay Bekleyen: sahip onay + personel atama + sahip onaysız VT İşleme Alındı; hedef onay bekleyen → Onaylanmış.
- [x] `6a835a7f` — Grid İşleme Alındı/Yapılmakta pill hafif boyut artışı (`grid-status-label--flow-status`).

## Round 992 — #2819 (VT grid İşleme Alındı geciken)
- [x] `6a8353be` — Grid Durum: İşleme Alındı + alt satır `(Geciken)` (`GridStatusLabel.overdueSubline`).

## Round 991 — #2818 (Geciken Taleplerim kart→grid)
- [x] `6a83508b` — Taleplerim geciken: `fromPie` + dönem `from`/`to`; overdue grid `createdAtUtc`; chip badge aynı süzüm.

## Round 990 — #2817/#2807 reopen/#2800 reopen
- [x] `6a834f17` — Geciken Görevlerim kartı: dönem `from`/`to` + pie ile aynı `createdAtUtc` süzümü (`fromPie`).
- [x] `6a8336aa` — Staff + Operator + CRM anasayfa 4 kutucuk tek satır (`useStaffMetricFourCol` + Staff).
- [x] `6a832a18` — VT İşleme Alındı geciken: yalnız detay popup `İşleme Alındı (Geciken)`.

## Round 989 — #2816 (detay popup ESC)
- [x] `6a834ea4` — ESC = X: `useEscapeKey`, `MyRequestDetailModal`, Jobs/Tasks detay, `ModalBackdrop`.

## Round 988 — #2812 reopen (VT grid iptal filtresi)
- [x] `6a834688` — `toExternalRow`: terminal job durumu PendingExternalApproval ile ezilmez; processing-received grid iptal VT göstermez.

## Round 987 — #2813/#2814/#2815/#2807 reopen
- [x] `6a8347ef` — İlgili Talep Detayları: Öncelik satırı kaldırıldı (`hidePriorityRow`).
- [x] `6a834813` — İlgili Görev Detayları: Görev Bilgileri Öncelik kaldırıldı.
- [x] `6a83482e` — Detay popup altındaki Konum+koordinat bloğu kaldırıldı.
- [x] `6a8336aa` — VT/CRM anasayfa dört kutucuk flex tek satır (yönetici alt satır düzeni).

## Round 986 — #2800/#2812 (VT İşleme Alındı + kart sayısı)
- [x] `6a832a18` — İşleme Alındı gecikmede turuncu değil (turkuaz pill).
- [x] `6a834688` — VT Onay Bekleyen kutusu sayısı = processing-received grid.

## Round 985 — #2809/#2807 reopen
- [x] `6a833b3d` — Yönetici Notu başlığından * kaldırıldı (maxLength 100 duruyor).
- [x] `6a8336aa` — VT CRM anasayfa dört kutucuk `sm:grid-cols-4`.

## Round 984 — #2811 (yönetici kutucuk sırası)
- [x] `6a83429d` — Üst: Birimdeki + Bekleyen/Geciken Görevlerim; alt: VT + Bekleyen/Geciken Taleplerim.

## Round 983 — #2805–#2810 (dashboard + detay + geri)
- [x] `6a8332a3` — VT İşleme Alındı gecikmede aynı durum.
- [x] `6a8332c0` — Geri: sayfa içi chip geçmişi replace.
- [x] `6a8336aa` — VT operatör/CRM anasayfa 4'lü grid.
- [x] `6a833895` — Yönetici 3 metrik kutu kaldırıldı.
- [x] `6a833b3d` — Yönetici Notu başlık (max hint silindi, limit 100).
- [x] `6a833b9d` — Görev detay Normal öncelik yeşil değil.

## Round 982 — #2800/#2801/#2804 reopen (bekleyen sayı = grid)
- [x] `6a832a18` — Yönetici Bekleyen Taleplerim pie = external-pending grid (PendingExternalApproval / Active+0 görev).
- [x] `6a832a8d` — Personel Bekleyen Taleplerim pie pending (geciken hariç) — zaten hizalı, doğrulandı.
- [x] `6a8331ec` — Bekleyen Görevlerim pie pending + `/my-tasks?view=pending` (geciken ayrı kutuda).

## Round 981 — #2802/#2803 (Geciken Taleplerim/Görevlerim kutuları)
- [x] `6a832c26` / `6a832c2e` — Anasayfa overdue metrik kutuları; pie overdue + Taleplerim/Görevlerim grid.

## Round 980 — #2800/#2801/#2791 reopen (dashboard metrik kutuları)
- [x] `6a832a18` — Yönetici Bekleyen Taleplerim → external-pending + pie sayısı.
- [x] `6a832a8d` — Personel Bekleyen Taleplerim → pending pie dilimi (geciken hariç).
- [x] `6a82bfe1` — VT kutusu Onay Bekleyen etiketi; incoming citizen İşleme Alındı filtresi.

## Round 979 — #2793 reopen (zil rozeti çerçeve)
- [x] `6a82c8d0` — Bildirim zili rozeti dış çerçeve beyaz değil; scope-chip overdue ile kırmızı border.

## Round 978 — #2791 (Vatandaş Talepleri kutusu İşleme Alındı)
- [x] `6a82bfe1` — Anasayfa metrik kartı: onay bekleyen yerine İşleme Alındı VT sayısı; BE sınıflandırma pie ile uyumlu.

## Round 977 — #2793 (bildirim zili rozeti)
- [x] `6a82c8d0` — Zil rozeti overflow + query key düzeltmesi; liste/API uyumlu sayı.

## Round 976 — #2799 (yeniden)
- [x] `6a830066` — Yalnız cadde/sokak/bulvar; POI ve transit kapalı (#975 geri alındı).

## Round 975 — #2796 (kamusal POI)
- [x] `6a82d5d2` — Kamusal alanlar Google native POI; business/attraction kapalı; CBS yok.

## Round 974 — #2799 (yeniden)
- [x] `6a830066` — Yalnız cadde/sokak/bulvar; POI ve transit kapalı (#2796 POI geri alındı).

## Round 973 — #2796 (güncelleme)
- [x] `6a82d5d2` — Google native POI geri; poi.business/attraction kapalı (kafe yok); CBS yok.

## Round 972 — #2799
- [x] `6a830066` — Haritada yalnız cadde/sokak/bulvar; POI ve transit kapalı (önceki davranış).

## Round 971 — #2796 (güncelleme)
- [x] `6a82d5d2` — CBS overlay kaldırıldı; Google Maps native POI (okul/hastane/cami/kamu/park/gar vb.) geri.

## Round 970 — #2796 (düzeltme)
- [x] `6a82d5d2` — Google POI kategori yerine CBS filtre overlay; isim anahtarları sıkılaştırıldı.

## Round 969 — #2796 (güncelleme)
- [x] `6a82d5d2` — Google native POI: okul, hastane, cami, kamu, park, gar vb.; ticari POI kapalı.

## Round 968 — #2797 (geri al)
- [x] `6a82e63c` — CBS referans overlay kaldırıldı (kart isteği geri alındı).

## Round 967 — #2797
- [x] `6a82e63c` — CBS referans yerleri (filtreli katman+isim); zoom≥14 yükleme, kategori ikonlar.

## Round 966 — #2793 (geri al)
- [x] `6a82c8d0` — CBS Tire referans overlay kaldırıldı (kart isteği geri alındı).

## Round 965 — #2793
- [x] `6a82c8d0` — CBS Tire referans yerleri overlay (kategori ikonları + mahalle/isim etiketleri).

## Round 964 — #2796 (güncelleme)
- [x] `6a82d5d2` — Kamu alanları da gizlendi; yalnız cadde/sokak/bulvar + talep pinleri.

## Round 963 — #2796
- [x] `6a82d5d2` — Talep haritaları: cadde/sokak/bulvar + kamu alanları (park/belediye) görünür; ticari POI kapalı.

## Round 962 — #2793/#2791/#2795

- [x] `6a82c8d0` — #2793 CBS overlay / cadde gizleme geri alındı.
- [x] `6a82bfe1` — #2791 Google POI kapatma + Önemli Yerler noktaları geri alındı.
- [x] `6a82ce80` — Dizin Detaylar `FileText`, Düzenle `PenLine`.

## Round 961 — #2787/#2794/#2793

- [x] `6a82ba9b` — Düzenle ile Yazışmaya Git yer değiştirdi.
- [x] `6a82cad5` — Düzenle İptal kırmızı.
- [x] `6a82c8d0` — Haritada cadde adı yok; CBS mahalle/konum marker tasarımı.

## Round 960 — #2792/#2787/#2788

- [x] `6a82c674` — Üst Düzey Yazışmaya Git koyu turkuaz.
- [x] `6a82ba9b` — Düzenle koyu turkuaz (`teal-700`).
- [x] `6a82bae7` — Adres açık menü satır yüksekliği azaltıldı.

## Round 959 — #2791

- [x] `6a82bfe1` — Vatandaş/Birim talep haritasında Google POI kapalı; CBS Önemli Yerler noktaları.

## Round 958 — #2787/#2788/#2789/#2790

- [x] `6a82ba9b` — Düzenle turkuaz, Detaylar’ın sağında.
- [x] `6a82bae7` — Adres açık menü punto küçültüldü.
- [x] `6a82bb78` — Üst Düzey (Reporter) Düzenle görmez.
- [x] `6a82bbbc` — Kapalı dropdown tetikleyici punto 13px.

## Round 957 — #2785/#2786

- [x] `6a82b855` — Görev Süreç Son Tarih, Tamamlanma/İptal’den sonra.
- [x] `6a82b903` — Talep / İlgili Talep Süreç’te terminal Son Tarih katmanı aynı sırada.

## Round 956 — #2784

- [x] `6a82b2e5` — Vatandaş Bilgi Listesi İşlemler’e Düzenle; Mahalle/Cadde/No/Adres Tarifi grid’de.

## Round 955 — #2783

- [x] `6a82a5b9` — Konum linki varken harita marker’ı Google Maps linkinden (`!3d` öncelikli); kayıtlı lat/lng/CBS değil.

## Round 954 — #2782

- [x] `6a82a572` — T-2026-620: Konum Maps linki varken harita pini (kayıtlı lat/lng olmasa da link çözülür).

## Round 953 — #2778

- [x] `6a822326` — Görev popup İlgili Talep Adres Tarifi/Mahalle aynı sol düşey hizada (ortalı etiket kayması giderildi).

## Round 952 — #2781/#2780

- [x] `6a8226bf` — Süreç Son Tarih çift yazımı kaldırıldı.
- [x] `6a82253d` — Terminal Yapılmakta personel adı ` / İsim` (parantez değil).

## Round 951 — #2778/#2779/#2777

- [x] `6a822326` — İlgili Talep Adres Tarifi başlığı Mahalle ile aynı düşey hizada.
- [x] `6a822498` — Süreç tarih-saat puntosu 0.75rem.
- [x] `6a82226d` — Görev Detayları Süreç Son Tarih `date • time`.

## Round 950 — #2776/#2775

- [x] `6a822074` — Terminal Yapılmakta, gecikmişse `Yapılmakta (Geciken)`.
- [x] `6a821f51` — Süreç Son Tarih puntosu 0.6875rem (dueDateContent text-sm kaldırıldı).

## Round 949 — #2774/#2775/#2773

- [x] `6a821e6e` — İlgili Görev / Görevlerim terminal Süreç’te Tamamlanma/İptal’den önce Yapılmakta aralığı.
- [x] `6a821f51` — Süreç tarih-saat puntosu biraz küçültüldü (0.6875rem).
- [x] `6a821e09` — Terminal Yapılmakta zamanında tarih • saat - tarih • saat.

## Round 948 — #2772

- [x] `6a821c1b` — Süreç Durum Yapılmakta / Yapılmakta (Geciken) yanına ` / Görevi Yapan`.

## Round 947 — #2771

- [x] `6a820c96` — Tamamlanmış/İptal detay Süreç’te Tamamlanma/İptal’den önce Yapılmakta; zaman aralığı önceki - sonraki.

## Round 946 — #2719/#2770

- [x] `6a816550` — Maps linki orijinal saklanır; place adı Google’da aranır; pin linkteki konum.
- [x] `6a820c72` — Konum `maps?q=` ile değiştirilmez; T-2026-614 örneğindeki yanlış q= çevirisi durduruldu.

## Round 945 — #2770/#2767

- [x] `6a820c72` — Mahalle/cadde boşken Maps linki URL’den koordinata çevrilmez; Google araması. Cevap Trello karta yazıldı.
- [x] `6a81fae8` — Street View pegman hover’da bir kez geri kayar, çıkınca döner.

## Round 944 — #2767/#2719

- [x] `6a81fae8` — Street View pegman hover’da bir kez öne kayar, çıkınca geri döner.
- [x] `6a816550` — Mahalle/cadde boş + Maps linki: Google araması + lat/lng kaydı, haritada pin.

## Round 943 — #2767

- [x] `6a81fae8` — Harita Street View pegman hover’da sallanır.

## Round 942 — #2719

- [x] `6a816550` — Mahalle/cadde boş + Maps linki: Google Geocoding ile mahalle/cadde/no (yoksa Yok).

## Round 941 — #2769

- [x] `6a8200a5` — Harita Street View ikonu +/− çizgisi hizasında.

## Round 940 — #2768/#2767

- [x] `6a81fc03` — Harita listesi Detaylar başlığı Talep Detayları.
- [x] `6a81fae8` — Talep oluşturda Konum Koordinatı Maps linki (kısa link / .tr) lat/lng olarak kaydedilir.

## Round 939 — #2719

- [x] `6a816550` — Talep oluştururken mahalle/cadde boş + Maps linki: adres otomatik doldurulur; No yoksa Yok.

## Round 938 — #2640/#2766

- [x] `6a801665` — WA Cadde menüsü No tarafına biraz daha geniş (+96px).
- [x] `6a81d4e5` — Konum Koordinatı textbox punto 13px.

## Round 937 — #2763/#2719/#2765

- [x] `6a81cd41` — Konum Koordinatı tooltip 500ms.
- [x] `6a816550` — Mahalle/cadde boş + koordinat: pin + CBS adres; No Google Maps’ten veya Yok.
- [x] `6a81d251` — Konum Koordinatı placeholder punto biraz büyütüldü.

## Round 936 — #2640/#2666/#2758

- [x] `6a801665` — WA Cadde menüsü No tarafına biraz daha geniş (+72px).
- [x] `6a804997` — Detay Adres Tarifi/Konum başlık üst boşluğu artırıldı.
- [x] `6a81b2b0` — Konum No hizası geri alındı (yine Cadde altında).

## Round 935 — #2762/#2764/#2763

- [x] `6a81cb9a` — Harita listesi Detaylar’da Konum (lat/lng) bloğu kaldırıldı.
- [x] `6a81cd77` — No=Yok: marker yalnız Google Maps koordinatından; CBS cadde noktası yok.
- [x] `6a81cd41` — Talep Oluştur Konum Koordinatı tooltip 200ms gecikmeli.

## Round 934 — #2666/#2758/#2640/#2760

- [x] `6a804997` — Giden WA birim/ad siyah isteği geri alındı (yeşil balonda beyaz).
- [x] `6a81b2b0` — Detay Adres Bilgileri: Konum Koordinatı No ile aynı düşey hizada.
- [x] `6a801665` — WA Cadde menüsü No tarafına biraz genişletildi.
- [x] `6a81c96a` — WA Talebi Oluştur dropdown arama puntosu küçültüldü.

## Round 933 — #2666/#2651/#2640/#2568

- [x] `6a804997` — Giden WA birim/ad metni siyah.
- [x] `6a802eb8` — Görev Adres Tarifi Mahalle ile kolon içi aynı düşey hizada; satır 2 üst boşluk.
- [x] `6a801665` — WA adres menüsü tetikleyiciyle aynı hiza ve genişlik.
- [x] `6a7e03b8` — Görev Mahalle/Cadde/No üstünde boşluk.

## Round 932 — #2754/#2640

- [x] `6a81ab8c` — SingleSelectDropdown hover tooltip tamamen kaldırıldı.
- [x] `6a801665` — WA Vatandaş Bilgileri Mahalle/Cadde/No menü aşağı açılır.

## Round 931 — #2289/#2405/#2600

- [x] `6a724edd` — Yazışmaya Git banner: kayıtlı ad numaranın solunda.
- [x] `6a74d682` — Giden WA balonunda birim · operatör adı aynı satırda.
- [x] `6a7f1c9c` — WhatsApp yazımı doğrudan gitmez; operatör Mesajı Gönder onayı.

## Round 930 — #2754/#2640/#2757/#2651

- [x] `6a81ab8c` — Açık dropdown satır hover tooltip kaldırıldı.
- [x] `6a801665` — WA Vatandaş Bilgileri menü satır yüksekliği Talebi Oluştur ile aynı.
- [x] `6a81b23c` — WA Talebi Oluştur Açıklama toolbar ikonları daha küçük (`!important`).
- [x] `6a802eb8` — Görev detay Adres Tarifi Mahalle hizası; satır 2 değerleri ortalı.

## Round 929 — #2755/#2759

- [x] `6a81ac70` — Adresi Gör: Konum Koordinatı yok; Cadde/No değerleri ortalı.
- [x] `6a81bb7c` — Taleplerim / Birimden Giden detayında No sağa yakın.

## Round 928 — #2754/#2640/#2755/#2651/#2757

- [x] `6a81ab8c` — Açık dropdown satır hover tooltip (yeniden).
- [x] `6a801665` — WA Vatandaş Bilgileri menü satır yüksekliği küçültüldü.
- [x] `6a81ac70` — Adresi Gör biraz dar; başlıklar popup genişliğine göre ortalı.
- [x] `6a802eb8` — Görevlerim Adres Bilgileri 3+2 ve başlıklar kartta ortalı.
- [x] `6a81b23c` — Yalnız WA Talebi Oluştur Açıklama K/A ikonları küçültüldü.

## Round 927 — #2754/#2755/#2756

- [x] `6a81ab8c` — WA kapalı dropdown hover tooltip (disabled dahil, standart overflow tooltip).
- [x] `6a81ac70` — Adresi Gör: Adres Tarifi yanında Konum textbox; başlıklar ortalı.
- [x] `6a81ae7f` — Adres Bilgileri: Adres Tarifi Mahalle altında, Konum Cadde altında.

## Round 926 — #2653/#2640/#2757/#2756/#2755

- [x] `6a803699` — Dizin boş filtre empty-state yüksekliği pie ile aynı.
- [x] `6a801665` — WA Vatandaş Bilgileri Mahalle/Cadde/No menü punto 0.75rem.
- [x] `6a81b23c` — Açıklama editör K/A/liste ikonları biraz küçültüldü.
- [x] `6a81ae7f` — Detay Adres Bilgileri 3+2 satır; Konumu Gör.
- [x] `6a81ac70` — Adresi Gör: başlık çizgisi, 3+1 yerleşim, Yönlendir X.

## Round 925 — #2653/#2754

- [x] `6a803699` — Dizin Detaylar boş filtre: paging pie gibi tablonun hemen altında.
- [x] `6a81ab8c` — WA Öncelik/Mahalle/Cadde kapalı seçili hover tooltip portal.

## Round 924 — #2752/#2753

- [x] `6a81a9c5` — Konumlu talep oluşturunca harita pin listesi hemen yenilenir.
- [x] `6a81aabc` — Hatalı Konum Koordinatı talebi durdurmaz; marker oluşmaz.

## Round 923 — #2744/#2653/#2747/#2751/#2748

- [x] `6a819cee` — WA medya butonları görsel genişliğine göre ortalandı.
- [x] `6a803699` — Dizin Detaylar filtre boş: grid kalır, Henüz gösterilecek veri yok.
- [x] `6a819f67` — WA Öncelik kapalı seçili metin 12px.
- [x] `6a81a61a` — Detay Talep Bilgileri: adres varsa Adresi Gör popup.
- [x] `6a81a070` — WA konum metni compact 12px.

## Round 922 — #2738/#2748

- [x] `6a8185d3` — Mobil harita liste butonları içerik genişliği; Talepleri Listele biraz daha dar.
- [x] `6a81a070` — WA konum balon metni mesaj punto ile aynı.

## Round 921 — #2747/#2750/#2730/#2744/#2708

- [x] `6a819f67` — WA Birim/Öncelik kapalı placeholder punto küçültüldü.
- [x] `6a81a2be` — Dizin Detaylar: stacked Vatandaş Adı / Telefon No kolonu kaldırıldı.
- [x] `6a817465` — WA Mahalle/Cadde/No açık menü punto = Gideceği Birim (0.75rem).
- [x] `6a819cee` — Talep Eki Olarak Ekle genişliği Ön İzle+İndir satırıyla aynı.
- [x] `6a814b98` — Dizin Detaylar: Filtreyi sil, Yazdır’ın solunda (aynı grup).

## Round 920 — #2744/#2749/#2748/#2738

- [x] `6a819cee` — WA talep popup: Talep Eki Olarak Ekle alt satırda.
- [x] `6a81a18c` — Öncelik menü sırası: Normal, Yüksek, Çok Yüksek.
- [x] `6a81a070` — Konum balon metni daha küçük ve daha az kalın.
- [x] `6a8185d3` — Mobil harita liste butonları biraz daha dar.

## Round 919 — #2743/#2747/#2746/#2683/#2745

- [x] `6a8198a6` — WA Öncelik menü punto biraz küçültüldü.
- [x] `6a819f67` — Mahalle/Cadde/No placeholder punto küçültüldü.
- [x] `6a819f45` — Adres Tarifi = Açıklama punto; Açıklama biraz alçak.
- [x] `6a8066f1` — Pie Filtreyi sil chip biraz küçültüldü.
- [x] `6a819da1` — Harita Konumu Olmayan Talepler; Konum Bilgisi Olan Birim Talepleri.

## Round 918 — #2744/#2730/#2738/#2728/#2713

- [x] `6a819cee` — WA talep popup mesajında Ön İzle / İndir / Talep Eki butonları daha dar.
- [x] `6a817465` — #2730 Mahalle/Cadde/No punto eşitlemesi geri alındı (form 0.82rem).
- [x] `6a8185d3` — Mobil harita liste butonları biraz daha yüksek.
- [x] `6a8172ef` — Talep Oluştur/WA bekleyen ek: seçimde bar %0’da kilitlenmez, `start()` ile ilerler.
- [x] `6a81584b` — Dizin Detaylar: sıralama+filtre, Birim yok, Ad+Telefon VT No sonrası, yazdır stacked.

## Round 917 — #2717/#2743/#2683

- [x] `6a815d5e` — Harita liste popup: Filtreyi sil, X’in solunda.
- [x] `6a8198a6` — WA talep popup: başlık daha geniş, Öncelik dar, birim menü/Adres Tarifi punto, Açıklama alçak.
- [x] `6a8066f1` — Pie drilldown: Filtreyi sil, Yazdır’ın solunda.

## Round 916 — #2728/#2740/#2738 reopen

- [x] `6a8172ef` — Dosya ekle: seçim sonrası focus barı kapatmaz; yükleme `report` ile ilerler.
- [x] `6a81903a` — Harita liste popup başlığı title case (ALL CAPS yok).
- [x] `6a8185d3` — Mobil liste butonları biraz daha geniş, aynı satır.

## Round 915 — #2730/#2741/#2742

- [x] `6a817465` — WA Vatandaş Talebi Oluştur Mahalle/Cadde/No arama+liste 0.875rem (kapalı kutu dahil).
- [x] `6a819095` — Konum Koordinatı Mahalle’nin alt satırında.
- [x] `6a8191ee` — Popup yüksekliği çok az artırıldı.

## Round 914 — #2738/#2733/#2740/#2736/#2728 reopen

- [x] `6a8185d3` — Mobil harita Listele etiketleri tek satır (nowrap).
- [x] `6a817712` — Detay ek adı + Ön İzle üst satır sağ kenarıyla aynı düşey hizada.
- [x] `6a81903a` — Harita liste popup başlık rengi = Taleplerim detay başlığı.
- [x] `6a817c6f` — Görevlerim düzenlemede Başlangıç Tarihi satırı yok.
- [x] `6a8172ef` — Dosya ekle: %0 tıklamada; çubuk yükleme başlarken kaybolmaz.

## Round 913 — #2738 reopen

- [x] `6a8185d3` — Mobil haritada Haritada Olmayanları Listele, Talepleri Listele’nin sağında aynı satır.

## Round 912 — #2739 reopen

- [x] `6a818641` — Mobil sol menü sola kaydırırken hareket ederek kapanır (aniden değil).

## Round 911 — #2739

- [x] `6a818641` — Mobil sol menü sola kaydırınca kapanır.

## Round 910 — #2737/#2734/#2738

- [x] `6a81851c` — Konumlanamayan popup başlığı: Haritada Konumu Olmayan Talepler.
- [x] `6a81779f` — Talep Bilgileri altında boş Talep Ekleri satırı yok.
- [x] `6a8185d3` — Mobil haritada Haritada Olmayanları Listele, Talepleri Listele’nin solunda aynı satır.

## Round 909 — #2733/#2728/#2730/#2736

- [x] `6a817712` — Detay Talep/Görev ek satırı sağa yaslı; diğer rich-list hizaları geri alındı.
- [x] `6a8172ef` — Dosya ekle tıklanınca progress %0; yüzde yükleme başlayınca ilerler.
- [x] `6a817465` — Vatandaş Talebi Oluştur Mahalle/Cadde/No menü punto = WA Vatandaş Bilgileri.
- [x] `6a817c6f` — Görevlerim düzenlemede Başlangıç Tarihi salt okunur.

## Round 908 — #2728/#2729/#2724/#2735

- [x] `6a8172ef` — Tüm Dosya ekle: seçimde progress hemen boyanır ve ilerler.
- [x] `6a817403` — WA arama/liste 0.875rem; liste küçültülmez.
- [x] `6a816bb9` — WA + talep popup Cadde metni oka kadar daha geniş.
- [x] `6a8177ed` — Detay dosya adı / Ön İzle arası boşluk.

## Round 907 — #2731/#2732/#2733/#2734/#2719/#2718

- [x] `6a81751d` — WA giden görsel X çerçevesi kırmızı.
- [x] `6a8176d4` — Önizle → Ön İzle.
- [x] `6a817712` — Detay ek satırı sağa yaslı.
- [x] `6a81779f` — Detay Dosya ekle progress hemen görünür.
- [x] `6a816550` — Harita: Yok+koordinat / boş adres+koordinat pin; CBS mahalle/cadde doldur, No=Yok.
- [x] `6a816474` — Harita: Yok ve koordinat yoksa marker yok.

## Round 906 — #2729

- [x] `6a817403` — WA Vatandaş Bilgileri Mahalle/Cadde/No arama punto = liste satırı.

## Round 905 — #2724 reopen

- [x] `6a816bb9` — WA Cadde/No seçili metin genişliği sabit; ellipsis + tooltip.

## Round 904 — #2728

- [x] `6a8172ef` — Talep Oluştur ek progress %0’da kalmaz; seçimde animasyon + XHR loadstart.

## Round 903 — #2727/#2726

- [x] `6a81700f` — Rutin Görev: Konum Koordinatı Mahalle altı; Adres Tarifi/Dosya alt satır.
- [x] `6a816fc2` — Vatandaş Çağrı: Konum Koordinatı Mahalle alt satır.

## Round 902 — #2725/#2711/#2709

- [x] `6a816f2b` — Konum Koordinatı ellipsis + hover tooltip; punto 12px.
- [x] `6a8155bf` — WA görsel X foto içinde sağ üst; birim/ad iki satır; dosya adı punto ↑.
- [x] `6a815114` — Talep/Görev Önizle ada yapışık ve küçük.

## Round 901 — #2710 reopen

- [x] `6a815535` — WA gelen ek indirme adı: orijinal dosya adı (kanal-telefon öneki yok).

## Round 900 — #2510/#2724

- [x] `6a76cd4b` — Talep Oluştur dropzone: dosya seçilir seçilmez progress.
- [x] `6a816bb9` — WA Cadde/No placeholder Seçiniz.

## Round 899 — #2720/#2723

- [x] `6a816563` — Harita: tam CBS adreste Konum Koordinatı pin’e girmez.
- [x] `6a816b86` — No listesinden Kapı Numarası Yok kaldırıldı.

## Round 898 — #2510/#2721/#2722/#2709

- [x] `6a76cd4b` — Dosya ekle yüklemesi başlar başlamaz progress bar.
- [x] `6a8168a4` — Adres Cadde placeholder: Cadde seçiniz.
- [x] `6a81693b` — Konum Koordinatı placeholder: Link giriniz...
- [x] `6a815114` — Talep/Görev görsel eki Önizle: portal lightbox + satır içi.

## Round 897 — #2711

- [x] `6a8155bf` — WA giden görsel balonu biraz geniş; foto çerçeveyi doldurur.

## Round 896 — #2716/#2715

- [x] `6a815c7e` — WA Vatandaş Bilgileri Cadde/No menü punto = Mahalle; placeholder Cadde seçiniz.
- [x] `6a815bd3` — Mahalle seçilince başlık `*` + chevron sağında X.

## Round 895 — #2714/#2706/#2713/#2712

- [x] `6a815b23` — Adres No dropdown’a Yok.
- [x] `6a80c6bd` — Cmt/Paz Son Tarih min: TR +3 TZ + FE fallback.
- [x] `6a81584b` — Talep oluştur Konum Koordinatı (No sağı).
- [x] `6a8157a6` — WA konum Haritada Göster.

## Round 894 — #2709/#2710/#2711

- [x] `6a815114` — Talep/Görev görsel ekinde WA ile aynı Önizle.
- [x] `6a815535` — WA gelen ek indirme adı: kanal-telefon-orijinalAd.
- [x] `6a8155bf` — WA giden görsel balonu daha dar.

## Round 893 — #2706

- [x] `6a80c6bd` — Cmt/Paz Son Tarih min = Pazartesi mesai + varsayılan SLA saat.

## Round 892 — #2707

- [x] `6a80cecf` — WA Vatandaş Talebi Oluştur konuşma penceresi gelen mesajı anlık gösterir.

## Round 891 — #2706

- [x] `6a80c6bd` — Hafta sonu SLA durduruluyken Cmt/Paz Son Tarih min = Pazartesi mesai.

## Round 890 — #2702/#2705/#2700

- [x] `6a80bbad` — WA oluştur konuşma mesajı 11px’e geri (10px geri alındı).
- [x] `6a80c425` — Detayda görev eki yoksa Görev Ekleri satırı yok.
- [x] `6a80b79c` — Harita liste Konum damla pini yeşil.

## Round 889 — #2704/#2701/#2700

- [x] `6a80bc9b` — WA oluştur Birim seçiniz menü ~148px.
- [x] `6a80b884` — Yazdırda `Görev 1` alt başlığı yok.
- [x] `6a80b79c` — Harita liste Konum pini küçük gri.

## Round 888 — #2702/#2703

- [x] `6a80bbad` — WA Vatandaş Talebi Oluştur konuşma mesajı 10px.
- [x] `6a80bbd4` — Etiket seçiniz / Etiket ekle 11px; Öncelik menü 13px.

## Round 887 — #2700/#2701

- [x] `6a80b79c` — Harita liste Konum damla pin (uzun/ince).
- [x] `6a80b884` — Yazdırda boş Yönetici Notu / ek / görev bölümü yok; görev başlığında sayı yok.

## Round 886 — #2692/#2699

- [x] `6a807f6b` — Harita Detaylar Yazdır: standart printJobDetail (modal sayfa yazdırma değil).
- [x] `6a80b3d2` — Harita listesi Yapılmakta pill Görevlerim açık mavi.

## Round 885 — #2692/#2698

- [x] `6a807f6b` — Harita liste Detaylar Yazdır standart `printJobDetail`.
- [x] `6a80b171` — Detayda boş Talep Etiketi satırı/`—` yok.

## Round 884 — #2697

- [x] `6a809d2e` — Mobil talep oluştur Cadde/Sokak placeholder `Cadde seçiniz`.

## Round 883 — #2696

- [x] `6a80870f` — Harita pin konumu İzmir CBS kapı/cadde noktası; Google adres araması yok.

## Round 882 — #2694

- [x] `6a808364` — Küçük ekranda harita greedy zoom; WA/kurum içi FAB harita sayfalarında gizli.

## Round 881 — #2692/#2695

- [x] `6a807f6b` — VT-2026-134 Doğan Cd. 66: cadde varken OSB filtresi yok; geocode açık adres kullanmaz (cache v13).
- [x] `6a80841b` — Harita marker yalnız mahalle + cadde/sokak + no (#2695).

## Round 880 — #2693

- [x] `6a80818e` — Her iki haritada Haritada Olmayanları Listele (Talepleri Listele klonu).

## Round 879 — #2692

- [x] `6a807f6b` — Vatandaş haritası: konuşma caddesi yedek + VT numaralı sosyal mesaj; geocode APPROXIMATE/kısa cadde (cache v12).

## Round 878 — #2691

- [x] `6a807e31` — Vatandaş Talepleri varsayılan sıra: en yüksek VT no üstte (#2691).

## Round 877 — #2686/#2689/#2687/#2684/#2690

- [x] `6a806a7d` / `6a806ae5` — Tüm Talepler grid içinde Sayfa yükleniyor… (#2686/#2687).
- [x] `6a807ad0` — Vatandaş pie popup’larından Birim sütunu kaldırıldı (#2689).
- [x] `6a8068dc` — Öncelik–Talep No boşluğu `0.35rem` (#2684).
- [x] `6a807b6f` — Pie drilldown popup genişliği `67vw`/`80rem` (#2690).

## Round 876 — #2686/#2687/#2688

- [x] `6a806a7d` / `6a806ae5` — Anasayfa Tüm Talepler popup yükleme: Citizen işler + gereksiz istek yok (#2686/#2687).
- [x] `6a806ead` — Harita reset ikonu 16→20px, çerçeve aynı (#2688).

## Round 875 — #2684

- [x] `6a8068dc` — Grid Öncelik punto hafif artırıldı (`0.74` → `0.78rem`) (#2684).

## Round 874 — #2685/#2680/#2686/#2687/#2688

- [x] `6a806a0b` — VT harita banner: Bölgenizdeki… (#2685).
- [x] `6a80629e` — Birim haritası lejant: Yapılmakta Geciken nowrap (#2680).
- [x] `6a806a7d` / `6a806ae5` — Anasayfa Tüm Talepler’den Gittiği Yer; Reporter tam VT kutu (#2686/#2687).
- [x] `6a806ead` — Harita reset (hedef ikonu, açılış zoom) (#2688).

## Round 873 — #2682/#2683/#2684/#2681

- [x] `6a8065fa` — VT harita listesi Vatandaş Adı/Telefon punto (#2682).
- [x] `6a8066f1` — Anasayfa pie/Tüm Talepler popup FilterableTh (#2683).
- [x] `6a8068dc` — Grid Öncelik punto küçültüldü (#2684).
- [x] `6a806475` — CBS katalog DB cache; (Veri Kontrolü); seçiniz (#2681).

## Round 872 — #2671

- [x] `6a8055da` — Harita lejant Geciken: Yapılmakta Geciken yan yana (#2671).

## Round 871 — #2682

- [x] `6a8065fa` — Vatandaş harita listesinden Gittiği Yer sütunu kaldırıldı (#2682).

## Round 870 — #2679/#2680

- [x] `6a806238` — Birim haritası (müdür): Birimdeki Görevler + banner (#2679).
- [x] `6a80629e` — Birim haritası (üst düzey): Kurum İçi Birim Talepleri + banner (#2680).

## Round 869 — #2671/#2677/#2678

- [x] `6a8055da` — VT harita lejant: Yapılmakta; Geciken iki satır (#2671).
- [x] `6a805f4a` — Harita listesi Konum–Detaylar boşluğu (#2677).
- [x] `6a8060ba` — Harita listeleri FilterableTh (#2678).

## Round 868 — #2676

- [x] `6a805ec0` — Harita Konum: marker bounce tıklanıncaya kadar (#2676).

## Round 867 — #2671/#2670/#2675

- [x] `6a8055da` — VT harita lejant/pin: İşleme Alındı teal, Yapılmakta mavi, Geciken turuncu (#2671).
- [x] `6a8054df` — Birim İçi Manager: Proje Mi (#2670).
- [x] `6a805b07` — Reporter Talep Oluştur: Proje Mi, Öncelik ile hiza (#2675).

## Round 866 — #2673/#2674

- [x] `6a805781` / `6a8057e2` — Harita listesi Konum ikonu varsayılan yuvarlak çerçeve + hover (#2673/#2674).

## Round 865 — #2666/#2675

- [x] `6a804997` — İbni Melek mahalle pin’i OSB’ye düşmesin (T-2026-593, cache v11) (#2666).
- [x] `6a805b07` — Reporter Talep Oluştur: Proje niteliğinde mi? hedef birimin sağında (#2675).

## Round 864 — #2671

- [x] `6a8055da` — VT harita listesi Durum: İşleme Alındı teal, Yapılmakta mavi, Geciken turuncu (#2671).

## Round 863 — #2673/#2674/#2669

- [x] `6a805781` — Birim harita listesi: Detaylar solunda yeşil Konum (#2673).
- [x] `6a8057e2` — Vatandaş harita listesi: Detaylar solunda yeşil Konum (#2674).
- [x] `6a804e8b` — Talep Oluştur Cadde/No placeholder + No 8.25rem (#2669).

## Round 862 — #2672

- [x] `6a80567b` — Birim Dışı Talep Oluştur: Öncelik hedef birimin sağında yarı genişlik (#2672).

## Round 861 — #2671

- [x] `6a8055da` — Vatandaş harita Talepleri Listele: İşleme Alındı Durum pill sky mavi (#2671).

## Round 860 — #2670

- [x] `6a8054df` — Birim haritası T-2026-593: açık adres/atanmış kişi + geocode yedeği (#2670).

## Round 859 — #2668

- [x] `6a804de4` — Vatandaş harita listesi Gittiği Yer = hedef birim (#2668).

## Round 858 — #2669

- [x] `6a804e8b` — Talep oluştur placeholder: No seçiniz / Cadde seçiniz / Adres Tarifi … (#2669).

## Round 857 — #2665

- [x] `6a804921` — Birim harita lejant: Onay Bekleyen yok; Yapılmakta mavi; Geciken turuncu (#2665).

## Round 856 — #2665/#2669

- [x] `6a804921` — Birim harita Talepleri Listele geciken Durum pill Taleplerim rengi (#2665).
- [x] `6a804e8b` — Talep oluştur Cadde daralt, No 7.5rem (#2669).

## Round 855 — #2668/#2667

- [x] `6a804de4` — Vatandaş harita Talepleri Listele Durum: İşleme Alındı (#2668).
- [x] `6a804bbd` — Birim harita marker popup: Birim Talep Bilgi Listesi kolonları (#2667).

## Round 854 — #2654/#2659

- [x] `6a803a0c` — Kurum Konumu Mahalle/Cadde/No yanında Veri Kontrolü (#2654).
- [x] `6a803f27` — Talep oluştur Mahalle Son Tarih hizasına kadar geniş; No sabit (#2659).

## Round 853 — #2664/#2665

- [x] `6a8048e0` — Vatandaş harita: Talepleri Listele (#2664).
- [x] `6a804921` — Birim harita: Talepleri Listele (#2665).

## Round 852 — #2654/#2659/#2662/#2663

- [x] `6a803a0c` — Kurum Konumu daraltmayı geri al; Cadde/No alt satır (#2654).
- [x] `6a803f27` — Talep oluştur Mahalle biraz geniş; No seçilince genişlik sabit (#2659).
- [x] `6a804199` / `6a8041c2` — Tek seferlik rastgele CBS adres: dizin + son 30 gün talepler (#2662/#2663).

## Round 851 — #2660/#2661

- [x] `6a804022` — Adres Tarifi placeholder: Mevki, daire, kat bilgisi giriniz. (#2660).
- [x] `6a804111` — Harita: İbni Melek mahalle ile İbni Melek OSB konumlarını ayır (#2661).

## Round 850 — #2654/#2659

- [x] `6a803a0c` — Kurum Konumu Mahalle/Cadde/No biraz dar; seçenek+placeholder metin (#2654 reopen).
- [x] `6a803f27` — Talep oluştur Cadde daha dar, Mahalle/No daha az dar (#2659).

## Round 849 — #2656/#2657/#2658

- [x] `6a803c15` — Vatandaş harita banner cadde/sokak, no (#2656).
- [x] `6a803c42` — Birim harita banner cadde/sokak, no (#2657).
- [x] `6a803d5c` — Mahalle/Cadde dropdown Title Case (#2658).

## Round 848 — #2654/#2655

- [x] `6a803a0c` — Kurum Konumu İlçe/Mahalle/Cadde/No yatay (#2654).
- [x] `6a803a72` — Talep oluştur Cadde/No CBS dropdown kademesi (#2655).

## Round 847 — #2644

- [x] `6a801b6e` — Vatandaş Tüm Talepler boş grid: Henüz vatandaş talebi bulunmuyor (#2644).

## Round 846 — #2652

- [x] `6a803254` — Kurum Konumu: CBS Adres Ara mahalle → cadde/sokak → kapı no kademesi (#2652).

## Round 845 — #2648/#2644/#2650/#2646

- [x] `6a8022b2` — Birimler Tüm Talepler küçük ekranda yatay scroll (#2648).
- [x] `6a801b6e` — Vatandaş Tüm Talepler popup biraz daha geniş (#2644).
- [x] `6a802d1c` — Detay: Oluşturan / Görevi Yapan değer ve başlık alt satır hizası (#2650).
- [x] `6a8020cb` — Bağlı Olduğu Talep No sayısal sıralama (#2646).

## Round 844 — #2650

- [x] `6a802d1c` — Detay popup: Talep Yapılan Birim / Görevi Yapan stacked, slash yok (#2650).

## Round 843 — #2644/#2648

- [x] `6a801b6e` — Vatandaş Tüm Talepler popup biraz daha geniş; drilldown thead (#2644).
- [x] `6a8022b2` — Birimler Tüm Talepler popup biraz daha geniş (#2648).

## Round 842 — #2646

- [x] `6a8020cb` — Talep No / VT No sıralama: tire sonrası sayı niceliği, büyükten küçüğe (#2646).

## Round 841 — #2649

- [x] `6a802539` — Vatandaş Tüm Talepler popup: Talep Tarihi / Telefon No; paging görünsün (#2649).

## Round 840 — #2646/#2640/#2644/#2647/#2648

- [x] `6a8020cb` — VT grid Durum Taleplerim pill (#2646).
- [x] `6a801665` — Birim haritası: yönetici kendisine atanmış + mahalle yedeği (#2640 T-2026-591).
- [x] `6a801b6e` — Tüm Talepler popup: durum dropdown yok, tüm VT (#2644).
- [x] `6a8021f8` — Vatandaş Tüm Talepler popup Taleplerim detay boyutu (#2647).
- [x] `6a8022b2` — Birimler Tüm Talepler popup Taleplerim detay boyutu (#2648).

## Round 839 — #2647/#2648

- [x] `6a8021f8` — Tüm Talepler (Vatandaş) popup’ta ara/tarih yok (#2647).
- [x] `6a8022b2` — Birimler popup başlığı Birimlerin Tüm Talepleri; Gittiği Yer birim adı; Durum pill (#2648).

## Round 838 — #2646/#2644

- [x] `6a8020cb` — Vatandaş Talepleri grid Süreç başlığı Durum (#2646).
- [x] `6a801b6e` — Tüm Talepler popup: kanal chip yok, Talep Etiketi yok, küçük thead (#2644).

## Round 837 — #2645/#2642

- [x] `6a801c4e` — Anasayfa-Birimler Özel sonrası Tüm Talepler → atanmış kurum içi grid (#2645).
- [x] `6a801821` — Birim haritası: cadde bulunamazsa pin yok; No yoksa cadde konumuna kaydır (#2642).

## Round 836 — #2643/#2644

- [x] `6a801aea` — Vatandaş/Birim talep haritası pin yükleme: paralel geocode + pin API sadeleştirme (#2643).
- [x] `6a801b6e` — Anasayfa-Vatandaş Özel sonrası Tüm Talepler → VT grid popup (#2644).

## Round 835 — #2640

- [x] `6a801665` — Birim haritası pin timeout kaldırıldı; cadde yoksa mahalle/koordinat yedeği (#2640 T-2026-591).

## Round 834 — #2640/#2641

- [x] `6a801665` — Birim haritası T-2026-591: Reporter tüm birimlerin atanmış taleplerini görür (#2640).
- [x] `6a801771` — Üst Düzey Yönetici Birim Talep Haritası’nda tüm birimler (#2641).

## Round 833 — #2610/#2611

- [x] `6a7f53d5` — Birim Talep Haritası sayfası, menü, sayfa yetkisi, kurum içi lisans (#2610).
- [x] `6a7f565c` — Pinler yalnız birimin Birimdeki Görevler atanmış kurum içi talepleri (#2611).

## Round 832 — #2636

- [x] `6a8001ed` — Harita popup kanal ikonu size-3.5; Yazdır Vatandaş Adı / Telefon No stacked, slash yok (#2636).

## Round 831 — #2635

- [x] `6a8000b5` — Cadde/sokak yoksa veya Google’da bulunamazsa harita pini yok; mahalle yedeği kaldırıldı (#2635).

## Round 830 — #2636/#2634

- [x] `6a8001ed` — Harita Yazdır: Vatandaş / alt satır Talep No (#2636).
- [x] `6a7fffe5` — WA Talep Oluştur başlığı medium; compact mesaj 11px (#2634).

## Round 829 — #2637/#2638

- [x] `6a8003e8` — Banner `page-title` biraz küçültüldü (#2637).
- [x] `6a8004ba` — Sağ alt WA / Kurum İçi / scroll FAB biraz küçültüldü (#2638).

## Round 828 — #2635/#2636

- [x] `6a8000b5` — Harita popup kanal ikonu küçük; Yazdır başlığı Vatandaş Talep No (#2635).
- [x] `6a8001ed` — Harita popup: kanal ikonu VT No yanında, Talep Kanalı sütunu yok, sonraki başlık Vatandaş Adı / Telefon No (#2636).

## Round 827 — #2634/#2622

- [x] `6a7fffe5` — WA Talep Oluştur başlığı daha az kalın; konuşma gönderen satırı biraz küçük (#2634).
- [x] `6a7fec83` — Street View kapsama koyu mavi çerçeve geri geldi (erode kaldırıldı, #2622).

## Round 826 — #2625/#2632/#2633

- [x] `6a7ff0d7` — Pie drilldown Durum Onay Bekleyen mavi (#2625).
- [x] `6a7ffd1f` — Harita lejantı Geciken (#2632).
- [x] `6a7ffdc2` — Tüm “Son Tarihi Geçmiş” → “Geciken” (#2633).

## Round 825 — #2630/#2631

- [x] `6a7ffa7a` — Harita aynı-adres popup: Birim → Vatandaş Adı / Telefon No (#2630).
- [x] `6a7ffbff` — Street View: native `StreetViewCoverageLayer` (svv overlay tıklamayı kesiyordu, #2631).

## Round 824 — #2597/#2627/#2622/#2623

- [x] `6a7f004c` — Harita pin 18×27 (#2597).
- [x] `6a7ff486` — Vatandaş detay: Talep Yeri / Oluşturan → Talebi Yönlendiren (#2627).
- [x] `6a7fec83` — Street View kapsama: özel svv overlay + erode, koyu mavi çerçeve yok (#2622).
- [x] `6a7fec88` — Birimler pie: Onay Bekleyen Talepler (#2623).

## Round 823 — #2629/#2628

- [x] `6a7ff61e` — Anasayfa-Birimler pie sırası: talepler → projeler → oluşturan → Taleplerim → Bildirimler (#2629).
- [x] `6a7ff532` — Dizin talep grid Durum: açık görev yoksa İşleme Alındı (detay ile aynı, #2628).

## Round 822 — #2597/#2620/#2614/#2626/#2625/#2615/#2624/#2622

- [x] `6a7f004c` — Harita pin 20×30 (#2597).
- [x] `6a7f7c05` — İlgili Talep / Detaylar: Proje mi Hayır ise satır yok (#2620).
- [x] `6a7f5e43` — Street View iç logo 26px, çerçeve 1.7rem (#2614).
- [x] `6a7ff14e` — Pie drilldown Yazdır: VT / etiket / kanal / birim / talep / proje (#2626).
- [x] `6a7ff0d7` — İklim Değişikliği biriminin talep başlık/açıklama → test (tek seferlik migration, #2625).
- [x] `6a7f5eb2` — Harita +/- 2rem (#2615).
- [x] `6a7fedda` — Birim İçi + proje: hedef birim başlığı Proje Sahibi (#2624).
- [x] `6a7fec83` — Street View kapsama düşük zoom dış çerçevesi bastırıldı (#2622).

## Round 821 — #2604

- [x] `6a7f2baa` — Harita altındaki konumlanamadı yazısı kaldırıldı (#2604).

## Round 820 — #2614/#2618/#2612/#2597/#2621/#2620/#2615

- [x] `6a7f5e43` — Street View ikon büyütüldü, beyaz çerçeve küçültüldü, yukarı hizalandı (#2614).
- [x] `6a7f6b66` — Tamamlanan Projeler: Birim İçi Owner birim + Reporter dış proje; T-2026-589 (#2618).
- [x] `6a7f57a1` — Cluster 2. tıklama zoom 16 (#2612).
- [x] `6a7f004c` — Pin boyutu 22×33 (#2597).
- [x] `6a7f7cea` — Eksi butonunun tüm çerçevesi tıklanır (#2621).
- [x] `6a7f7c05` — Detay popup’ta Proje mi Hayır ise satır yok (#2620).
- [x] `6a7f5eb2` — +/- biraz büyütüldü (#2615).

## Round 819 — #2606/#2612/#2597/#2614

- [x] `6a7f3120` — Talep Etiketi pie lejantı en çok veri üstte (#2606).
- [x] `6a7f57a1` — Cluster 2. tıklama zoom 15 (#2612).
- [x] `6a7f004c` — Pin dış çerçevesi/beyaz stroke kaldırıldı (#2597).
- [x] `6a7f5e43` — Street View Google pegman; +/- küçültüldü (#2614).

## Round 818 — #2619

- [x] `6a7f6f2f` — Birim İçi: Proje alanı yalnız Manager; Evet → Görevi Yapan kilitli kendisi (#2619).

## Round 817 — #2613/#2606

- [x] `6a7f5d1a` — Harita pin renk doygunluğu geri alındı (#2613).
- [x] `6a7f3120` — Talep Etiketi pie durum butonları kaldırıldı; tüm etiketler (#2606).

## Round 816 — #2597/#2605/#2615/#2576

- [x] `6a7f004c` — Pin slayt çerçevesi geri alındı; durum renkli gövde kaldı (#2597).
- [x] `6a7f30a2` — İşleme Alınan pie: açık görev + drilldown sahte Yapılmakta etiketi yok (#2605).
- [x] `6a7f5eb2` — Zoom büyütüldü/aşağı; Street View tıklama, eksi solunda (#2615).
- [x] `6a7e0cec` — Adres No başlığı 2.4rem sağa (#2576).

## Round 815 — #2612

- [x] `6a7f57a1` — Cluster 2. tıklamada zoom 14; 3. tıklama/fitBounds over-zoom yok (#2612).

## Round 814 — #2617/#2618

- [x] `6a7f6af4` — Birim Dışı Talep Oluştur: Proje niteliğinde mi kaldırıldı; Öncelik yarı genişlikte (#2617).
- [x] `6a7f6b66` — Projeler pie: Birim İçi + Üst Düzey Yönetici oluşturduğu (#2618).

## Round 813 — map/dashboard/idle (#2601–#2616)

- [x] `6a7f1de3` — Katalog metni **İbni Melek OSB** (#2601).
- [x] `6a7f57a1` — Cluster 2. tıklama marker görecek kadar zoom (#2612).
- [x] `6a7f644d` — Birimler pie popup Talep Yeri / Gittiği Yer (#2616).
- [x] `6a7f5eb2` — Harita kamera ikonu/pan yok; +/- küçük sağ alt (#2615).
- [x] `6a7f5e43` — Street View sağ altta zoom'un solu (#2614).
- [x] `6a7f5d1a` — Pin renk doygunluğu artırıldı (#2613).
- [x] `6a7f33cf` — Birimler Durum overdue `Yapılmakta (Son Tarihi Geçmiş)` (#2609).
- [x] `6a7f3318` — Bekleyen Talepler / Tamamlanan Talepler başlıkları (#2608).
- [x] `6a7f3120` — Vatandaş pie satır sırası mahalle→birim→diğer (#2606).
- [x] `6a7f31ec` — Marker'lar geocode bitince toplu basılır (#2607).
- [x] `6a7f30a2` — İşleme Alınan / Yapılmakta pie kapsamı (#2605).
- [x] `6a7f004c` — Pin çerçevesi güçlendirildi (#2597).
- [x] `6a7f2baa` — Konumlanamadı tıklanınca dizin popup (#2604).
- [x] `6a7e0cec` — No başlığı 1.45rem sağa (#2576).
- [x] `6a7f2a0e` — 1 saat idle direkt logout; aktifken oturum uyarısı (#2603).

## Round 812 — #2602

- [x] `6a7f24f2` — Rutin Görev Oluştur Mahalle dropdown aşağı açılır (#2602).

## Round 811 — #2597/#2600/#2601/#2576

- [x] `6a7f004c` — Harita pin rengi eski durum rengi; arka plan ikon çerçevesi `#f1f5f9` (#2597).
- [x] `6a7f1c9c` — Cadde Google’da yoksa mahalle yedeği; Çağrı talepleri de pinlenir (#2600).
- [x] `6a7f1de3` — Tire mahalle kataloğuna İbnimelek OSB (#2601).
- [x] `6a7e0cec` — Görevlerim / Personelimin Görevleri Adres No başlığı 1.2rem sağa (#2576).

## Round 810 — #2576/#2597/#2599/#2598

- [x] `6a7e0cec` — Üç kutu Adres: No başlığı biraz sağa; `-` başlıklarla aynı düşey hizada (#2576).
- [x] `6a7f004c` — Harita pin gövdesi detay ikon çerçevesi (`#f1f5f9`); durum rengi iç daire (#2597).
- [x] `6a7f09d5` — Cadde/mahalle haritada bulunamazsa (bulanık ilçe eşleşmesi) marker yok (#2599).
- [x] `6a7f0681` — Cluster tıklanınca yalnız zoom in; zoom out yok (#2598).

## Round 809 — #2596

- [x] `6a7efc5b` — Harita: İbnimelek OSB / İbnimelek pinleri İbni Melek ile aynı konuma geocode (#2596).

## Round 808 — #2576/#2595/#2574/#2593

- [x] `6a7e0cec` — Üç kutulu adres başlıkları 0.45rem sağa; Adres Tarifi Mahalle hizası (#2576).
- [x] `6a7ef525` — Adres bilgisi yoksa harita marker yok (job mahalle/cadde şartı) (#2595).
- [x] `6a7e0b53` — Nested detay Süreç overdue: Yapılmakta (Son Tarihi Geçmiş) yan yana (#2574).
- [x] `6a7eee5f` — Harita pin boyutu 18×27 (#2593).

## Round 807 — #2594

- [x] `6a7eef88` — Harita pin: mahalle/cadde/no geocode; no yoksa boş alan; ikisi yoksa marker yok (#2594).

## Round 806 — #2593/#2592

- [x] `6a7eee5f` — Harita: küçük pin ikonu + küçültülmüş sayılı cluster (#2593).
- [x] `6a7eede7` — Aynı adreste birden fazla talep: Vatandaş Bilgi Listesi popup (#2592).

## Round 805 — #2591/#2576/#2574

- [x] `6a7eec6b` — Harita pin yüklenince kamera kilitli (#2591).
- [x] `6a7e0cec` — Üç kutulu adres başlığı sağa kaydırma geri alındı (#2576).
- [x] `6a7e0b53` — Dizin nested Durum + Detay Süreç: Yapılmakta / (Son Tarihi Geçmiş) (#2574).

## Round 804 — #2569/#2576

- [x] `6a7e050a` — Harita: Vatandaş Talebi popup, banner-yeşil sayılı cluster, yumuşak zoom, durum rengi (#2569).
- [x] `6a7e0cec` — Üç kutulu adres başlıkları 0.7rem sağa (#2576).

## Round 803 — #2590

- [x] `6a7edb35` — Grid Son Tarih "Onay Bekleyen" metin+ikon mavi (#2590).

## Round 802 — #2569/#2576

- [x] `6a7e050a` — Vatandaş Talep Haritası marker: Operator yetkisi + VT filtresi + anında/fallback pin (#2569).
- [x] `6a7e0cec` — Üç kutulu Adres Tarifi Mahalle ile düşey hiza (#2576).

## Round 801 — #2587/#2576/#2574

- [x] `6a7ec796` — Vatandaş Bilgi Listesi grid: Adres Tarifi + Cadde sonrası No (#2587).
- [x] `6a7e0cec` — Yanında 1'den fazla kutu: adres başlıkları çok az sağa (#2576).
- [x] `6a7e0b53` — Nested Durum İptal/Tamamlanmış pill alt satırında tarih (#2574).

## Round 800 — #2570 reopen

- [x] `6a7e0604` — Anasayfa-Birimler pie/drilldown: vatandaş kaynaklı job yok (RequestType + SourceType + VT no).

## Round 799 — #2574/#2586/#2585/#2584/#2589/#2588/#2576

- [x] `6a7e0b53` — Vatandaş Bilgi Listesi nested Durum overdue = Son Tarihi Geçmiş (#2574).
- [x] `6a7ec729` — WA Vatandaş Bilgileri Açık Adres → Adres Tarifi (#2586).
- [x] `6a7ec6ea` — No alanı büyük harf (#2585).
- [x] `6a7eb998` — Çağrı Cadde dar / No geniş (#2584).
- [x] `6a7eca4e` — Harita hover grab + zoom (#2589).
- [x] `6a7ec831` — Yazdır Adres Tarifi + ayrı No satırı (#2588).
- [x] `6a7e0cec` — 4 adres başlığı çok az sola (#2576).

## Round 798 — #2576 reopen

- [x] `6a7e0cec` — Yanında 1 kutu: 4 adres başlığı tek satır, kolon içi ortalı (#2576 reopen).

## Round 797 — #2584/#2574 reopen

- [x] `6a7eb998` — Çağrı formu Adres Tarifi yüksekliği `4.5rem` (#2584).
- [x] `6a7e0b53` — Vatandaş popup/grid Durum overdue = `Son Tarihi Geçmiş` (turuncu) (#2574 reopen).

## Round 796 — #2562 reopen/#2583

- [x] `6a7c7ae6` — WA FAB otomatik durum mesajı (enum + şablon metni) rozet/panelde yok (#2562 reopen).
- [x] `6a7eb46e` — İlgili Talep Detayları VT altı Vatandaş Talebi (#2583).

## Round 795 — #2571/#2560/#2582/#2576/#2574/#2579/#2568

- [x] `6a7e06f3` — Reporter menü: Harita → Bilgi Listesi → Anasayfa-Birimler (#2571).
- [x] `6a7c4c8d` — Çağrı kanal butonu yüksekliği `py-1.5` (#2560).
- [x] `6a7eb063` — Adres Tarifi `*` yok; No zorunlu `*` (#2582).
- [x] `6a7e0cec` — Yanında yalnız Ekler varken Adres Tarifi No'nun sağında (#2576).
- [x] `6a7e0b53` — Vatandaş talep popup Süreç Durum (İşleme Alındı / Yapılmakta / gecikme) (#2574).
- [x] `6a7e0fa3` — Harita banner başlığı `page-title` (Anasayfa-Vatandaş ağırlığı) (#2579).
- [x] `6a7e03b8` — Çağrı Açıklama toolbar `1.6rem` (#2568).

## Round 794 — Çağrı SMS Tamamlama Notu / Vatandaşa Giden Mesaj

- [x] Tamamlama Notu = yöneticinin Mesajı Onayla anı; operatör Sms Onayı notu = Vatandaşa Giden Mesaj (alt satır).

## Round 793 — Çağrı formu Açıklama toolbar/input

- [x] Vatandaş Çağrı Talebi Oluştur: K/A toolbar `1.35rem`; yazı alanı `min-h-40` / `10rem`.

## Round 792 — #2573/#2574/#2575/#2576/#2577/#2578/#2579/#2580/#2581/#2560 reopen/#2571 reopen

- [x] `6a7e0a8a` — VT grid durum dropdown sabit genişlik (#2573).
- [x] `6a7e0b53` — VT grid Süreç kolonu (#2574).
- [x] `6a7e0bd2` — Detay popup VT rozeti Birim Dışı → Vatandaş Talebi (#2575).
- [x] `6a7e0cec` — Detay popup No Cadde/Sokak sonrası (#2576).
- [x] `6a7e0d27` — Açık Adres → Adres Tarifi; detay layout (#2577).
- [x] `6a7e0ed7` — Çağrı formu No genişlik + max 6 (#2578).
- [x] `6a7e0fa3` — Harita renkleri/legend/iptal gizle/zoom (#2579).
- [x] `6a7e123d` — Harita sayfası Anasayfa-Vatandaş banner (#2580).
- [x] `6a7e13a6` — Taleplerim Tüm Departmanlar → Tüm Birimler (#2581).
- [x] `6a7c4c8d` — Çağrı formu placeholder boyutları (#2560 reopen).
- [x] `6a7e06f3` — Reporter menü Birimler ↔ Bilgi Listesi (#2571 reopen).

## Round 791 — #2567/#2568/#2560 reopen/#2569/#2570/#2571/#2572

- [x] `6a7e0331` — Adres alanlarına Cadde/Sokak yanına No (#2567).
- [x] `6a7e03b8` — Çağrı formu Açıklama toolbar küçük, input alanı büyük (#2568).
- [x] `6a7c4c8d` — Çağrı formu placeholder boyutları arttırıldı (#2560 reopen).
- [x] `6a7e050a` — Birimler pie proje verileri vatandaş talebi olmayan (#2569).
- [x] `6a7e0604` — Yapılmakta Olan Talepler pie vatandaş talebi olmayan (#2570).
- [x] `6a7e06f3` — Menü: Anasayfa-Birimler ↔ Vatandaş Bilgi Listesi sırası (#2571).
- [x] `6a7e0724` — Vatandaş Talep Haritası sayfası (Google Maps, cluster, yetki) (#2572).

## Round 790 — #2562 reopen/#2560 reopen/#2566/#2565/#2564/#2563

- [x] `6a7c7ae6` — WA FAB: otomatik giden son mesaj panel satırından da düşer (#2562 reopen).
- [x] `6a7c4c8d` — Çağrı formu Açıklama `min-h-20`; placeholder ince ayar (#2560 reopen).
- [x] `6a7dbb89` — Reporter Birimler: Yapılmakta/Tamamlanan Projeler pie (#2566).
- [x] `6a7db386` — Reporter Birimler: Yapılmakta Olan Talepler pie (#2565).
- [x] `6a7d6239` — Bildirim rozeti feed ile hizalı; hayalet sayaç düzeltildi (#2564).
- [x] `6a7cbd0b` — Talep adresi ≠ vatandaş profil adresi (convert/update job) (#2563).

## Round 789 — #2562/#2560 reopen

- [x] `6a7c7ae6` — WA FAB: otomatik giden mesajlar rozet/panel/pulse tetiklemez (#2562).
- [x] `6a7c4c8d` — Çağrı formu Açıklama `min-h-24`; Vatandaş Adı/Telefon/Cadde/Açık Adres placeholder küçült (#2560 reopen).

## Round 788 — #2560 reopen (Açıklama min-h-28)

- [x] `6a7c4c8d` — Çağrı formu Açıklama textbox bir kademe daha kısa (`min-h-28`).

## Round 787 — #2528/#2561/#2552 reopen/#2551 reopen/#2559/#2560

- [x] `6a79c3a8` — WA sayfasında mesaj kutusu odak → baloncuk bildirimi temizlenir (#2528).
- [x] `6a7c580d` — Anasayfa Bekleyen Taleplerim = pie bekleyen + son tarihi geçmiş (#2561).
- [x] `6a7b1472` — 24h penceresi açıkken Failed re-engagement düzenle/gönder (BE) (#2552 reopen).
- [x] `6a7af1dd` — Overdue rozet `top: -0.45rem` (#2551 reopen).
- [x] `6a7c4c5f` — Çağrı formu mükerrer Dosya Ekle kaldırıldı (#2559).
- [x] `6a7c4c8d` — Çağrı formu Açıklama `min-h-32` (#2560).

## Round 786 — #2554 reopen/#2555 reopen/#2558/#2551 reopen/#2553 reopen

- [x] `6a7b4464` — Sol kolon talep Adres Bilgisi; sağ kolon konuşma profili Vatandaş Adres Bilgisi (#2554 reopen).
- [x] `6a7c06c2` — Birime Gelen scope chip `margin-top: 0.2rem` (#2555 reopen).
- [x] `6a7c374e` — Yazdır: Talep Kanalı Vatandaş Adı / Telefon No satırının hemen altında (#2558).
- [x] `6a7af1dd` — Overdue rozet bildirim zili gibi `-0.35rem` köşe (#2551 reopen).
- [x] `6a7b19af` — Manager Mesaj Onayı diğer menü öğeleriyle aynı `text-sm` (#2553 reopen).

## Round 785 — #2524 reopen/#2551/#2552/#2554/#2556/#2557/#2555/#2553 reopen

- [x] `6a79b0b1` — Tüm vatandaş detay yazdırma yollarında `sourceChannel`.
- [x] `6a7af1dd` — Overdue rozet `-58%`.
- [x] `6a7b147` — 24h penceresi yeniden açıldığında pending/re-engagement düzenle+gönder.
- [x] `6a7b4464` — Çağrı talebi sağ kolon Vatandaş Adres Bilgisi.
- [x] `6a7c0c15`/`6a7c0d39` — JobsPage outbound not + kırmızı farklı metin.
- [x] `6a7c06c2` — Overdue rozet z-index 30, scope-chips z-index 3.
- [x] `6a7b19af` — Manager menü Mesaj Onayı `0.74rem`.

## Round 784 — #2528/#2548/#2551/#2553/#2524 (VT not ayrımı + rutin yönlendirme + rozet + menü + yazdır kanal)

- [x] `6a79c3a8` — Tamamlama Notu = `citizenApprovalReleasedNote` (Mesajı Gönder audit); düzenlenen metin yalnız Vatandaşa Giden Mesaj.
- [x] `6a7a37ac` — Rutin görev oluşturma sonrası `/my-tasks?view=pending`.
- [x] `6a7af1dd` — Overdue rozet `translate(50%, -65%)`.
- [x] `6a7b19af` — Manager sidebar `compactLabels` + `overflow-x-hidden`.
- [x] `6a79b0b1` — Vatandaş yazdırmada Talep Yapılan Birim sonrası Talep Kanalı.

## Round 783 — #2525/#2549 overdue rozet konum

- [x] Global rozet `-70%`; Birime Gelen `incoming-requests-page` sıkı gap + çip margin.

## Round 782 — #2532/#2525 reopen (son satır orta + overdue banner overlap)

- [x] Metrik son satır ortalı; overdue rozet `-78%`, scope-chips z-index + negatif margin.

## Round 781 — #2532 reopen (Vatandaş Talepleri en sona)

- [x] Yönetici metrik kutucuk sırası: Vatandaş Talepleri Bekleyen Görevlerimden sonra.

## Round 780 — #2525/#2550/#2545 reopen (rozet aşağı + kutucuk metin + Otomatik Mesaj chip)

- [x] Overdue rozet `-68%`; Birimdeki Görevler / Bekleyen Görevler kutucuk; Otomatik Mesaj rounded-full Onaylayan Yönetici boyutu.

## Round 779 — #2532/#2545/#2525 reopen (üst satır + geniş kutucuk + kırmızı rozet)

- [x] Vatandaş Talepleri üst satır; `max-w-7xl` + `min-w-[15.5rem]`; Otomatik Mesaj `text-xs`; overdue rozet `-75%` yalnız kırmızı.

## Round 778 — #2532/#2545/#2525 reopen (gap satır orta + mavi Otomatik Mesaj + rozet)

- [x] Metrik `gap-x-12 gap-y-2`, 2. satır ortalı; Otomatik Mesaj mavi chip; overdue turuncu halka.

## Round 777 — #2547/#2545/#2532/#2525 SMS not + WA otomatik + gap + rozet

- [x] SMS citizenOutboundMessage: düzenlenmiş/düzenlenmemiş Talep Durum Notu; WA zamanlı otomatik `Otomatik Mesaj`; gap-8; overdue rozet overlap.

## Round 776 — #2532/#2525 Dashboard gap + overdue rozet

- [x] Dönem altı metrik kutucukları `gap-7`; Son Tarihi Geçmiş rozet yukarı + scope-chips padding/overflow.

## Round 775 — #2546 Çağrı VT popup'ta görünür

- [x] GetCitizenConversationDetail: orphan Phone VT aynı telefon eşlemesi.

## Round 774 — #2544/#2545/#2503 WA bubble + Görevlerim Öncelik

- [x] Onaylayan Yönetici yalnız Pending/re-engagement; İletildi hizası; Öncelik trigger 7rem, panel 504px kaldırıldı.

## Round 773 — #2540/#2543 Vatandaş Bilgi Listesi kolon düzeni

- [x] Ana grid: Talep Kanalı kaldırıldı; detay popup: Son Tarih kaldır, Talep Kanalı eklendi; BE tüm kanal talepleri.

## Round 772 — #2539 Vatandaşa Giden Mesaj (Vatandaş Bilgi Listesi detay)

- [x] BE `GetJobById`: `citizenOutboundMessage` Reporter/SystemAdmin/Operator; SMS `RespondedAtUtc>=release`; WA release sonrası; düzenlenmiş/iletilen not ayrımı.

## Round 771 — 6 Doing reopen (#2532 #2503 #2541 #2525 #2537 #2542)
- [x] Dönem kutucukları yatay gap ↑ (`gap-5`); Talep Etiketi pie ikonu yalnız Staff'ta yeşil.
- [x] Görevlerim Öncelik menü 504px, yatay scroll kapalı; Birim İçi Yönlendir etiketi `users.department` (Birim).
- [x] Overdue rozet hafif yukarı; WA 24h dışı bekleyen mesaj düzenleme/gönder engeli + popup.
- Commit `851b096d`; push main+master; 6 kart Done.

## Round 770 — 6 Doing (#2537 #2538 #2503 #2541 #2525 #2520)
- [x] WhatsApp re-engagement: popup on Mesajı Gönder/Düzenle, düzenleme engeli, Onaylayan Yönetici chip.
- [x] Dashboard Bildirimler kartı standart bildirim listesi (`NotificationPreviewList`).
- [x] Görevlerim düzenle Öncelik dropdown +50% (31.5rem / menü 16.875rem).
- [x] Üst düzey pie Talep Etiketi ikonu gri (emerald sadece personel).
- [x] Son Tarihi Geçmiş chip rozeti biraz büyük, çerçeve dışı sağ üst.
- [x] Anasayfa dönem kutucukları: sayı sağda, satır ortalı + yan boşluk.
- Commit `8e1dc26a`; push main+master; 6 kart Done.

## Round 769 — 4 Doing reopen (#2532 #2536 #2503 #2525)
- [x] Kutucuk yükseklik ↑, sayı `text-lg`; pie Talep Etiketi `Tag` (yeşil), mahalle/birim grafikleri `ClipboardList`.
- [x] Görevlerim düzenle Öncelik dropdown +50% (21rem); Son Tarihi Geçmiş rozet küçük, chip sağ üst köşe.
- Commit `01a928b6`; push main+master; 4 kart Done.

## Round 768 — 2 Doing (#2525 #2535)
- [x] Son Tarihi Geçmiş scope chip rozetleri (zil rozeti stili) — Görevlerim, Birimdeki, Taleplerim, Birimden Giden, Birime Gelen.
- [x] Pie chart başlık ikonları sol menü ile hizalı (`getDashboardChartTitleIcon`).
- Commit `9e2f0889`; push main+master; 2 kart Done.

## Round 767 — 10 Doing (#2527 #2517 #2533–#2534 #2503 reopen #2528 #2526 #2532–#2531 #2529)
- [x] WhatsApp 24h şablon uyarısında Düzenle/Mesajı Gönder butonları (`ConversationEntryBubble` re-engagement failure).
- [x] Birim İçi **Son Tarih**; tarih placeholder **Tarih ve saat seçiniz**; talep başlığı title case on blur.
- [x] Görevlerim düzenle Öncelik dropdown 14rem / Çok Yüksek okunur.
- [x] Vatandaş Bilgi Listesi detay: **Vatandaşa Giden Mesaj** (Reporter/SystemAdmin, BE `citizenOutboundMessage`).
- [x] Yönetici pie: **Personelimin Son Tarihi Geçmiş Görevleri** + `view=overdue` drilldown.
- [x] Anasayfa kutucuk yükseklik/sayı hizası; Vatandaş Talepleri **Onay Bekleyen**; Bildirimler başlık altı çizgi.
- Commit `ab77a8a8`; push main+master; 10 kart Done.

## Round 766 — 4 Doing reopen (#2515 #2503 #2520 #2530)
- Bitiş tarihi farklı gün → mevcut saat; anasayfa kutucuk hizası; öncelik 12rem; bildirim sıra no.
- Commit `d042b993`; push main+master.

## Round 765 — 6 Doing reopen (#2503 #2515–#2523)
- Bildirimler tüm anasayfalarda (3 kayıt, sıra no, header link); kutucuk ikon solda + sayı başlık yanında; nav rozet overdue hariç; bitiş tarihi gün değişince saat; görevlerim edit CSS reopen.
- Commit `7d600960`; push main+master; deploy SSH timeout; 6 kart Done.

## Round 764 — Pie chart kaldır (#2521)
- Tüm anasayfalardan Birimdeki Görevler + Talep Önceliği pie chart'ları kaldırıldı (FE filter + BE üretim).
- Commit `095468a5`; push main+master; deploy SSH timeout; 1 kart Done.

## Round 763 — 7 Doing UI (#2503 reopen #2515–#2522)
- Nav rozetleri, anasayfa sayı hizası, Reporter bildirim kutusu, bitiş tarihi +2s kuralı, Kİ ünvan ayarı, görevlerim edit CSS.
- Commit `cbf0553d`; push main+master; deploy SSH timeout; 7 kart Done.

## Round 760 — Dosya ekle upload progress bar
- Ortak `AttachmentUploadProgressBar`; 200ms + ilk XHR progress event'te gösterim.
- AttachmentSection, CreateRequestPage, Görevi Tamamla/İptal modalları.
- Prod canlı test: önce bar görünmüyordu; deploy sonrası doğrulanacak.

## Round 759+ — Görevlerim edit Öncelik dropdown (#2503)
- Priority trigger fit-content; sağ boşluk kaldırıldı.
- Commit `37181b9e`; push main+master; deploy OK.

## Round 759 — 4 Doing UI (#2511 reopen, #2506 reopen, #2122, #2512 reopen)
- Anasayfa banner weight; WA modal max hints; wallboard priority; typing dots wave.
- Commits `01db8eb5` + `d94607c2`; push main+master; deploy OK.

## Round 758 — 6 Doing UI reopen (#2511, #2503, #2512, #2500, #2484, #2506)
- Banner weight; Görevlerim priority; typing 3s; incoming actions; create form max hints.
- Commit `5d69621a`; push main+master; deploy OK.

## Round 757 — 3 Doing UI reopen (#2503, #2440, #2504)
- Görevlerim priority edit sizing; WA modal open address height; tag picker menu text.
- Commit `fca5185e`; push main+master; deploy OK.

## Round 756 — 5 Doing UI (#2512, #2500, #2484, #2503, #2511)
- Kurum İçi typing dots + idle TTL; Birime Gelen actions height; Görevlerim priority dropdown; banner title weight.
- Commit `0f40759e`; push main+master; deploy OK.

## Round 755 — 4 Doing UI (#2506 reopen, #2440 reopen, #2412, #2498 reopen)
- Talep Oluştur `(max …)` küçük harf; WA modal açık adres 5rem; RichText backspace imleç; etiket dropdown X/text.
- Commit `dc0936ee`; push + deploy; 4 kart Done.

## Round 754b — NAS paylaşım adı ASCII normalize (#2347)
- `NasPathNormalizer.ToAsciiShareName`: İ→I, ş→s vb.; Tire İletisim → Tire Iletisim SMB uyumu.
- Commit `3801df2b`; push + deploy.

## Round 754 — 13 Doing UI polish (#2498–#2512 batch)
- Grid öncelik alt satırı yalnız Yüksek/Çok Yüksek/Kritik; video dosya ekle; typing 2s TTL küçük.
- WA modal label/etiket CSS; Görevlerim edit Kaydet/Vazgeç geniş; Öncelik SingleSelectDropdown.
- Birime Gelen request-actions; max ipucu `(Max …)`; Talep Oluştur noValidate.
- Build/lint yeşil; commit `527894bc`; push OK; deploy SSH timeout; 13 kart Done.

## Round 753 — WA textbox lag + ek lazy load (#2418/#2397/#2486)
- DeferredComposer tüm WA/modal alanları; blur flush; RichText rAF+transition; yazarken detail poll pause.
- SocialConversationMediaBubble görünür alanda lazy indirme.
- Commit `83e9389e`; deploy OK; #2397 duplicate Done.

## Round 752 — Kurum içi Yazıyor göstergesi (#2353 + #2307)
- Kök neden: cookie-only SPA oturumunda SignalR grup eşleşmesi + hub JWT; typing POST SignalR bağlantısına bekletiliyordu.
- BE: hub grup normalize, RegisterPresence, typing cache + GET poll; FE: poll 1s yedek, typing POST hemen.
- Canlı Playwright `internal-typing-live.spec.ts` prod yeşil; commit `451a83b9`; deploy OK.

## Round 750 — RichText Açıklama Windows (spellcheck + satır aralığı)
- Enter `insertLineBreak`; boş `<p>` temizleme; WA form min-height kaldır; Edge spellcheck zorla kapalı.
- Commit `a6bcbeeb`; deploy OK.

## Round 749 — 10 Doing kart (detay/WA/çağrı/iptal)
- [x] Son tarih edit font, Kaydet/Vazgeç genişlik, WA etiket/birim/ad, çağrı etiket UI
- [x] teal-700 ek butonu, Yeni–tip gap, Incoming cancel popup hizası
- Commit `1de9dee2`; deploy OK

## Round 748b — SMS LiveSend coerce + release fail visible
- IsEnabled açıkken LiveSend true sayılır; Operatör SMS fail ValidationException.

## Round 748 — 17 Doing kart (UI + SMS alıcı)
- İptal colon/hiza, bildirim tarih X, Bekleyen Son Tarih, Taleplerim sütun swap, Yeni+Tip yan yana
- Dizin telefon format, WA turkuaz ek, detay edit (bold/yeşil/Kaydet geniş), WA assignee terminal gizle
- Çağrı: Telefon No, etiket placeholder/punto; WA etiket textbox REVERT; SMS Job.CitizenPhone fallback

## Round 747 — Talebi İptal Et tipografi ince ayar (1 kart reopen)
- `#6a75d625`: help sm; title 700; cancelReason colon kaldır.

## Round 746 — WA kişi kartı bold hafif artır (1 kart reopen)
- `#6a75cccc` reopen: text-xs font-semibold (medium→semibold).

## Round 745 — bildirim tarih/ara tipografi + title tooltip (1 kart reopen)
- `#6a75d499` reopen: tarih metin/ikon küçült; Ara placeholder küçült; DateTimePicker title overflow.

## Round 744 — WA kişi kartı tipografi (1 kart reopen)
- `#6a75cccc` reopen: isim/numara text-xs font-medium (bold+size düşür).

## Round 743 — İptal/Tamamla popup tipografi (2 kart)
- `#6a75d625`: Talebi İptal Et → form-card köşe + ortak başlık/textarea.
- `#6a75d5eb`: Görevi Tamamla başlık/placeholder küçült (ortak 1.125rem / 0.9375rem).

## Round 742 — X hover + bildirim tarih genişlik (2 kart)
- `#6a75d47c`: CitizenRequestModal X → ModalCloseButton (İptal Et hover).
- `#6a75d499`: Bildirim modal Başlangıç/Bitiş genişliği = Ara (8.5rem).

## Round 741 — Talep Etiketi textbox kaldır (1 kart)
- `#6a75d1bf`: textbox yok; başlık dropdown satırında; Talep Başlığı yüksekliği arttı.

## Round 740 — WA Vatandaş Adı Kaydet (1 kart)
- `#6a75c91c`: profil paneli DeferredComposer stale blur → senkron input; Kaydet boş isim ezmez.

## Round 739 — WA kişi kartı ayraç yok (1 kart reopen)
- `#6a75cccc` reopen: isim/numara arası bullet ve `-` yok; ayrı satır (FE eski kayıtları da kırar).

## Round 738 — WA Talep Başlığı textarea wrap (1 kart)
- `#6a75d11d`: CitizenRequestModal Talep Başlığı → saran textarea + dikey scroll.

## Round 737 — bekleyen alt metin geri + VCF UI + Önizle (5 kart)
- `#6a75c91c` reopen: Bekleyen Görevlerim alt metin geri → (Birim İçi/Birim Dışı).
- `#6a75cccc`: Kişi kartı isim-numara arası bullet yok (` - `).
- `#6a75ccfa`: Kişi kartında konum ikonu/Haritada aç yok.
- `#6a75cc3f`: Önizle yeşil + Eye ikonu.
- `#6a75cd3f`: Kişi kartı User ikonu (çerçeveli).

## Round 736 — sütun Filtreyi sil + bekleyen alt metin + WA contacts (3 kart)
- `#6a75c994`: Sütun filtresi → yanıp sönen Filtreyi sil; sayfa/chip geçişinde temizle.
- `#6a75c91c`: Bekleyen Görevlerim alt metin +Bekleyen ve Son Tarihi Geçmiş.
- `#6a75a9c2`: WA contacts kişi kartından isim+numara.

## Round 735 — WA video ortala + orijinal ek adı (2 kart)
- `#6a75c6e8`: Inbound video balonu görsel gibi w-full object-contain (ortala).
- `#6a75c6fa`: Gelen WA ek orijinal adı korunur (webhook normalize + X-Original-File-Name).

## Round 734 — grid genişlik + tip/filtre + bekleyen sayı (5 kart)
- `#6a75c5d5`: Birimdeki Sıra/Talep No dar → Tip geniş.
- `#6a75c4e8`: Personelimin tip tarih altı + tarih filtre harf.
- `#6a75c435`: Görevlerim tarih filtre harf.
- `#6a75c274`: Bekleyen Görevlerim = pending+overdue; view=open.
- `#6a75b7a4` reopen: Açık Adres hint biraz büyüt.

## Round 733 — staff kutucuk sıra + operatör banner (2 kart)
- `#6a75bf14`: staff Dönem altında Bekleyen Görevlerim 1., Taleplerim 2.
- `#6a75bed6`: Operatör birim anasayfa banner/breadcrumb = Anasayfa.

## Round 732 — WA form/CSS + grid + dashboard sıra + ilçe kalıcılık (12 kart)
- `#6a75b6c1`: WA Mahalle başlığı tıklanabilir değil.
- `#6a75be0b`: Rutin Dosya/Görsel başlık boyutu.
- `#6a75b73a`: WA ek dosya adı text küçült.
- `#6a75b6ed`: Mahalle dropdown seçenek boyutu.
- `#6a75b7a4`: Açık Adres (max 100) küçük + lowercase.
- `#6a75ad62`: Birimdeki overdue Son Tarih geri.
- `#6a75b318`: Yönetici anasayfa kutucuk sırası.
- `#6a75b7b0`: Vatandaş Talebi Açıklama (max 400) hint.
- `#6a75b1ae`: Kurum Konumu ilçe Theme+localStorage kalıcı.
- `#6a75969e`: Görevlerim tip → Görev Tarihi altı.
- `#6a75af48`: Personelimin tip sütunu sil.
- `#6a75a6ae`: Birimdeki tip sütunu geri.

## Round 731 — grid sütun + WA pending + Detaylar FileText + sohbet zemin (12 kart)
- `#6a75994d` reopen: WA Konuşmaları sayfası Dosya ekle pending `Beklemede · HH:mm`.
- `#6a75a725` / `#6a75a790` / `#6a75a7b9`: Birimdeki Son Tarih (+ Görev Tipi) sil.
- `#6a75a6ae`: Birimdeki Bağlı Olduğu Talep No daralt / başlık genişlet.
- `#6a75a5fd` / `#6a75a5a3`: Taleplerim + Birime Gelen/Giden Tümü Durum↔Son Tarih yer değiştir.
- `#6a75a628`: Görevlerim Görev Tipi/Görevi Yapan sil.
- `#6a75a09a`: kurum içi sohbet zemin = liste paneli.
- `#6a758f80` reopen: Detaylar = FileText (title heading).
- `#6a75a457`: Birimden Giden Onaylanmış/Yapılmakta Son Tarih sil.
- `#6a75a4ff`: Birimden Giden Tamamlanmış/İptal Görevi Yapan sil.

## Round 730 — pending Beklemede · saat (2 kart)
- `#6a759a3e` / `#6a75994d` reopen: kurum içi + WA Dosya ekle balonunda `Beklemede · HH:mm`.

## Round 729 — Detaylar NotebookPen + Beklemede + yeşil ikon + User (6 kart)
- `#6a758f80`: Detaylar = Açıklama `NotebookPen`.
- `#6a759a3e` / `#6a75994d`: kurum içi + WA Dosya ekle pending balonunda Beklemede.
- `#6a759a81`: kurum içi Okundu/İletildi satırı `mt-1.5`.
- `#6a75958d`: görsel dışı ek/konum ikon `text-emerald-700`.
- `#6a759807`: Dahili No bul ikonu User.

## Round 728 — Detaylar ClipboardList + Öncelik üst boşluk (2 kart)
- `#6a758f80` reopen: Detaylar ikonu Eye → ClipboardList (Birime Gelen/Giden + Mesaj Onayı).
- `#6a75913e` reopen: grid Öncelik `margin-top: 0.2rem`.

## Round 727 — WA medya blob cache (1 kart)
- `#6a758a88`: `socialMediaBlobCache` LRU; `downloadSocialMedia` cache’li; logout temizler.

## Round 726 — WA görsel ikon çerçevesiz + X üst satır (2 kart)
- `#6a7592b2`: görsel dosya adı yanındaki ikonda emerald çerçeve yok.
- `#6a7586af` reopen: X görsel içinde overlay değil, üst satır sağda.

## Round 725 — MapPin rozet + aksiyon ikonları + Öncelik parantez + FilterableTh sıra (5 kart)
- `#6a74de2a`: inbound konum MapPin = Taleplerim ek emerald rozet.
- `#6a758f80`: Birime Gelen / Birimden Giden Detaylar/Onayla/İptal Et ikonları.
- `#6a75913e`: grid `(Öncelik:…)` → `Öncelik:…`.
- `#6a759062`: FilterableTh başlık → sıralama → filtre; Görev Tipi `pl-10` kaldırıldı.
- `#6a758fb1`: Mesaj Onayı Detaylar başına Eye.

## Round 724 — konum false-positive + ek ikon çerçeve + görsel ad alt (3 kart)
- `#6a74de2a` reopen: medya/`[image]` mesajında MapPin+Haritada aç yok; BE coords yalnız konum içeriğinde.
- `#6a758a88`: WA ek ikonları Taleplerim emerald rozet çerçevesi.
- `#6a7586af` reopen: görsel adı altta; X görsel sağ üstte.

## Round 723 — WA modal ek orijinal dosya adı (1 kart)
- `#6a75878c`: outbound attachment içeriğinde her zaman `[Dosya eki: orijinalAd]`; caption varsa altına eklenir.

## Round 722 — WA görsel adı üst + modal pending Düzenle/Gönder (2 kart)
- `#6a7586af`: `WhatsAppOutboundAttachmentChip` görsel adı üst satır.
- `#6a7586e9`: modal Dosya ekle → Düzenle + Mesajı Gönder (WA sayfasıyla aynı).

## Round 721 — kurum içi Eki Gönder küçült (1 kart)
- `#6a75721d`: pending ek altında `Eki Gönder` `h-6` / `text-[10px]` / ikon `size-2.5`.

## Round 720 — lightbox kısalt + Açıklama spell/Enter + kayıtlı konum (4 kart)
- `#6a75848c` / `#6a75722a`: `SocialConversationMediaPreview` 70vh / 56vh (WA + kurum içi).
- `#6a74e697`: Açıklama `spellCheck={false}` + Enter `insertParagraph` + eşit satır aralığı.
- `#6a74de2a`: kayıtlı yer → MapPin + açıklama + Haritada aç; backend lat/lng `Name - Address` için de döner.

## Round 719 — panel/Dosya ekle/inbound medya + Açıklama (5 kart)
- Kurum içi panel Canlı Özet hizasına yükseltildi; modal Dosya ekle `h-[1.875rem]`.
- Inbound görsel `w-full` (balon genişliği); WA doküman adı çerçevesi `w-full` + truncate.
- Açıklama font `0.8rem`; Enter satır boşluğu eşit `0.25rem`.

## Round 718 — WA pending lightbox + panel/Kaydet/Açıklama + modal send (7 kart)
- Pending/giden görsel: chip içinde büyüteç + lightbox.
- Kurum içi panel yüksekliği azaltıldı (banner hizası).
- Modal Dosya ekle tek satır `text-[11px]`; Açıklama font ↓ / yükseklik ↑; Kaydet FAB’a yaklaştı.
- Modal metin gönderim `sendImmediately=true` (onay yok); compact Düzenle/Onaylayan/Mesajı Gönder küçült.

## Round 717 — WA/kurum içi UI + typing + Dosya ekle (13 kart)
- Dosya ekle accept yalnız uzantı (mükerrer/pjp/jfif giderildi); Kaydet FAB’a yaklaştı.
- WA görsel adı altta; pending max-h ↑; inbound genişlik ↑; doküman çerçevesi ↑.
- Modal Açık Adres/Açıklama satır boşluğu; Dosya ekle `w-[6rem]`; textbox lag `DeferredComposer*`.
- Kurum içi: panel yükseklik ↑; görsel lightbox; Yazıyor TTL/heartbeat/ref + unmount stop.

## Round 751 — NAS SMB bağlantı testi (#2347 reopen)
- `#2347`: UNC paylaşım adı normalize (`\\host\share` → share); NetBIOS adıyla Connect + WORKGROUP
  domain denemeleri; form host/paylaşım/protocol ile kaydetmeden test; bağlantı testi UNC host normalize.

## Round 715 — NAS SMB kullanıcı testi (#2347)
- `#2347`: IP host domain parse düzeltildi (`192` domain olmaz); başarısız Login sonrası fresh Connect; SESSION_DELETED mesajı.

## Round 714 — Sayfa Yetkileri default + Dosya ekle filtresi (2 kart)
- `#2243` reopen: Default matris referans grid ile hizalandı; E-Devlet Anasayfa zorla açılmıyor; Operator/Staff/Reporter allow-list güncellendi.
- `#2373` reopen: Ortak `ATTACHMENT_FILE_ACCEPT` (MIME+uzantı) + seçim doğrulaması tüm Dosya ekle yüzeylerinde.

## Round 713 — çağrı ↔ WA ayrımı (2 kart)
- `#2288` reopen: Phone VT mevcut WA konuşmasına bağlanmaz; profil adı ezilmez.
- `#2330`: Aynı numarayla çağrı talebi WA profil adını değiştirmez.

## Round 712 — modal medya ince ayar + kurum içi görsel ek + WA nav (8 kart)
- `#2411` reopen: Modal gelen doküman adı çerçevesi `text-[11px] px-2.5 py-1.5`.
- `#2413` reopen: Modal gelen görsel `max-w-[14rem]`.
- `#2414` reopen: Bekleyen giden görsel önizleme `max-h-24` / `max-h-36`.
- `#2396` reopen: Dosya ekle butonu `w-[6.25rem]`.
- `#2403` reopen: Açıklama RichTextEditor üst padding azaltıldı.
- `#2416`: Açık Adres textarea üst padding azaltıldı.
- `#2415`: Kurum içi iletilmiş görsel eklerde balon thumbnail önizlemesi (her iki taraf).
- `#2417`: WA sayfa geçiş yavaşlığı — nested Suspense, lazy modal, idle deferred fetch, sidebar prefetch.

## Round 711 — modal medya boyutları (5 kart)
- `#2403` reopen: Açıklama `min-h-24`, Açık Adres `min-h-[5rem]`.
- `#2396` reopen: Dosya ekle butonu `w-[6.5rem]`.
- `#2413`: Modal gelen görsel tam balon genişliği.
- `#2414`: Bekleyen giden görsel önizleme yüksekliği artırıldı.
- `#2411` reopen: Modal gelen doküman adı çerçevesi hafif büyütüldü.

## Round 710 — modal medya + textarea (3 kart)
- `#2410`: Gelen görsel ekte Talep Eki İndir'in sağında (aynı satır).
- `#2411`: Modal gelen doküman ek adı çerçevesi daha kompakt.
- `#2403` reopen: Açıklama `min-h-[5.25rem]`, Açık Adres `min-h-[4.5rem]`.

## Round 709 — kurum içi Eki Gönder (1 kart)
- `#2409`: Pending ek önizlemesinde birim·ad başlığı + altında Eki Gönder; footer Gönder yalnız metin.

## Round 708 — modal textarea + kurum içi ek (3 kart)
- `#2403` reopen: Modal Açıklama `min-h-20`, Açık Adres `min-h-[4rem]`.
- `#2395` reopen: Kurum içi ek alıcıda görünmüyor — `areConversationDetailsEqual` attachment karşılaştırması.
- `#2407`: Kurum içi ek dosya adı uzantısı küçük harf (FE+BE normalize).

## Round 707 — WA pending layout + gelen ek adı (4 kart)
- `#2396` reopen: Modal Dosya ekle butonu `w-[6rem]`.
- `#2406`: Gelen vatandaş eklerinde orijinal dosya adı (webhook filename → `[Dosya eki: …]`).
- `#2267` reopen: Bekleyen ek önizlemesi birim·ad başlığı + tam balon genişliği (`/whatsapp` + modal).
- `#2404` reopen: Gelen doküman ek adı daha küçük (`text-[10px]`).

## Round 706 — WA ek chip hizalama (2 kart)
- `#2209`: Modal giden ek adı `text-xs` + uzantı küçük harf.
- `#2267`: Bekleyen ek önizlemesi iletilmiş ek chip tasarımıyla aynı (`WhatsAppOutboundAttachmentChip`).

## Round 705 — modal ince ayar + kurum içi ek indirme (4 kart)
- `#2403` reopen: Modal Açıklama yüksekliği + Cadde/Sokak placeholder/input küçültüldü.
- `#2396` reopen: Modal Dosya ekle buton genişliği azaltıldı.
- `#2404`: Gelen vatandaş doküman ek adı metni küçültüldü.
- `#2395` reopen: Kurum içi mesaj ekleri gönderen/alıcı indirebilir; upload sonrası SignalR yenileme.

## Round 704 — WA ek akışı geri al + modal ince ayar (6 kart)
- `#2394` reopen: Dosya ekle pending önizleme + Mesajı Gönder onayı (doğrudan iletim geri alındı).
- `#2399` reopen: Giden görsel eklerde chip ikonu görsel ikonu.
- `#2385` reopen: Gönderilen ek adı orijinal dosya adı (`[Dosya eki: …]`).
- `#2403`: Modal Açık Adres textarea/placeholder/input biraz küçültüldü.
- `#2396` reopen: Modal Dosya ekle başlığın hemen alt satırında.
- `#2393` reopen: Şablon mesajlar butonu font-semibold (Şablon mesaj ekle ile aynı).

## Round 703 — WA UX + performans + ek akışı (13 kart)
- `#2400`: Talep Sayısı numara alt satırında.
- `#2391`/`#2396`: Footer tek satır (şablon/dosya/birim/kurum içi).
- `#2394`/`#2399`: Dosya ekle direkt iletim; giden ek chip görünümü.
- `#2397`: Textarea gecikmesi — chat alanında reply mirror kaldırıldı.
- `#2398`: Modal `Vatandaş Talep Akışı` kicker silindi.
- `#2393`: Modal şablon picker kompakt ikon/metin.
- `#2401`/`#2402`: Talep Eki buton hizası (görsel/doküman).
- `#2385`: Doküman ek adı mesaj boyutu.
- `#2395`: Kurum İçi pending ek mime/boyut satırı kaldırıldı.
- `#2367` reopen: Görünüm butonları üstü `mt-12`.

## Round 702 — WA header hizası + profil köşe + footer dropdown (4 kart)
- `#2384` reopen: Talep Sayısı numaranın hemen sağında (satır sonu değil).
- `#2391` reopen: Profil paneli Talep Oluştur alanı `rounded-t-xl` (sol+sağ üst köşe).
- `#2381`/`#2392` reopen: Birim dropdown Sadece Kurum İçi İlet butonunun hemen solunda.

## Round 701 — WA header/footer hizası + modal başlık (8 kart)
- `#2390`: Vatandaş Talebi modal başlığı altında küçük WA ikonu + ad/telefon; panel `Whatsapp Telefon No` header gizli.
- `#2391`: WA profil paneli Talep Oluştur üst alanı `rounded-tr-xl`.
- `#2384`: Detay header Talep Sayısı numara satırının sağında.
- `#2392`/`#2381`: Footer Sadece Kurum İçi İlet sağ kenarı textarea ile hizalı (grid spacer).
- `#2389`/`#2385`: Pending dosya önizlemesi küçültüldü; mime/boyut satırı kaldırıldı.
- `#2367` reopen: Görünüm Kaydet/Varsayılana Dön üstü `mt-8`.

## Round 700 — Footer şerit + WA buton (2 kart)
- `#2388`: AppFooter yeşil alt şerit `3px` (eskisi gibi).
- `#2387`: WA sayfası Sadece Kurum İçi İlet butonu küçültüldü.

## Round 699 — WA/kurum içi düzeltmeler (5 kart)
- `#2381` reopen: Vatandaş Talebi modal Birim/Kurum İçi tek satır sağa geri alındı.
- `#2386`: Kurum İçi dosya uzantı doğrulama düzeltmesi (yanlış tip uyarısı).
- `#2383` reopen: 5 MB üstü dosyada uyarı (onChange).
- `#2372` reopen: WA sayfası Dosya ekle hafif büyütüldü.
- `#2385`: WA modal ek önizlemesi küçültüldü; PDF/mime alt satırı kaldırıldı.

## Round 698 — WA + Kurum İçi UI (7 kart)
- `#2367` reopen: Görünüm Varsayılana Dön/Kaydet üstü `mt-6`.
- `#2383`: Kurum İçi Dosya ekle küçük buton, 5 MB, sohbet alanında önizleme.
- `#2382`: Kurum İçi mesaj textarea çok satır + scroll.
- `#2381`: WA modal Birim/Kurum İçi alt satır sol.
- `#2380`: Kurum İçi İlet → Sadece Kurum İçi İlet.
- `#2372` reopen: WA sayfası Dosya ekle biraz küçültüldü.
- `#2375` reopen: Vatandaş Talebi modal Dosya ekle → WA konuşmasına (talep değil).

## Round 697 — outgoingRequests internal lisans gate (#2378/#2379)
- `#2378`/`#2379`: Kurum İçi kapalıyken Birimden Giden menü + Anasayfa kutucukları + outgoing pie gizli.

## Round 696 — Kurum İçi lisans gates + WA/kurum içi UI (4 kart)
- `#2377`: Kurum İçi kapalıyken Reporter `Anasayfa - Birimler` menüde yok; `/dashboard/birimler` redirect.
- `#2376`: Kurum İçi kapalıyken Operator Talep Oluştur yalnız Vatandaş Çağrı Talebi (otomatik `?kind=citizen`).
- `#2375`: WA Vatandaş Talebi Oluştur — ConversationPanel şablon yanında kompakt Dosya ekle.
- `#2374`: Kurum İçi Mesajlar listesi son mesaj önizlemesi `mt-2` boşluk.

## Round 695 — Lisans gates + dosya ekle + UI (7 kart)
- `#2368`: Kurum İçi kapalıyken `outgoingRequests` görünür; `createRequest` yalnız Operator (citizen VT).
- `#2369`: Kurum İçi kapalıyken Anasayfa Bekleyen Taleplerim + myRequests pie gizli.
- `#2336` reopen: WA Düzenlendi hizası `items-baseline` + `leading-none`.
- `#2372`: WA Dosya ekle buton metni `text-xs`.
- `#2373`: Dosya ekle input'ları filtreli accept (JPG/PNG/PDF/Office).
- `#2370`: Kurum İçi Mesajlar FAB Dosya ekle + BE upload endpoint.
- `#2367`: Görünüm Varsayılana Dön/Kaydet üstü `mt-4`.

## Round 694 — WhatsApp konuşma bej zemin (#2300 reopen)
- `#2300` reopen: WhatsApp konuşma scroll alanı bej `#ece5dd` + nokta deseni (`--wa-chat-bg`); gri app zemininden geri alındı.
- `#2344` reopen: Login logo/açıklama hizası Round 693'te vardı — Done.

## Round 693 — Görünüm login hizalama + Reporter menü (#2364, #2344, #2348)
- `#2364` reopen: Login Page Açıklama başlığı `<label>` değil düz metin.
- `#2344`: Login logosu Ekle butonu ile açıklama textbox'ı aynı yatay hizada (başlıklar üst satır).
- `#2348` reopen: Reporter menüsünde genel `Anasayfa` kaldırıldı; yalnız `Anasayfa - Birimler` (+ citizen açıkken Vatandaş).

## Round 692 — Ayarlar SMS/lisans/görünüm başlıkları (3 kart)
- `#2366`: Kurum sekmesi SMS API kutucuğu citizen lisans kapalıyken gizli.
- `#2365`: Lisans sekmesinden "Lisansı geçici pasife al" butonu kaldırıldı.
- `#2364`: Görünüm alan başlıkları tıklanabilir label değil düz metin.

## Round 691 — Anasayfa menü + footer + Görünüm login layout (3 kart)
- `#2362`: Citizen lisans kapalıyken Anasayfa menüsü `/dashboard/birimler`'e yönlenir; varsayılan açılış güncellendi.
- `#2348` reopen: Footer daha kompakt (`h-7`, 1px şerit); `--fab-footer-clearance: 2rem`.
- `#2363`: Login Logosu Tema Ön ayarı altında; Login Açıklama Ana Renk altında tam sütun genişliği.

## Round 690 — Sayfa Yetkileri lisans filtresi + Görünüm login layout (2 kart)
- `#2360`: `visiblePageAccessItems` useMemo lisans durumuna bağlandı — citizen kapalıyken VT sayfaları gizli.
- `#2361`: Login Page Açıklama Ana Renk altında yarım genişlik; Login Page Logosu tam satır.

## Round 689 — Görünüm logo staging + Talep Oluştur lisans + footer (#2359–#2357, #2348)
- `#2359`: Menü/Login/Pop up logo seçimi Kaydet'e kadar staging; sekme değişince atılır.
- `#2358`: Varsayılana Dön onay metni güncellendi.
- `#2357`: Talep Oluştur Vatandaş kartı citizen lisans kapalıyken gizlenir.
- `#2348` reopen: Footer daha kompakt (`h-8`, `py-0`, 2px şerit); `--fab-footer-clearance: 2.25rem`.

## Round 688b — Citizen lisans askıya alma enforcement
- Backend: uzaktan lisans servisi önce sorgulanır; HTTP reddi veya `blocked` JWT kayıtlı token'ı geçersiz kılar.
- FE: `/dashboard` (Anasayfa-Vatandaş), mesaj onayı/SMS onayı sayfaları citizen modülüne bağlandı; menü/route gate.

## Round 688 — Dashboard 500 fix + UI polish (9 kart)
- `#2350` reopen: `GetDashboardQuery` EF çevrilebilir satır içi pending kuralları (500 fix).
- `#2349` reopen: Operator `getDefaultLandingPath` → `/dashboard/birimler`.
- `#2348` reopen: Footer yükseklik azaltıldı (`py-0.5`), logo boyutu sabit.
- `#2342` reopen: Filtreyi sil chip biraz küçültüldü.
- `#2356`: Birimler LDAP sil hint metni sadeleştirildi.
- `#2355`: Ayarlar Görünüm — form sol, önizleme sağ; başlıklar hizalı.
- `#2354`: Sayfa Yetkileri VT + mesaj onayı satır etiketleri büyütüldü.
- `#2353`: Kurum içi mesaj typing göstergesi görünürlük iyileştirmesi.
- `#2336` reopen: WA Düzenlendi `11px` + bold.

## Round 687 — Dashboard kart/pie hizası + UI polish (7 kart)
- `#2349`: Operator menüde Anasayfa-Vatandaş ↔ Vatandaş Bilgi Listesi sırası değişti.
- `#2350`: Dashboard üst kutucuk sayıları pie `pending` dilimiyle hizalandı (`DashboardMetricRules`).
- `#2347` reopen: NAS SMB çoklu domain denemesi (`""`, `.`, host) + retry Logoff.
- `#2342` reopen: Filtreyi sil chip padding/line-height.
- `#2348` reopen: Footer logo `h-9 sm:h-10`.
- `#2352`: Görünüm Kaydet = Varsayılana Dön genişliği (`min-w-[11.5rem]`).
- `#2351`: Login açıklama placeholder biraz büyütüldü.

## Round 686 — WA/zaman + operatör anasayfa + lisans + NAS (13 kart)
- `#2340`/`#2339`: Mesaj balonu yalnız HH:mm; gün ayraçlarında yıl her zaman.
- `#2341`: Operator menü 1. sıra `Anasayfa` (`/dashboard/birimler`); birim anasayfada staff kutucukları.
- `#2345`: Ayarlar Görünüm → Login Page Açıklama (`loginPageDescription` appearance JSON).
- `#2344`: Lisans geçici pasife al (`testDisabled` + `PUT …/test-disabled`).
- `#2346`: Login hero chip'leri tenant lisans modülüne göre (login context `licenseModules`).
- `#2343`: Lisans UI — Bundle ID/JWT kaldır, placeholder büyük, kayıtlı kod üst satır.
- `#2300`: Kurum içi mesaj FAB bej arka plan (`internal-messages-chat-bg`).
- `#2336` reopen: Düzenlendi hover pending dışında da (delivered edited).
- `#2348`: Footer `/lumespec-logo.png` güncellendi.
- `#2342`: Filtreyi sil chip padding/letter-spacing.
- `#2347`: NAS SMB domain parse (`DOMAIN\user`, UPN, host kısa adı + `.` fallback).
- `#2329` reopen: Kaydet `- 2.25rem` FAB clearance.

## Round 685 — Dashboard + WA + ayarlar polish (8 kart)
- `#2336`: WA beklemede "Düzenlendi" hover → düzenleyen adı (250ms); BE `EditedByDisplayName` + migration.
- `#2335`: Local parola sıfırla banner → uygulama header gradient.
- `#2338`: Ayarlar reCAPTCHA tenant toggle (AuthPolicyJson) + Syslog yarım genişlik grid.
- `#2329`: Sayfa Yetkileri Kaydet daha sağa (`- 1.5rem` FAB clearance).
- `#2332`: Dashboard alt satır etiketleri; Vatandaş Talepleri yalnız onay bekleyen VT + filtre.
- `#2337`: Sol menü logo görseli küçültüldü (`72%`).
- `#2334`: Filtreyi Sil chip font-weight 600.
- `#2333`: Dashboard kutucuk tıklama `fromPie=1` ile yanıp sönen chip.

## Round 684 — Login CAPTCHA (#2272)
- `#2272`: Google reCAPTCHA v2 (checkbox); trusted network dışı public IP'de login widget +
  sunucu `siteverify`; anahtar yoksa devre dışı. Config: `Recaptcha:SiteKey/SecretKey` veya
  `CCC_RECAPTCHA_SITE_KEY` / `CCC_RECAPTCHA_SECRET_KEY`.

## Round 683 — Ayarlar polish reopen (2 kart)
- `#2328`: Görünüm önizleme çerçeve + logo küçültüldü (`h-20 w-36`, görsel ~80%).
- `#2329`: Sayfa Yetkileri Kaydet Kurum İçi Mesajlar FAB'a yaklaştırıldı (`- 5rem`).

## Round 682 — Vatandaş çağrı + ayarlar polish (4 kart)
- `#2329`: Sayfa Yetkileri Kaydet FAB hizası (`padding-right: var(--fab-inline-clearance)`).
- `#2331`: Vatandaş Çağrı Talebi Oluştur — Vatandaş Adı title-case (`normalizeTitleCaseField`).
- `#2315`: Vatandaş adı placeholder `Vatandaş adı giriniz...`.
- `#2328`: Görünüm önizleme logo görseli biraz küçültüldü (`imageClassName` 82%).

- `#2325`: Pop up Sil kırmızı + onay; Kaydet sağda, Varsayılana Dön solunda + onay.
- `#2326`: Varsayılana Dön login=lumespec default + popup sil; önceki logo butonları kaldırıldı.
- `#2327`: Menü logosu seçildi buton metni.
- `#2328`: Önizleme çerçeve genişliği `w-40` (yükseklik/logo aynı).
- `#2324`: Otomatik Yönlendirme kutusu kaldırıldı; Kaydet başlıkta.
- `#2329`: Sayfa Yetkileri Kaydet FAB'a yaklaştırıldı.
- `#2295`: Birimler Yönetici Ata Kaydet/İptal küçültüldü.

## Round 680 — Ayarlar görünüm/yönlendirme + admin UI (6 kart)
- `#2321`: Görünüm'de Kurum Logosu → Menü Logosu metinleri.
- `#2322`: Pop up önceki logo kaldırıldı; Ekle %50 genişlik + Pop up Logosu Sil.
- `#2323`: Pop up Varsayılana Dön butonu kaldırıldı.
- `#2324`: Vatandaşa Giden Cevaplar Kaydet kutunun altında sağa yaslı.
- `#2311`: Birimler Yönetici Ata dropdown metni biraz büyütüldü.
- `#2320`: Users düzenle Kaydet/İptal biraz büyütüldü.

## Round 679 — Logo Kaydet staging + login buton genişliği (2 kart)
- `#2318`: Login/Pop up logosu dosya seçimi yalnız staging; upload + uygulama Kaydet sonrası.
- `#2313`: Login Page Logosu Ekle buton genişliği Pop up ile aynı (grid yarım kolon).

## Round 678 — Admin grid edit micro-tuning (4 kart)
- `#2311`: Birimler Yönetici Ata Müdür/Sorumlu dropdown metni biraz daha büyük (`0.9rem`).
- `#2320`: Kullanıcılar düzenle Kaydet/İptal biraz büyütüldü (`2.2rem` / `0.84375rem`).
- `#2295`: Birimler Yönetici Ata Kaydet/İptal biraz daha küçük (`1.6rem` / `0.6rem`).
- `#2308`: Users düzenle yalnız Ek Roller dropdown yüksekliği arttı (`max-h-88`, trigger `min-h-9`).

## Round 677 — Üç logo türü + admin UI polish (6 kart)
- `#2318`: Ayarlar > Login Page Logosu yükleme + Önceki Kullanılan Login Page Logo.
- `#2313`: Kurum logosu Önceki Kullanılan Logo (reopen — üç tür için ayrı previous).
- `#2314`: Pop up Logosu yükleme + önceki geri yükleme + Pop up Varsayılana Dön (popup'ta logo yok).
- `#2308`: Users düzenle Ek birimler/roller dropdown yüksekliği biraz arttı (`max-h-96` / `max-h-80`).
- `#2311`: Birimler Yönetici Ata Müdür/Sorumlu dropdown metni biraz büyütüldü (`0.875rem`).
- `#2295`: Birimler Yönetici Ata Kaydet/İptal biraz daha küçük (`1.7rem` / `0.625rem`).

## Round 676 — Login logo + çerçeve (2 kart)
- `#2315`: Kaydedilmiş kurum logosu login ekranında gösterilir (tenant appearance).
- `#2316`: Login logo dış oval çerçeve yüksekliği hafif arttı.

## Round 675 — Logo kaydet + admin dropdown (5 kart)
- `#2308`: Ek birimler/roller edit dropdown panel yüksekliği hafif arttı (`max-h-88` / `max-h-72`).
- `#2311`: Birimler Yönetici Ata Müdür/Sorumlu dropdown metni büyütüldü.
- `#2312`: Logo yükleme yalnız önizlemede; Kaydet'e kadar sidebar/giriş değişmez.
- `#2313`: Kaydet sonrası Önceki Kullanılan Logo butonu + restore endpoint.
- `#2295`: Birimler Yönetici Ata Kaydet/İptal biraz daha küçük.

## Round 674 — Users dropdown + arama temizleme + önizleme (3 kart)
- `#2308`: Ek birimler trigger `min-h-8` + panel `max-h-80`; Ek roller trigger `min-h-7` + panel `max-h-64`.
- `#1531`: Users/Birimler Yeni Ekle veya İptal → liste arama metni temizlenir.
- `#2305`: Ayarlar önizleme logo oval çerçeve `h-22`.

## Round 673 — Kurum İçi FAB + audit Birim + admin polish (8 kart)
- `#2300`: FAB panel kökü/liste standart zemin; yalnız aktif sohbet mesaj alanı `whatsapp-chat-bg`.
- `#2307`: Yazıyor göstergesi header'da birim satırının altında.
- `#2308`: Users düzenle Ek birimler dropdown trigger yüksekliği hafif küçültüldü (`min-h-7`).
- `#2305`: Ayarlar önizleme logo oval çerçeve yüksekliği `h-24` (genişlik aynı).
- `#2302`: Sistem logları Department entity → Detay'da `Birim: {ad}` (+ BE parse).
- `#2295`: Birimler Yönetici Ata Kaydet/İptal biraz daha küçük (`1.95rem`).
- `#2310`: Yerel birim oluşturma popup — başlık altı çizgi + yeşil Tamam.

## Round 672 — Reopen düzeltmeleri + arama eşiği (9 kart)
- `#2299`: WA beklemedeki mesaj Düzenle — balon yüksekliği kilit + sabit aksiyon satırı.
- `#2300`: Kurum İçi FAB panel/liste/konuşma `whatsapp-chat-bg` zemini.
- `#2303`: Yerel birim oluşturma başarı → ConfirmDialog popup (toast değil).
- `#2309`: Kullanıcılar arama min 3 karakter.
- `#2305`: Ayarlar önizleme logo/çerçeve daha küçük (`h-28 w-36`).
- `#2308`: Users düzenle Ek birimler dropdown beyaz zemin.
- `#2302`: Audit log Department created/updated/deleted → Birim Türkçe metin.
- `#2294`: Birim sil Sil/İptal eşit genişlik.
- `#2295`: Users düzenle Kaydet/İptal hafif büyük; Birimler Yönetici Ata Kaydet/İptal hafif küçük.

## Round 671 — Audit log, arama kapsamı, grid dropdown, admin UI + typing (11 kart)
- `#2301`: UserCreated detay → `Kullanıcı:` / `Rol:` etiketleri.
- `#2302`: UserDeleted detay → silinen kullanıcı adı + rol (Details parse + yeni kayıtlar).
- `#2306`: Kullanıcı araması yalnız kullanıcı adı + ad soyad.
- `#2304`: Birim araması yalnız birim adı.
- `#2303`: Birimler `Manuel` → `Yerel`; yerel oluşturma toast.
- `#2296`: Grid dropdown scroll kapanışı + thead z-index.
- `#2295`: Users Kaydet/İptal küçült; Birimler Yönetici Ata Kaydet/İptal büyüt.
- `#2294`: Birimler Sil/İptal butonları hafif büyütüldü.
- `#2293`: Users düzenle birim alanı gri arka plan + biraz büyük metin.
- `#2305`: Ayarlar önizleme logo sabit, dış oval çerçeve küçültüldü.
- `#2307`: Kurum içi mesajlar `Yazıyor` göstergesi (SignalR + sol alt hiza).

## Round 670 — Grid, audit log, i18n ve UI tipografi (13 kart)
- `#2291`: Kimlik Politikası `İç ağ` / `İkinci` TR i18n.
- `#2290`: UserCreated log → kullanıcı adı + rol etiketi.
- `#2296`: Grid dropdown inline (`menuPortal={false}`).
- `#2292`: Dropdown Türkçe alfabetik sıra.
- `#2295`/`#2297`/`#2293`: Buton/liste tipografi ayarları.
- `#2294`: Birim düzenle Tür alanı kaldırıldı.
- `#1960`: WA arama min 3 karakter.
- `#2276`: Önizleme logo h-56 çerçeveli.
- `#2300`/`#2299`/`#2298`: Kurum içi arka plan, WA edit layout, Etiketler gap.

## Round 669 — WA profil adı, ayarlar tipografi, footer geri al (#2284/#2288/#2287/#1960/#2276)
- `#2284`: Rol matrisi parantez ipucu fontu 0.68→0.72rem (Personelin cevap kontrolü / Whatsapp Sms vb.).
- `#2288`: WhatsApp Vatandaş Bilgileri `Vatandaş Adı` düzenlenebilir; profil kaydı Job'dan ayrı.
- `#2287`: Vatandaş Bilgi Listesi detay popup VT No küçültüldü, Öncelik büyütüldü.
- `#1960`: Footer logo Round 668 wordmark geri alındı (önceki `/lumespec-logo.png`).
- `#2276`: Görünüm önizleme çerçeveli logo `h-28 w-28` (bare kaldırıldı).

## Round 668 — Rol matris etiketleri, WA FAB, vatandaş listesi, footer logo (5 kart)
- `#2284`: Sayfa Yetkileri social/mesaj onayı satırları iki satır + küçük parantez ipucu.
- `#2276`: Görünüm önizleme logosu `bare` h-20 sabit; dekoratif çerçeve kaldırıldı.
- `#1960`: Footer `/lumespec-logo.png` Trello’daki yeni siyah arka planlı wordmark ile güncellendi.
- `#2286`: WhatsApp bildirim FAB yalnız `Operator` rolünde görünür.
- `#2285`: Vatandaş Bilgi Listesi `Talep Kanalı` filtrelenebilir/sıralanabilir.

## Round 667 follow-up — Önizleme logo + mesaj onayı etiketi (#2276, #2284)
- `#2276`: Görünüm önizleme çerçevesi `h-24` → `h-20`, iç logo `%96` (daha büyük logo, daha kısa çerçeve).
- `#2284`: Sayfa Yetkileri gridinde `citizenMessageApproval` satırına `(Personelin cevap kontrolü)` eklendi.

## Round 667 — Footer logo + Ayarlar toast doğrulama (#1960, #2275)
- `#1960`: Ortak `AppFooter` Lumespec logosu `h-6` → `h-7`; `--fab-footer-clearance` 2.5rem.
- `#2275`: Ayarlar sonuç mesajları zaten yalnız `Toast` popup'ında (Round 665); inline banner yok,
  kart prod deploy gecikmesiyle yeniden açılmış — kod doğrulandı, Done.

## Round 666 follow-up — Birim arama + önizleme logo (#2283, #2276)
- `#2283`: Birim ara haystack’inden gridde görünmeyen `departmentType` çıkarıldı; `müd` araması
  yalnız ad/müdür/sorumlu alanlarında eşleşir (`Müdürlük` türü yanlış pozitif vermez).
- `#2276`: Görünüm önizleme `MunicipalitySeal` çerçevesi `h-12` → `h-24` (2 kat).

## Round 666 — Sayfa Yetkileri grid etiketi (#2282); #2243 doğrulandı
- `#2282`: Sayfa Yetkileri matrisinde `social` satırı `Vatandaş Talepleri (Whatsapp, Sms vb.)`
  olarak gösterilir; sol menü `nav.social` değişmez.
- `#2243`: Round 665’te uygulanmış (fresh default fallback + Varsayılanlara Dön); yeniden açılmış
  kart kodda mevcut olduğu için Done’a taşındı.
- `#2272` CAPTCHA: Turnstile site key/secret bekliyor; Trello yorumu eklendi, Doing’de kaldı.

## Round 665 — Ayarlar/Birimler/Kullanıcılar UI düzeltmeleri (10 kart)
- `#2243`: Sayfa Yetkileri, tenant ayarı yok/geçersizse stale global localStorage yerine
  yazılımın fresh varsayılan matrisini gösterir; geçerli tenant özelleştirmesi korunur.
- `#2275/#2276/#2268`: Ayarlar sonuçları yalnız toast popup’ında; Görünüm önizleme logo oranı
  düzeltildi; FTP host/yol placeholder metinleri karttaki UNC örneğine getirildi.
- `#2277/#2278/#2279`: Birim arama eşiği 3 karakter, toplam etiketi güncel, Tür Dağılımı adında
  `Müdür` geçenleri Müdürlük sayar.
- `#2280/#2281`: Kullanıcı arama placeholder’ı güncel; Aktif yanında Yerel ve LDAP sayıları var.
- `#1960`: Ortak Lumespec footer logosu ve buna bağlı FAB clearance hafif büyütüldü.

## Round 664 — İlçe kalıcılığı geriye uyumluluk düzeltmesi (#2271 follow-up)
- Eski ilçe adı, farklı büyük/küçük harf ve boşluklu localStorage değerleri canonical İzmir ilçe
  ID’sine normalize edilir; Ayarlar dropdown’ı reload sonrası doğru seçimi gösterir.
- Boş/geçersiz ilçe kaydı mevcut değerin üzerine yazamaz; Playwright regresyon senaryosu eklendi.

## Round 663 — LDAP kullanıcısının ana birimi salt okunur (#2274)
- Kullanıcı gridinde LDAP kaynağındaki ana birim dropdown yerine salt metin gösterilir; ek birimler
  dropdown üzerinden düzenlenmeye devam eder.
- Backend, değiştirilmiş istemci/API çağrısıyla LDAP ana birimi değiştirme girişimini de reddeder;
  regresyon testi eklendi.

## Round 662 — Login/Kullanıcı/Ayarlar/Marka düzeltmeleri (12 tamamlanan, 1 bekleyen)
- `#2272` CAPTCHA: sağlayıcı/site key/secret kararı eksik; güvenlik gerekçesi Trello yorumuyla Doing'de bırakıldı.
- `#2259/#2260/#2266/#2268/#2269`: ek birim ve LDAP metinleri, FTP/NAS placeholder'ları, sayfa yetkisi sırası.
- `#2263`: login sonrası role göre doğrudan varsayılan sayfa; SystemAdmin Ayarlar çift yükleme/flicker kaldırıldı.
- `#2273/#2270`: Müdür için Staff/CRM ek rol yasağı (FE+BE) ve Manual kullanıcı adı/ad/ünvan/e-posta düzenleme.
- `#1960/#2252/#2264/#2271`: güncel footer logosu, sabit kurum logo çerçevesi; dashboard hizası ve ilçe seçimi kalıcılığı doğrulandı.

## Round 653 — Başlangıç=şimdi, Son Tarih=başlangıç+2h (#6a6f6301)
- Talep Oluştur Başlangıç min: şimdi (artık +2h değil)
- Başlangıç seçilince Son Tarih min: başlangıç+2s

## Round 652 — Dahili No bul, Başlangıç min, form placeholder (3 kart)
- Header: `Personel Dahili No ara...` → `bul...`
- Talep Oluştur Başlangıç: min şimdi+2h, geçmiş gün disable
- Başlık/Açıklama/Vatandaş açıklama placeholder metinleri

## Round 651b — Birim Dışı dropzone yüksekliği (#6a6f2982)
- Dosya sürükle alanı min-h 4rem→3.25rem, py azaltıldı

## Round 651 — WA terminal birim boş satır, form ilk harf, pie yazdır VT No (3 kart)
- WA tamamlandı/iptal: {GönderilenBirim} öncesi boş satır
- Talep Oluştur başlık/ad/açıklama: blur+submit ilk harf TR büyük
- Pie yazdır: Vatandaş / Talep No iki satır (birim VT pie dahil)

## Round 650 — SMS/WA not format, büyük harf, Reporter birim pie (5 kart)
- Çağrı terminal SMS: "Not" etiketi kaldırıldı
- İptal/tamamlama notu ilk harf TR büyük
- WA İşleme Alındı/Yapılmakta: birim öncesi boş satır
- WA terminal: mesaj sonrası boş satır + not
- Reporter Anasayfa-Vatandaş: Birimlerde İşleme/Yapılmakta/Tamamlanan pie + popup

## Round 649 — çağrı SMS boş satır, Sms Onayı filtre, şablon nokta, WA profil (4 kart)
- Non-terminal çağrı SMS: birim öncesi boş satır
- Sms Onayı to-send: RespondedAtUtc < ReleasedAt (erken durum SMS'i engellemesin)
- Taslak Mesajlar: yeşil/kırmızı aktif nokta
- Çağrı ad/telefon → CitizenConversation senkron; Job adı ayrı

## Round 648 — Test SMS başarı metni
- "SMS sunucuya başarıyla yüklendi." → "SMS başarıyla gönderildi."

## Round 647 — SMS clear-pwd kaldır, Asistel 100:id, çağrı SMS Not (4 kart)
- Kayıtlı şifreyi sil checkbox kaldırıldı
- Asistel `100:transactionId` başarı
- Çağrı terminal SMS: boş satır + birim; boş satır + Not + not metni

## Round 646 — SMS provider placeholder, şifre maskesi, Asistel tarih (3 kart)
- Dropdown varsayılan: "SMS sağlayıcısı seçiniz" (Unspecified; NetGSM default yok)
- Kaydet sonrası şifre alanında ********
- Asistel Test SMS 108: gonderimTarihi = TR ddMMyyyyHHmmss

## Round 645 — Talep Oluştur hata punto + SMS Custom kaldırma (2 kart)
- Create Request `.error` punto 0.88→1rem (`error--create-request`)
- SMS dropdown'dan Özel(Custom) silindi; entegrasyon yok mesajı destek talebi

## Round 644 — çağrı onay satırları, SMS test help, Operator kanal navigate (3 kart)
- Çağrı oluştur onay: ilk cümle siyah; SMS uyarısı alt satır kırmızı
- SMS Test help: "…test amaçlı SMS gönderebilirsiniz."
- Operator Anasayfa-Vatandaş kanal pie → Vatandaş Talepleri grid (popup yok)

## Round 643 — SMS UI + çağrı onay akışı + grid/NAS (11 kart)
- SMS Ayarlar: API URL / Gerçek gönderim / Charged Number FE'den kaldırıldı; sağlayıcı listesi alfabetik; gönderici metinleri; test help
- Çağrı oluştur onay metni (kırmızı SMS uyarısı); Phone terminal → yönetici mesaj onayı → sonra Sms Onayı
- Dizin + pie drilldown thead yüksekliği; Sms Onayı telefon punto; NAS/FTP test başlığı hizası

## Round 641 — 8 kart: dashboard sırası, footer logo, popup grid başlıkları, NAS/FTP test, LNA
- `#6a6e0287`: Anasayfa-Vatandaş grafik sırası — Talep Kanalları 3., mahalleler İşleme→Yapılmakta→Tamamlanan
- `#6a65ac32`: Footer Lumespec lockup (katman ikonu + wordmark), 14→22px; FAB clearance 2.125rem
- `#6a6cbf79` + `#6a6a578d`: Dizin ve pie drilldown popup grid başlıkları üstten kavisli (0.9rem)
- `#6a6cffd1`: Popup grid başlık yüksekliği sayfa grid'iyle eşitlendi — `--app-content-zoom`
  (portal popup shell zoom'unu almıyor; `min-height` th'de yok sayılıyor → `height`)
- `#6a6cb6ec`: NAS/FTP test alanları IP boşken de görünür; kayıtlı kullanıcı yokken sahte başarı kaldırıldı
- `#6a6e05c3`: Sms Onayı telefon no `slate-400` → `slate-600 font-medium`
- `#6a6e1900` (Doing'de kaldı): LNA koruması http'de de çalışıyor + private-range genişletildi;
  gerçek kaynak için prod'da `CCC_API_PUBLIC_ORIGIN` + DevTools Network kanıtı bekleniyor

## Round 640 — Yazdır Talep Etiketi (#2189)
- `#6a6e01ca`/#2189: Detaylar Yazdır → Talep Detayları'nda Durum sonrası Talep Etiketi (varsa)

## Round 639 — 3 kolon Açık Adres çok az sağa
- `#6a6dbd2c`/#2187: 3 kolon boş Açık Adres `0.6rem`

## Round 638 — Cadde sola; Açık Adres daha sola
- `#6a6dab1b`/#2185: yalnız Ekler → Cadde çok az sola
- `#6a6dbd2c`/#2187: 3 kolon Açık Adres `0.4rem`

## Round 637 — 3 kolon Açık Adres daha sola
- `#6a6dbd2c`/#2187: 3 kolon boş Açık Adres `0.95rem`

## Round 636 — Adres hiza ince ayar
- `#6a6dab1b`/#2185: yalnız Ekler → Mahalle biraz daha sağa
- `#6a6dbd2c`/#2187: 3 kolon → Açık Adres çok az sola

## Round 635 — Dropdown tooltip; 3 kolon Açık Adres
- `#6a6dbdb7`/#2188: dropdown ellipsis tooltip (Şablon mesajlar çoklu truncate)
- `#6a6dbd2c`/#2187: 3 kolon alt kartta boş Açık Adres sağa

## Round 634 — Açık Adres biraz daha sağa
- `#6a6dab1b`/#2185: yalnız Ekler layout’ta boş Açık Adres `2.5rem` sağa

## Round 633 — Boş adres + yalnız Ekler: sağa
- `#6a6dab1b`/#2185: yan kutuda yalnız Talep Ekleri → boş Mahalle/Cadde/Açık Adres sağa

## Round 632 — Cadde sola; pie Başlık 2 satır
- `#6a6dab1b`/#2185: boş Cadde / Sokak çok az sola
- `#6a6d9daf`/#2180: pie Başlık 2 satır + tooltip; Durum ~12rem

## Round 631 — Boş adres hiza; yazdır Durum ortalı
- `#6a6dab1b`/#2185: boş Mahalle + Açık Adres biraz sağa
- `#6a6db2e2`/#2186: pie yazdır Durum ortalı

## Round 630 — Adres sola; yazdır tarih; çağrı tel grid
- `#6a6dab1b`: boş Adres Bilgileri üç kolon sola
- `#6a6da028`: yazdır Talep/Sonuç Tarihi — saat yok
- `#6a6d903e`: Çağrı tel kaydı → VT grid senkron

## Round 629 — Pie Detaylar başlıkları
- `#6a6da49d`: Vatandaş pie Detaylar → `Vatandaş Talebi`
- `#6a6da519`: Birimler pie Detaylar → `Talep`

## Round 628 — Pie Detaylar = Vatandaş Talep Bilgisi boyutu
- `#6a6da278`: Anasayfa pie Detaylar → `detail-modal-shell--citizen-directory-nested`

## Round 627 — Çağrı tel uyarısı; yazdır başlıklar
- `#6a6d903e`: Çağrı Düzenle — 10 hane değilse uyarı modal içinde
- `#6a6d92e8`: yazdır Telefon No title-case (Ad altında)
- `#6a6d8e2f`: mahalle yazdır VT başlığı → Vatandaş / Talep No
- `#6a6da028`: yazdır Tamamlanma Tarihi → Sonuç Tarihi (tüm pie)

## Round 626 — VT grid Etiketler; kanal pie başlıklar
- `#6a6d8fe8`: Vatandaş Talepleri grid dropdown boş → `Etiketler`
- `#6a6d8db3` reopen: kanal pie → `Talep Tarihi` + `Birim`

## Round 625 — Pie popup kolon sırası; boş satır; yazdır
- `#6a6d8db3`: kanal pie — Telefon No, Vatandaş Adı alt satırında
- `#6a6d9411`: tüm pie — Vatandaş Adı/Telefon VT No’nun hemen sonrası
- `#6a6d8c50`: empty-state yüksekliği azaltıldı
- `#6a6d8e2f`: mahalle yazdır → Sonuç Tarihi
- `#6a6d92e8`: yazdır — Telefon No, Vatandaş Adı altında (ayrı satır)

## Round 624b — Çağrı ad/tel editable; Etiket/Mahalle placeholder
- `#6a6d903e`: Çağrı kanalı detay Düzenle → ad/telefon editable
- `#6a6d8fe8`: Etiket seçiniz; Mahalle seçiniz

## Round 624 — Kanal pie veri; Birim=hedef; vatandaş sütunu; empty/yazdır
- `#6a6d0181`: kanal popup BE drilldown (Reporter boş grid düzeltmesi)
- `#6a6d8a66`: pie Birim = Talep Yapılan Birim (hedef)
- `#6a6d8ce5`/`#6a6d8db3`: Talep Tarihi sonrası Vatandaş Adı/Telefon
- `#6a6d8c50`: boş grid Taleplerim empty-state
- `#6a6d8e2f`: mahalle yazdır → Sonuçlanma Tarihi
- `#6a6cfd34`: dizin Talep No `0.95rem`

## Round 623 — Kanal pie popup; VT başlık/öncelik; Çağrı; UI
- `#6a6cfd34`: dizin popup Talep No `0.88rem`
- `#6a6cfd82`: Talep Etiketi pie telefon biraz daha aşağı
- `#6a6d0181`: WhatsApp/Çağrı → Vatandaş Talepleri grid popup
- `#6a6cff28`: tüm Vatandaş pie popup’ları `Vatandaş Talep No` + mahalle Öncelik
- `#6a6d0132`: lejant Telefon → Çağrı
- `#6a6cffd1`: Talep Etiketi thead yüksekliği vatandaş pie kadar

## Round 622 — Talep Etiketi ortala; dizin Birimler üstü; Talep No büyüt
- `#6a6cfd82`: Telefon No uppercase + ortalı (başlık+veri)
- `#6a6cfc0c`: dizin → Anasayfa-Birimler’in üst satırı
- `#6a6cfd34`: dizin popup Talep No `0.82rem`

## Round 621 — Sol menü: dizin Anasayfa-Birimler sonrası (#6a6cfc0c)
- Reporter/Operator: Vatandaş Bilgi Listesi → Birimler’in hemen altı

## Round 620 — Talep Etiketi pie: Öncelik + Vatandaş Adı/Telefon (#6a6c9fed)
- Birim sütunu kaldırıldı; ad üstte telefon altta; Priority BE+FE

## Round 619 — Vatandaş Talep No başlığı; pie Öncelik/Durum
- `#6a6cf14b`: dizin popup kolon başlığı → Vatandaş Talep No
- `#6a6cf4d4`: pie drilldown aynı başlık; Öncelik `0.7rem`; Durum `11rem`

## Round 618 — VT Konum sil; Talep No küçült; Durum 2 satır; pie Öncelik
- `#6a6cdf95`/`#6a6cf3c0`: Vatandaş Talepleri grid Konum satırı kaldırıldı
- `#6a6cf14b`: dizin popup Talep No `0.76rem`
- `#6a6cf4d4`: overdue Durum max 2 satır (`GridStatusLabel` nowrap + dizin)
- `#6a6cf439`: Vatandaş Talepleri pie drilldown Priority alt satır

## Round 617 — Harita kaldır; dizin Talep No/Öncelik tipografi
- `#6a6cf0d1`: Embed/Anasayfa Maps JS, map-pins API, `@react-google-maps/api`, Maps env kaldırıldı; detayda lat/lng; WA dış maps linki kaldı
- `#6a6cf14b`: Vatandaş Bilgi Listesi popup Talep No `0.88rem`, Öncelik `0.64rem`

## Round 616 — Vatandaş pie drilldown; Birim truncate; harita kaldır
- `#6a6ceed0`: Vatandaş Talepleri dilim → drilldown popup
- `#6a62fe79`: pie popup Birim tek satır truncate+tooltip
- `#6a6cdf95`: Tire Haritası - Açık Adresli Talepler UI kaldırıldı

## Round 615 — Dizin tarih=Son Tarih; Ad/Numara tipografi; Kurum gap-6
- `#6a6cbf0e`: popup Talep Tarihi ikon/text = DueDatePill
- `#6a6ce8f0`: dizin Adı/Numara = Gelen Talep Yeri text stilleri
- `#6a6cdcad`: Kurum kartları eşit `gap-6` düşey boşluk

## Round 614 — Dizin grid az büyüt; Kurum 2×2 yükseklik eşit
- `#6a6cbf0e`: dizin popup grid ~0.82rem (çok az artış)
- `#6a6cdcad`: satır kartları `items-stretch` + `h-full` (Bilgi=Konum, SMS=Hafta Sonu)

## Round 613 — Dizin grid küçült; Kurum özet sil; SMS 2×2
- `#6a6cbf0e`: dizin popup grid ~0.78rem
- `#6a6cdd37`: readonly KURUM ADI/SLA özet satırı kaldırıldı
- `#6a6cdcad`: SMS API | Hafta Sonu SLA (Kurum Bilgisi altında 2×2)

## Round 612 — Dizin Talep Tarihi=Son Tarih tipografi; Kurum boşluk
- `#6a6cbf0e`: DateCell font/ikon DueDatePill ile aynı (0.84rem/600, inherit ikon)
- `#6a6cd81e`: Kurum Bilgisi `content-start` + sıkı gap (stretch satır boşluğu yok)

## Round 611 — Lisans sekmesi; dizin popup Birim/Tarih; Kurum sadeleştir
- Ayarlar: Taslak sonrası Lisans (2 modül key) (#6a6cbc1e).
- Vatandaş Bilgi Listesi popup: Birim truncate+tooltip (#6a6cbef5); Talep Tarihi DateCell (#6a6cbf0e).
- Kurum Bilgisi: başlık=Kurum Konumu; Aktif/Alan/Dağıtım/Tema kaldırıldı (#6a6cbd61).

## Round 610 — Sayfa Yetkileri sıra; NAS/FTP ayrı test
- Birimden Giden → Birime Gelen sonrası (#6a6ca355).
- Vatandaş Talep Yöneticisi → Birim Yöneticisi/Sorumluları sonrası (#6a6cb6ea).
- NAS ve FTP kolonlarında ayrı bağlantı/kullanıcı test alanları (#6a6cb6ec).

## Round 609 — Supersede popup ekranı kapatmadan; X→login
- Eski oturum: cookie düşse bile UI açık; paralel 401 login'e atmaz; X/Tamam → login (#6a6c805e).

## Round 608 — Okundu bildirimde bold kalkar
- Bildirim okununca başlık/aksiyon/titleTag bold → normal (#6a6ca25f).

## Round 607 — Oturum uyarısı eski oturuma; birim içi bildirim başlığı
- Yeni login hemen takeover; popup yalnız eski oturumda (`session-superseded`, otomatik kapanmaz) (#6a6c805e).
- InternalUnit JobCreated → "Birim İçi Talep oluşturuldu" (#6a6ca1d4).

## Round 606 — Onay Bekleyen sıra; Onaylanmış Görevi Yapan yok
- Birime Gelen Onay Bekleyen: dış birim `ownerApprovedAtUtc` desc, birim içi `createdAtUtc` desc (#6a6c9edc).
- Onaylanmış grid: `Görevi Yapan` / `Görev Sahibi` sütunu kaldırıldı (#6a6ca0bc).

## Round 605 — Bildirim tarih=Ara; login öncesi oturum onay popup
- Bildirim modal tarih Ara ile aynı 1.875rem / 0.82rem (#6a6c6a6d reopen).
- Açık oturumda yeni login: 409 + onay popup (otomatik kapanmaz), sonra takeover (#6a6c805e reopen).

## Round 604 — Bildirim başlık; tek oturum; hedef müdür sızıntı; kolon; tarih
- ExternalUnit JobOwnerApproved → "Birim Dışı Gelen Talep" (#6a6c80bf).
- Aynı kullanıcı yeniden login: ActiveSessionId + popup + önceki oturum düşer (#6a6c805e).
- PendingOwnerApproval hedef müdür bildirim yok — sorgu dalları netleştirildi (#6a6c7fb9).
- Gelen Talep Yeri kolon geri alındı; birim çerçevesi genişledi (#6a6c72f4).
- Bildirim modal tarih alanları biraz büyütüldü (#6a6c6a6d).

## Round 603 — WA mesaj balonları biraz küçült
- Bubble: px-3 py-2 text-[13px]; chat alanı space-y/padding sıkı (#6a6c760b).

## Round 602 — Yanıt Verildi Yap daha büyük + daha az silik blink
- Metin 11px; blink min opacity 0.58 (#6a6c3dca reopen).

## Round 601 — Bildirim tarih CSS specificity fix
- Modal tarih: genel scope-chip-date 1.875rem eziliyordu; !important + daha spesifik seçici (#6a6bad5c).

## Round 600 — Dış birim onay bildirimi; Gelen Talep Yeri kolon geniş
- ExternalUnit JobOwnerApproved → "Talep oluşturuldu" + sahip birim adı (#6a6c73f2).
- Birime Gelen Talep Yeri/Oluşturan kolon ~14.5rem (#6a6c72f4).

## Round 599 — Gelen filtre; dış birim bildirim; Yanıt Verildi Yap; tarih küçült
- Birime Gelen Talep Yeri/Oluşturan filtresi birim+kişi (#6a6c52d8).
- Hedef müdür PendingOwnerApproval bildirim görmez (#6a6c67cb).
- WA: Yanıt Verildi Yap + yavaş blink (#6a6c3dca).
- Bildirim modal tarih 1.1rem / 0.6rem (#6a6bad5c reopen).

## Round 598 — Bildirim modal tarih pill bir kademe daha küçült
- Tarih yüksekliği 1.25rem; font/ikon 0.65rem (#6a6bad5c reopen).

## Round 597 — Yanıt Verildi seçili konuşmada; Bildirim güncellendi gizle; tarih küçült
- Yanıt Verildi İşaretle yalnız seçili konuşma yanıt bekliyorsa (#6a6bab12 reopen).
- CitizenMessage* / Bildirim güncellendi feed+rozet dışı (#6a6bbc18).
- Bildirim modal tarih pill 1.4rem; ikon/metin 0.7rem (#6a6bad5c reopen).

## Round 596 — Yanıt Verildi yalnız filtrede; rutin bildirim yok; banner/tarih
- Yanıt Verildi İşaretle yalnız Yanıt bekliyor filtresi seçiliyken (#6a6bab12).
- RoutineTaskCreated bildirim feed/rozet dışı (#6a6bba0d).
- Bildirim modal banner 0.7rem; tarih yüksekliği 1.65rem (#6a6bad5c).

## Round 595 — Görevlerim adres stacked geri; bildirim banner/tarih
- Görevlerim İlgili Talep Adres tekrar `stacked` (#6a6baec9 reopen).
- Bildirim modal: banner biraz alçak; tarih pill 8.5rem (#6a6bad5c reopen).

## Round 594 — Yanıt Verildi İşaretle filtre satırı sağına
- WA: Yanıt Verildi İşaretle → Tümü/Yanıt bekliyor satırı en sağı (#6a6bab12 reopen).

## Round 593 — Çok birimli müdür bildirimleri aktif birime göre
- NotificationAudience manager scope = X-Active-Department-Id (#6a6bafb7).
- FE birim değişince bildirim listesi/rozet yenilenir.

## Round 592 — Bildirim etiketi yeşil, Görevlerim adres, WA rozet kaldır, tarih daralt
- Bildirim titleTag (Vatandaş Talebi) emerald (#6a6bad16).
- Görevlerim İlgili Talep Adres = my-request 3 kolon ortalı (#6a6baec9).
- WhatsApp nav rozeti kaldırıldı (#6a6ba9ac).
- Tüm Bildirimleri Gör: dar tarih + ortalı `-` (#6a6bad5c).

## Round 591 — Adres ortalama, Yanıt Verildi İşaretle, SMS ikon/rol, Konum MapPin
- Boş Adres Bilgileri 3 kolon bölüm alt çizgisi altında ortalı (#6a6ba6ad).
- WA liste: Yanıt Verildi İşaretle → WaitingReplyClearedAtUtc; inbound sıfırlar (#6a6bab12).
- Sms Onayı: Lucide MessageSquareText; Manager varsayılan/zorla kapalı (#6a6b6c8e).
- Konum MapPin = banner yeşili `--color-header-from` (#6a6b9fac).

## Round 590 — Konum balonunda enlem/boylam text yok
- WhatsApp konum balonu: yalnız Konum + Haritada aç (koordinat satırı yok).

## Round 589 — Sms Onayı nav = WhatsApp hiza/punto + renkli ikon
- Sms Onayı `emphasized` + `/icons/sms.svg` (WhatsApp alt başlığı gibi değil).

## Round 588 — SMS rozet, WA rozet sync, nav rename, konum, iptal ek
- Sms Onayı nav rozeti (Mesaj Onayı Bekleyen / phone); WhatsApp/Sms Onayı kısa etiket.
- Yanıt bekliyor 0 → WA nav rozeti anında kaybolur; konum balonu harita linki.
- Görevi İptal Et popup: Tamamla ile aynı Dosya ekle.

## Round 587 — WhatsApp nav Yanıt bekliyor rozeti
- Sol menü WhatsApp Konuşmaları: Mesaj Onayı ile aynı `nav-pending-badge`; sayı = Yanıt bekliyor.

## Round 586 — Tamamla/İptal Görev No renk + Sms Gönderim Onayı
- Görevi Tamamla: Görev No yeşil; Görevi İptal Et: Görev No kırmızı + başta.
- Sms Gönderim Onayı sayfası (Phone VT); WA Mesaj Onayı yalnız WhatsApp.

## Round 585 — Öncelik hiza + Mesaj Onayı sent/all yalnız Detaylar
- Görev Bilgileri Öncelik = Birime Gelen Talep Bilgileri punto (12px etiket / 11px değer).
- Mesaj Onayı: `sent`/`all` grid ve detayda yalnız Detaylar (Notu Düzenle/Onayla yok).

## Round 584 — Durum Değişikliği Yapılmakta mavi + Öncelik revert
- Süreç `Durum Değişikliği` Yapılmakta → mavi (`text-sky-500`).
- #2108 Öncelik punto büyütmesi geri alındı.

## Round 583 — Mesaj Onayı UI + Öncelik + Yapılmakta mavi
- Detaydan Talep Durumunu Değiştir kaldırıldı; Mesajı Onayla metni "Mesajı onayladığınızda…".
- Görev/Talep Bilgileri Öncelik punto büyütüldü; recovered timeline Yapılmakta mavi (overdue turuncu).

## Round 582 — Açıklama punto + Mesajı Onayla genişlik
- Talep detay Açıklama: `text-sm` (JobsPage / MyRequestDetailMainCard / TasksPage).
- Mesajı Onayla ConfirmDialog: `max-w-md px-6 py-5` = Notu Düzenle.

## Round 581 — Reopen → İşleme Alındı + Durum ikon yok
- Mesaj Onayı Talep Durumunu Değiştir: mavi `İşleme Alındı`; reopen görevleri InProgress yapmaz.
- Grid Durum `İşleme Alındı` önünde kanal ikonu yok; liste taskCount yalnız açık görevler.

## Round 580 — Timeline çizgi geçişi + reopen Onayla aktif
- Yeşil→gri / kırmızı→gri Süreç çizgilerinde gradient (#6a6b3b5b).
- Mesaj Onayı reopen: Onayla (atama) tekrar aktif; pasif Onayla yok; hedef onay tarihi
  decidedAtUtc veya görev atama zamanından (#6a6aecbc).

## Round 579 — Mesaj Onayı reopen hedef onay timeline (#6a6aecbc)
- Reopen sonrası Süreç'te `Talebi Gerçekleştiren Birim Yöneticisinin Onay Tarihi` geri gelir
  (tarih veya Onay Bekleyen); Talep Bilgileri `Talebi Onaylayan` silinmez; taskCount=0 gate reopen'da gevşetildi.

## Round 578 — WA Onaylayan Yönetici etiketi
- `Mesajı Onaylayan Yönetici` → `Onaylayan Yönetici` (operatör WA konuşma chip).

## Round 577 — WA quotes / Not kaldır / reopen scope / Yazışmaya Git flash
- WA auto-reply durumları tırnaklı (`"Tamamlandı"`); eski şablonlar normalize.
- Not chip kaldırıldı; Mesajı Onaylayan Yönetici turkuaz.
- Mesaj Onayı reopen: yalnız o taleplerde İptal/Onayla/Yönlendir gizlenir; İptal Tarihi kırmızı + Durum sonrası.
- Phone/çağrı: Yazışmaya Git kanal yüklenmeden flash etmez.

## Round 576 — Mesaj Onayı İşlemler yükseklik + Telefon No bold
- İşlemler butonları `h-8` → `2.125rem`; `Telefon No` başlığı `font-bold`.

## Round 575 — Filtreyi sil punto (#2104 reopen)
- `scope-chip--clear-pie` font-size `0.8rem` (komşu çipler ~0.68rem).

## Round 574 — Mesaj Onayı / pie / WA not gömme / timeline (11 kart)
- Breadcrumb `Vatandaş Mesaj Onayı`; Vatandaş Adı sütunu ~11rem; Telefon No etiketi.
- Filtreyi sil = kırmızı scope-chip; Birimler pie drilldown'da Son Tarih yok.
- Reopen sonrası timeline'a Yapılmakta; Birime Gelen'de İptal Et gizlenir.
- Modal butonları biraz büyük; Phone/çağrıda Yazışmaya Git yok; auto-reply tırnaklı durum.
- WA: terminal not durum mesajına `\n\n` ile gömülür; Not chip = emerald + User (onaylayan ile aynı).

## Round 573 — WA Mesajı Onaylayan Yönetici + Not etiketi (#2092/#2093)
- Timeline DTO: `relatedJobMessageApproverDisplayName` (Audit `CitizenMessageApprovalReleased`).
- Yeşil "Mesajı Onaylayan Yönetici" butonu; hover 250ms tooltip = yönetici adı.
- Terminal not butonu metni "Not"; iptal=kırmızı, tamamlanma=turkuaz.

## Round 572 — 8 Mesaj Onayı / pie / WA / breadcrumb kartı
- Notu Düzenle biraz yüksek + küçük butonlar; WA Düzenlendi/Beklemede title case.
- Vatandaş sütunu dar → İşlemler geniş; breadcrumb TR etiketi.
- Pie drilldown thead dikdörtgen + küçük gövde + Yazdır büyüt.
- Detay: Notu Düzenle/Mesajı Onayla + Route ikonu; Yazdır yok; grid ikonları.

## Round 571 — Mesaj Onayı Talep Durumunu Değiştir rengi (#2083)
- JobsPage detay: `bg-orange-500` → `bg-[#007985]` (Görevi Yönlendir ile aynı).

## Round 570 — Yazışmaya Git WA balon/metin küçült (#2080)
- `WhatsAppConversationModal`: `compactBubbles` + `compactActions` (#1711 kalıbı).

## Round 569 — Mesaj Onayı İşlemler FHD nowrap (#2082)
- 3 buton yan yana: actions-cell ~18.5rem + flex nowrap (wrap kaldırıldı).

## Round 568 — pie drilldown = Taleplerim thead + Notu Düzenle yükseklik (#2080/#2081)
- Dashboard pie popup grid tipografisi Taleplerim/dizin ile aynı; Notu Düzenle modal yüksekliği düşürüldü.

## Round 567 — Talep Durumu Notu sütun başlığı
- Mesaj Onayı grid: `Talep Tamamlama/İptal Notu` → `Talep Durumu Notu`.

## Round 566 — toast 5sn timer reset fix (#2074 reopen)
- `Toast` onClose ref: parent re-render süresi sıfırlamaz; ≤5 sn kapanır.

## Round 565 — tooltip 2. satır ortalı + Başlık genişlik + Notu Düzenle = Onayla (#2078/#2077/#2079)
- Overflow tooltip `text-align: center`; `cell-title` 11.5rem; Notu Düzenle modal `max-w-md` (Mesajı Onayla ile aynı).

## Round 564 — Mesaj Onayı Başlık dar + tooltip altında (#2076)
- Başlık/not: `TruncatedText`+`cell-title`; dar sütun; tooltip hücre metni altında.

## Round 563 — iptal toast kırmızı + 5sn auto-hide
- Görev iptal toast `error` (kırmızı); Toast varsayılan süre 5sn.

## Round 562 — outgoing gap + tooltip + note modal + birim pie (#2071/#2072/#2073/#2070)
- Birimden Giden işlem buton gap `0.7rem`; overflow tooltip biraz küçült (~18rem).
- Notu Düzenle modal `max-w-sm`.
- Birim pie drilldown: sütun Birim; `T-{yıl}-Onay Bekleyen` + Öncelik; Durum StatusPill.

## Round 561 — Notu Düzenle/Mesajı Onayla ikon + metin
- Grid İşlemler: PenLine/Send ikonları kaldırıldı; `Mesajı Gönder` → `Mesajı Onayla`.

## Round 560 — tooltip 2 satır + Durum tarihleri + banner (#2065/#2068/#2067/#2064)
- Overflow tooltip: max-width ~22rem + 0.85rem — uzun başlık ~2 satır (#2065).
- Dashboard pie drilldown: Tamamlanmış/İptal tarihi Durum pill altında; ayrı sütun yok;
  birim-dışı pie'lar da StatusPill (#2068).
- Mesaj Onayı grid: `completedAtUtc`/`updatedAtUtc` API + Durum alt satırı (#2067).
- Banner/confirm: “…talebin durumu ve notu…” (#2064 reopen).

## Round 559 — Vatandaş Telefon No başlık boyutu + boşluk (#2048)
- Alt satır `0.9em` + `gap-1` (Adı ile dikey mesafe).

## Round 558 — banner + Mesajı Gönder confirm metin (#2064/#2060)
- Ortak metin: "…kurumunuz operatörüne, vatandaşımıza iletilmek üzere talebin Tamamlanma/İptal durumu ve notu…"
- Confirm dialog `wide` (max-w-md).

## Round 557 — Not Found fix (ExternalUnit VT) + UI polish
- Edit/Reopen/Release: liste ile aynı uygunluk (WA/Çağrı VT); RequestType Citizen şartı kaldırıldı (#2063/#2066).
- Telefon başlık biraz küçült (#2048); birim dropdown 300 (#2045); overflow tooltip büyüt+wrap (#2065).

## Round 556b — pie Ara… yüksekliği (#2065)
- Dashboard pie legend search min-height küçültüldü.

## Round 556 — Mesaj Onayı polish + FAB + birim dropdown (10 kart)
- #2061 Vazgeç; #2063 not kaydet→grid; #2062 Talep Durumunu Değiştir + tırnak;
  #2056 rozet Onayı yanında (çerçevesiz); #2048 telefon başlık stili; #2045 menuWidth 330;
  #2064 banner metin/boyut; #2058 release→WA Pending (şablon opsiyonel + iptal notu);
  #2055 desktop FAB küçült; #2060 Mesajı Gönder confirm metin+çizgi.

## Round 555 — Notu Düzenle modal başlık çizgisi + metin (#2059)
- Modal başlığının altına standart `border-b`; açıklama:
  "Vatandaşa gönderilecek notu düzenleyin. Not ifadesi zorunludur."

## Round 554 — Mesaj Onayı grid/detay polish (7 kart)
- #2050 mobilde işlem butonları nowrap; #2051 Notu Düzenle; #2052 kanal ikonu;
  #2053 turuncu Notu Düzenle; #2056 nav bekleyen rozeti; #2057 Talep Durumu Değiştir →
  `reopen-to-in-progress` (Job Active + görevler InProgress); #2058 release sonrası sent chip.

## Round 551 — Vatandaşa Gönderilecek Mesaj Onayı (#2039, R550'den Doing devamı)
- `Job.CitizenTerminalMessageReleasedAtUtc` + migration; `CitizenJobStatusNotifier` terminal
  (Tamamlandı/İptal) otomatik mesajını artık otomatik `Pending` kuyruğa atmıyor, deferral loglayıp
  dönüyor. Yeni `ReleaseTerminalMessagesAsync` Manager/CRM onayında eski davranışı (Pending +
  `EnqueueTerminalFollowUpsAsync`) tetikliyor, idempotent.
- Yeni `Application/Features/CitizenMessageApprovals/`: `GetCitizenMessageApprovalsQuery`
  (`to-send`/`sent`/`all`, Manager departman scope + CRM `CanManageCitizenRequest`),
  `EditCitizenMessageApprovalNoteCommand` (not zorunlu, `Job.CancelReason`/son tamamlanan
  `WorkTask.Notes`), `ReleaseCitizenMessageApprovalCommand` (not boşsa reddeder).
  Controller `api/v1/citizen-message-approvals`.
- FE: `pageKey citizenMessageApproval` (Manager+CRM+SystemAdmin, Operator/Staff/Reporter kapalı),
  `/citizen-message-approval` route + nav (Send ikonu), `CitizenMessageApprovalPage.tsx`
  (Mesajı Gönder/Gönderilen/Tümü chip'leri, JobsPage detay embed, not düzenleme modalı, release
  confirm), locale tr/en, `api/client.ts` + `types/platform.ts` eklemeleri.
- `docs/feature-invariants.md` §3 güncellendi (R421 terminal mesaj davranışı artık release'e bağlı).

## Round 553 — Mesaj Onayı UI polish + VT grid kapsam
- Nav iki satır; boş metin; chip etiketleri; Vatandaş Adı+Telefon No başlık; Son Tarih kaldırıldı.
- Birim dropdown `menuWidth={360}`; liste SourceRefId + VT numarası ile genişletildi (#2036).

## Round 552 — Filtreyi sil punto + Talep Etiketi Ara alt satır
- `6a69cfce` (#2029) — Filtreyi sil metni büyütüldü (`text-base`).
- `6a6a13bf` (#2043) — Talep Etiketi Ara... filtre satırının bir altına sağa hizalandı.

## Round 551 — Vatandaşa Gönderilecek Mesaj Onayı (#2039)
- Terminal WA/Çağrı otomatik mesajı Manager/CRM release sonrası Pending; yeni sayfa + chips.

## Round 549 — pie Ara... + Filtreyi sil buton + çözüm süresi sıralama
- `6a69e0aa` (#2037) — listelenen pie'larda sağ lejant Ara... (banner stili).
- `6a69cfce` (#2029 reopen) — Filtreyi sil: kırmızı bg + beyaz text buton.
- `6a69e3fa` (#2038) — Çözme Süresi pie: 0 olmayan en küçükten artan; 0'lar sonda.

## Round 548 — Personel/mahalle pie 0-fill
- `6a69df0f` (#2034) — Personelimin Görevleri: tüm birim personeli 0 olsa bile dilimde.
- `6a69e020` (#2035) — Mahalle pie'ları (Tamamlanan/Yapılmakta/İşleme): Tire kataloğu + 0-fill.

## Round 547 — Filtreyi sil sağa + yazdır sütun + boş adres tire
- Filtreyi sil son chip'in **sağına** taşındı (#r546 soldu).
- Drilldown yazdır `Tamamlanma Tarihi` → `col-completed` genişletildi.
- Boş Adres `-` üst etiket genişliğinde ortalı.

## Round 546 — 4 Doing (drilldown Son Tarih, VT pie, Yazdır/X, Filtreyi sil)
- Mahalle/etiket drilldown: Son Tarih kaldırıldı; Tamamlanma Tarihi (grid+yazdır).
- Vatandaş Talepleri pie: VT sayısı RequestType şartı olmadan; dilim → `/social?requestStatus`.
- Yazdır = Taleplerim ghost; X hover = bildirim kırmızısı.
- Pie navigasyonunda `fromPie=1` + kırmızı Filtreyi sil.

## Round 545 — 10 reopen (R544 follow-up)
- Talep Etiketi drilldown: Durum/Son Tarih = Taleplerim (`StatusPill`/`DueDatePill`); sütun `Birim`.
- Operator Taleplerim dilimi `Onaylanmış/Yapılmakta`; overflow tooltip hücre ortası (nudge yok).
- VT kutusu/kanal: unlinked SocialMessage → Phone (WhatsApp varsayımı yok); `citizen=1` + kanal alias.
- Dashboard scroll: `main#main-content` + tekrarlı restore; tarih chip saat boşluğu; boş adres sola.
- Yazdır: Talep Tarihi/Durum/Son Tarih ortalı; sütun sırası grid ile uyumlu.

## Round 543 — sticky başlık sızıntısı + dropdown punto + adres ortalama
- `0fb957da` (#1906) — scroll kabındaki `pt-3` sticky başlığı 12px aşağı itiyordu; satırlar o
  şeritten başlığın üstünde görünüyordu. Boşluk iç sarmalayıcıya alındı (ölçüm: 12.0px → 0.0px).
  `DashboardChartDrilldownModal` aynı kurguda 16px sızdırıyordu, birlikte düzeltildi.
- `0fb957da` (#1907) — dropdown öğeleri 0.82rem/600, grid hücreleri 0.9rem/normal: punto zaten
  küçüktü, KALINLIK büyük gösteriyordu. Önceki turlar yalnız puntoyu kıstığı için kart 3 kez
  döndü. Punto + ağırlık birlikte indirildi, kapsam `users-edit-dropdown-menu-scroll`.
- `0fb957da` (#1876) — boş adreste `#r496`'nın `-0.85rem` kaydırması kaldırıldı; üç etiket tek
  satırda kolon-ortalı (ölçüm: sol 79.4 / sağ 70.3px, kalan fark etiket genişliğinden).
- Kart ekleri Trello API ile `tasks/card-images/`'a indirildi — asıl tıkanma buydu.
- **Doing'de kalan 2:** #1805 (FTP bağlantı testi — backend özelliği), #1978 (ölçümde kod doğru).

## Round 542 — harita pin düşmesi + LDAP çift popup
- `29787056` (#1875 reopen) — geocode kademeli (açık adres → cadde → mahalle); kaba varyant
  `approximate` (kesik halka + InfoWindow uyarısı); çözülemeyenler harita altında sayıyla.
  İlçe/il seviyesine DÜŞÜLMEZ. Cache v3.
- `e80a53e6` (#1862) — LDAP birim senkronunda ara "çalışıyor" ConfirmDialog kaldırıldı
  (Evet butonlu ilerleme kutusu + sonuç kutusu = "2 popup" algısı). Tek tık → tek sonuç;
  bekleme inline, yalnız istek 250 ms'yi aşarsa (önceki round'un buton metni flicker'ı).
- **Kapanmayan:** #1978 ve #1906 — ölçümle kod doğru çıktı / tekrar üretilemedi, Trello
  ekran görüntüsü bekliyor. Doing'de bırakıldı.

## Round 544 — 17 Doing kartı
- Incoming pie `Yapılmakta Olan` → `status=in-progress` (3+16).
- Sidebar `/outgoing-requests?view=*` aktif boyama (#11).
- Yönetici kanal pie → Birime Gelen `channel=`; Vatandaş Talepleri kutusu → `citizen=1` (#12/#13).
- Dönem `from`/`to` yerel duvar-saati; API'ye ISO (#8). Dashboard scroll restore (#17).
- Drilldown: logo + alt satır slice + Yazdır (etiket/mahalle) + mahalle Durum/Son Tarih Taleplerim stili (#2/#4/#5/#6).
- Tarih-saat chip boşluk; birim `max-w-[11rem]`; boş adres ortala; Normal öncelik yeşil; Staff pie `Onaylanmış/Yapılmakta`; Birim İçi/Dışı etiketleri (#1/#7/#9/#10/#14/#15).

## Round 541 — Lumespec footer logo
- `AppFooter` markası yeni `/lumespec-logo.png` wordmark (Lume beyaz + spec mavi gradient);
  siyah zemin şeffaf. Login / AppShell / Wallboard ortak footer.

## Round 540 — Google Maps geçişi
- OSM/Leaflet/Nominatim kaldırıldı; Anasayfa Maps JS + detay Embed + `google.maps.Geocoder`.
- Env: `VITE_GOOGLE_MAPS_API_KEY` / `CCC_GOOGLE_MAPS_API_KEY` (GCP: Maps JS, Embed, Geocoding).
- Review düzeltmeleri: geocode REST web service yerine JS API Geocoder (referrer kısıtı
  web service'te çalışmıyor); negatif cache yalnız `ZERO_RESULTS`; pin ikonu renk başına
  memoize; geocode effect'i loader'a bağlandı.

## Round 539 — banner tarih chip saat geri
- `6a69105b` (#2010) — Başlangıç/Bitiş saat bileşeni geri; chip ~11.5rem.

## Round 538 — tarih aralığı disable + takvim X hover
- `6a690d02` (#2009) — Başlangıç/Bitiş: karşı uçtan önceki/sonraki günler disable.
- `6a690cb2` (#2008) — Takvim X: default çerçeve yok; hover kırmızı + yuvarlak.

## Round 537 — İlgili Görev Öncelik + takvim kapat X
- `6a68a200` — İlgili Görev Detayları: Görevi Yapan sonrası Öncelik (`getPriorityColorClass`).
- `6a690cb2` — DateTimePicker takvim sağ üst X (iptal popup ile aynı dismiss).

## Round 536 — overflow tooltip 500 ms hover gecikmesi
- `6a68a331` (#1992) — Ellipsis tooltip 500 ms hover sonrası açılır (1 sn → 500 ms).

## Round 535 — overflow tooltip 1 sn hover gecikmesi
- `6a68a331` (#1992) — Ellipsis tooltip 1 saniye hover sonrası açılır.

## Round 534 — overflow tooltip biraz büyüt + pill köşe
- `6a68f086` (#2004) — Tooltip font ~0.68rem; `border-radius: 999px` (daha yuvarlak).

## Round 533 — tarih chip saatsiz + tooltip açık/küçük
- `6a68fd98` (#2007) — Banner Başlangıç/Bitiş `dateOnly`: saat yok, yalnız `dd.mm.yyyy`.
- `6a68f086` (#2004) — Overflow tooltip arka plan açıklaştırıldı; font/padding küçültüldü.

## Round 532 — tarih chip ikon küçült + tam tarih
- `6a68fd98` (#2007) — Başlangıç/Bitiş: takvim ikonu küçültüldü; `.scope-chip-date` 9.5rem; `dd.mm.yyyy` tam görünür.

## Round 531 — tooltip border + personel font hizası
- `6a68f086` (#2004) — Overflow tooltip border `#059669` + bg koyulaştırıldı.
- `6a68fb99` (#2005) — Grid personel adı hepsi `text-sm` (FramedDepartmentStack + Gittiği Yer).
- `6a68fc0e` (#2006) — Görev Tipi altı Görevi Yapan `text-sm`.

## Round 530 — ellipsis tooltip arka plan/border koyulaştır
- `6a68f086` (#2004) — Overflow tooltip bg/border emerald tonları biraz koyu.

## Round 529 — ellipsis tooltip antrasit + tek satır
- `6a68f086` (#2004) — Overflow tooltip metin antrasit; `white-space: nowrap`.

## Round 528 — idle uyku logout + Öncelik kırmızı
- `6a68eda8` (#2003) — 1s idle: uyku sonrası duvar saati ile logout/uyarı.
- `6a68cd95` (#2002) — Personelimin Görevleri Talep Bilgileri Öncelik `getPriorityColorClass` (kırmızı).

## Round 527 — Create Rol/Ek Roller menü hizala
- `6a689e20` (#1988) — Create Rol+Ek Roller menü 220px; metin ~0.82rem (aynı ölçü).

## Round 526 — Users menü/buton + Öncelik rengi
- `6a68a4b5` (#1994) — Grid Ek Roller/Ek birimler Çıkış/Seç ~0.85rem.
- `6a68cd95` (#2002) — Detay Öncelik rengi grid ile aynı (`getPriorityColorClass`).
- `6a689e20` (#1988) — Create Ek Roller menü 240px; Çıkış/Seç ~0.92rem.

## Round 525 — Ek Roller menü/buton büyüt
- `6a689e20` (#1988) — Create form Ek Roller satır ~0.92rem; Çıkış/Seç ~0.85rem.

## Round 524 — ellipsis tooltip sağa kaydır
- `6a68c497` (#2001) — Grid/dropdown taşan metin tooltip’i ortalı konumdan ~16px sağa açılır.

## Round 523 — Rol menü büyüt + e-Devlet rol etiketi
- `6a68a4b5` (#1994) — Gridview Rol dropdown metin ~0.82rem.
- `6a689e20` (#1988) — Create form Ek Roller dropdown metin ~0.82rem.
- `6a68c3d8` (#2000) — Rol etiketi: `e-Devlet Günlük Faaliyet` (Planı kaldırıldı).

## Round 522 — dropdown tooltip fix + rol menü/width + Kurum Bilgisi gap
- `6a68ad44` (#1997) — Dropdown ellipsis tooltip: flex ölçüm + title yedek.
- `6a68a4b5` (#1994) — Gridview Rol dropdown metin ~0.68rem.
- `6a68ba30` (#1999) — Kurum Bilgisi başlık altı boşluk azaltıldı.
- `6a689e20` (#1988) — Create form Ek Roller menü genişliği 280px.

## Round 521 — Kurum Konumu mahalle kaldır + rol menü/buton + Talep Yeri orta
- `6a68a524` (#1995) — Ayarlar Kurum Konumu altındaki mahalle listesi önizlemesi kaldırıldı.
- `6a689e20` (#1988) — Ek Roller Çıkış/Seç biraz büyütüldü.
- `6a68a4b5` (#1994) — Gridview Rol dropdown metin ~0.62rem.
- `6a68af80` (#1998) — Birime Gelen yeşil çerçeve Talep Yeri sütunda ortalandı.

## Round 520 — Birime Gelen Talep Yeri yeşil çerçeve
- `6a68af80` (#1998) — Talep Yeri / Oluşturan: kendi birim hariç yeşil çerçeve (FramedDepartmentStack).

## Round 519 — Rol menü/buton + Kurum Bilgisi boşluk (reopen)
- `6a68a4b5` (#1994) — Gridview Rol dropdown metin gerçekten küçültüldü (admin-surface override fix).
- `6a689e20` (#1988) — Ek Roller Çıkış/Seç butonları küçültüldü (Tailwind + CSS).
- `6a68a524` (#1995) — Kurum Bilgisi üç boşluk sıkılaştırıldı.

## Round 518 — Users rol menü küçült + Ek Roller butonları
- `6a68a4b5` (#1994) — Gridview Rol dropdown metin ~0.58rem’e küçültüldü.
- `6a689e20` (#1988) — Yeni kullanıcı Ek Roller menüsünde Çıkış/Seç butonları küçültüldü.

## Round 517 — Dropdown ellipsis tooltip
- `6a68a9ba` (#1996) — Dropdown list satırlarında ellipsis taşan metin hover’da tam metin tooltip.

## Round 516 — Kurum Bilgisi spacing + rol menü + Gittiği Yer
- `6a68a524` (#1995) — Ayarlar Kurum Bilgisi üst boşluk azaltıldı; bölüm açıklama metni kaldırıldı.
- `6a68a4b5` (#1994) / `6a689e20` (#1988) — Users Rol dropdown metin büyütüldü; sıra korundu; Ek roller alfabetik.
- `6a68a17f` (#1990) — Gittiği Yer yeşil çerçeve biraz büyütüldü (#r515 sonrası).

## Round 515 — Gittiği Yer yeşil çerçeve küçült
- `6a68a17f` — Gridview Gittiği Yer yeşil çerçeve/pill boyutu biraz küçültüldü.

## Round 514 — Kurum harita düzeltmesi + rol sırası + Users/Birimler arama
- `6a6899e7` reopen — Ayarlar’daki Kurum Konumu haritası kaldırıldı; Anasayfa haritası ilçeye bağlı kalır.
- `6a689e20` — Users Rol dropdown metin küçültüldü; sıra Standart→Sorumlu→Müdür→…
- `6a689f9a` — Vatandaş dizin tarzı arama Users + Birimler grid üstüne eklendi.

## Round 513 — Yönetici Ata ↔ Kullanıcı Rol senkronu
- `6a689c71` — Birimler Sorumlu/Müdür ataması Users rolünü günceller; Users Müdür/Sorumlu seçimi Birimler koltuklarını günceller.

## Round 512 — Kurum Konumu ilçe → mahalle + harita
- `6a6899e7` — Ayarlar İlçe seçimi mahalle listesi + harita önizlemesini günceller; kayıt sonrası talep mahalleleri ve vatandaş haritası aynı ilçeyi kullanır.

## Round 511 — Açıklama editöründen italik kaldır
- `6a689722` — Talep oluştur (ve tüm RichText açıklama) toolbar'ından İtalik (T) kaldırıldı; yapıştırma/Ctrl+I de düşürülür.

## Round 510 — Sohbet header Birim-Ünvan satır sonuna
- `6a675c8e` reopen — Üst satır: Geri + panel başlığı + X; alt satırda `Birim - Ünvan` tam panel genişliği (sağ etiket sıkıştırmıyor, truncate yok).

## Round 509 — Sohbet header ünvan tam görünür + loop restart
- `6a675c8e` reopen — Header `Birim - Ünvan` truncate kaldırıldı (tam görünür).
- Cursor 10dk wake loop yeniden başlatıldı (önceki süreç 26 Temmuz’da ölmüştü).

## Round 508 — Sohbet header Birim - Ünvan
- `6a675c8e` reopen — Konuşma açılınca header’da `Birim - Ünvan` (ünvan mono); liste alt satır kalır.

## Round 507 — Ünvan mono + yönetici pie sırası
- `6a675c8e` reopen — Kurum içi ünvan: Talep No font (`font-mono text-xs text-slate-500`).
- `6a686599` — Yönetici pie: Birimdeki Görevler → Personelimin Görevleri → Çözme Süresi.

## Round 506 — Ünvan birimin altında
- `6a675c8e` reopen — Kurum içi liste/sohbet: ünvan birimin altında ayrı satır (yan yana değil).

## Round 505 — Kurum içi konuşmada birim + ünvan
- `6a675c8e` — Yazışmalı konuşma listesi/sohbet header: `Birim - Ünvan` (API `otherUserTitle`).

## Round 504 — Dahili No Yok + Kurum İçi arama
- `6a670e89` reopen — metin `Dahili No Yok`; Kurum İçi Mesajlar personel aramasında da `Ad - Dahili` / `Ad - Dahili No Yok`.

## Round 503 — Personel aramada dahili yoksa metin
- `6a670e89` — ExtensionSearchBar: dahili boşsa `Ad - Dahili No yok`. Pushed.

## Round 502 — Rutin Açık Adres = Cadde font
- `6a66651e` — Açık Adres 1.05rem → 0.98rem (Cadde / Sokak ile aynı). Pushed `ba09b500`. Done.

## Round 501 — Adres değer küçült + rutin Açık Adres büyüt
- Detay popup Adres değerleri ~0.8rem
- Rutin Görev Oluştur Açık Adres textarea/placeholder ~1.05rem (R502 ile Cadde’ye eşitlendi)

## Round 500 — Cadde/Açık Adres değer sola yaslı
- Dolu adreste Cadde/Açık Adres değer text-align left (ortalanmasın; wrap da sol)

## Round 499 — Rutin detay adres title-case
- Görev detay Düzenle: Cadde/Açık Adres onBlur + kayıt `normalizeTitleCaseField`
- Taleplerim kayıt yolu da aynı normalize

## Round 498 — Cadde sola + VT Öncelik geri al
- Rutin dolu adres: Cadde/Sokak `translateX(-0.7rem)`
- VT edit Öncelik sola/küçült CSS + w-24 geri alındı (w-28)

## Round 497 — VT Öncelik + adres gap + rutin Mahalle kaymasın
- Mobil VT edit: Öncelik translateX(-0.55rem) + dropdown w-24 / 5.75rem
- Atanmış stacked adres: veri varken gap 1.35rem
- Rutin dolu adres: satır sola kaydırma yok (Mahalle padding'de kalsın)

## Round 496 — Rutin adres sola + VT Öncelik + atanmış adres stacked
- Adres 3 kolon satırı `margin-inline-start: -0.85rem` (rutin görev detay)
- VT edit mobil: info heading padding + Öncelik margin (border taşımasın)
- Atanmış görev İlgili Talep Adres Bilgileri `variant="stacked"` (alt alta)

## Round 495 — Öncelik border inset + adres R489 geri
- VT edit mobil: R494 transform geri; Öncelik `margin-inline-end` ile border içi
- Adres: Mahalle sol; Cadde/Açık Adres kolon ortası; boşta üç etiket ortalı (R489 tüm-ortası yok)

## Round 494 — VT edit Öncelik biraz sola (mobil)
- Düzenle modunda Öncelik başlığı `translateX(-0.65rem)` — tam sola değil

## Round 493 — Öncelik revert + paging DOM hide + rutin adres = Taleplerim
- Mobil VT Öncelik sola çekme geri alındı
- Paging: mobil sayfa-boyutu seçici DOM'dan çıkarılır (!important CSS yedek)
- Rutin görev detay Adres Bilgileri `variant="my-request"` (3 kolon ortalı)

## Round 492 — Bildirim VT kanal ikonu yukarı hiza
- titleTag: ChannelIcon + metin inline-flex items-center (align-text-bottom kaldırıldı)

## Round 491 — Bildirim VT etiketi küçült + ek toplam 5 MB
- Bildirimlerde "(Vatandaş Talebi)" text/ikon küçültüldü
- Tüm yükleme yüzeylerinde dosya toplamı ≤ 5 MB (FE + BE)

## Round 490 — Adres sola + koyu mavi ek + mobil paging/grid/VT edit + idle 60sn
- Adres 3 kolon satırı biraz sola; ek ad/ikon blue-700
- Mobil: Sayfa Başına gizle (sabit 10); Talep No/öncelik küçült
- VT edit: Talep Etiketi/Öncelik sola hiza
- Idle uyarı geri sayım 300→60 sn

## Round 489 — Ek adı büyüt + adres başlıkları ortalı
- Attachment/görev ek adları 10/11px → 11/12px
- Adres Bilgileri 3 etiket kolon ortası (Mahalle dahil)

## Round 488 — Koyu turkuaz ek adı + Cadde/Sokak (Bulvar kaldır)
- Ek dosya adları teal-700 (#0f766e)
- Tüm Cadde/Sokak/Bulvar → Cadde/Sokak (FE i18n + BE mesajları)

## Round 487 — Ek adları turkuaz + WA daha koyu
- Attachment/görev ek adları teal-500; WA etiketi #169A45 + brightness 0.78

## Round 486 — WA kanal koyu yeşil + ek dosya adı sky-400
- getChannelLabelColor WhatsApp #1EBE57 + icon filter
- Talep/Görev ek dosya adları Yazışmaya Git sky-400; görev ekleri biraz küçük

## Round 485 — Dizin popup isim · telefon yan yana
- CitizenDirectory ticket header: isim • telefon aynı satır

## Round 484 — Detay popup logo animasyonsuz
- `.detail-modal-header-brand` transform transition kaldırıldı

## Round 483 — Mobil detay popup’lar
- Dizin: başlık altında isim/telefon + logo
- my-request shell daha geniş (~100vw-0.5rem)
- Adres Bilgileri mobilde alt alta

## Round 482 — Mobil: dizin yatay scroll + WA FAB boyutu
- CitizenDirectory: table-scroll-shell → table-wrap (overflow-x)
- WhatsApp FAB: size-12 sm:size-14 (InternalMessages ile eşit)

## Round 481 — Talep Yapılan Birim " / -" kaldır
- formatJobDestinationsWithAssignees: atanan yoksa yalnız birim (onay bekleyen)

## Round 480 — Grid — gri; Rutin dosya boş metin boyutu
- EmptyCell slate-400; Jobs/Tasks/Incoming bare — → EmptyCell
- RoutineTask pendingEmpty text-sm (CreateRequest ile aynı)

## Round 479 — Grid tooltip küçült / alta / anında
- Tooltip kompakt + aşağı açılır; show delay yok; hücre değişiminde anında güncelle

## Round 478 — Birim menü + modern grid tooltip
- WA Birim menü 168→184 (çok az arttır)
- Grid overflow: native title → emerald portal tooltip

## Round 477 — Grid ellipsis hover (global)
- useDataTableOverflowTooltips: tüm .data-table taşan hücrelerde title

## Round 476 — WA Birim menü yeniden daralt (reopen)
- Konuşmalar Birim menü 210→168 (create-modal ile eşit)

## Round 475 — Sidebar destek e-postası
- Sol menü: destek@lumespec.com.tr

## Round 474 — Grid truncate hover tooltip
- TruncatedText: Tasks/Jobs/Incoming Başlık (+ Görevi Yapan); taşınca title

## Round 473 — WA sayımlar iptalsiz; Birim menü daralt; 10dk auto-loop
- Tümü + Talep Sayısı = intake+inProgress+completed (iptal yok)
- WA Birim menü ~210px
- launchd + Cursor loop 10dk kuruldu

## Round 472 — Görevi Yapan biraz küçült; WA Birim genişlet
- Görev grid Görevi Yapan ~13px
- WA Konuşmalar Birim ~10rem / menü 240px

## Round 471 — yazdır vatandaş adı; Birim daralt; Görevi Yapan sm; şablon sağa
- Vatandaş yazdır: Talep No sonrası Ad/Telefon
- Create-modal Birim menü ~168px
- Görev grid Görevi Yapan text-sm (oluşturan ile aynı)
- WA Şablon menü menuAlign=start (sağa)

## Round 470 — WA Birim eşitle + placeholder + 24s metin
- Konuşmalar Birim = create-modal (8.75rem / 200px)
- Placeholder: Birim seçiniz... (her iki yer)
- 24s delivery error: Meta onaylı şablon metni

## Round 469 — WA Konuşmaları Birim menü biraz geniş
- Trigger ~9.5rem; açık menü ~240px

## Round 468 — WA Konuşmaları Birim/Kurum İçi üst satır sağa
- Footer: Birim + Kurum İçi şablon satırında `ml-auto`; menü 200px + clearable X

## Round 467 — paging fix, VT detail, print notes, dizin sort, Birim narrow
- VT grid: sayfa tıklanınca filtre clear page'i 1'e çekmez
- JobDetail + yazdır: CitizenRequestNumber / VT-…
- Yazdır: İptal/Tamamlama Notu ayrı satır; Son Tarih Belirsiz→Onay Bekleyen
- Dizin ticket: en yüksek VT üstte
- WA Birim açık menü ~200px

## Round 466 — Vatandaş Talep Bilgisi popup: Proje mi yok
- MyRequestDetailMainCard: vatandaşta Proje mi satırı gizlenir (dizin nested Detaylar)

## Round 465 — VT yazdır + Proje mi yok; Başlık %30; Birim clear X
- Vatandaş Detaylar Yazdır: Talep No VT-…; Proje mi satırı yok
- Dizin yazdır Başlık ~30%
- WA Birim: ~8.75rem + panel 240px + chevron sonrası kırmızı X

## Round 464 — WA modal 50/50; dizin yazdır Başlık daralt+ortala, Durum genişlet
- WA Talep Oluştur: konuşma alanı popup’ın yarısı (`grid-cols-2`)
- Dizin yazdır: Başlık ~34% ortalı; Durum ~15%

## Round 463 — WA tek satır footer, etiket X after chevron + selected text, adres * sırası, Başlık %42, etiket reset
- WA: Şablon/Ekle/Birim/Kurum İçi tek satır
- Etiket: seçili metin butonda; X chevron sonrası; navigate/popup X → Etiketler
- Açık Adres: `(max 100 karakter) *` (yıldız sonda)
- Dizin yazdır Başlık ~42%

## Round 462 — WA Birim up/narrow, açık adres hint, dizin print, etiket X inside, görev açıklama
- WA: Birim+Kurum İçi şablonun üst satırında sağa; Birim ~7.25rem
- Açık Adres: kırmızı `*` + `(max 100 karakter)`
- Dizin liste yazdır başlık: Vatandaş Bilgi Listesi; Başlık kolonu geniş
- Dizin nested Detaylar Yazdır = printJobDetail
- Etiket X buton içinde sağa; create modal buton hep Etiketler
- Görev Detayları açıklama ~13px (Taleplerim ile aynı)

## Round 461 — Etiket picker X clear + sayfa değişince filtre reset
- RequestTagPicker: seçiliyken kırmızı X → default `Etiketler` (grid/modal/create/edit)
- Vatandaş Talepleri: sayfa/page-size değişince kolon filtreleri temizlenir

## Round 460 — print/about:blank, users font, description, WA etiket/footer, dizin title, açık adres zorunlu, print Başlık
- Yazdır: `window.open(origin)` — about:blank / sol üst info yok
- Kullanıcılar Birim/Rol dropdown satır ~0.52rem
- Detay Talep açıklaması ~13px
- WA Etiket ekle biraz büyütüldü (h-8/text-xs)
- Dizin Detaylar popup başlığı: Vatandaş Bilgi Listesi
- WA chat: Birim seçin + Kurum İçi İlet şablon satırında sağa yaslı
- Mahalle sonrası Açık Adres zorunlu + `* max 100 karakter` (talep oluştur + ilgili formlar)
- Dizin yazdır Başlık kolonu rem/auto (%% karışımı kaldırıldı)

## Round 445 — #1894/#1893/#1892/#1891/#1876/#1895/#1889/#1896/#1862/#1854/#1897
- Grid `—` transparan (`EmptyCell`)
- Sayfa Yetkileri: Kaydet sağ+geniş, Varsayılanlara Dön sol; sonuç popup; Vatandaş Bilgi Listesi satırı
- Gittiği Yer / Talep Yeri kişi metni büyütüldü; Cadde değeri ortalı
- Dizin ticket: StatusPill+öncelik; Birim↔Durum swap; print Talep Detayları
- Operator/CRM detayda Talep Etiketi; Anlık LDAP ConfirmDialog + flicker yok
- Müdür sütunu Manager-rol fallback; Rol dropdown Sorumlu→Manager

## Round 444 — #1885/#1876/#1889/#1890/#1862/#1878
- Birime Gelen onaysız VT logo ekstra sola (~128px); diğerlerinde yok
- Cadde/Açık Adres etiket alt çizgisi değer genişliğine
- Dizin popup: Yazdır; alt başlık aşağı; thead biraz yüksek
- LDAP Anlık: toast only (popup yok); Tüm Ekle liste flicker yok
- VT etiket menü satırları sola yaslı (ortalanmamalı)

## Round 443 — #1889/#1876 reopen
- Dizin talep popup: Taleplerim grid tipografisi; alt başlık text-xs
- Adres: Cadde etiketi biraz sola

## Round 442 — #1888
- data-table / Taleplerim th arka planı tekrar transparent (sürekli thead gradient)

## Round 441 — #1878 reopen
- VT Talep Etiketi: açık menü satır/arama ortalı; kapalı buton `text-xs`/`h-8`

## Round 440 — #1889
- Anasayfa - Birimler: banner üstü Geri butonu kaldırıldı

## Round 439 — #1862/#1885 reopen
- LDAP Anlık Senkronize none metni: `hepsi sistemde ekli durumdadır`
- Birime Gelen onaysız VT: logo ekstra sola (`preferLeftForBusyActions`)

## Round 438 — #1878/#188x/#1876 reopen
- VT grid: Ad+Telefon tarih öncesi; etiket dropdown ortalı
- Dizin: Vatandaş Adı; kanal Numara sonrası ortalı; ticket popup logo+kırmızı X+paging+sticky
- Adres: Cadde/Açık Adres kolon içinde ortalı

## Round 437 — #1880/#1878/#1882/#1876 reopen
- Dizin: ticket+nested detay başlığı `Vatandaş Talep Bilgisi`; liste popup Taleplerim boyutu
- VT grid: Etiketler butonu seçili metni gösterir; kategori durumdan bağımsız güncellenir
- Adres: Cadde sola / Açık Adres sağa; kısa viewport 3 kolon kalır

## Round 436 — #1884/#1885
- Vatandaş Bilgi Listesi Yazışmaya Git → `WhatsAppConversationModal` (yönetici/personel penceresi)
- Detay header logo: başlık–aksiyon boşluğunun ortasına; onaysız talepte Yazışmaya Git ile çakışmaz

## Round 435 — 16 kart (#1862/#1869/#1870–#1883)
- LDAP none mesajı; şablon text; Anasayfa banner; Mobil Uygulama kanal+badge+ayarlar
- Harita: konuşma OpenAddress + overdue pin; Açık Adres grid; etiket dropdown; dizin popup

## Round 434 — #1869/#1862
- Rutin Görev: Şablon mesajlar menü sağa (`menuAlign=start`)
- LDAP Anlık Senkronize: onay atlanır, doğrudan çalışır (Users gibi)

## Round 433 — #1862/#1865
- LDAP sync: yalnız yeni birimler listelenir; yoksa `addAllLdapNone` mesajı
- WA Etiketler menü: daha geniş + text-xs + emerald hover

## Round 432 — #1862/#1865
- LDAP birim sync/ekle: ConfirmDialog içinde Users tarzı kaydırılabilir birim listesi
- WA Talep Etiketi: Etiketler/Etiket ekle kompakt; menü her zaman aşağı açılır

## Round 431 — #1861
- Talep Tamamlanma Notu butonu: metin önünde Info ikonu (CheckCheck yerine)

## Round 430 — #1867
- Tire haritası pinsiz default: `setView(center, 14)` (ekteki ölçek; fitBounds fazla açıyordu)

## Round 428 — #1867/#1868/#1861 + #1862
- Tire haritası varsayılan daha yakın zoom; Çağrı satırında Yazışmaya Git pasif; terminal not ikonları
- #1862 LDAP sonuç aynı ConfirmDialog içinde (ikinci popup yok)

## Round 427 — #1861–#1865 + #1867
- #1862 LDAP sonuç ConfirmDialog; #1861 Talep İptal/Tamamlanma Notu + turkuaz
- #1865 Talep Etiketi → Talep Oluştur popup (Açıklama üstü), profil paneli temiz
- #1864 WA listesi yalnız WhatsApp kanalı; #1863 dizin Numara fontu diğer kolonlarla aynı
- #1867 Tire haritası scroll-zoom yalnız tıklama sonrası

## Round 426 — #1861
- İletilmiş İptal/Tamamlanma WA mesajında bilgi amaçlı İptal Notu / Tamamlanma Notu butonu + popup

## Round 425 — #1856/#1848/#1857/#1858/#1843/#1859 + #1860
- Birimler alfabetik; harita başlık/zoom/Toki-İbni Melek; LDAP sync/ekle ConfirmDialog
- Çağrı VT → CitizenConversation + backfill; numara 90'siz text-base; Anasayfa nav metinleri
- #1860 Talep Etiketi pie drilldown (mahalle popup kalıbı)

## Round 424 — #1829–#1855 (15 kart)
- #1839 şablon dropdown text-sm; #1847 şablon adı title-case; #1829 iptal notu WA chat'te yok
- #1846 bildirim VT kanal ikonu; #1848 harita alt+zoom+yeşil/mavi; #1850 nav double-active
- #1851 Vatandaş Talepleri Tümü varsayılan; #1831 Talep Önceliği; #1845/#1849 VT pie ayrımı
- #1852 Operator pie drilldown; #1838 LDAP PDO only; #1843 vatandaş listesi kanal sütunu
- #1853/#1855 LDAP birim sil + kırmızı hint

## Round 423 — #1834 Vatandaş panosu Tire haritası
- Kontrol Paneli Vatandaş: açık adresli İşleme Alındı / Yapılmakta talepleri Leaflet haritasında pin; tag → başlık → salt-okunur detay modal.
- `GET /reports/dashboard-citizen-map-pins` + Nominatim geocode (cache).

## Round 418 — #1803–#1818 (15 kart)
- #1803 ek listesi dropzone yüksekliği; #1804 SLA hariç birimler prune; #1805 file-storage bağlantı testi UI+API
- #1806 rutin düzenleme log parse; #1807 Log ID; #1808 pie float; #1809 yeşil —; #1811 log banner search/tarih
- #1812 kurum içi 3 karakter + dahili; #1813/#1815 LDAP sync diff + mükerrer mesaj; #1814 ek roller hint
- #1816 yazdır onay Onay Bekleyen; #1817 yazdır ek uzantı/size; #1818 öncelik renk

## Round 417 — #1795/#1802/#1800/#1801
- #1795: Görev Süreç İptal Tarihi — `TaskDetailResponse.UpdatedAtUtc` + TaskCancelled audit.
- #1802: LDAP sil hint `sourceLdapHint` hemen ardından.
- #1800: Talep oluştur pending ek uzantısı küçük harf.
- #1801: Yönetici notu bildiriminde Talep No (+ ActorDisplayName).

## Round 416 — #1799 proje onay
- Birimden Giden + proje: Onayla modalında proje teyidi.

## Round 415 — Sistemde ara TR / iptal tarihi / Sayfa Yetkileri / Meta mavi / swatch
- Sistemde ara Türkçe katlama (#1794-ish).
- Görev Süreç İptal Tarihi statusChangeHistory / updatedAtUtc.
- Rol Yetkileri → Sayfa Yetkileri.
- Meta'dan Senkronize Et mavi.
- Görünüm renk kutucukları küçültüldü.

## Round 414 — #1787/#1791/#1792/#1793/#1788/#1789/#1790
- #1787: Anlık LDAP sync birim (`DepartmentId`) günceller.
- #1791: Personel Dahili No ara Türkçe karakter / i-ı katlamalı.
- #1792: Dashboard Vatandaş Talepleri Manager’da birim-scoped.
- #1793: Ek yükleme ipucu `maks.` → `max`.
- #1788: Ek dosya adı biraz küçültüldü; uzantı aynı stil; Sil biraz büyütüldü.
- #1789: LDAP description’da "Müdür" → rol Manager (sync + toplu ekle).
- #1790: Tüm LDAP Kullanıcılarını Sil (talep/görev oluşturmamışlar).

## Round 413 — #1786/#1787/#1788
- #1786: Personel Dahili No sonuç paneli sağa açılır (`left-0`).
- #1787: Anlık LDAP sync bağlı kullanıcıların ad/ünvan/dahili/e-posta/username günceller.
- #1788: Talep oluştur ek dosya adı büyük, uzantı küçük.

## Round 412 — #1785
- #1785: LDAP toplu/tek eklemede aynı e-posta hata değil; alreadyLinked yalnız DN/sAMAccountName.

## Round 411 — #1784
- #1784: Tüm LDAP Kullanıcılarını Ekle validation hatası — DN base lookup, username fallback, opaque ValidationException detail, bulk continue-on-error.

## Round 410 — #1783
- #1783: Sistemde ara grup başlığı menü adıyla aynı (standart kullanıcıda `Taleplerim`/`Görevlerim`; `nav.jobs`≠Birime Gelen).

## Round 409 — #1776/#1781/#1782
- #1776: Personel Dahili No ara textbox yalnız harf+boşluk.
- #1781: X temizleyince Personel paneli kapanır (stale focus/debounce).
- #1782: Sistemde ara yalnız sol menü yetkili sayfa scope’ları (`mine`/`my-department`/`outgoing-department`/`mine`/`department`).

## Round 408 — #1778/#1779/#1780/#1766
- #1778: Personel başlığı büyük+yeşil; birim/ünvan metni büyütüldü.
- #1779: Personel Dahili No ara tüm kullanıcılara açık (`GET /users/search`).
- #1780: Arama yalnız DisplayName.
- #1766: Sistemde ara talep/görev tıklanınca `jobId`/`taskId` ile detay popup.

## Round 407 — #1776/#1777
- #1776: Personel Dahili No ara isim/ünvan ile de eşleşir.
- #1777: Placeholder `Personel Dahili No ara...`.

## Round 406 — #1766/#1775
- #1766: Sistemde ara yalnız yetkili sayfa kategorilerini arar/çeker.
- #1775: Kullanıcı Adı placeholder `ornekkullanici`.

## Round 405 — #1774/#1770/#1773
- #1774: Sistemde ara en az 3 karakter (Türkçe locale).
- #1770: Header’da Sistemde ara soluna “Dahili No ara…”; sonuç `Ad - Dahili` / `Birim - Ünvan`.
- #1773: LDAP Ünvan=`description`, Dahili No=`telephoneNumber` (map doğrulandı).

## Round 404 — #1769/#1772
- #1769: Oturum idle uyarısı tetikleyicisi 1 dk → 1 saat (geri sayım 300 sn aynı).
- #1772: Yeni kullanıcı Parola / Parola Onayla’da login ile aynı göz ikonu.

## Round 403 — #1771
- #1771: Yeni kullanıcı formunda Ad Soyad sonrası Dahili No + Ünvan; üst satır 5 kolon (Kullanıcı Adı / Ad Soyad / Dahili No / Ünvan / E-posta); create API title/phone.

## Round 402 — #1767/#1754/#1768/#1762/#1769
- #1767: Eklenecek kullanıcılar satırında "birim:" etiketi kaldırıldı (`Ad — Birim`).
- #1754: Senkron popup yalnız sistemde olmayanlar; yoksa "Yeni kullanıcı bulunamadı"; 3 karakter arama; need-query metni yok.
- #1768: Anlık senkron birimi LDAP'ta olmayanlar dropdown'unu günceller.
- #1762: Parola Onayla + uyuşmazlık uyarısı/engeli.
- #1769: 1 dk idle → 300 sn oturum uyarısı; uzatılmazsa logout.

## Round 401 — #1762/#1765/#1754/#1764/#1763
- #1762: Birime atanmamış kullanıcılar dropdown’u geri alındı.
- #1763: Birim yalnız PDO/department; OU fallback kaldırıldı — PDO dolu kullanıcılar eksik listesinde değil.
- #1764: Eksik listede "OU:" etiketi + organizationalUnit.
- #1765: Eksikler OU’ya, eklenecekler birime göre alfabetik.
- #1754: Anlık senkron ConfirmDialog + çekilen kullanıcı listesi.

## Round 400 — #1754/#1756/#1761/#1762
- #1754: Anlık LDAP senkron otomatik eklemez; mesaj "LDAP Kullanıcı Senkronize Edildi".
- #1756: İptal Et yalnız LDAP kullanıcı seçiliyken görünür.
- #1761: Toplu ekle popup’ta eklenecek (birimi olan) kullanıcılar da listelenir.
- #1762: Yeni Kullanıcı öncesi birime atanmamış sistem kullanıcıları dropdown’u.

## Round 399 — #1755/#1754/#1757/#1756/#1753/#1758/#1752/#1750/#1759/#1760
- #1755: LDAP formundan Dizin Hesabı alanı kaldırıldı.
- #1754/#1757: LDAP çekim/liste yalnız aktif (enabled) kullanıcılar.
- #1756: Oluştur altında İptal Et → form reset (LDAP ilk açılış gibi).
- #1753: Talep/görev oluşturmuş kullanıcı silinemez.
- #1758: sAMAccountName ile yeniden ekleme engeli; Yeni çekilen kullanıcılar (N) listesi.
- #1752: Birimi LDAP'ta olmayan kullanıcılar dropdown (buton sağı).
- #1750: Eksik birimliler atlanır; diğerleri Ekle ile eklenir.
- #1759/#1760: Popup metinleri + Çıkış kırmızı.

## Round 398 — #1751
- #1751: Detay popup logosu, sağ butonlar alanına girerse yalnızca o durumda sola kayar.

## Round 397 — #1750
- #1750: LDAP toplu ekle uyarısında birimi eksik kullanıcılar popup’ta listelenir.

## Round 396 — #1747/#1336/#1748
- #1747: Detay popup sağ üst buton yüksekliği ~2.05rem (küçük mobil hariç).
- #1336: Birimler “Tüm LDAP Birimlerini Ekle” + ConfirmDialog Ekle.
- #1748: Kullanıcılar “Tüm LDAP Kullanıcılarını Ekle”; eksik birimde hiçbirini ekleme + uyarı; `GET /users/directory-users`.

## Round 395 — #1746
- #1746: Görev Atama Geçmişi ayrı kutucuk kaldırıldı; Görev Bilgileri’nde Görevi Yapan altında Durum Değişikliği tarzı geçiş özeti.

## Round 394 — #1745
- #1745: LDAP “Kayıtlı bind şifresini temizle” Bind Şifresi textbox ile aynı satırda hizalandı.

## Round 393 — #1744
- #1744: Ayarlar banner altı tab butonları biraz küçültüldü (~2.35rem / 0.84rem).

## Round 392 — #1739
- #1739: Rol daraltıldı; Rol+Ek roller menü metni küçültüldü; Oluştur geniş + alçak.

## Round 391 — #1691
- #1691: Başlık textarea 12.5 → 14.5rem (`min(...,100%)` ile numaraya binmez).

## Round 390 — #1691/#1739
- #1691: Başlık textarea `min(12.5rem,100%)` — talep numarasına binmez; meta `shrink-0`.
- #1739: Ek roller dar+küçük metin; Oluştur daha geniş.

## Round 389 — #1739/#1743/#1742/#1691
- #1739: Ek birimler/Rol/Ek roller kolonları daraltıldı; Oluştur butonu büyütüldü.
- #1743: Mobilde Talep Bilgileri etiket üstte / değer altta; StackedFieldValue sola.
- #1742: Masaüstü detay popup başlığı büyütüldü + ALL CAPS; mobil #1728 korunur.
- #1691: Düzenle başlık textarea 13.5rem → 16.5rem.

## Round 387 — #1739 reopen
- #1739: Yeni kullanıcı formunda Birim+Ek birimler sol; Rol/Ek roller/Aktif/Oluştur sağ.

## Round 386 — #1741
- #1741: Birimler grid’inden Tür sütunu kaldırıldı (form + tür dağılımı kaldı).

## Round 385 — #1740
- #1740: Yeni kullanıcı E-posta placeholder `ornek@belediye.bel.tr`.

## Round 384 — #1733/#1735/#1737/#1738/#1739/#1729/#1736
- #1733: Ayarlar tab buton metinleri büyütüldü.
- #1735/#1737: LDAP başlık solda, Anlık senkron sağda (Kullanıcılar/Birimler).
- #1738: Oluşturma Modu segmented + LDAP section title büyütüldü.
- #1739: Ek birim seçiniz... + multi-select arama; Rol/Aktif/Oluştur sağ kolon.
- #1729: Birimi Düzenle dropdown label sarımı kaldırıldı (dış tık kapanır).
- #1736: Otomatik yönlendirme textarea metin boyutu admin-surface ile büyütüldü.

## Round 383 — #1730/#1733 reopen + #1734/#1735
- #1730: LDAP birim listesi `directory-departments` (OU + department attr); senkron oluşturmaz; Emlak/İstimlak kaçırma fix.
- #1733: admin-surface helper/label/textbox/dropdown metinleri daha da büyütüldü.
- #1734: LDAP e-posta yalnız `mail` attribute; boşsa form boş.
- #1735: Kullanıcılar LDAP etiketleri “Kullanıcı Çek / Kullanıcı Senkronize Et”.

## Round 382 — #1723/#1729/#1730/#1720/#1733/#1718/#1726/#1732/#1731
- #1723: Nav/UI Departmanlar → Birimler.
- #1729/#1730: LDAP senkron otomatik oluşturmaz; Oluştur ile eklenir; kullanıcı seçiminde createDepartment yok.
- #1720: Düzenle Tür default Birim (Administration korunur).
- #1733: admin-surface-page helper-copy + dropdown metin büyütme.
- #1718: Aktif, Rol kolonunun altında.
- #1726: Rol matrisi Sayfa th ortalı.
- #1732: Birimler grid Düzenle/Sil etiketli + ortalı.
- #1731: +Yeni Kullanıcı açıkken grid görünür.

## Round 381 — #1721/#1724/#1725/#1717/#1730
- #1721: Banner İptal kırmızı; formdaki yanlış İptal kaldırıldı.
- #1725: Kullanıcılar İşlemler’de Düzenle/Sil metinleri.
- #1724: users/departments tablo kolon genişlikleri ölçeklendi.
- #1717/#1730: LDAP başlık solunda “Anlık LDAP Birim Senkronize Et” linki.

## Round 378 — #1713/#1715/#1717–#1728
- #1721/#1725/#1722/#1718: İptal kırmızı; İşlemler; Rol pill ortalı; Rol/Ek roller hizası.
- #1724: Departmanlar/Kullanıcılar FilterableTh+sort+paging.
- #1726/#1727: Rol matrisi header+paging 25; yönlendirme kuralları/testi kaldırıldı.
- #1717/#1719/#1720: LDAP tüm birimleri çek + SourceType; LDAP read-only; Tür Birim/Yönetim; Yönetici etiketi.
- #1713: Log Detay FormatNote sadeleştirme.
- #1715: Kurum sağ kolon alt border hizası.
- #1728: Mobil detay title case + wrap + X sağ üst.

## Round — #1713/#1714/#1715 reopen
- #1713: Log’dan Varlık sütunu kaldırıldı; Talep/Görev İşlem etiketleri ActionTitle diline çekildi.
- #1715: Kurum Konumu, Hafta Sonu SLA’nın üst satırına (sağ kolon).
- #1714: LDAP listesinde yalnız birim; oluşturmada Tür/Müdür/Sorumlular yok.

## Round — #1715 / #1716
- #1715: Ayarlar Kurum: Hafta Sonu SLA, Varsayılan SLA’nın sağına (2 kolon).
- #1716: Vatandaş Talebi Oluştur WA gelen balonda isim veya telefon üst satırda.

## Round — #1713 / #1714
- #1713: Log grid FilterableTh + kolon filtre/sort + TablePagination.
- #1714: Yeni Departman formu Manual|LDAP; LDAP’dan birim adı çekme.

## Round — #1706/#1709/#1711/#1712
- #1706: Kullanıcı düzenleme dept/rol dropdown’da arama + küçük menü metni.
- #1712: Log sekmeleri tab-bar (scope-chip bozulması giderildi).
- #1711: Vatandaş Talebi Oluştur WA balonları kompakt.
- #1709: Departmanlar/Kullanıcılar/Ayarlar native select → SingleSelectDropdown.

## Round — #1710
- #1710: Log = Sistem/Talep/Görev sekmeleri; User/TenantSettings audit yazılır; kicker=sekme.

## Round — #1706 reopen
- #1706 reopen: Kullanıcı düzenleme dept/rol dropdown hücreleri daraltıldı (11rem/9rem).

## Round — #1707 / #1708
- #1707: Ayarlar’dan Vatandaş Akışı tab’ı kaldırıldı.
- #1708: Ayarlar banner page-kicker = seçili tab metni.

## Round — #1705 / #1706
- #1705: Yerel kullanıcı düzenlemede Ad Soyad/Ünvan/e-posta editable; birim+rol SingleSelect.
- #1706: MultiSelectDropdown portal+fixed — tablo hücresinde iç içe/binme yok.

## Round — #1704
- #1704: Dashboard pie lejant scroll yalnız 6+ satırda (`> 6`).

## Round — #1703
- #1703: Birime Gelen Onaylanmış gridinden Onayla kaldırıldı.

## Round — #1702
- #1702: Birime Gelen Onaylanmış gridinden İptal Et kaldırıldı.

## Round — #1697 reopen / #1701
- #1697: Gelen/Giden Onaylanmış = bir kez onaylanmış tüm talepler (kalıcı).
- #1701: Görevler Son Tarihi Geçmiş chip turuncu (`scope-chip--overdue`).

## Round — #1700
- #1700: Gelen/Giden banner page-kicker = seçili chip metni.

## Round — #1699
- #1699: Sidebar "Tire İletişim Merkezi" metni logo altına biraz aşağı alındı.

## Round — #1697/#1698
- #1698: Standart kullanıcı Onaylanmış/Yapılmakta chip mavi.
- #1697: Birime Gelen Onaylanmış'a personel ataması bekleyen Active talepler dahil.

## Round — #1689–#1696 paket
- #1690: ek/fotoğraf → ek; Dosya/Fotoğraf → Dosya/Görsel.
- #1689: Birimden Giden detayda Dosya Ekle yok, boş ek metni.
- #1691: Düzenle başlık textarea 28→16rem.
- #1692: Sidebar marka metni büyütüldü, logo oval küçültüldü.
- #1693: Yapılmakta chip mavi (Taleplerim + Giden).
- #1694: Onaylanmış/Son Tarihi Geçmiş yer değiştirdi; Onay Tarihi desc.
- #1695: Birime Gelen Yapılmakta sekmesi + grid.
- #1696: Birime Gelen breadcrumb status ile güncellenir.

## Round — #1686 reopen / #1688 tipografi büyüt
- #1686 reopen: Detay bold bölüm başlıkları 0.8125→0.875rem.
- #1688: Talep/Görev Bilgileri etiket/değer 0.75 / 0.8125rem.

## Round — #1684 reopen Onay Bekleyen eşit boy
- #1684 reopen: Süreç onay adımı + Son Tarih `Onay Bekleyen` → aynı 0.75rem.

## Round — #1686/#1687 detay tipografi
- #1686: Detay popup bold kart/bölüm başlıkları 0.875→0.8125rem.
- #1687: Talep/Görev Bilgileri etiket/değer + yönetici notu/ek boş metinleri küçültüldü.

## Round — #1683/#1684/#1685/#1680 reopen
- #1683: Header logosu login page (`tire-belediyesi-logo.png`).
- #1684: Süreç Onay Bekleyen metni küçültüldü.
- #1685: Header şeridi = bölüm çizgisi (primary %40 transparan).
- #1680 reopen: DisabledActionButton w-full kaldırıldı; logo absolute — İptal/X düzeltildi.

## Round — #1680/#1681/#1682/#1683 detay popup paketi
- #1680: Birimdeki Görevler header butonları nowrap / tek satır.
- #1681: Bölüm başlık çizgisi primary + transparan.
- #1682: Detay popup boyutları bir kademe küçültüldü.
- #1683: Header ortasına kurum logosu.

## Round — #1678 reopen + #1679
- #1678 reopen: Grid Normal öncelik gizleme geri alındı (yine tüm öncelikler görünür).
- #1679: Detay bölüm başlık alt çizgisi `--color-primary` (popup şeridiyle aynı renk).

## Round — #1678 grid Normal öncelik gizle (geri alındı)
- Talep/Görev No altı `(Öncelik:Normal)` gizlenir; Yüksek/Çok Yüksek kalır.

## Round — #1677 talep son tarihi bildirimi
- `UpdateJob` Son Tarih-only → `JobDueDateUpdated`; bildirim `Talep son tarihi güncellendi` + `T-… — başlık — tarih`.

## Round — #1673/#1666/#1672/#1675/#1674/#1676 paket
- [x] `6a5b3269` (#1673) — Birime Gelen hedef yönetici Son Tarih Kaydet (UpdateJob target auth).
- [x] `6a5b21c5` (#1666) — Birimden Giden sahip yönetici Süreç Son Tarih Değiştir.
- [x] `6a5b310e` (#1672 reopen) — Süreç timeline margin-top 0.9rem.
- [x] `6a5b3e32` (#1675) — Mobil login logo paneli form genişliğinde + kompakt.
- [x] `6a5b3dde` (#1674) — Mobil IM FAB küçült, panel ~78dvh.
- [x] `6a5b3ebf` (#1676) — Mobil pasif Yönlendir = İptal grid genişliği.

## Round — #1671/#1672 self-istek nokta + Süreç boşluk
- [x] `6a5b2f5d` (#1671) — "(Görevi kendisi yapmak istiyor)" sonda nokta yok.
- [x] `6a5b310e` (#1672) — Süreç timeline başlığın altında 0.4rem aşağıdan başlar.

## Round — #1665/#1670 border yukarı + Görev Oluştur
- [x] `6a5b20ca` (#1665) — Detay kolon başlık border'ları biraz yukarı (padding/min-height).
- [x] `6a5b2e9a` (#1670) — Rutin: "Görevi Oluştur" → "Görev Oluştur".

## Round — #1668 grid Yeni rozeti tarih altına
- [x] `6a5b2318` (#1668) — Taleplerim/Birime Giden: Yeni → Talep Tarihi; Birimdeki/Personelim: Yeni → Görev Tarihi.

## Round — #1665 reopen Süreç ikon hiza
- [x] `6a5b20ca` (#1665 reopen) — Süreç (ve düz kart başlıkları) ikon kutusuyla düşey hiza.

## Round — #1664 reopen / #1669 border + bildirim bold
- [x] `6a5b2064` (#1664 reopen) — Görev no/rozet absolute; border başlık altına yakın, Süreç ile hizalı.
- [x] `6a5b2941` (#1669) — "Görev son tarihi güncellendi" tüm başlık her zaman bold.

## Round — #1664/#1665/#1667 görev detay hiza + bildirim tarih
- [x] `6a5b2064` (#1664) — İlgili Görev Detayları Görev Bilgileri ↔ Süreç başlık border hizası.
- [x] `6a5b20ca` (#1665) — Görev Bilgileri başlık metni ikonla dikey hiza.
- [x] `6a5b2263` (#1667) — TaskDueDateUpdated bildirimde ISO (`+00:00`) → `dd.MM.yyyy HH:mm`.

## Round — #1662/#1658 dashboard dönem + Öncelik/Proje ayrımı
- [x] `6a5a4cc0` (#1662) — Pie chart dönem filtresi: dönem dışı overdue OR kaldırıldı.
- [x] `6a5a44d6` (#1658) — Görevlerim ailesi İlgili Talep: Öncelik / Proje mi ayrı satır.

## Round — #1661/#1663 şerit incelme + İlgili Görev Detayları
- [x] `6a5a4b35` (#1661) — Detay popup başlık şeridi 3px → 2px.
- [x] `6a5a4d23` (#1663) — Taleplerim/Birime Gelen/Giden: `İlgili Görev Detayları`.

## Round — #1657/#1660/#1659 detay şerit + border hiza + Yapılmakta mavi
- [x] `6a5a42aa` (#1657 reopen) — Başlık şeridi 3px `--color-primary` (footer Lumespec ile aynı).
- [x] `6a5a4668` (#1660) — Talep/Görev Bilgileri başlık border'ı komşu kartlarla hizalı.
- [x] `6a5a45d9` (#1659) — Görevlerim ailesi Süreç'te Durum Yapılmakta mavi.

## Round — #1657 detay popup başlık şeridi
- [x] `6a5a42aa` (#1657) — Detaylar popup başlık altı: banner gradient boydan boya kalın şerit.

## Round — #1656 Tamamla/İptal sonrası detay yenile
- [x] `6a5a3491` (#1656) — Görevlerim detayda Tamamla/İptal onayından sonra arka popup güncellenir.

## Round — #1654 görev popup İlgili Talep sahip onay
- [x] `6a5a274b` (#1654) — Görevlerim/Birimdeki/Personel İlgili Talep Süreç'te sahip onay katmanı göster.

## Round — #1650 reopen koyu turkuaz geri
- [x] `6a5a195b` (#1650) — Açık ton isteği geri alındı; tekrar `bg-teal-600 text-white`.

## Round — #1655/#1650 staff Durum gizle + turkuaz aç
- [x] `6a5a2cab` (#1655) — Standart kullanıcı birim dışı + sahip onaylı/hedef beklerken Durum yok.
- [x] `6a5a195b` (#1650 reopen) — İşleme Alındı `bg-teal-500` (biraz açık).

## Round — #1650/#1652/#1653 koyu turkuaz + Durum gizle
- [x] `6a5a195b` (#1650 reopen) — İşleme Alındı: `bg-teal-600 text-white`.
- [x] `6a5a253c` (#1652) — Giden: yönetici birim dışı + hedef onay beklerken Durum katmanı yok.
- [x] `6a5a25ea` (#1653) — Gelen: aynı senaryoda Durum katmanı yok.

## Round — #1651 Süreç Durum Yapılmakta mavi
- [x] `6a5a2423` (#1651) — Süreç Durum/Yapılmakta mavi; süresi geçmiş turuncu kalır.

## Round — #1650 reopen İşleme Alındı turkuaz
- [x] `6a5a195b` (#1650 reopen) — Grid İşleme Alındı chip: turkuaz (`bg-teal-100`), sarı değil.

## Round — #1649 reopen solid overdue turuncu
- [x] `6a5a17d7` (#1649 reopen) — Grid overdue Durum chip: solid `bg-orange-500 text-white` (açık orange-100 değil).

## Round — #1650 third İşleme Alındı sarı
- [x] `6a5a195b` (#1650) — Grid İşleme Alındı chip arka planı sarı.

## Round — #1650 reopen İşleme Alındı geri al
- [x] `6a5a195b` (#1650 reopen) — Vatandaş İşleme Alındı yanlışlıkla Onay Bekleyen olmuştu; geri alındı, kanal ikonu kaldı.

## Round — #1649/#1650 Grid Durum stacked overdue + İşleme Alındı ikon
- [x] `6a5a17d7` (#1649) — Yapılmakta (Son Tarihi Geçmiş) iki satır + turuncu; yalnız Yapılmakta mavi.
- [x] `6a5a195b` (#1650) — İşleme Alındı önünde vatandaş kanal ikonu.

## Round — #1647/#1648 Birimdeki Görevler overdue etiket + Reporter turuncu
- [x] `6a5a16ae` — İlgili Talep Süreç Durum: `Yapılmakta (Son Tarihi Geçmiş)`.
- [x] `6a5a1625` — Reporter talepten gelen görev: Başlık + Görevi Yapan turuncu (grid+popup).

## Round — #1646 Yapılmakta (Son Tarihi Geçmiş)
- [x] `6a59f0d4` (#1646) — Süresi geçmiş Durum: `Yapılmakta (Son Tarihi Geçmiş)` birleşik etiket.

## Round — #1645 Onay Bekleyen onay adımları mavi + Yapılmakta turuncu
- [x] `6a59eaaa` (#1645) — Sahip/hedef onay "Onay Bekleyen" mavi; süresi geçmişte mavi yok; Durum Yapılmakta turuncu.

## Round — #1644 Son Tarihi Geçmiş Durum turuncu
- [x] `6a59e80c` (#1644) — Durum değeri Son Tarihi Geçmiş ise başlık+değer turuncu (eski davranış).

## Round — #1643 Durum katmanı mavi
- [x] `6a59e412` (#1643) — Süreç Durum başlık+değer+gösterge her zaman mavi (Yapılmakta dahil).

## Round — #1640 revert Onay Bekleyen font
- [x] `6a59d69f` (#1640 reopen) — Süreç "Onay Bekleyen" font küçültmesi geri alındı.

## Round — #1641/#1642 hedef onay mükerrer + mavi yalnız Durum
- [x] Gelen/Giden: otomatik hedef damgası + sentetik Onay Bekleyen mükerrer kaldırıldı; hedef Onay Bekleyen gri; mavi yalnız Durum.

## Round — #1637 reopen sade ikon + #1640 Onay Bekleyen font
- [x] `6a59cc10` (#1637 reopen) — Görsel eklerde sade `SimpleImageAttachmentIcon` (boyut aynı).
- [x] `6a59d69f` (#1640) — Süreç timeline'ındaki tüm "Onay Bekleyen" değerleri küçültüldü.

## Round — #1629/#1615/#1639/#1638/#1636/#1637 UI polish
- [x] `6a571b37` (#1629) — PendingOwnerApproval + sahip-onay adımı varken mükerrer Durum/Onay Bekleyen kaldırıldı.
- [x] `6a564572` (#1615) — Düzenlemede Son Tarih DateTimePicker placeholder+değer 0.6875rem.
- [x] `6a59cdc7` (#1639) — Adres edit Mahalle/Cadde/Açık Adres placeholder fontları küçültüldü.
- [x] `6a59cc8f` (#1638) — İptal Notu kırmızı / Tamamlama Notu yeşil (etiket+değer).
- [x] `6a59c8be` (#1636) — İlgili Talep timeline: sahip onay adımı Durum'dan önce.
- [x] `6a59cc10` (#1637) — Görsel eklerde Lucide `Image` (boyut aynı).

## Round — #1635 reopen düşey hiza
- [x] `6a58d617` (#1635 reopen) — Taleplerim/Gelen/Giden: Görev Bilgileri + Süreç kartları eşit yükseklik (`items-stretch`).

## Round — #1633 sağa yasla + #1634/#1635 Giden tamamlanmış
- [x] `6a58c720` (#1633 reopen) — Durum Değişikliği değeri sağ border’a dayalı (~0.75rem font korundu).
- [x] `6a58d539` (#1634) — Birimden Giden Tamamlanmış: Görev Detayları Açıklama kartı gizlendi.
- [x] `6a58d617` (#1635) — Görev Bilgileri + Süreç eşit 2 kolon, başlıklar items-start hizalı.

## Round — #1632 reopen header title + #1633 Durum Değişikliği
- [x] `6a58a150` (#1632 reopen) — Detay popup sol üst başlık `.my-request-detail-header__title` ~0.7rem.
- [x] `6a58c720` (#1633) — Durum Değişikliği değeri başlığın yanında + font ~0.75rem (sağa itilmez).

## Round — #1621 Durum Değişikliği sığdır + #1632 header butonları
- [x] `6a56553f` (#1621) — Süreç altı Durum Değişikliği: Tamamlanmış tek satır + başlığa yaklaştır (`StatusChangeTransition`).
- [x] `6a58a150` (#1632) — Detay popup sağ üst aksiyon/X butonları kompakt (~1.875rem / 0.7rem).

## Round — Kurum İçi Mesajlar UI (#1556/#1542)
- [x] `6a538f7b` (#1556) — Liste avatar köşe rozeti (yeşil/turuncu, WA ile aynı) + birim/son mesaj bir satır yukarı (durum birim satırına).
- [x] `6a536136` (#1542) — Geri metni ok üstünde; balon/text küçültüldü; gelen balon etiketi siyah.

# Trello "Doing" list — implementation tracking

## Round 388 — Başlık kutusu ayarı + Log Detay bildirim kalıbı + kullanıcı formu tek satır
- [x] `6a5c6daa` (#1691, 5. tur) — Genişlik eski kutuya döndü (13.5rem = 216px), font 0.72→0.8125rem (`!important` şart: kısa-viewport bloğu 0.75rem'i sonradan eziyordu — harness'ta yakalandı), kompakt yükseklik korundu (216×28px/13px doğrulandı).
- [x] `6a5cc16e` (#1713 reopen) — Log Detay sütunu bildirim gövdesi kalıbında: BE `GetAuditLogsQuery` numara/başlık/aktör/Notes ile zenginleştirildi (AsNoTracking + Take 5000, tenant filtreleri doğrulandı); FE `buildDetailText` "aktör — Talep No: T-yyyy-n — başlık — ifade" kurar; durum geçişleri etiketli, son tarihler dd.MM.yyyy HH:mm; teknik/İngilizce oluşturma notları bildirimdeki gibi bastırılır; Sistem Log eski formatta.
- [x] `6a5d2b47` (#1739, 2. reopen) — Yeni Kullanıcı: Birim/Ek birimler/Rol/Ek roller/Aktif/Oluştur tek lg satırında 6 kolon; Aktif+Oluştur boş etiketle kontrol hizasında (harness: 6 hücre aynı satır, kontroller aynı y).
- [x] /review: 5 bulgu — 3 düzeltildi (tracked unbounded load, not bastırma paritesi, locale anahtarı), 2 bilinçli atlandı (vatandaş-kökeni sapması: origin plumbing ayrı iş; mobil font sarması kabul).
- [x] Doğrulama: backend build + 46 test; frontend build + lint; ölçüler/ISO çevirisi harness'ta computed-style ile.

## Round 380 — Başlık textbox + talep son tarih bildirimi
- [x] `6a5c6daa` (#1691, 4. tur) — Talep Detayları başlık edit kutusu gerçekten küçüldü: 216×41 → 176×26 px (mobilde 120px). Önceki 3 turun görünmeme nedeni bulundu: kap inline-flex (shrink-to-fit) olduğundan `min(100%, 16rem)` hep %100'e çözülüyordu; sabit `width: 11rem` + kompakt padding gerekiyordu (harness computed-style kanıtlı).
- [x] `6a5b5724` (#1677 reopen) — `UpdateJobCommand`: son tarih değiştiyse `JobDueDateUpdated` audit'i HER ZAMAN yazılır ("yalnızca son tarih" koşulu kaldırıldı — kozmetik alan farkı bildirimi yutuyordu); jenerik `JobUpdated` yalnız başka alan da değiştiyse. Kök nedenlerden biri de düzeltildi: `toDateTimePickerValue` UTC dilimi kullanıyordu → picker saati 3 saat erken gösterip her kayıtta son tarihi −3 saat kaydırıyordu; ortak `utils/dateTimePicker.ts` (yerel duvar-saati) JobsPage/TasksPage/RoutineTaskPage/myRequestEditDraft'a bağlandı.
- [x] /review (adversarial subagent): 3 bulgu — mobil 11rem taşması düzeltildi (7.5rem), RoutineTaskPage kopya helper dedupe edildi, çift audit satırı bilinçli kabul (kart semantiği).
- [x] Doğrulama: backend build + 46 test; frontend build + lint; picker round-trip ve textbox ölçüleri tarayıcıda computed-style ile kanıtlandı.

## Round 319 — Detay popup boyutu
- [x] `6a588698` (#1631) — Altı liste görünümünün detay popup'ı ~%5 küçültüldü: `detail-modal-shell--my-request` 66.75vw/80rem × 76.7dvh/44.5rem (1920×900'de 1349×726 → 1280×690, harness'ta ölçüldü). Base shell (drilldown, vatandaş formu, bildirim) bilinçli eski ölçüde.
- [x] /review: temiz (9 satır salt-CSS); doğrulama build + lint + derlenmiş CSS computed-style ölçümü.

## Round 318 — Talep görev notu + ek adı + mobil X boşluğu
- [x] `6a566fedea8c31f5a74ea320` (#1628 reopen) — Taleplerim/Birime Gelen/Birimden Giden
  detaylarında terminal görev Tamamlama/İptal Notu Görev Bilgileri > Görevi Yapan altına taşındı;
  ayrı terminal not kartı kaldırıldı.
- [x] `6a57264bf7ff03e1bdbe4d64` (#1630) — Düzenlenebilir Talep/Görev Ekleri'nde ikon 20px,
  ikon–metin aralığı 2px ve dosya adı alanı minimum 12ch; ilk en az 10 karaktere yer ayrıldı.
- [x] `6a554af5aa9f90a9fcc61c75` (#1609 reopen) — Mobil header başlık satırı X yüksekliğini
  rezerve ediyor; sağ üst X ile alt aksiyon butonu arasındaki dikey mesafe artırıldı.
- [x] Doğrulama: frontend build + lint (0 error, 4 mevcut hook warning).

## Round 317 — Ek sunumu reopen paketi (view=edit)
- [x] `6a554bbc` (#1610 reopen) — Çoklu dosya seçiminde tek 1 sn zamanlayıcı + bayt ağırlıklı birleşik yüzde; geçersiz seçim sonrası input değeri temizlenir.
- [x] `6a564431` (#1614 reopen) / `6a5650a0` (#1617 reopen) — Salt-okunur rich-list `attachment-section--rich-view` ile edit sunumunu aldı (iki kolon, bordersız, 2 satır scroll). Mavi ad `!important` ile: Round 312'nin mavi kuralı utilities katmanına yenildiği için hiç uygulanmamıştı (asıl reopen nedeni). Görev Bilgileri + İlgili Talep ek satırları da mavi + `max-h-11` scroll.
- [x] `6a564227` (#1612) — ≤1600px'te my-request adres edit grid'i tek kolon (mobil dahil), alanlar `min-w-0`, modal alanları bir tık kompakt; kısa-viewport bloğuyla padding çakışması 0.75rem'de eşitlendi.
- [x] `6a552d8d` (#1601 eighth reopen) — "Dosya ekle" Talep/Görev Ekleri'nde ortak 1.875rem/12px.
- [x] /review: 6 bulgu (0 kritik) — 5 düzeltildi (compare paneli scroll sızıntısı dahil), 1 bilinçli atlandı (başarısız dosyanın progress'e sayılması).
- [x] Doğrulama: frontend build + lint (0 error, 4 mevcut hook warning); derlenmiş CSS statik harness'ta ölçüldü (mavi, scroll, tek kolon, buton 30px).

Board: https://trello.com/b/4kvG8aa5 · List: Doing (`69ef9d96d58778f5f9f53ff7`)
Polling every ~5 min this session. Commit + push to main after each card.

## Round 313 — Öncelik/ek grid/status reason reopen paketi
- [x] `6a563a62` reopen — Görev Bilgileri Öncelik sağ border'a dayalı; Normal emerald yeşil.
- [x] `6a5642d7` / `6a564431` reopen — Düzenleme ekleri JSX bordersız ve zorunlu iki kolon yatay grid.
- [x] `6a56553f` — Durum Değişikliği özeti Görev Bilgileri'nden Süreç timeline altına taşındı.
- [x] `6a5653fe` reopen — Audit Notes/Actor backend response'a taşındı; gerçek Durum Değişikliği Nedeni görünür.
- [x] Doğrulama: backend build + test; frontend build/lint.

## Round 312 — 16 kartlık detay/ek/not responsive paketi
- [x] `6a5655df` — Durum değişikliği nedeni FE+BE 100 karakter.
- [x] `6a56571e` — Talebi İptal Et nedeni tüm UI yüzeyleri + BE 100 karakter.
- [x] `6a5656e4` — Görevi İptal Et nedeni FE+BE 100 karakter.
- [x] `6a565681` — Görevi Tamamla notu FE+BE 100 karakter.
- [x] `6a5653fe` — Durum Değişikliği Nedeni, durum özetinin alt satırında gösterilir.
- [x] `6a554bbc` reopen — Tüm Talep Oluştur türlerinde 1 saniye gecikmeli birleşik upload progress; vatandaş ekleri de gerçek job'a yüklenir.
- [x] `6a564431` / `6a5642d7` / `6a5650a0` — Düzenleme rich-list ekleri yatay, bordersız, mavi, küçük harf uzantılı ve iki satır scroll.
- [x] `6a564227` — Kısa dizüstü viewport detay bileşenleri kompakt; adres grid iki kolona düşer.
- [x] `6a563a62` — Görev Bilgileri başlığının sağında bağlı talep önceliği.
- [x] `6a552d8d` seventh reopen — Rutin Görev Ekleri Dosya ekle 1.75rem/11px.
- [x] `6a565162` — Durum Değiştir dropdown'u `SingleSelectDropdown` standardında.
- [x] `6a56532c` — Görevi Atayan Yönetici üstte, Görevi Yapan altta.
- [x] `6a564f98` — Görevi Tamamla geçici ekleri yatay/küçük harf/two-row scroll.
- [x] `6a554af5` reopen — Mobil 2+ header aksiyonu gerçek iki kolon; flex override giderildi.
- [x] Doğrulama: backend build + 46 test; frontend build/lint (0 error, 4 mevcut hook warning).

## Round 310 — Mobil detay aksiyonları ve yükleme ilerlemesi
- [x] `6a552d8d` (#1601 sixth reopen) — Rutin görev Görev Ekleri `Dosya ekle` butonu son geri bildirimle 1.625rem/10.5px'e büyütüldü; sağa hizalı ek listesi korundu.
- [x] `6a554af5` (#1609) — Mobil detay popup header'larında 2+ aksiyon kompakt, en fazla iki kolonlu grid olarak akar; tek aksiyon etkilenmez.
- [x] `6a554bbc` (#1610) — Detay eki yüklemesi 1 saniyeyi aşarsa yüzde metinli progress bar gösterilir; hızlı yüklemede gösterge açılmaz.
- [x] Doğrulama: `frontend npm run build` + `npm run lint`.

## Round 309 — Rutin görev eki düzeni
- [x] `6a552d8d` (#1601 fifth reopen) — Rutin görev düzenleme popup'ında Görev Ekleri `Dosya ekle` butonu 1.5rem/10px'e küçültüldü; ekler iki sütunlu rich-list ile sağ kart sınırına hizalandı.
- [x] Doğrulama: `frontend npm run build` + `npm run lint`.

## Done
- [x] `6a525c45` (#1535 reopen) — Onay bekleyen Gelen/Giden Süreç timeline'ına mavi `Durum / Onay Bekleyen` katmanı. Pushed.
- [x] `6a265aaf` — "Görev Tipi" column in Görevlerim grid (matched Personelimin Görevleri). Pushed.
- [x] `6a265b44` — Gittiği Yer destination pills uniform green (was tinted by approval status). Pushed. Moved to Done.
- [x] `6a265c3e` — Creator can cancel own job (CancelJobCommand isCreator) + cascade non-terminal tasks to Cancelled; İptal button in Taleplerim. Pushed. Moved to Done.
- [x] `6a265d9b` — Auto-approved create now assigns JobNumber (was "Onay Bekleyen" in approved list); İade hidden for manager's own InternalUnit in Taleplerim. Pushed. Moved to Done.
- [x] `6a265ea9` — Manager Birim Dışı number fix: SAME root cause as 6a265d9b, resolved by that commit (JobNumber assigned at creation for all !requiresOwnerApproval). No new code. Moved to Done.
- [x] `6a266007` — Shared DueDatePill (yellow=last day, red=overdue) in Jobs/Tasks/IncomingRequests Son Tarih columns; CSS in globals.css. Pushed. Moved to Done.
- [x] `6a26624e` — Shared DateCell (calendar icon + date) on all date columns in Jobs/Tasks/IncomingRequests grids. Pushed. Moved to Done.
- [x] `6a26631b` — Onay/Tamamlanma/İptal-İade date columns → FilterableTh (sort+filter) in Jobs/Tasks/IncomingRequests; flattened ownerDecidedAtUtc for sort. Pushed. Moved to Done.
- [x] `6a2665f4` — 401 in ensureOk → clearAuthSession + SESSION_EXPIRED_EVENT → drop to login; AuthContext storage listener auto-logs-out other tabs. Pushed. Moved to Done.
- [x] `6a26673e` — İade shown only for managers (non-internal); standard user gets İptal only. Pushed. Moved to Done.
- [x] `6a2669a1` — Dashboard: added outgoingInProgressCount box after outgoing-pending (BE GetDashboardQuery + contract + FE type + i18n); pending tightened to approval-only. Pushed. Moved to Done.
- [x] `6a266a85` — Dashboard chart section md:grid-cols-2 lg:grid-cols-3 (was lg:grid-cols-2). Pushed. Moved to Done.
- [x] `6a266b79` — Removed pending-approval scope from /jobs (chips + default→department-pool); ?scope=pending-approval redirects to /incoming-requests. Pushed. Moved to Done.
- [x] `6a266bd3` — Renamed dashboard label → "Birime Gelen Onay Bekleyen Talepler" (tr/en) + repointed link to /incoming-requests. Pushed. Moved to Done.
- [x] `6a2687a6` — Removed active-department filter from "mine" scope in JobQueries so multi-dept user sees all own requests in Taleplerim. Pushed. Moved to Done.

- [x] `6a26885e` — Internal owner dropdown lists all active dept staff (incl. self) for managers; non-managers keep pool+self. Pushed. Moved to Done.

## Done (round 2 — new cards)
- [x] `6a27ba60` — After create, navigate(-1) to previous page instead of fixed list/dashboard; kind switches use replace. Pushed. Moved to Done.
- [x] `6a27bb7c` — Removed İade Et button entirely from Taleplerim (creator can only İptal) + deleted dead return modal. SUPERSEDES card 10. Pushed. Moved to Done.
- [x] `6a265d9b` (reopened) — Görevlerim button: İptal/İade + return choice only for ExternalUnit tasks; internal/routine → İptal-only (drives label + skipChoose by jobRequestType, not role). Pushed. Moved to Done.
- [x] `6a27c07f` — Routine task: apply tenant default SLA to compute due date when none given (job + task); was "Belirsiz". Pushed. Moved to Done.
- [x] `6a27c24d` — Birime Gelen Talepler: added title search + year filter in scope-chips bar (mirrors Taleplerim). Pushed. Moved to Done.

## Round 3
- [x] `6a27db3a` — External create form title label "İş Başlığı" → "Talep Başlığı" (uses tasks.newRequest.title). Pushed. Moved to Done.
- [x] `6a27d915` — Manager internal request: owner field = required multi-select "Personel seçiniz" (was single pool dropdown). Pushed. Moved to Done.
- [x] `6a27dab1` — Internal form: red * on Talep Başlığı + Açıklama labels (Görev Sahibi already * for managers). Pushed. Moved to Done.
- [x] `6a27ba60` (reopened) — Reverted kind-switch to push (Geri → /requests/new not dashboard); submit now navigates explicitly to /requests/new. Pushed. Moved to Done.
- [x] `6a27c22a` — Manager Taleplerim: replaced Bekleyen+Onaylanmış with single "Yapılmakta Olan Taleplerim" (pending+active); non-managers unchanged. Pushed. Moved to Done.
- [x] `6a27c123` — Added "Son Tarihi Geçmiş Görevlerim" overdue chip (orange) to My Tasks + Dept Tasks, after İptal/İade; filters active past-due tasks. Pushed. Moved to Done.
- [x] `6a27ea8d` — Merged dashboard managerRow1+managerRow2 into one grid so Vatandaş Talepleri sits beside Birimde Bekleyen Görevler (no 3rd-row overflow). Pushed. Moved to Done.
- [x] `6a27ed5e` — Description editor font 18px→16px (base 15px→13px). Pushed. Moved to Done.

## Round 4 (drained back-to-back)
- [x] `6a265d9b` (reopened #3) — Removed duplicate İptal in Taleplerim: scoped manager approve/cancel buttons to jobs view only. Pushed. Moved to Done.
- [x] `6a27f408` — Routine task "Görevin Talep Yeri" column shows creator (not dept). Pushed. Moved to Done.
- [x] `6a27fef4` — Görevlerim: green "Tamamla" button next to Detaylar → completeTask → Completed; job auto-recomputes to Tamamlanmış Talepler. Pushed. Moved to Done.
- [x] `6a27ff91` — Department Tasks overdue chip label → "Son Tarihi Geçmiş Görevler" (non-possessive, departmentViews.overdue). Pushed. Moved to Done.

## Round 5
- [x] `6a243164` — Shrink login page logo only (desktop seal h-20/w-52→h-16/w-40; compact h-48→h-36). Pushed. Moved to Done.
- [x] `6a2687a6` (reopened) — Taleplerim now separates by active department for multi-dept users (mine scope filters OwnerDepartmentId == activeDept; all when none). REVERSES card-15 no-filter approach. Pushed. Moved to Done.

- [x] `6a280332` — Moved overdue chip to 2nd position (after pending) in My Tasks + Dept Tasks. Pushed. Moved to Done.

## Round 6
- [x] `6a280836` — Task grids: priority shown (colored) under Görev No; removed Öncelik column. Pushed. Moved to Done.
- [x] `6a2809cd` — Merged task grid "Görevin Talep Yeri" + "Oluşturan" into "Görevin Talep Yeri/Oluşturan" (dept top, creator below). Pushed. Moved to Done.

## Round 7
- [x] `6a287c20` (reopened) — Moved Birime Gelen search+date filters onto banner header (green styling, date text matches "Ara"). Pushed. Moved to Done.
- [x] `6a287d30` (reopened) — Center only the title (flex-1 text-center); reverted logo-row + subtitle centering. Pushed. Moved to Done.
- [x] `6a2880c7` — Dashboard: "(Birim İçi/Birim Dışı)" moved to 2nd line (metric sublabel) under Bekleyen Taleplerim/Görevlerim. Pushed. Moved to Done.
- [x] `6a287d30` — Login hero title+logo row and subtitle centered in layout. Pushed. Moved to Done.
- [x] `6a287c20` — Banner date picker: CalendarClock icon (matches grid); placeholder text + icon colored like search "Ara". Pushed. Moved to Done.
- [x] `6a287af7` — Priority under Talep/Görev No prefixed with "Öncelik:" across Jobs/Tasks/Incoming/Wallboard. Pushed. Moved to Done.
- [x] `6a287409` — Dashboard "Bekleyen Görevlerim (İçi/Dışı)" → "(Birim İçi/Birim Dışı)" (tr/en). Pushed. Moved to Done.
- [x] `6a287787` — Login hero title font-extrabold → font-semibold. Pushed. Moved to Done.
- [x] `6a286ad0` (reopened) — Removed chip-bar scroll; moved search+date onto banner (header) for Jobs/Tasks with green-harmonized translucent styling. Pushed. Moved to Done.
- [x] `6a286269` (reopened#?) — Portaled DateTimePicker dropdown to body (overflow chip bar was clipping it → opened at page bottom); now opens below input. Pushed. Moved to Done.
- [x] `6a28639b` (reopened#2) — Login logo frame transparent/borderless (was white box) to blend with green hero. Pushed. Moved to Done.
- [x] `6a286ad0` — scope-chips bar single-line (nowrap + overflow-x) so search/date no longer wrap down; compact .scope-chip-date pickers. Pushed. Moved to Done.
- [x] `6a286269` (reopened) — DateTimePicker forceDown prop; filter calendars always open downward. Pushed. Moved to Done.
- [x] `6a2869ac` — Moved Taleplerim/Görevlerim search+date back to chip nav (out of banner); narrowed search width 9rem→6rem. Pushed. Moved to Done.
- [x] `6a28639b` (reopened) — Force official logo on login (was overridden by tenant appearance.logoUrl); always uses tire-belediyesi-logo.png. Pushed. Moved to Done.
- [x] `6a286269` (reopened) — Banner date filter now uses shared DateTimePicker (same calendar as Talep Oluştur), from–to range; date-part compare. Pushed. Moved to Done.
- [x] `6a2860ff` — Removed "Gittiği Yer" (assignedDepartment) column from task grids (My/Dept/Staff). Pushed. Moved to Done.
- [x] `6a28639b` — Login logo replaced with official Tire Belediyesi logo (public/tire-belediyesi-logo.png); white backdrop on hero, scaled to slot. Pushed. Moved to Done.
- [x] `6a2865b7` — Cancel confirm dialog button → "İptali Onayla" (Jobs + Incoming). Pushed. Moved to Done.
- [x] `6a286269` — Date-range filter (from–to, two calendar inputs, no time) in banner across Jobs/Tasks/Incoming. NOTE: single-calendar range UX approximated with two date inputs. Pushed. Moved to Done.
- [x] `6a285de9` — Fixed: opening another tab no longer logs out. Cross-tab logout now via dedicated LOGOUT_BROADCAST_KEY (real logout only), not storage churn. Reconciles 6a2665f4. Pushed. Moved to Done.
- [x] `6a285f17` — Birimden Giden (pending): Onayla button for managers → approveJobOwner → activates & drops to target dept incoming pool. Pushed. Moved to Done.
- [x] `6a285f8d` — Date column filter inputs (…Utc keys) accept only digits + . : space (FilterableTh sanitize). Pushed. Moved to Done.
- [x] `6a285c46` — Taleplerim/Görevlerim: removed banner create button, moved search+date filter into banner bottom-right; year select → calendar date input "Tarih seçimi". Pushed. Moved to Done.
- [x] `6a285317` (reopened) — Grids keep headers on empty filter: render table always + empty message as tbody row (Jobs/Tasks/Incoming). Pushed. Moved to Done.
- [x] `6a285897` — Wallboard title "Bekleyen İşler"→"Bekleyen Görevler" + subtitle işler→görevler (tr/en). Pushed. Moved to Done.
- [x] `6a285783` — Reduced dashboard metric card height (py-2, value text-2xl, icon size-9). Pushed. Moved to Done.
- [x] `6a2853f6` — Centered all wallboard column data (header+cells); creator name under dept centered too. Pushed. Moved to Done.
- [x] `6a285317` — Restored filter+sort on Talep No (Jobs/Incoming) & Görev No (Tasks) via FilterableTh + accessors. Pushed. Moved to Done.
- [x] `6a285152` — Scaled down login hero (padding/title/subtitle/logo/feature cards) to fix zoomed/shifted look. Pushed. Moved to Done.
- [x] `6a285240` — Centered İşlemler action buttons in Birime Gelen Talepler (flex justify-center). Pushed. Moved to Done.
- [x] `6a280f01` — Wallboard: merged "Görevin Talep Yeri" + "Talebi Oluşturan" into "Görevin Talep Yeri/Oluşturan" (dept top, creator below). Pushed. Moved to Done.
- [x] `6a280ebb` (reopened) — Centered İşlemler action buttons (.request-actions justify-center) + Gittiği Yer destination pills (renderOutgoingDestination). Pushed. Moved to Done.
- [x] `6a2813e0` (reopened) — Login hero: per-card nested frames (separate outer frames) instead of one shared outer frame. Pushed. Moved to Done.
- [x] `6a281b50` — Priority shown (colored) under Talep No + removed Öncelik column in Taleplerim/Birime Gelen/Birimden Gelen (JobsPage + IncomingRequestsPage). Pushed. Moved to Done.
- [x] `6a2813e0` — Login hero: wrapped the two feature cards in an outer bordered/rounded frame (nested look). Pushed. Moved to Done.
- [x] `6a280ebb` — All gridview headers + cells center-aligned (data-table th/td text-align center; FilterableTh content centered). Pushed. Moved to Done.
- [x] `6a280dc9` — Narrowed "Görevin Talep Yeri/Oluşturan" cell (max-w-11rem, truncate) and centered dept + creator lines. Pushed. Moved to Done.
- [x] `6a280836` (extended) — Applied priority-under-Görev-No + removed Öncelik column to the Ekrana Yansıt wallboard too. Pushed. Moved to Done.

## Round 8 (new cards, Jun 10)
- [x] `ykH6nKxa` — Banner date filter text was unreadable: empty-state muted-foreground Tailwind utility (utilities layer) overrode banner white (components layer); forced `.sticky-page-header .scope-chip-date .field-input` color `!important` to match "Ara". Pushed. Moved to Done.
- [ ] `fuMAFjia` — Login: center only "Tire İletişim Merkezi" title in green hero.
- [x] `YlC2hK7H` — Wallboard: removed Talep No (jobNumber) column header + cell. Pushed. Moved to Done.
- [x] `pcK6CiqA` — MultiSelectDropdown: added green "Seç" button (bottom-right footer) that closes the dropdown; applies to manager owner picker. Pushed. Moved to Done.
- [x] `z9PpTlId` — Dept Tasks: added "Görev Tipi" column (header+cell now include isDepartmentTasksView, after Başlık). Pushed. Moved to Done.
- [x] `Zm3d6Xu9` — Banner search now scans all columns (number/priority/dates/dept/creator/status/type), not just Başlık, in Jobs/Tasks/Incoming. Incoming reuses extracted getColumnValue accessor. Wallboard has no banner search. Pushed. Moved to Done.
- [x] `uuyCK0cw` — Wallboard default order now createdAtUtc desc (newest first) as primary sort; priority/due-date demoted to tiebreakers. Column-header sort still overrides. Pushed. Moved to Done.
- [x] `4nERM5Az` — Wallboard stats now 4 clickable filter buttons (Toplam Bekleyen/Birim İçi/Birim Dışı/Son Tarihi Geçmiş Görevler), hover+pointer, active highlight, default 'total'; filters the list. Added overdue count + wallboard.overdue i18n (tr/en). Pushed. Moved to Done.
- [x] `ydzQ2PI7` — Internal request "Gittiği Yer" now shows owner dept + assigned staff name below. Added optional AssignedUserDisplayName to JobSummaryResponse (populated in JobQueries list from job tasks' AssignedUserId), FE type + renderOutgoingDestination. Pushed. Moved to Done.
- [x] `zKMGZt6C` — Birime Gelen: renamed "Oluşturan" → "Talep Yeri/Oluşturan" (new i18n key tr/en); cell now shows departmentName (top) + creator (below). Pushed. Moved to Done.

## Round 9 (cards arriving during round 8)
- [x] `pcK6CiqA` (reopened) — MultiSelectDropdown now flex-col with max-h-72; only the options list scrolls (flex-1 overflow-y-auto), "Seç" footer pinned at bottom (shrink-0). Pushed. Moved to Done.
- [x] `lUimEurb` — Üst Düzey Yönetici = Reporter role. Reporter landing on /requests/new auto-redirects to ?kind=external (skips type selection); external form title/desc swapped to neutral "Talep Oluştur" wording (reporterFormTitle/Description i18n tr+en) so "Birim Dışı" is hidden for them. Pushed. Moved to Done.

- [x] `Zm3d6Xu9` (reopened) — Banner search now covers date columns too: Jobs added owner-decided/completed/updated dates, Tasks added completed/updated dates (Incoming already had all). Same formatDateTime as displayed cells. Pushed. Moved to Done.

- [x] `4nERM5Az` (reopened) — Wallboard stat buttons: changed yellow (#fef08a) numbers + active border/tint to priority orange #f97316 (text-orange-500, same as Görev No priority text). Confirmed via card image. Pushed. Moved to Done.

## STATUS: Round 9 complete — Doing list drained.

## Round 10 (cards arriving during round 9 polling)
- [x] `XLzwexhd` — MultiSelectDropdown: added red "Çıkış" button left of "Seç"; both close the dropdown (Çıkış = exit without picking). Pushed. Moved to Done.
- [x] `Zm3d6Xu9` (reopened #2) — Added missing 'departmentName' (Talep Yeri) to Birime Gelen SEARCH_COLUMN_KEYS so request-location is searchable. Jobs/Tasks/Incoming already cover number/title/status/priority/dept/creator/type + all date columns. Pushed. Moved to Done.
- [x] `mr3mhNbq` — Login hero: increased section vertical padding (lg:py-6→py-10, 2xl:py-9→py-14) for more top/bottom spacing per arrows. Pushed. Moved to Done.
- [x] `4nERM5Az` (reopened #2) — Lightened wallboard stat numbers + active border/tint orange #f97316→#fb923c (orange-400). Pushed. Moved to Done.

## STATUS: Round 10 complete — Doing list drained.

## Round 11
- [x] `iInXSSPd` — Sidebar nav.departments "Müdürlükler"→"Departmanlar"; rebranded departments.* page strings Müdürlük(ler)→Departman(lar) (kept "Müdür"=manager + type-value options); added "Yönetim" (value Administration, existing enum label) to both create/edit type dropdowns. Pushed. Moved to Done.

## Round 12
- [x] `XLzwexhd` (reopened) — Çıkış button red now matches İptal Et: bg-[var(--color-destructive)] + hover:brightness-95 (was bg-red-600). Pushed. Moved to Done.
- [x] `Zm3d6Xu9` (reopened #3, root cause) — Department names under Gittiği Yer/Talep Yeri/Oluşturan weren't searchable because default toLowerCase() turns Turkish "İ" into "i"+combining-dot, breaking includes(). Switched all 3 banner searches (Jobs/Tasks/Incoming) to toLocaleLowerCase('tr') for query+haystack; also added createdByDisplayName/assignedUserDisplayName + all job.departments names to Jobs haystack (Oluşturan column). Pushed. Moved to Done.
- [x] `gQtqAh9g` — Wallboard "Son Tarihi Geçmiş Görevler" button: number white when 0 else red #ef4444; label always red. CSS via .stat-overdue/.is-zero classes. Pushed. Moved to Done.

## STATUS: Round 12 complete — Doing list drained.

## Round 13
- [x] `jgdkgrz4` — Departments İşlemler button "Müdür Ata"→"Yönetici Ata" (departments.assignManager tr + fallbacks); Users grid header + new-user form label "Müdürlük"→"Departman" (users.department tr, shared key). Pushed. Moved to Done.
- [x] `zvlsKa8U` — Allow Üst Düzey Yönetici (Reporter) to create requests: CreateJobCommand role guard now permits RoleCode.Reporter (no owner-dept restriction). Frontend already routes them to external form + lists all depts as owner. Pushed. Moved to Done.
- [x] `whhWlZfI` — Dashboard: hide "Bekleyen Görevlerim" card for Reporter (Üst Düzey Yönetici); staffMetrics omits myPendingTasks when isReporter (Staff/Operator unchanged). Pushed. Moved to Done.
- [x] `Z3zAkoW0` — Wallboard: Toplam Bekleyen/Birim İçi/Birim Dışı numbers turn white when 0 (added is-zero class + general `.is-zero span{color:#fff}`); non-zero stays orange, overdue rules unchanged. Pushed. Moved to Done.

## STATUS: Round 13 complete — Doing list drained.

## Round 14
- [x] `vHn5mTdW` — Reporter's external request now shows in target dept's "Onay Bekleyen Talepler": rows awaiting staff assignment (assignTargetDepartmentId) routed to pending-approval filter (and out of active), full-yellow row via .row-attention (overrides zebra), and Personel Ata list now includes the manager themselves (departmentUsers += current user). FE-only (owner is auto-approved for non-Staff). Pushed. Moved to Done.
- [x] `yyuspqnm` (reopened) — Wallboard table no longer has an inner vertical scroll: removed wallboard-table-shell max-height and set table-scroll overflow-y visible (overflow-x auto kept). Table renders full height, pagination sits right below (page scrolls like Birimdeki Görevler). Pushed. Moved to Done.
- [x] `VcbxO7g2` — Reporter Taleplerim: added "Yapılmakta Olan Taleplerim" chip after "Bekleyen Taleplerim". getMyRequestsView accepts in-progress; chip order [pending,in-progress,completed,rejected,all]; filterMyRequests split for Reporter — pending=Active&taskCount0, in-progress=Active&taskCount>0 (so once target mgr assigns staff/task created it moves to Yapılmakta Olan). Pushed. Moved to Done.

## STATUS: Round 14 complete — Doing list drained.
- [x] `z5IXBmo1` — Login desktop hero logo box height bumped slightly (h-14→h-16, 2xl:h-16→2xl:h-[4.5rem]); widths unchanged. Pushed. Moved to Done.
- [x] `b4NKnv5X` (reopened) — Self-requested-owner flow already implemented in edebad3 (approve-owner popup flags the creator who picked themselves). Aligned label text to card exactly: "(Görevi kendisi yapmak istiyor.)" (added period, tr+en+fallback). Pushed. Moved to Done.
- [x] `vHn5mTdW` (reopened) — Already implemented this session (commit 7928260): assignTargetDepartmentId rows → Onay Bekleyen (not Onaylanmış), full-yellow .row-attention. Verified intact on main; no code change needed. Moved to Done.

## STATUS: Round 14 (extended) complete — Doing list drained.
- [x] `lKLORn9n` (reopened) — Department Tasks grid owner column "Sahip" → "Görev Sahibi" (tasks.columns.owner tr; en "Owner"→"Task Owner"). Pushed. Moved to Done.
- [x] `yyuspqnm` (reopened #2) — Restored bounded wallboard-table-shell (max-height calc(100dvh-18rem)) so the pagination row stays pinned/visible without page-scrolling; table scrolls inside but the right scrollbar is hidden (scrollbar-width:none + webkit display:none). Prior attempt had removed the bound, causing a document scrollbar + pagination below the fold. Pushed. Moved to Done.

## Round 15
- [x] `GGxFLaip` — Yellow incoming row now persists after staff assigned: .row-attention triggers on active external incoming rows (kind external && status Active) instead of only assignTargetDepartmentId (which clears once a task is created). Darkened the yellow #fde68a→#fbbf24 (amber-400, orange-leaning), hover #f59e0b. Pushed. Moved to Done.
- [x] `z5IXBmo1` (reopened) — Increased login hero logo box height more (h-16→h-20, 2xl:h-[4.5rem]→2xl:h-24); widths unchanged. Pushed. Moved to Done.

## STATUS: Round 15 complete — Doing list drained.

## Round 16
- [x] `TcXvxFyf` — Removed "Seçim zorunlu değildir." from the assign/approve staff popup help text (assignStaffHelp tr/en + both inline fallbacks). Pushed. Moved to Done.
- [x] `mr3mhNbq` (reopened) — Increased login hero top/bottom spacing more (lg:py-10→py-16, 2xl:py-14→py-20) per arrow. Pushed. Moved to Done.

## STATUS: Round 16 complete — Doing list drained.

## Round 17
- [x] `z5IXBmo1` (reopened #2) — Login logo height was too tall (h-20/2xl:h-24); reduced to middle ground h-[4.5rem]/2xl:h-20. Pushed. Moved to Done.
- [x] `z5IXBmo1` (reopened #3) — Reverted login logo height to original h-14/2xl:h-16 ("eski haline getir"). Pushed. Moved to Done.

## Round 18
- [x] `YsCh570U` — "Görevin Talep Yeri/Oluşturan" column now shows the request creator (job.CreatedByUserId), not the approver. task.createdByDisplayName was the TASK creator, which for manager-assigned external tasks is the approver. Fixed projection in GetTasksQuery + GetTaskByIdQuery to resolve from the job's creator. Pushed. Moved to Done.

## Round 19
- [x] `gjVHpVxO` — Hide "İade Et" in the İptal/İade popup for Reporter-originated requests. Added CreatedByRoleCode to JobSummaryResponse (populated in JobQueries from creator's RoleCode) + FE JobSummary type + IncomingRequestRow.createdByRoleCode; modal hides İade Et when row.createdByRoleCode === 'Reporter'. Pushed. Moved to Done.

## STATUS: Round 19 complete — Doing list drained.
- [x] `GGxFLaip` (reopened) — On yellow attention rows, priority text under Talep No was unreadable (priority color near amber bg); now dark + extrabold (text-slate-900 font-extrabold) on those rows, priority color kept elsewhere. Pushed. Moved to Done.

## Round 20
- [x] `GGxFLaip` (reopened #2) — Priority text on yellow incoming rows changed from black to white (text-slate-900→text-white, font-extrabold). Pushed. Moved to Done.
- [x] `CSxXwjKS` — Target dept manager can now cancel an active Reporter request: CancelJobCommand isTargetManager now allows JobStatus.Active (was only PendingExternalApproval), removing the false "İş iptal yetkiniz yok." Pushed. Moved to Done.
- [x] `Zak5yDHj` — Login hero: removed content grid's extra top padding (pt-2 2xl:pt-4) so the gap above "Tire İletişim Merkezi" equals the gap below the footer note box (symmetric py). Pushed. Moved to Done.

## STATUS: Round 20 complete — Doing list drained.

## Round 21
- [x] `yyuspqnm` (reopened #3) — Made wallboard a fixed-height flex column (height:100dvh, overflow hidden); hero+stats flex-shrink:0; table-shell flex:1 1 auto min-height:0 (was hardcoded max-height calc(100dvh-18rem) which mismatched header+stats height and caused a document scrollbar). Table scrolls internally with hidden scrollbar; pagination pinned at bottom. Pushed. Moved to Done.

## Round 22
- [x] `lSO8pWbJ` — Reporter-originated request in Onay Bekleyen: İşlemler button label is "Onayla" instead of "Personel Ata" (same assign action); other active external rows keep "Personel Ata". Pushed. Moved to Done.
- [x] `iLOr9Q5y` — Yellow incoming row priority text now colour-coded by level: Çok Yüksek/Critical = standard red (text-red-600), Yüksek = light red (text-red-400), others white. Added attentionPriorityColorClass helper. Pushed. Moved to Done.

## STATUS: Round 22 complete — Doing list drained.

## Round 23
- [x] `yyuspqnm` (reopened #4) — Reversed: now show the standard app scrollbar on the wallboard grid. Removed scrollbar-hiding (scrollbar-width:none + webkit display:none) so the global *::-webkit-scrollbar style applies; fixed-height layout (pinned pagination + internal scroll) kept. Pushed. Moved to Done.

## Round 24
- [x] `iLOr9Q5y` (reopened) — High-priority light red was too light (red-400) on yellow rows; darkened to red-500 (still distinct from VeryHigh red-600). Pushed. Moved to Done.

## Round 25
- [x] `L2NCcB6x` — Removed "Düşük" (Low) option from Rutin Görev Oluştur priority dropdown. Pushed. Moved to Done.
- [x] `at3oWVCQ` — Updated Talep Oluştur kind descriptions: internal→"Kendi biriminizde birim içi talep sürecini oluşturun.", external→"Başka bir birime gidecek talep sürecini oluşturun." (tr locale + fallbacks). Pushed. Moved to Done.
- [x] `q12UV1ZH` — Son Tarih DueDatePill empty value now "Onay Bekleyen" (was "Belirsiz"). Pushed. Moved to Done.
- [x] `TwGPN6Jv` — Görev Tipi pill: green (success) tone on "Rutin", neutral on "Atanmış". Pushed. Moved to Done.
- [x] `f9lbGfbT` — Reduced wallboard stat button height ~30% (padding 0.85→0.55rem, number font clamp ~2.4rem max, smaller label) to free vertical space for 10 rows. Pushed. Moved to Done.
- [x] `Zg7XTWZx` — Warning (last-day) DueDatePill now solid yellow #facc15/border #eab308/text #422006 matching the "Onaylanmış Talepler" chip (was pale cream). Pushed. Moved to Done.
- [x] `ZsEvcCnJ` — Unified cancel buttons to "İptal/İade" in Görevlerim (TasksPage now always shows choose step) + Birime Gelen. İade option shown but passive (opacity/cursor + onClick guard, pointer-events kept) with "İade yapılamaz" hover tooltip when not returnable: TasksPage internal/routine (canReturn false), Incoming Reporter rows (supersedes gjVHpVxO hide→disable). Pushed. Moved to Done.
- [x] `pBpL8KSA` — Staff Görevlerim: tasks from Reporter requests now render a full-yellow (.row-attention) row and the İptal/İade button is passive (opacity/cursor + onClick guard + "İptal yetkiniz yok" tooltip) since staff can't cancel them. Added CreatedByRoleCode (job creator role) to TaskSummaryResponse + GetTasksQuery + FE Task type. Pushed. Moved to Done.

## STATUS: Round 25 complete — Doing list drained (8 cards).

## Round 26
- [x] `Vy58VVgv` — Follow-up to pBpL8KSA (G-2026-43 not yellow). Verified code is correct & on main: GetTasksQuery populates TaskSummaryResponse.CreatedByRoleCode from the job creator's RoleCode (same pattern as working gjVHpVxO on JobSummary), FE row applies .row-attention when createdByRoleCode==='Reporter'. Root cause: the round-25 backend change (TaskSummaryResponse field) requires the API to be rebuilt/restarted; the older incoming-list Reporter features work off an earlier deploy. No code change needed. Moved to Done — needs `docker-compose up -d --build api` (or dotnet restart) to take effect.
- [x] `Zr0yIf3d` — Clarifies pBpL8KSA: grid İptal/İade button now opens the popup (reverted grid-button disable), and inside the popup the "Görevi İptal Et" + İade options are passive (opacity/cursor + onClick guard + "İptal/İade yetkiniz yok" tooltip) for Reporter-originated tasks. Yellow row kept. (Depends on round-25 TaskSummary.createdByRoleCode → needs API rebuild.) Pushed. Moved to Done.

## STATUS: Round 26 complete — Doing list drained.

## Round 27
- [x] `TwGPN6Jv` (reopened) — Reversed: green (success) tone now on "Atanmış", neutral on "Rutin". Pushed. Moved to Done.
- [x] `Zg7XTWZx` (reopened) — Warning date pill now amber #fbbf24/border #f59e0b matching the wallboard Son Tarih yellow (was chip #facc15). Pushed. Moved to Done.
- [x] `taOkj8Gu` — İptal/İade not passive when a manager assigned the Reporter task to themselves: isReporterTask now `createdByRoleCode==='Reporter' && !isManagerLike`, so managers keep cancel/return; only staff are restricted. Pushed. Moved to Done.

## STATUS: Round 27 complete — Doing list drained.

## Round 28 (manual check after stop request)
- [x] `QGCJLtWm` — "Görevi Yönlendir" (task-route-button) forced light-blue with !important (Button primary variant's green bg utility was overriding the components-layer class). Pushed. Moved to Done.
- [x] `EH7MK87u` — Incoming "Personel Ata" → "Onayla" for all active external (from another dept) requests, not just Reporter. Pushed. Moved to Done.
- [x] `ZsEvcCnJ` (reopened) — Standard-user requests now show active İade in the popup: TasksPage choose-step İade passive only for Reporter tasks (removed the internal/routine !canReturn restriction); IncomingRequests already showed active İptal Et + İade Et for non-Reporter. Pushed. Moved to Done.

## Round 29 (manual check)
- [x] `8xnSiTR5` — Görevi Yönlendir user dropdown now excludes the current task assignee (returnDeptUsers filters out the routed task's assignedUserId when directRoute). Pushed. Moved to Done.

## Round 30
- [x] `4jiu9dpb` — Birime Gelen yönlendirilmiş talep satırında Talep No yanında koyu turkuaz yönlendiren birim + bullet + yönlenme sebebi gösterildi; banner araması bu metni de tarıyor.
- [x] `bAumvBgX` — Yönlendirilmiş dış birim talebi detayında `Talebi Yönlendir` butonu gizlendi; yeniden yönlendirme UI’dan kapanıyor.

## Round 31
- [x] `phqjfjcn` — Yönlendirilmiş talepten atanan görevlerde TaskSummary `forwardReason` taşınıyor; personel/görev gridindeki Bağlı Talep No yanında koyu turkuaz `(Yönlendirilen Talep)` etiketi, görev detayındaki İlgili Talep Detayları içinde `Talebin Yönlenme Sebebi` satırı gösteriliyor.

## Round 32
- [x] `4jiu9dpb` (reopened) — Birime Gelen detay popup'ında `Talebin Yönlenme Sebebi` değeri artık koyu turkuaz `Talebi Yönlendiren Birim • yönlenme sebebi` formatında gösteriliyor; yönlendiren birim `requestedByUserId` üzerinden çözülüyor.

## Round 33
- [x] `4jiu9dpb` (reopened #2) — Birime Gelen grid Talep No yanında tekrar koyu turkuaz `(Yönlendirilen Talep)` rozeti gösteriyor; yönlenme sebebi yalnız detay popup içinde kalıyor.
- [x] `StfNPmMP` — Detay popup `Talebin Yönlenme Sebebi` değeri koyu turkuaz kalıp bold olmayan metne çekildi.
- [x] `Ta9QyzXj` — Ortak `.detail-modal-shell` ölçüsü Taleplerim popup ölçüsüne alındı; Birime Gelen/Birimden Giden/Görevlerim/Birimdeki/Personelimin detay popupları aynı boyuta hizalandı.

## Round 34
- [x] `rUud298x` — Görev detay popup'ındaki `İlgili Talep Detayları > Talebin Yönlenme Sebebi` değeri koyu turkuaz `Talebi Yönlendiren Birim • sebep` formatına alındı.

## Round 35
- [x] `rUud298x` (reopened) — Yönlendirilmiş görevlerde `Bağlı Olduğu Talep No` hücresi tam genişlikte ortalandı.
- [x] `DSlHXxSc` — Görev detayındaki `İlgili Talep Detayları > Talep No` satırında `Birim Dışı` etiketinden sonra koyu turkuaz `(Yönlendirilen Talep)` rozeti gösteriliyor.
- [x] `E3RyXkox` — Bildirim başlıklarında `İşlem gerçekleşti` fallback'i kaldırıldı; eksik audit action mapping'leri ve entity bazlı anlamlı fallback eklendi.

## Round 36
- [x] `rUud298x` (reopened #2) — Yönlendirilmiş görev gridlerinde `(Yönlendirilen Talep)` rozeti `Bağlı Olduğu Talep No` değerinin alt satırına alındı ve ortalı kaldı.
- [x] `hqzpuTDn` — Bildirim başlığında `Talep yönlendirildi` metninin aksiyon kısmı bold vurgulanıyor.

## Round 37
- [x] `gMRPRmkO` — Üst Düzey Yönetici (`Reporter`) dashboard'ında `Vatandaş Talep Kanalları` pie chart'ı açıldı; backend `citizen-channels` rol kapısı Reporter'ı da kabul ediyor. Birim yöneticisi (`Manager`) görünümü mevcut chart ile korunuyor.
- [x] `gMRPRmkO` (reopened) — `Vatandaş Talep Kanalları` sayımı rol kapsamına alındı: Üst Düzey Yönetici tüm tenant VT taleplerini, Birim Yöneticisi yalnız kendi aktif/kapsam birimine gelen VT taleplerini kanal kırılımıyla görür.
- [x] `6DfZU3kf` — Reporter `Birimlerde Bekleyen Talepler` grafiği dış birim hedef linklerini `PendingOwnerApproval` + `PendingExternalApproval` statülerinde hedef birim adına göre sayıyor; drilldown aynı kapsamı kullanıyor.
- [x] `nDHm4SMs` — Manager `Vatandaş Talep Kanalları` grafiği VT kanalını `SocialMessage.JobId + CitizenRequestNumber` üzerinden buluyor; `SourceRefId` eksik/uyumsuz olduğunda grafik boş kalmıyor.
- [x] `gzrWNfu4` — Reporter dashboard pie chart drilldown popup'ı Taleplerim detay popup'ıyla aynı `.detail-modal-shell` ölçüsünü kullanıyor.
- [x] `oVHYh7ew` — Reporter dashboard pie chart drilldown gridine `İşlemler` sütunu ve `Detaylar` butonu eklendi; buton ilgili talebi salt-okunur `MyRequestDetailModal` popup'ında açıyor.

## Round 30 (manual check)
- [x] `QGCJLtWm` (reopened) — Görevi Yönlendir button now a real blue (#0ea5e9 bg / #0284c7 border / white text, hover #0284c7) — previous light blue too light. Pushed. Moved to Done.
- [x] `7RspesWl` — Added "Durum" column after Başlık in the İptal/İade Talepler (cancelled/rejected) views of Incoming/Jobs/Tasks grids, showing İptal (Cancelled) vs İade (Rejected/RevisionRequested). Added cancelReturnStatus i18n key (tr/en). Pushed. Moved to Done.
- [x] `X705MbI5` — Added top-right X close icon to the task İptal/İade/Yönlendir modal (closeReturnModal). Pushed. Moved to Done.

## Round 31 (manual check)
- [x] `X705MbI5` (reopened) — Route/return modal X close icon hover now red (hover:bg-red-50 hover:text-red-600); for directRoute (Görevi Birim İçi Yönlendir) the "Geri" button reads "Çıkış" and closes. Added common.exit (tr/en). Pushed. Moved to Done.
- [x] `7RspesWl` (reopened) — Durum column now shows plain "İptal"/"İade" (was "İptal Et"/"İade Et" from jobs.actions keys) in Incoming/Jobs/Tasks. Pushed. Moved to Done.

## Round 32 (manual check)
- [x] `7RspesWl` (reopened) — Durum column now a FilterableTh (sort + filter) in Incoming/Jobs/Tasks; added cancelReturnStatus to each grid's column accessor (İptal/İade). Pushed. Moved to Done.
- [x] `pE3EAIQ7` — Removed Son Tarih column from the İptal/İade (cancelled/rejected) views in Incoming/Jobs/Tasks. Pushed. Moved to Done.
- [x] `8J3uzZuF` — Görevlerim choose popup İade button relabeled "Görevi İade Et" (İptal already "Görevi İptal Et"); routing redirect label kept. Pushed. Moved to Done.
- [x] `ZsEvcCnJ` (reopened) — Incoming İptal/İade popup buttons: cancel action "İptal" (was "İptal Et"), dismiss "Vazgeç" (common.dismiss, was colliding with common.cancel="İptal"); İade Et unchanged. Added common.dismiss + tasks.actions.returnTask (tr/en). Pushed. Moved to Done.

## Round 33 (manual check)
- [x] `11N4MFvZ` — Pending-approval İptal prompt confirm button now "İptali Onayla" (was default "Onayla"). Pushed. Moved to Done.
- [x] `7RspesWl` (reopened #2) — Durum column now sortable: injected cancelReturnStatus property onto rows (Incoming/Jobs/Tasks) so useSortable obj[sortKey] works; filter already via column accessor. Pushed. Moved to Done.
- [x] `u5coQlbm` — Added red-hover X close icon (top-right) to shared PromptDialog + ConfirmDialog and the Incoming cancel/return + staff-assign modals (route modal already had it). Pushed. Moved to Done.
- [x] `qpgXDcLh` — "Görevi İade Et" now returns directly to the task owner (görev sahibi) without the routing screen: new 'returnOwner' step (reason only) → requestTaskRevision(taskId, reason, ownerUserId) → RevisionRequested with owner as approver. Added OwnerUserId to TaskSummaryResponse + GetTasksQuery + FE Task type. Reporter routing case keeps the 'return' (Görevi Birim İçi Yönlendir) screen. Pushed. Moved to Done.

## STATUS: Round 33 complete — Doing list drained.

## Round 34 (manual check)
- [x] `IM1wf1dA` — Wallboard: added red "Çıkış" button next to "Yenile" → navigates to home (/). Pushed. Moved to Done.
- [x] `eXTCjF9l` — Wallboard rows for Reporter-originated tasks now amber (#fbbf24, dark text) via .reporter-row (item.isReporterRequest from job.createdByRoleCode). Pushed. Moved to Done.

## Round 35 (manual check)
- [x] `7RspesWl` (reopened #3, filter) — Column filters were case-broken for Turkish "İ" (İptal/İade) because useColumnFilters.matchesFilters used default toLowerCase(); switched to toLocaleLowerCase('tr'). Fixes Durum filter (and all column filters) for Turkish text. Pushed. Moved to Done.
- [x] `MrqUHoyC` — Bildirimler bell now reflects all request/task lifecycle changes: GetNotificationsQuery merges real (push) notifications with an audit-log-derived feed for the current user's own jobs + assigned/owned/created tasks. AuditLog Action mapped to Turkish titles (Talep/Görev oluşturuldu/onaylandı/iptal/iade vb.), message from Notes/Details + actor, link to /my-requests|/my-tasks. Audit entries marked read so they don't inflate the unread badge. Backend-only (bell renders the contract). Pushed. Moved to Done.

## STATUS: Round 35 complete — Doing list drained.

## Round 36 (manual check)
- [x] `UWHsvfFj` — Removed İade from the cancel flow: grid "İptal/İade" buttons → "İptal" in TasksPage + IncomingRequests; clicking goes straight to the cancel-reason popup (TasksPage openReturnModal → 'cancel' step; IncomingRequests openCancelReturn → prompt). Task popup keeps "Görev" wording; request popup says "Talebi İptal Et" (Talep, not Görev). Reporter cancel restriction preserved (staff button passive). Choose/İade-Et UI now unreachable. Pushed. Moved to Done.

## STATUS: Round 36 complete — Doing list drained.

## Round 37 (Jun 15 — Doing list, 8 cards)
- [x] `#377` (6a2e8e13) — Bell unread count now a round red badge with white number (was bare red text); rounded-full bg-red-600 text-white ring-2 ring-white. NotificationBell.tsx.
- [x] `#441` (6a304f84) — Birim Dışı Talep Oluştur coordination texts: "Koordineli Birimler"→"Koordine Departmanlar", placeholder "Birim/Müdürlük seçin"→"Koordine Departman seçin", help "...ek birimler."→"...ek departmanlar." Same strings aligned in IncomingRequests coordinated modal. CreateRequestPage + IncomingRequestsPage.
- [x] `#436` (6a300106) — JobsPage detail popup coordination button "Koordine Birim Ekle"→"Koordine Departman Ekle" (heading was already correct).
- [x] `#442` (6a3051fd) — Request detail popup (Taleplerim/Birime Gelen/Birimden Giden) bottom section now 3 columns: Koordine Departman Ekle | Adres Bilgileri (opsiyonel adres alanları, veri varsa) | Ekler/Fotoğraflar. Added renderJobAddressInfo + Adres section for non-coordination (staff) viewers. JobsPage.
- [x] `#438` (6a304a70) — Task detail popup: removed the redundant header "Görevi Yönlendir" button (the inline "Görevi Yönlendir" column does the same routing); enlarged that section's heading/help/select/button (text-2xl, h-12 select, size lg full-width button). TasksPage.
- [x] `#431` (6a2ff8d1) — Removed the standalone JobsPage "Birime Gelen Talepler" list page (duplicate of /incoming-requests): /request-details with no jobId now redirects to /incoming-requests?kind=all; closing a detail in external mode returns to /incoming-requests (or /social for social context); GlobalSearchBar external results open the detail directly with jobId. JobsPage + GlobalSearchBar.
- [x] `#440` (6a304dc0) — Pending requests now surface in notifications: NotificationAudience.GetManagerPendingJobIdsAsync adds a manager's pending incoming ("Onay Bekleyen Talepler") + outgoing ("Bekleyen Talepler") jobs (status Pending(Owner|External)Approval where their managed dept is owner or Target) to the visible-entity set, so both the bell feed AND unread count include them consistently; their "Detay" opens the approvable incoming detail. Backend: NotificationAudience + GetNotificationsQuery.
- [x] `#439` (6a304cae) — Notifications: row click no longer navigates; only the "Detay" button opens the detail (and marks read). Detail popups (Jobs/Tasks z-[120]) now layer ABOVE the notifications modal (z-100) so the notifications popup stays behind. NotificationBell + JobsPage + TasksPage.

### Verification (Round 37)
- Frontend `npm run build` (tsc -b + vite) — PASS.
- Backend `dotnet build` full solution — PASS (had to clear pre-existing runaway nested `bin/` recursion + stray `bin\Debug` literal dir in the Api project; unrelated to these changes).
- `npm run lint` — clean for all touched files (2 pre-existing errors remain in untouched RichTextEditor.tsx / date-time-picker.tsx).
- Runtime E2E NOT performed: no demo seed is configured in any appsettings (`SeedData:EnableDemoData` unset → off), so a fresh DB has no managers/requests/notifications to exercise cards #431/#440/#439 without heavy manual data setup. Note: this contradicts CLAUDE.md which claims demo seed is on in dev config.

## STATUS: Round 37 complete — Doing list drained (8 cards).

## Round 38 (#443 — arrived mid-session, user chose "implement now")
- [x] `#443` (6a30569e) — Vatandaş Talepleri redesign: removed the inline Müdürlük dropdown, İş başlığı input, Yönlendir/Sil/İşe çevir buttons and the "Konuşmayı Aç" link + slide-in conversation. Each unconverted citizen message now has a single "Talep Oluştur" button that opens a new `CitizenRequestModal` — a two-pane pop-up with the related WhatsApp conversation (ConversationPanel) on the left and the full "Birim Dışı Talep Oluştur" form on the right (Talep Başlığı, Talebin Gideceği Birim, Koordineli + Koordine Departmanlar, Öncelik, Proje, Başlangıç/Son tarih, Adres, Açıklama). Submit creates an ExternalUnit job linked to the message. Backend: extended ConvertSocialMessageToJobCommand/Request + controller to accept RequestType/TargetDepartmentIds/IsProject/StartDate/address; handler passes them to CreateJobCommand (defaults preserve old Citizen behavior). FE: new CitizenRequestModal.tsx, api client convert payload extended, SocialMessagesPage rewired. Converted rows keep "Detaylar".
  - Verification: frontend build PASS, backend Api build PASS, lint clean for touched files. Runtime E2E not run (no demo seed → no social messages/conversations to exercise without manual setup).

## STATUS: Round 38 complete — Doing list drained.

## Round 39 (live review feedback on Round 37 work)
- [x] `#438` (reopened) — Round-37 enlargement was too big; shrank the task-detail "Görevi Yönlendir" section back down (h3 text-2xl→text-base, removed helper text-base / select h-12 text-base / full-width lg button → default field-select + size sm). TasksPage.
- [x] `#445` — Notification row click now marks the notification read only (no navigation); detail still opens solely via the "Detay" button (refines Round-37 #439 where the row did nothing). NotificationBell.
- [x] `#444` — Detail popup opened from a notification must appear above the notifications modal and, on X, leave the notifications open. Root cause: detail modals render inside the content `zoom` stacking context, so a z-index alone can't lift them above the body-portaled notifications modal. Fix: portal the Tasks + Jobs detail modals to `document.body` (same technique the notifications modal already documents) at z-[120] > notifications z-[100]; closing the detail never touches the notifications modal. TasksPage + JobsPage.
  - Verification: frontend build PASS, lint clean for touched files. Runtime not exercised (no demo seed). Note: portaling the detail modals also makes them render at full viewport scale (was content-zoom ~0.81) — intended/acceptable for a focal overlay.

## STATUS: Round 39 complete.

## Round 40
- [x] `#446` — "Birim Dışı Talep Oluştur" target dropdown placeholder "Birim/Müdürlük seçin" → "Departman seçiniz" (CreateRequestPage); aligned CitizenRequestModal target placeholder to the same key. Build PASS.

## Round 41
- [x] `#447` — Bell unread badge nudged a bit further out (-right-2.5/-top-2.5 → -right-3.5/-top-3.5). NotificationBell.
- [x] `#443` (reopened, no feedback) — Likely cause: CitizenRequestModal rendered inside the content `zoom` stacking context (same issue as #444), so the popup appeared mis-scaled/clipped. Fix: portal CitizenRequestModal to document.body. Build PASS. If the real issue was different, awaiting clarification.

## Round 42 (direct feedback)
- [x] Detay popups too tall after the #444 portal (scale went 0.81→1.0). Lowered Jobs + Tasks detail modals from forced `h-[92dvh] max-h-[92dvh]` to `max-h-[80dvh]` (caps + sizes to content). Build PASS. (Citizen "Talep Oluştur" popup left as-is — out of scope of "Detay" popups.)

## Round 43 (new Doing cards)
- [x] `#462` — Detay popups (Jobs + Tasks detail modals) height-only bump max-h-[72dvh] → max-h-[80dvh] (notification list modal left at 72dvh — it's bell-opened, not a Detay popup). JobsPage + TasksPage.
- [x] `#459` — Manager Taleplerim "Birim Dışı Onay Bekleyen Talepler" grid was empty: filterMyRequests external-pending required status PendingExternalApproval AND hasPendingTargetDepartment(job, activeDept) — but in Taleplerim the active dept is the OWNER (never a target), so it always excluded everything; it also missed the owner-approved-awaiting-target-staff state. Fixed: external-pending now = ExternalUnit && (PendingExternalApproval || (Active && taskCount===0)) && !overdue (mirrors what the target manager sees in Birime Gelen → Onay Bekleyen). Removed now-unused hasPendingTargetDepartment helper. JobsPage. Build + lint PASS.

## Round 44
- [x] `#463` — Detay popup coordination block: shrank "Koordine Departman seçin" placeholder font (new MultiSelectDropdown triggerClassName prop → text-xs) and narrowed the "Koordine Departman Ekle" button (size sm). JobsPage + multi-select-dropdown.
- [x] `#453` — Yönetici Notu: added Job.ManagerNote (+ migration AddJobManagerNote), SetJobManagerNoteCommand + POST /jobs/{id}/manager-note, JobDetailResponse.ManagerNote. FE: editable note (textarea + green "Ekle") in Birimden Giden → Bekleyen detail while target hasn't approved (PendingOwnerApproval/PendingExternalApproval/Active+noTasks); read-only display in Birime Gelen (incoming) detail. JobsPage + api client + types. Build (FE+BE) + lint PASS.

## Round 45
- [x] `#452` — Düzenle (edit) flow for pending requests. JobsPage Taleplerim list: light-turquoise "Düzenle" button right of "Detaylar", shown while editable (isPreApprovalStatus OR manager Active+taskCount0); navigates to /requests/new?kind=…&editJobId=…. CreateRequestPage edit mode: prefill external/internal form from job (title/desc/priority/dates/isProject/address + target+coordinated from Target depts), submit calls updateJob (button label → "Güncelle"), default owner-dept effects guarded so prefill isn't clobbered. Backend: UpdateJobCommand/Request/controller expanded with IsProject/Neighborhood/Street/OpenAddress + TargetDepartmentIds reconciliation (pre-approval external only; replace Target rows, keep Owner). Build (FE+BE) + lint PASS. Note: runtime not exercised (no seed); target-dept reconciliation guarded to pre-approval.

## Round 46 (5 cards)
- [x] `#462` (reopened, screenshot) — Detay popups grew unbounded tall on 27" (80dvh≈1152px). Capped absolute height: max-h-[min(85dvh,52rem)] (Jobs+Tasks) so big monitors stay compact like the screenshot; small screens still use 85dvh.
- [x] `#457` — Manager Taleplerim "Yapılmakta Olan Taleplerim" chip active bg orange→yellow (new .scope-chip--in-progress-yellow; applied when in-progress && isManagerLike). globals.css + JobsPage.
- [x] `#464` — Detay popup Koordine Departman MultiSelectDropdown now opens upward (new openUp prop → bottom-full mb-2). Personel seçiniz is a native <select> (browser auto-positions upward near viewport bottom).
- [x] `#465`+`#466` — Yönetici Notu moved from a row below into the coordination grid as the 3rd column (right of Adres Bilgileri); grid becomes 4 cols (Koordine|Adres|Yönetici Notu|Ekler) when shown. Birimden Giden→Bekleyen: editable. Birime Gelen: read-only — shows the note, or "Yönetici Notu girilmemiş" when empty.
- Build (FE) + lint PASS. Runtime not exercised (no seed).

## Round 47 (4 cards)
- [x] `#469` — Taleplerim "Düzenle" button background light→dark turquoise (bg-teal-700). JobsPage.
- [x] `#467` — Manager note "Ekle" now shows an info popup "Notunuz Eklendi" (ConfirmDialog hideCancel) after save. JobsPage.
- [x] `#464` (reopened) — Görevi Yönlendir "Personel seçiniz" converted from native <select> to new SingleSelectDropdown with openUp (opens upward). TasksPage + single-select-dropdown.tsx.
- [x] `#468` — Yönetici Notu column now shows in ALL request detail contexts (showManagerNoteColumn = isRequestDetailContext; read-only "Yönetici Notu girilmemiş" when empty). In the Task detail, added a read-only Yönetici Notu column (parent job's note) right of Atama Geçmişi (grid 3→4 cols for managers). JobsPage + TasksPage.
- Build (FE) + lint PASS.

## Round 48
- [x] `#470` — Manager's own Birim İçi (internal) request assigned to self/staff didn't show in "Yapılmakta Olan Taleplerim": the in-progress manager filter required hasApprovedTargetDepartment (only valid for external). Now internal Active+taskCount>0 jobs qualify directly (requestType==='InternalUnit' || hasApprovedTargetDepartment). JobsPage. Build + lint PASS.

## Round 49 (2 cards — print popup)
- [x] `#565` — Print window height now matches the detail popup behind it. Both print fns measure the open detail modal (`document.querySelector('.detail-modal-shell').offsetHeight`, fallback 832) and pass it to `getCenteredPopupFeatures(820, …)` instead of the fixed 832. JobsPage + TasksPage.
- [x] `#570` — Reverted regressions from "Clean print popup chrome" (21926e4): removed `@page{margin:0}` (it zeroed page margins → killed left/right alignment AND the browser's default "1/1" page-number footer), and restored the `.footer` CSS + `<div class="footer">Yazdırma tarihi: …</div>`. Matches the pre-regression state (da2390d). JobsPage + TasksPage.
- Build (FE) + lint PASS. Runtime not exercised (no seed; print needs an open detail modal with data).

## Round 50 (1 card — print chrome)
- [x] `#571` — Remove the browser's native print header/footer (top-left date, top-center "about:blank" title, bottom-left "about:blank" URL) while keeping a "1/1" page number. These are all the browser's all-or-nothing print chrome (only toggled by `@page` margin), so: re-added `@page{margin:0}` to suppress ALL native chrome; restored left/right (and top/bottom) margins via `@media print{body{padding:1.5cm}}`; and rendered our own print-only bottom-right `.page-number` ("1 / 1"). Decided with the user (native "1/1" can't be kept while removing the about:blank/date). JobsPage + TasksPage. Build (FE) + lint PASS.
  - Caveat: the custom "1 / 1" is a fixed bottom-right indicator, accurate for the typical single-page printout; a multi-page print would repeat "1 / 1" (no cross-browser way to paginate counters in Chrome).

## Round 51 (3 cards)
- [x] `#573` — Print → Save as PDF filename was "download". Set the print doc `<title>` to the number (TasksPage → `taskDisplayNumber` / Görev No, JobsPage → `jobDisplayNumber` / Talep No). Title is still hidden from the printout (suppressed by `@page{margin:0}` from #571) but drives the PDF filename. JobsPage + TasksPage.
- [x] `#572` — Enlarged two helper texts (cancel-request "…neden belirtiniz." + route-within-unit "Görev sadece aynı birim içinde yönlendirilebilir.") via inline `fontSize:0.85rem` so only these `.helper-copy` instances grow (base is 0.76rem / 0.66rem in the zoomed shell — global change avoided). JobsPage + IncomingRequestsPage (cancel popup) + TasksPage (route popup).
- [x] `#574` — Address labels (Mahalle, Cadde / Sokak / Bulvar, Açık Adres) bumped `text-xs`→`text-sm` in CreateRequestPage `renderAddressFields` (shared by internal + external forms).
- Build (FE) + lint PASS.

## Round 52 (2 bug cards)
- [x] `#576` — Notifications → task detail showed Görev No as `taskId.slice(0,8)` hash and Atanan as a raw user GUID. Root: `TaskDetailResponse` lacked the number + display names. Added `AssignedDepartmentName`, `AssignedUserDisplayName`, `TaskNumber`, `TaskNumberYear` to the contract (appended — no positional reshuffle), resolved them in `GetTaskByIdQuery`, mirrored on FE `TaskDetail` type, and updated `NotificationBell` (`formatTaskNumber` → `G-{year}-{n}`; Atanan → displayName ?? deptName ?? '—'). BE + FE build + lint PASS.
- [x] `#577` — Görevlerim › Tüm Görevlerim: empty search collapsed the grid headers (overlap). Root: `my-tasks-all-table` uses `table-layout:fixed` (card 548); the empty `colSpan={99}` row inflates the column model under fixed layout and squeezes the `nowrap` headers. Fix: add `data-table--empty` class when `pagedTasks.length===0` and override to `table-layout:auto` for that case (matches the working Jobs empty grid). TasksPage + globals.css. Build + lint PASS.

## Round 53 (2 cards)
- [x] `#578` — Enlarged the task-cancel popup helper "Görevi iptal etmek için neden belirtiniz." (TasksPage:1386) via inline `fontSize:0.85rem` (same treatment as #572; the IncomingRequestsPage instance was already covered by #572).
- [x] `#579` — Banner 1st line (kicker) + 3rd line (subtitle) enlarged. Split `.page-kicker` out of the shared shell override so only the banner kicker grows (0.66→0.76rem), bumped `.page-subtitle` shell size 0.78→0.88rem, and base `.page-kicker` 0.72→0.8rem. globals.css. Build + lint PASS.

## Round 54 (1 feature card)
- [x] `#575` — Routine tasks: Adres Bilgisi + Dosya/Fotoğraf on the create form, and Adres Bilgileri + Ekler/Fotoğraflar in the Görevlerim routine detail. Key insight: CreateRoutineTask already creates a synthetic Job (SourceType=Routine) that has the address fields; attachments use the Task bucket (same as the existing complete-card uploader, card 528).
  - BE: added Neighborhood/Street/OpenAddress to `CreateRoutineTaskRequest` + `CreateRoutineTaskCommand` (optional), set on the Job in the handler, passed through in `TasksController.CreateRoutine`. No migration (Job already has address fields).
  - FE: `api.createRoutineTask` signature + RoutineTaskPage (address fields mirroring CreateRequestPage + pendingFiles photo upload → `uploadTaskAttachment` after create). TasksPage detail: new routine-only 2nd row with Adres Bilgileri (from parentJobDetail, "Adres bilgisi girilmemiş." when empty) + read-only Ekler/Fotoğraflar (`taskDetail.attachments`, empty "Rutin Görev için ek/fotoğraf bulunmamaktadır.", amber lock "Rutin görev tamamlandığı için sonradan Ek/Fotoğraf eklenemez." when Completed). New i18n keys attachments.routineEmpty/routineLocked (tr+en).
  - BE + FE build + lint PASS. Runtime not exercised (no seed).

## Round 55 (1 card)
- [x] `#580` — Notification "Detay" now deep-links to the real page popup instead of the bell's own inline popup: task → `/my-tasks?view=all&taskId=<id>` (Görevlerim opens the task detail), job → `/my-requests?view=all&jobId=<id>` (Taleplerim opens the request detail). `handleNavigate` in NotificationBell now uses `useNavigate` + `parseNotificationDetailTarget`, closing the dropdown/modal. The bell's inline detail popup is now unreachable (flagged for cleanup). Build + lint PASS.

## Round 56 (3 cards)
- [x] `#581` — Explicitly block dangerous file extensions on upload (.exe, .bat, .msi, .dmg, .iso, .tar, .xz, … 30 total). Added a `BlockedExtensions` denylist to `UploadAttachmentCommandHandler`, checked before the allowlist with a security message. Note: the existing allowlist (jpg/png/pdf/Office only) already rejected these — the denylist is explicit defense-in-depth. BE build PASS.
- [x] `#582` — Routine create form: aligned Adres Bilgisi + Dosya/Fotoğraf layout to match Talep Oluştur exactly (single group: Mahalle|Cadde row, then Açık Adres|Upload row) instead of two separate columns. RoutineTaskPage. Build + lint PASS.
- [x] `#583` — Routine detail Adres Bilgileri: headings now side by side (values beneath) via `flex flex-wrap` instead of the stacked `dl space-y-2`. TasksPage. Build + lint PASS.

## Round 57 (1 card)
- [x] `#584` — Birime Gelen Talepler grid: "Talep Yeri / Oluşturan" header now renders on two lines without the slash ("Talep Yeri" / "Oluşturan"). Single shared table header (line 658) → two `t()` calls with `<br/>`; added `incomingRequests.columns.requestLocation` + `.creator` keys (tr+en). Build + lint PASS.

## Round 58 (3 cards — Doing batch)
- [x] `#594` — Wallboard ("Ekrana yansıt") Görev No column was missing the `G-` prefix (showed `2026/98`). Added a dedicated `formatTaskNumber` → `G-{year}-{n}` in WallboardPage, aligning the wallboard with the app-wide task-number format (also normalised the `/` separator to `-` for consistency with TasksPage/NotificationBell). jobNumber (unused in render) keeps the generic `formatNumber`.
- [x] `#593` — Balanced title wrapping in all gridviews: long `Başlık` text now splits ~half/half across lines instead of orphaning words. Added `text-wrap: balance` to `.cell-title` (Tasks/Jobs/IncomingRequests grids) and switched `.wallboard-row-title` from nowrap+ellipsis to `white-space:normal` + `overflow-wrap:break-word` + `text-wrap:balance` (wallboard). globals.css only.
- [x] `#589` — "Yeni" blinking green badge under the Görev Tarihi value in Görevlerim while the task's assignment-to-staff date is still today. Derived `AssignedAtUtc` (latest AssignmentHistory `ToUserId == AssignedUserId`, covers Assign + Claim) as a no-migration projection in `GetTasksQuery`; added optional trailing `AssignedAtUtc` to `TaskSummaryResponse`. FE: `Task.assignedAtUtc`, `isAssignedToday()` gate (only `isMyTasksView`), `.task-new-badge` blink keyframe (`@keyframes ccc-blink`, respects `prefers-reduced-motion`), `tasks.badges.new` i18n (tr/en).
- BE build + FE build + lint + 10 backend tests PASS. Runtime not exercised (no seed; needs tasks assigned today / open wallboard items).

## Round 59 (1 fix — notification deep-link)
- [x] Notification "Detay" for a **görev** only opened the Görevlerim popup when the task was in the user's "mine" list (`tasks.find` in TasksPage auto-open effect) — so notifications about tasks **not assigned to the viewer** opened nothing. Talep already worked because JobsPage fetches by id. Added `openTaskDetailById` fallback: when the deep-linked task isn't in the loaded list, fetch it by id (`api.getTaskById` — tenant-scoped, no auth gate) + parent job, derive the `selectedTask` summary, and open the same popup. Guarded with `autoOpenInFlightRef` + `!loading` so the common (in-list) path is unchanged. FE build + lint PASS.
  - The original "small inline popup" symptom was a stale PWA cache (deployed #580 code already navigates); this closes the remaining real gap.

## Round 60 (Doing batch 2)
- [x] `#597` — Cap gridview title wrap at **2 lines** (refines #593): `.cell-title` + `.wallboard-row-title` now use `display:-webkit-box` + `-webkit-line-clamp:2` (kept `text-wrap:balance` so a 2-line title still splits ~half; `.cell-title` gets `margin-inline:auto` to stay centered now that it's block-level). Verified via Chrome injection: short=1 line, medium=2, very-long clamped 2 (scrollHeight 74→clientHeight 37). globals.css only. FE build + lint PASS.

## Round 61 (Doing batch — 5 cards)
- [x] `#628` — Gridview "Son Tarih" altındaki **(Ek süre talebi)** işareti geri geldi. Kök neden: `061e033` "Preserve task status during extra-time approval" ek süre talebinde görev durumunu artık `RevisionRequested`'a çekmiyor (Assigned/InProgress kalıyor), oysa işaret `task.currentStatus === 'RevisionRequested'`'a bağlıydı → hiç görünmüyordu. Çözüm: `TaskSummaryResponse.HasPendingExtraTimeRequest` (Approvals'ta `TaskRevision`+`Pending` var mı) projeksiyonu GetTasksQuery'e eklendi; FE `Task.hasPendingExtraTimeRequest` + TasksPage işaret koşulu güncellendi. Şema değişmedi, migration yok.
- [x] `#629` — Tüm gridview'larda **Talep Tarihi** yönetici onayında değişiyordu. Kök neden: birim içi talep onaylanınca (`ApproveJobOwnerCommand` → `EnsureOwnerTasksAsync(... utcNow)`) görevler o an oluşturuluyor; IncomingRequestsPage `toInternalRow` ise "Talep Tarihi" için `task.createdAtUtc` (=onay anı) kullanıyordu. Çözüm: `TaskSummaryResponse.JobCreatedAtUtc` (bağlı talebin oluşturulma tarihi) projeksiyonu eklendi; FE `Task.jobCreatedAtUtc`; `toInternalRow` artık `task.jobCreatedAtUtc ?? task.createdAtUtc`. (`approvedAtUtc` sütunu görev createdAt'inde kaldı — onay anı doğru.)
- [x] `#627` — Ek süre talebi reddedilince sağ alttaki balon yeşil yerine **kırmızı**. TasksPage toast state'i `{ message, type }` + `showToast(msg, type)` helper'ına çevrildi; sadece red akışı `'error'` (Toast bileşeni zaten error=rose desteği veriyordu).
- [x] `#630` — Ekler / Fotoğraflar bölümünde **önizleme (resim küçük görseli) kaldırıldı**; her yüklü dosya yalnızca FileText ikonu + adıyla gösteriliyor. AttachmentSection: `IMAGE_EXTENSIONS`/`isImageAttachment` + `<img>` dalı + gereksiz hover ad katmanı silindi.
- [x] `#612` — Vatandaş Talepleri banner altındaki WhatsApp butonu + gridview'ı. İnceleme: zaten `da84d7f` "Refine citizen request workflow" ile geri getirilmiş (WhatsApp ilk kanal çipi + gridview WhatsApp mesajlarını gösteriyor + "Yazışmalar" butonu; backend GetSocialMessagesQuery WhatsApp'ı hariç tutmuyor). HEAD = origin/main = deploy, kodda eksik yok — muhtemelen stale PWA cache. Kod değişikliği yapılmadı; kullanıcıya soruldu.
- BE build + FE build + lint PASS. Runtime exercise edilmedi (seed yok).

## Round 62 (1 card — reopened #551)
- [x] `#551` (reopened, T-2026-109) — Birime Gelen Talepler → Detaylar pop-up'ında açıklamada hâlâ düz **`&nbsp;`** görünüyordu. Önceki düzeltme (`2689926`, RichTextContent `decodeHtmlEntities`) yalnızca **düz metin** dalını çözüyordu; `<p>` etiketli açıklamalar rich-text dalından (`dangerouslySetInnerHTML`) geçiyor ve **çift kodlanmış** `&amp;nbsp;` düz `&nbsp;` olarak render ediliyordu. Kök neden: RichTextEditor `escapeHtml` `&`→`&amp;` yapıyor; düz metin içinde `&nbsp;` olan değer kaydedilince `&amp;nbsp;` oluyor. Çözüm: RichTextContent'e `normalizeNbsp` eklendi — tek/çift/çoklu kodlanmış `&nbsp;` ve gerçek U+00A0 baştan normal boşluğa indirgenir (`/&(?:amp;)*nbsp;/gi` + ` `), böylece hem düz metin hem HTML dalı düzelir. Meşru `&amp;` (AT&T) korunur. FE build + lint PASS; regex 6 senaryoda node ile doğrulandı. (Print yolu kart kapsamı dışı; salt-okunur display düzeltmesi tüm mevcut kayıtları da kapsar.)

## Round 63 (Doing batch — 4 cards; çoğu deploy'da mevcut, stale PWA cache şüphesi)
- [x] `#635` — Vatandaş Talepleri banner'ı diğer sayfalardan kısaydı çünkü `page-kicker` satırı yoktu (diğer sayfalar kicker+başlık+alt başlık 3 satır; social 2 satır). SocialMessagesPage header'a `<div class="page-kicker">{t('nav.social')}</div>` eklendi → yükseklik eşitlendi. FE build + lint PASS.
- [x] `#631` — Ekler/Fotoğraflar detay pop-up'ında dosyaya tıklayınca **inmiyordu**: kutucuk `<a href={statik /uploads}>` ile dosyayı indirmek yerine tarayıcıda açıyordu; yalnızca küçük ↓ butonu kimlik doğrulamalı gerçek indirme yapıyordu. Çözüm: tüm kutucuk artık `handleDownload` (api.downloadAttachment → blob → kaydet) tetikliyor; statik link + kullanılmayan `resolveAttachmentUrl` importu kaldırıldı. Yükleme progress bar'ı zaten vardı (5a52ab1, AttachmentSection satır 137-141). FE build + lint PASS.
- [x] `#621` — "WhatsApp konuşmaları gridview'de satır olmasın" + "whatsapp tamamen kaybolmuş". Grid'den hariç tutma zaten `1e36cc9` ile yapılmıştı AMA o commit WhatsApp'a erişimi de tamamen kaldırmıştı (çip + Yazışmalar butonu silindi, nav item yok → /whatsapp ulaşılamaz). Eksik parça buydu: SocialMessagesPage scope-chips'e MessageCircle ikonlu "WhatsApp Yazışmaları" çipi eklendi → `navigate('/whatsapp')` (konuşmalar grid satırı olmadan erişilebilir). `useNavigate` + `MessageCircle` geri eklendi; `whatsapp.navLabel` i18n (tr/en). FE build + lint PASS.
- [x] `#634` — Talep/görev süreçlerindeki değişiklikler ilgili tüm kullanıcıların **rozetinde uyarı** versin (kullanıcı: "gerçek okunmamış uyarı"). Olaylar zaten feed'de görünüyordu (AuditLog türevli) ama daima okundu işaretliydi → rozet saymıyordu. Çözüm (çift kayıt/​"tek tıkla çoklu azalma" hatası olmadan): `NotificationReadCursor` imlecini kullanarak imleçten sonraki + kullanıcının kendi yapmadığı AuditLog olayları okunmamış sayılır. `GetUnreadNotificationCountQuery` artık gerçek okunmamış + (ilgili entity'ler için imleç sonrası, aktör≠kullanıcı) AuditLog sayısını topluyor. `GetNotificationsQuery` türev satırların `IsRead`'ini imlece göre veriyor + `IsHistorical:true` işaretliyor. `NotificationResponse.IsHistorical` (trailing optional) eklendi; FE `AppNotification.isHistorical`; NotificationBell geçmiş satırları tek tek okumaz (`canMarkRead = !isRead && !isHistorical`), yalnızca "Hepsini okundu yap" imleci ilerletir. Rozet FE'de 30 sn'de bir poll'leniyor → olaylar ~30 sn içinde uyarı veriyor. BE build + 10 test + FE build + lint PASS. Migration yok.
- **KRİTİK build hotfix**: `301cccf` (paralel commit) `AttachmentsController.Download` içinde `CurrentContext.RequireTenantId()` kullanıyor ama `using CityCommunicationCenter.Application;` eklenmemiş → **backend HEAD'de derlenmiyordu**. Yani 301cccf'den beri backend deploy olmuyordu → indirme uç noktası canlı değildi (#631'in gerçek kök nedeni, stale cache değil). Eksik using eklendi; backend tekrar derleniyor.
- Not: #621/#631 stale cache değil, gerçek eksiklerdi (erişim noktası / tile indirme / backend derleme). #610 reprodüksiyonla doğrulandı (sorun yok). #612 zaten deploy'daydı.
- FE build + lint + BE build + 10 test PASS.

## Round 64 (Doing batch — 11 kart; gruplar halinde işleniyor)
- [x] `#641` — Talep onaylanınca bildirimde "CreatedTasks=N" teknik detayı görünüyordu (ApproveJobOwnerCommand Details, comment yoksa). GetNotificationsQuery `FormatNote` artık "CreatedTasks=" ile başlayan notları gizliyor.
- [x] `#639` — Bildirimde "Bir personele atandı" yerine atanan kişinin ismi. Kök: `CreateTaskCommand` denetim Details'i `"Assigned to user {guid}"` yazıyordu → FormatNote "Bir personele atandı". Artık `"Assigned to: {displayName}"` (target.DisplayName) yazılıyor → FormatNote "Atanan: {isim}". (Mevcut eski kayıtlar guid'li kalır; yeni atamalar ismi gösterir.)
- [x] `#644` — Tamamlanmış taleplerde Ekler/Fotoğraf kilit metni "Talep onaylandığı için..." yerine "Talep tamamlandığı için...". Yeni i18n `attachments.lockedCompletedRequest` (tr/en; mevcut `lockedCompleted` "Görev..." task içindi). JobsPage 3 kilit metni daluna Completed kolu eklendi.
- [x] `#632` — Üst düzey yönetici talebi hedef birime aktifken (Onay Bekleyen incoming) Ekler/Fotoğraf'ta "Talep onaylandığı için..." uyarısı çıkıyordu. Incoming (isRequestDetailContext) bağlamında kilit uyarısı artık yalnızca talep gerçekten kapandığında (Completed/Cancelled/Rejected) gösteriliyor; aktif/onay-bekleyen incoming talepte gösterilmiyor. Giden/Taleplerim bağlamı değişmedi.
- [x] `#640` — Bildirime tıklayınca okunmamış→okundu olmuyordu. Kök: #634'te eklediğim FE koruması (`canMarkRead = !isRead && !isHistorical`) geçmiş satırların tek tek okunmasını engelliyordu. Oysa backend `MarkNotificationReadCommand` audit id'lerini zaten işliyor (imleci o olayın zamanına ilerletir → o olay + daha eskiler okundu). `!isHistorical` koruması kaldırıldı; tıklama artık işliyor (#634 alert davranışı korunur). FE build + lint PASS.
- [x] `#648` — Taleplerim → Bekleyen detay başlığında "Talebi İptal Et"in soluna "Düzenle" butonu eklendi (tüm kullanıcılar, onay öncesi talep; `isMyRequestsView && isPreApprovalStatus`). Gridview'daki Düzenle ile aynı akış: `/requests/new?...&editJobId=`. FE build + lint PASS.
- [~] `#645`/`#647` — ATLANDI (kullanıcı kararı): "başkanlık seviyesi üst düzey yönetici" rol modeli yok (RoleCode yalnızca SystemAdmin/Operator/Manager/Staff/Reporter).
- [x] `#621` (yeni gereksinim) — Sol menüde Vatandaş Talepleri açılır grup olsun, altında "WhatsApp Konuşmaları" → /whatsapp. SidebarNav zaten `type:'group'` destekliyordu; AppShell navItemConfigs'e `children` alanı + reduce'da grup üretimi eklendi; social artık grup (parent /social + child /whatsapp, MessageCircle ikon). Banner altındaki WhatsApp butonu/ikonu önceki turda chip olarak eklenmişti (scope-chips). FE build + lint PASS.
- [x] `#652` — = #634 (okunmamış) + #640 (tıkla→okundu); kod zaten yapıyor (backend build düzeldikten sonra deploy edilebilir). Done'a taşındı.
- [~] `#650` — Detay pop-up'ında "İlgili Talep Detayları" başlığı üstüne border çizgisi (görsel polish). Görsel doğrulama gerektiriyor (app+auth+veri); ATLANDI/ertelendi.
- [x] `#653` — Taleplerim detayında Düzenle butonu artık her zaman görünür (Son Tarihi Geçmiş dahil): onay öncesi talepte aktif, değilse pasif (DisabledActionButton, "Bu kayıtta düzenleme yapılamaz"). #648'i genişletir. FE build + lint PASS.
- [x] `#649` — Taleplerim detay pop-up'ının en altına "Görev Detayları" bölümü eklendi (talebin görev(ler)i varsa): her görev için Görev No (G-yıl-n), Başlık, Atanan, Görev/Son/Tamamlanma Tarihi, Durum — Görevlerim'deki etiketli kutuya benzer. `detail.tasks` (JobDetail) verisinden, frontend-only. `getTaskStatusLabel` import edildi. FE build + lint PASS.
- [x] `#648` (reopened) / `#654` — Taleplerim detayındaki Düzenle butonu artık gridview'daki `canEdit` mantığını birebir yansıtıyor (`isPreApprovalStatus || (isManagerLike && (...))`) → standart olmayan kullanıcılarda da uygun durumlarda aktif; arka plan teal (bg-teal-700, gridview ile aynı), uygun değilse pasif. FE build + lint PASS.
- [x] `#655` — SocialMessagesPage'deki "WhatsApp Yazışmaları" çipi, başında WhatsApp marka ikonu (ChannelIcon) olan "WhatsApp" butonuna çevrildi (yine /whatsapp'a gider). Kullanılmayan MessageCircle importu kaldırıldı. FE build + lint PASS.
- [x] `#642`/`#643` — Görev/Talep Detayları'nda Durum'un yanına parantezde durumu belirleyen kullanıcı + tıklanabilir renkli not. Veri denetim kaydından türetildi (kullanıcı kararı, migration yok): BE `TaskDetailResponse.StatusActorDisplayName` (GetTaskByIdQuery: son TaskCancelled/TaskCompleted audit'in ActorDisplayName); `JobDetailResponse.StatusActorDisplayName`+`CompletionNote` (GetJobByIdQuery: iptal→JobCancelled/JobOwnerRejected actor; tamamlanmış→en son tamamlanan görevin notu+TaskCompleted actor; onay bekleyen→sahip birim yöneticisi). FE: Durum hücreleri JSX'e çevrildi — "(isim)" + kırmızı "İptal Notu" (job: cancelReason / task: revisionReason) ve yeşil "Tamamlama Notu" (job: completionNote / task: notes) → ConfirmDialog pop-up. i18n jobs/tasks.detail.cancelNote/completionNote (tr/en). BE build + 10 test + FE build + lint PASS. Runtime exercise edilmedi (seed yok).
- BE build + FE build + lint PASS.

## Round 65 (#645/#647/#648/#656 — "başkanlık seviyesi" daraltma)
- Kullanıcı netleştirdi: "Üst Düzey Yönetici" = Reporter rolü (UI etiketi), "başkanlık seviyesi" = **Başkanlık birimi**. Yani bu kartlar Reporter + departmentName === 'Başkanlık'.
- Doğrulama (kod): #645 zaten karşılanıyordu (JobsPage:571 reporter görünüm listesi external-pending içermiyor); #647/#648/#656 paralel commit `73aff14` ile uygulanmıştı ama `isReporter` (tüm reporterlar) ile.
- [x] Daraltma: `isPresidencyReporter = isReporter && user?.departmentName === 'Başkanlık'` helper'ı eklendi; grid + detay `canReporterEdit` artık `isPresidencyReporter` kullanıyor → her zaman aktif Düzenle yalnızca Başkanlık birimindeki Üst Düzey Yönetici'lere özel. #645 (external-pending) tüm reporterlar için zaten gizli bırakıldı (Başkanlık'ı kapsar; daraltmak Başkanlık dışı reporterlara yönetici görünümünü geri ekler → regresyon). FE build + lint PASS.

## Round 66 (Doing batch — 6 kart: #646 #633 #610 #638 #585 #637)
- [x] `#646` — Başkanlık seviyesi üst düzey yönetici (Reporter + Başkanlık birimi), Taleplerim → Bekleyen/Yapılmakta Olan/Son Tarihi Geçmiş detayında Ekler/Fotoğraflar bölümünde artık "Talep onaylandığı için... eklenemez" yerine "Dosya ekle" görüyor. JobsPage attachment bloğunda (Location A) `canPresidencyEditAttachments = isPresidencyReporter && isMyRequestsView && view ∈ {pending,in-progress,overdue}` eklendi; `canEditJobAttachments`'a OR'landı → `showAttachmentLockNotice` otomatik gizleniyor, upload kontrolü açılıyor. Backend kontrol: UploadAttachmentCommand/AttachmentsController durum/rol gating yapmıyor (yalnızca tenant + dosya türü/boyut) → UI değişikliği yeterli. FE build + lint PASS. (Runtime exercise edilmedi — seed yok; Başkanlık reporter + onaylı talep gerekiyor.)
- [x] `#638` `#585` — BEST-EFFORT (kullanıcı "push best-effort" dedi). Tarayıcı zoom'u (%80↔%90) reflow'unun kök nedeni: `globals.css`'te içerik genişliği 1024px üstünde tam genişlikti AMA 1680–1919px arası `min(100%,100rem)` (1600px ortalı) ile sınırlıydı, ≥1920'de yine tam genişlik. Yani tarayıcı zoom'u innerWidth'i 1680/1920 sınırlarından geçirince içerik 1600px-ortalı ↔ tam-genişlik arasında sıçrayıp yatay reflow yapıyordu. 1680 width cap'i kaldırıldı (≥1024 her zaman tam genişlik) → sınır geçişinde reflow yok. Canlı prod'da (Claude Chrome, Test Mudur) doğrulama: otomasyon viewport'u 1414px'e kilitli + tarayıcı zoom'u set edilemiyor, bu yüzden tam 1920/%90 durumu reprodüksiyon edilemedi; değişiklik mantıkla hedeflendi. FE build + lint PASS.
- [x] `#610` `#637` — BEST-EFFORT. 15.6"/yüksek zoom'da banner altındaki filtre çipleri (butonlar) banner ile gridview arasında sıkışmış/üstüne binmiş görünüyordu. Canlı prod ölçümü: banner ile çipler arası boşluk ~10px, ama `.sticky-page-header` gölgesi `0 18px 36px` ~50px aşağı taşıyor → çipler banner'ın koyu gölgesinde kalıyor. Düzeltme: gölge `0 6px 16px`'e hafifletildi + `.scope-chips` padding-block 0.2rem→0.45rem (daha fazla nefes payı) + `position:relative`. Canlı prod'a CSS enjekte edilip doğrulandı: çipler/tablo net ayrık, regresyon yok. (Boşluklar zoom ile büyüdüğü için literal "tablo butonların üstüne çıkıyor" reprodüksiyon edilemedi; gerçek neden büyük olasılıkla CSS zoom+sticky render artefaktı — kullanıcı 1920/%90'da doğrulayıp gerekirse yeniden açar.)
- [x] Yan düzeltme (lint gate): `eslint.config.js`'e `@typescript-eslint/no-unused-vars` için `argsIgnorePattern/varsIgnorePattern/caughtErrorsIgnorePattern: '^_'` eklendi — `_appearance` (no-op `applyTenantBrowserBranding`) gibi bilerek-kullanılmayan `_` önekli adlar artık doğru şekilde yok sayılıyor (config'te bu kural eksikti, `theme.ts:134` lint'i kırıyordu). `useColumnFilters.ts`'teki artık gereksiz `eslint-disable` direktifi kaldırıldı. FE build + lint PASS.
- [x] `#633` — Bildirim rozeti tek tıkla birden çok azalıyordu (9→4). Kök neden: rozet = gerçek okunmamış (Notifications) + geçmiş okunmamış (AuditLog türevli, #634). Geçmiş bildirimler **imleçle** (NotificationReadCursor) okunuyordu; #640'ta tek tıklama imleci o olayın zamanına ilerletiyordu → o olay + **daha eski tüm** olaylar okunmuş sayılıyordu (rozet birden çok düşüyordu). Çözüm: geçmiş bildirimler için **tekil** okuma izi — yeni `NotificationAuditRead (TenantId,UserId,AuditLogId)` entity + migration `AddNotificationAuditRead` (unique index). `MarkNotificationReadCommand` audit kaydında artık imleci ilerletmek yerine tek satır ekliyor (idempotent); `GetUnreadNotificationCountQuery` ve `GetNotificationsQuery` tekil okunanları hariç tutuyor. "Hepsini okundu yap" hâlâ imleci ilerletir (MarkAllNotificationsReadCommand değişmedi). FE: NotificationBell panel açılınca unread-count invalidate edilir (rozet tıklamadan önce güncel olur). BE build + 10 test + FE build + lint PASS. (Runtime exercise edilmedi — seed yok; başka kullanıcının ürettiği audit olayları gerekiyor.)

## Round 67 (Doing batch — 3 kart: #661 #650 #660; canlı prod (Claude Chrome) inceleme)
- [x] `#661` — Tüm sayfalardaki banner üstündeki "← Geri" butonu, banner'ın (`.desktop-page-shell`, padding-inline 1/1.5/2rem) sol başlangıç hizasının solunda kalıyordu çünkü AppShell'de Geri butonu `<main>` içindeki `.desktop-page-shell` kardeşinin sahip olduğu yatay iç boşluğa sahip değildi. Geri sarmalayıcı div'e `px-4 sm:px-6 lg:px-8` eklendi → banner sol hizasıyla aynı. FE build + lint PASS.
- [x] `#650` — Taleplerim / Birime Gelen / Birimden Giden detay pop-up'ında "Talep Detayları" başlık bölümü, Görev pop-up'undaki "İlgili Talep Detayları" / "Görev Detayları" kutularıyla aynı kart tasarımına getirildi: `mb-5 border-t border-slate-200 pt-3` (yalnızca üst çizgi) → `form-card page-stack mb-5` (tam kenarlıklı kart); başlıktan `mb-2` kaldırıldı (page-stack gap idare ediyor). FE build + lint PASS.
- [x] `#660` — Başkanlık seviyesi üst düzey yönetici (isPresidencyReporter), Taleplerim → "Tüm Taleplerim" (activeJobView==='all') gridview'inde iptal edilemeyen satırlarda görsel bütünlük için pasif "İptal" görür. JobsPage satır eylemlerindeki İptal bloğu IIFE'ye çevrildi: iptal edilebilir durumda aktif `Button` (destructive); değilse + isPresidencyReporter + all görünüm → `DisabledActionButton` (destructive, hoverTitle "Bu kayıt iptal edilemez"); aksi halde null. FE build + lint PASS.
- NOT: Canlı prod inceleme sırasında Chrome eklenti bağlantısı düştü; #661/#650 deterministik CSS/yapı değişikliği, #660 kapsamlı mantık değişikliği — build+lint temiz, deploy sonrası kullanıcı doğrulaması bekleniyor (yanlışsa yeniden açılır).

## Round 68 (Doing batch — #664 #663: gridview Durum sütunu etiket + renk)
- [x] `#664` — "Tüm" gridview'lerinde Durum sütununda "Aktif" (öyle bir statü yok) ve "Yapıldı" görünüyordu. Kök: ham enum etiketleri (`enum.jobStatus.Active`="Aktif", `enum.taskStatus.{Completed,Closed,PendingCloseApproval}`="Yapıldı") — Birime Gelen ve detay pop-up'larında kullanılıyor. (Taleplerim/Görevlerim/Birimdeki/Personelimin "all" hücreleri zaten getJobDisplayStatus/getTaskDisplayStatus kullanıyordu → doğru etiket.) Locale düzeltildi (tr+en): Active→"Yapılmakta Olan"/"In Progress", Completed/Closed/PendingCloseApproval→"Tamamlanmış"/"Completed". Global olduğu için ekran görselindeki Birime Gelen dahil her yerde "Aktif"/"Yapıldı" kalkar. FE build + lint PASS.
- [x] `#663` — Aynı "Tüm" gridview'lerde Durum hücresi arka plan rengi: Tamamlanmış→yeşil, İptal/Reddedildi→kırmızı, Yapılmakta→sarı, Son Tarihi Geçmiş→turuncu, Bekleyen/diğer→nötr (mevcut). localization.ts'e `getJobStatusTone`/`getTaskStatusTone` (getJob/TaskDisplayStatus mantığıyla paralel) + `getStatusPillClass(tone)` eklendi. JobsPage Taleplerim all hücresi (1390) ve TasksPage Görevlerim/Birimdeki/Personelimin all hücresi (1775) `StatusPill tone="neutral"` → `className={getStatusPillClass(...)}`. StatusPill `cn`=twMerge olduğu için renk sınıfları nötr varsayılanı override eder. FE build + lint PASS.
- NOT: Canlı doğrulama deploy sonrası (Chrome bağlantısı dalgalıydı); etiket locale + renk twMerge davranışı kod düzeyinde doğrulandı.

## Round 69 (Doing — #670: Tüm Görevlerim başlık çakışması)
- [x] `#670` — Görevlerim → Tüm Görevlerim'de "Sıra" ile "Bağlı Olduğu Talep No" başlıkları iç içe geçiyordu. Kök: `.my-tasks-all-table` `table-layout:fixed` + başlık hücreleri `white-space:nowrap` (ortalı) → uzun "BAĞLI OLDUĞU TALEP NO" başlığı sabit kolon genişliğine sığmayıp ortadan iki yana taşıyor, dar "Sıra" kolonunun üzerine biniyordu. (Önceki düzeltme ilk kolonu 4.5rem yapmıştı ama başlık taşmasını çözmüyordu.) Çözüm: `.my-tasks-all-table thead th` için `white-space:normal; overflow-wrap:break-word; line-height:1.18` → başlıklar kolon içinde sarılıyor, taşma/çakışma yok. globals.css (1024px bloğu) sadece. FE build + lint PASS. (Canlı doğrulama bekliyor — Chrome bağlantısı kapalı.)

## Round 70 (Doing — #674 #675: Ekrana Yansıt başlık)
- [x] `#674` — Ekrana Yansıt (WallboardPage /display) hero'sunun en sol üst köşesine ana sayfadaki (sidebar) kurum logosu eklendi: `useTenantTheme()` → `appearance.logoUrl`, `<MunicipalitySeal compact src={logoUrl} />` `wallboard-brand`ın başına (fullscreen butonundan önce). FE build + lint PASS.
- [x] `#675` — Ekrana Yansıt'ta saatin soluna takvim ikonu + tarih eklendi: `wallboard-clock` içine `<CalendarDays/>` + `formatClockDate(lastUpdatedAt)` (gg.aa.yyyy), mevcut Clock3+saatin soluna. `formatClockDate` helper'ı eklendi. FE build + lint PASS.
- NOT: Canlı doğrulama bekliyor (Chrome bağlantısı kapalı).

## Round 71 (Doing — #674 #675 yeniden açıldı: Ekrana Yansıt logo/saat düzeltme)
- [x] `#674` (reopened) — Ekrana Yansıt'ta istenen görsel kurum CRESTİ değil, ana sayfa sidebar'ının sol üst köşesindeki **Atatürk** görseliymiş (`/header-ataturk.png`, ek: ataturk_ekranayansit.png). Önceki turda eklediğim `MunicipalitySeal` (tire belediyesi arması) kaldırıldı; yerine AppShell sidebar'daki ile aynı `<img src="/header-ataturk.png" className="h-16 w-auto opacity-80 pointer-events-none">` wallboard-brand başına eklendi. Kullanılmayan MunicipalitySeal/useTenantTheme importları ve logoUrl kaldırıldı.
- [x] `#675` (reopened) — (a) Saat verisine **saniye** eklendi: `formatTime` `{hour,minute,second:'2-digit'}` → ss:dd:ss. (b) Ok ile gösterilen "tire belediyesi" arması zaten #674 kapsamında kaldırıldı (MunicipalitySeal). (Önceki turda eklenen takvim ikonu + tarih korundu.)
- NOT: Canlı doğrulama bekliyor (Chrome bağlantısı kapalı). /header-ataturk.png public/ içinde mevcut. FE build + lint PASS.

## Round 72 (Doing — #674 (3.kez) #676: Ekrana Yansıt köşe hizası + canlı saat)
- [x] `#674` (reopened, köşe hizası) — Atatürk görseli inline (wallboard-brand içinde, sayfa padding'inden içeride) duruyordu; ana sayfadaki gibi en sol en üst köşeye flush hizalandı: `<img>` wallboard-brand'ten çıkarılıp `.wallboard-page`'in doğrudan çocuğu yapıldı, `absolute left-0 top-0 z-10 pointer-events-none`; `.wallboard-page`'e `position: relative` eklendi (globals.css). AppShell sidebar'daki konumlandırmayla aynı.
- [x] `#676` — Saat saniyeleri saymıyordu (lastUpdatedAt = son yenileme anı, sabit). Canlı saat: `now` state + her 1 sn `setInterval(() => setNow(new Date()))`; saat artık `now`'dan tarih+saat(saniyeli) gösteriyor, her saniye ilerliyor. Kullanılmayan `lastUpdatedAt`/`setLastUpdatedAt` kaldırıldı. FE build + lint PASS.
- NOT: Canlı doğrulama bekliyor (Chrome bağlantısı kapalı).

## Round 73 (otonom 30dk döngü — #703: görev detayı onay tarihi etiketleri)
- [x] `#703` — TasksPage "İlgili Talep Detayları" özetinde: cross-department talepte "Talebi Oluşturan Departman'ın Onay Tarihi" → "Talebin Birim Yöneticisinin Onay Tarihi"; altına "Talebi Gerçekleştiren Birim Yöneticisinin Onay Tarihi" (görevin atandığı/hedef birimin `decidedAtUtc`) eklendi (`fulfillingJobDepartment` = `assignedDepartmentId`'e eşleşen JobDepartment). JobsPage'deki Owner/Target ayrımıyla aynı yaklaşım; yeni alan yalnızca cross-department talepte gösterilir. FE build + lint PASS. main+master push, Done.
- NOT: Kullanıcı sahada değilken otonom döngünün ilk kartı; veriye bağlı detay görünümü, seed yok → kod düzeyinde + build/lint doğrulaması.

## Round 74 (otonom 30dk döngü — #704: Birime Gelen onay bekleyen detay durumu)
- [x] `#704` — Birime Gelen → Onay Bekleyen detay pop-up'ında (JobsPage `/request-details`, `context=incoming`), birim-dışı talep sahibi birim onaylayıp iş `Active` olsa bile hedef birim yöneticisi henüz personel atamadıysa (görev yok) Durum "Yapılmakta" görünüyordu. Kök: pop-up etiketi `detail.status === 'Active' ? 'Yapılmakta'`. Bu satırın başına koşul eklendi: `isIncomingRequestDetail && status==='Active' && tasks boş` → "Yönetici Onayı Bekliyor"; yönetici görev atayınca (taskCount>0) "Yapılmakta"ya geçer. Değişiklik yalnızca incoming bağlamına kapsamlı (diğer detay görünümleri/`getJobStatusLabel` etkilenmedi). FE build + lint PASS. main+master push, Done.
- NOT: `isJobPendingTargetApproval` (Active+tasks boş) zaten modellenmiş durumdu; aynı ölçüt etiket için kullanıldı. Veriye bağlı görünüm, seed yok → kod düzeyinde + build/lint doğrulaması.

## Round 75 (otonom 30dk döngü — #705 #706 #708 #709: görev detayı pop-up düzeltmeleri)
Kartların ekran görselleri Trello'dan indirilip incelendi (gerçek UI durumunu netleştirdi).
- [x] `#705` — Görev Detayları özet kartında "Öncelik", orta kolon başından sol kolona "Görev Tipi"nin hemen altına alındı. TasksPage (Görevlerim) + JobsPage (Birime Gelen "Görev Detayları") pop-up'ları card 649 ile birebir aynı tutulduğu için ikisinde de uygulandı; TasksPage sol kolon alt-sınır çizgisi yeni son satır "Öncelik"e taşındı. FE build+lint PASS. main+master, Done.
- [x] `#706` — "Talep Onay Tarihi" → "Talebin Birim Yöneticisinin Onay Tarihi". TasksPage'te #703'le eklenen ternary'nin else dalı sabitlendi (artık birim-içi/dışı fark etmeksizin tek etiket) + JobsPage `requestDetailRows` yazdırma tablosu. İkisi de Owner birim `decidedAtUtc`. FE build+lint PASS. main+master, Done.
- [x] `#708` — Görev detay pop-up'ı "İlgili Talep Detayları"nda "Son Tarih Bilgisi" → "Son Tarih" (TasksPage:1596, ekran görselinde işaretli). Yazdırma tablosundaki aynı etiket kart "pop up'ta" diye kapsamladığı için dokunulmadı. FE build+lint PASS. main+master, Done.
- [x] `#709` — Birime Gelen "Görev Detayları"nda Görev Tipi "Atanmış Ad" → "Atanmış (Ad)" (JobsPage:2072-74, `assignedUserDisplayName` paranteze alındı); Görevlerim pop-up'ındaki (TasksPage:1227, zaten parantezli) formatla eşitlendi. FE build+lint PASS. main+master, Done.
- NOT: #709 önce TasksPage:1227 sanılmıştı (orası zaten parantezli); ekran görseli sayesinde gerçek yerin JobsPage Görev Detayları olduğu görüldü. Veriye bağlı pop-up'lar, seed yok → kod düzeyinde + build/lint + ekran görseli doğrulaması.

## Round 76 (otonom 30dk döngü — #710 #711: tamamlanma/iptal tarihi gösterimi)
Konvansiyon: tamamlanma=`completedAtUtc` ("Tamamlanma Tarihi"), iptal=`updatedAtUtc` ("İptal Tarihi") — kod tabanında zaten böyle (JobsPage/TasksPage rejected/completed görünümleri).
- [x] `#710` — Görev Detayları özet pop-up'ında "Son Tarih"ten önce koşullu satır: Completed → "Tamamlanma Tarihi" (completedAtUtc), Cancelled → "İptal Tarihi" (özet `selectedTask.updatedAtUtc`; TaskDetail'da updatedAtUtc yok). TasksPage (Görevlerim) + JobsPage (Birime Gelen, `detail.tasks`) ikisine de uygulandı (card 649). FE build+lint PASS. main+master, Done.
- [x] `#711` — "Tümü/Tüm" gridview Durum sütununda pill'in altına: Completed→tamamlanma tarihi, Cancelled→iptal tarihi (küçük gri metin, `flex flex-col`). Tek hücre/sayfa ile tüm görünümler: TasksPage `showStatusColumn` (Görevlerim/Birimdeki "Tüm Görevler" + Personelimin "Tüm Personel"), JobsPage all-view (Taleplerim + Birimden Giden "Tümü"), IncomingRequestsPage all-view (Birime Gelen "Tümü"). Ekran görseli (711.png) ile doğrulandı. FE build+lint PASS. main+master, Done.
- NOT: Yalnızca raw `currentStatus`/`status` === Completed/Cancelled koşulu (overdue/rejected'a tarih eklenmez — kart yalnızca tamamlanmış/iptal diyor). Veriye bağlı, seed yok → kod + build/lint + görsel doğrulaması.

## Round 77 (otonom 30dk döngü — #709(reopened) #712 #713: yönetici adı + Son Tarih border)
- [x] `#709` (reopened) — Birime Gelen "Görev Detayları"nda Görev Tipi "Atanmış" görevde görev SAHİBİNİ gösteriyordu (önceki turda `assignedUserDisplayName` paranteze almıştım); kullanıcı ATAYAN YÖNETİCİ adını istedi. **Backend**: `TaskSummaryResponse`'a opsiyonel `AssigningManagerDisplayName` eklendi (3 call-site'tan yalnızca JobQueries dolduruyor; diğerleri default null → değişmedi), JobQueries görev projeksiyonu komşu `AssignedUserDisplayName` subquery deseniyle `t.AssigningManagerId`→DisplayName doldurdu. EF expression-tree pozisyon-dışı isimli argüman kabul etmediği için (CS9307) tüm pozisyonel argümanlar verildi (JobCreatedAtUtc=null, HasPendingExtraTimeRequest=false önceki davranışla aynı). **Frontend**: Task tipine `assigningManagerDisplayName` + JobsPage taskType. dotnet build + FE build/lint PASS. main+master, Done.
- [x] `#712` / `#713` (duplike) — Görev Detayları / İlgili Talep Detayları özet kartlarında orta kolon sol kolondan kısa olunca son satır "Son Tarih"in altında kapanış çizgisi yoktu (713b: Rutin görev Görev Detayları; 712b: İlgili Talep Detayları). `Son Tarih` satırına `border-b` eklendi: TasksPage Görev Detayları orta kolon + İlgili Talep rightFields, JobsPage Görev Detayları orta kolon (card 649). Tek commit; #713'e duplike yorumu düşüldü. FE build+lint PASS. main+master, Done.
- NOT: #709 ilk turda yanlış alan (`assignedUserDisplayName`) kullanılmıştı; ekran görseli (Görev Sahibi=Görev Tipi adı aynı) sayesinde yönetici≠sahibi olduğu görüldü. Backend değişikliği komşu çalışan deseni taklit ettiğinden EF runtime riski düşük; seed yok → build doğrulaması.

## Round 78 (otonom 30dk döngü — #714: tarih pill'in İÇİNE)
- [x] `#714` — #711'de "Tümü/Tüm" gridview Durum sütununda tamamlanma/iptal tarihini pill'in DIŞINDA alt satıra koymuştum; kullanıcı tarihin pill ÇERÇEVESİNİN İÇİNDE (durum metninin altında) olmasını istedi. Üç hücre (TasksPage showStatusColumn, JobsPage all-view, IncomingRequestsPage all-view) IIFE ile `statusDate` (Completed→completedAtUtc, Cancelled→updatedAtUtc) hesaplayıp StatusPill içeriğini `flex flex-col items-center leading-tight` ile iki satıra çıkardı (tarih `text-[0.68rem] opacity-80`). FE build+lint PASS. main+master, Done.

## Round 79 (otonom 30dk döngü — #715: Talep Detayları tamamlanma/iptal tarihi)
- [x] `#715` — #710'un (Görev Detayları) talep karşılığı: JobsPage "Talep Detayları" rightFields'ında "Son Tarih"ten önce Completed→"Tamamlanma Tarihi" (detail.completedAtUtc), Cancelled→"İptal Tarihi" (detail.updatedAtUtc). İptal tarihi alanı JobDetail'da yoktu → **Backend**: `JobDetailResponse`'a opsiyonel `UpdatedAtUtc` eklendi (tek call-site JobQueries `job.UpdatedAtUtc` ile pozisyonel doldurdu) + frontend JobDetail tipine `updatedAtUtc`. Ekran görseli (715.png, Birime Gelen; alttaki Görev Detayları'nda #710'un Tamamlanma Tarihi'si zaten çalışıyordu) ile doğrulandı. JobsPage "Talep Detayları" Taleplerim/Birimden Giden/Birime Gelen'de ortak. dotnet build + FE build/lint PASS. main+master, Done.
- NOT: TasksPage "İlgili Talep Detayları" (task detayındaki üst-talep özeti) bilinçli olarak DOKUNULMADI — kart + görsel JobsPage "Talep Detayları"nı hedefliyor, ikisi arasında "aynı tutulur" invariant'ı yok (card 649 gibi). İstenirse oraya da eklenebilir.

## Round 80 (otonom 30dk döngü — #716: Görev Detayları "Oluşturan" yanlış)
- [x] `#716` — Birime Gelen "Görev Detayları"nda "Talep Yeri / Oluşturan" görevi oluşturan yöneticiyi gösteriyordu, talebi oluşturanı (G-2026-160 → Gamze Gürel) göstermeli. Kök: JobQueries görev projeksiyonu `createdByDisplayName`'i `t.CreatedByUserId` (görev oluşturan = onaylayan yönetici) ile dolduruyor; JobsPage `taskLocation` da onu tercih ediyordu. Fix: `detail.createdByDisplayName` (talep oluşturan) tercih edildi. TasksPage Görev Detayları'na dokunulmadı — GetTasksQuery `createdByDisplayName`'i zaten `job.CreatedByUserId`'den (talep oluşturan) alıyor, doğruydu (712b/713b ile teyit). FE build+lint PASS. main+master, Done.
- NOT: İki sorgunun `createdByDisplayName` semantiği farklı (JobQueries=görev oluşturan, GetTasksQuery=talep oluşturan) — bug bu tutarsızlıktandı; sadece görüntüleme katmanında düzeltildi (sorgu semantiği korundu).

## Round 81 (otonom 30dk döngü — 11 kart batch: #707 #717 #719 #720 #722 #723 #724 #725 #726 #727 #728)
Model classifier kesintisinde cron birkaç kez boşa tetiklendi; kesinti bitince Doing'de birikmiş 11 kart sırayla işlendi. Görselli kartlar (#719/#720/#726) Trello'dan indirilip incelendi.
- [x] `#707` — TasksPage "İlgili Talep Detayları" rightFields yatay (etiket+yanında değer) yerine dikey (etiket satırın tamamı, tarih alt satırda); JobsPage "Talep Detayları" stiliyle aynı. FE PASS.
- [x] `#717` — #714 rafine: pill içindeki tamamlanma/iptal tarihi `opacity-80` yerine `text-black` (siyah). 3 gridview hücresi. FE PASS.
- [x] `#719` — Görevlerim Görev Detayları "Görev Sahibi" yönlendirme sonrası eski sahibi gösteriyordu (sadece ownerDisplayName); `assignedUserDisplayName ?? ownerDisplayName` (güncel atanan) yapıldı — JobsPage konvansiyonuyla aynı. AssignTaskCommand OwnerUserId'i değiştirmiyor, sadece AssignedUserId. FE PASS.
- [x] `#720` — Atama Geçmişi'nde ilk atama yoktu (AssignmentHistory yalnızca AssignTask/ClaimFromPool'da). CreateTaskCommand + JobOwnerTaskProvisioning'e ilk-atama kaydı (From=null, To=ilk atanan, ActionDateUtc=oluşturma) eklendi. ActionDateUtc artan sıralı → ilk atama en üstte. **Yalnızca yeni görevler için** (geriye dönük kayıt yok — karta yorum düşüldü). dotnet build PASS.
- [x] `#722` — Tamamlanmış/İptal gridview'lerinde (Görevlerim/Birimdeki, Taleplerim/Birimden Giden, Birime Gelen) kullanıcı sıralaması yokken en yeni tarihli üstte: completed→completedAtUtc, cancelled→updatedAtUtc desc. 3 sayfa. FE PASS.
- [x] `#723` — TasksPage Görev Detayları'nda dosya eki varsa Açıklama'nın yanına "Görev Ekleri" sütunu (ek isimleri); grid 3→4. JobsPage Görev Detayları'na eklenmedi (görev özetinde attachment yok, backend gerektirir — karta yorum). FE PASS.
- [x] `#724` — UpdateJobCommand sadece Draft/onay-bekleyen düzenlemeye izin veriyordu; artık terminal (Completed/Cancelled/Rejected) hariç düzenlenebilir (Active dahil). Hedef-departman değişikliği güvenlik için onay-öncesi'yle sınırlandı. Frontend buton zaten etkindi. dotnet build PASS.
- [x] `#725` — Görev Detayları status "Yapılmakta" (Assigned/InProgress) turuncu (text-[#f97316]) — Talep Detayları ile aynı. TasksPage + JobsPage. FE PASS.
- [x] `#726` — Talep Detayları'nda Adres Bilgileri / Yönetici Notu / Ekler başlıklarının altına ayraç (border-b + pb-2). FE PASS.
- [x] `#727` — Talep Detayları Yönetici Notu satır-içi ekle/değiştir/sil: Reporter+Manager+SystemAdmin, Taleplerim/Birimden Giden, terminal değilse. Not yoksa textbox+"Not Ekle"; not varsa görüntü+"Değiştir/Sil" tetikleyici → textbox + yeşil "Değiştir" + kırmızı "Sil". Backend SetJobManagerNoteCommand zaten add/update/delete(null) destekliyordu → frontend-only. canEditManagerNote genişletildi, kullanılmayan isJobPendingTargetApproval kaldırıldı. FE PASS.
- [x] `#728` — Talep/Görev detay pop-up'larında "Tamamlanma Tarihi" değeri yeşil (emerald-600), "İptal Tarihi" değeri kırmızı (red-600). #710/#715 entry value'ları renkli span. TasksPage + JobsPage (2 kutu). FE PASS.
- NOT: Tümü ayrı commit, main+master push. #720/#724/#727 backend de içerdi (dotnet build + FE yeşil). Veriye bağlı görünümler, seed yok → kod + build + ekran görseli doğrulaması. #727 çok durumlu UX olduğundan kullanıcı dönünce gözle teyit önerilir.

## Round 82 (otonom 30dk döngü — #729 #730 #732 #733 yapıldı; #731 ERTELENDİ)
- [x] `#733` — Talep Detayları'nda "Koordine Departman Ekle" başlığına ayraç (border-b+pb-2), #726'yla aynı. FE PASS.
- [x] `#729` — Birimdeki Görevler İşlemler sütununda rutin/yönlendirilemeyen görevlerde pasif "Yönlendir" (DisabledActionButton) — görsel bütünlük. Önceki yalnızca-overdue pasif durumu genelleştirildi. Ekran görseli ile teyit. FE PASS.
- [x] `#730` — Personelimin Görevleri'nde belirli personel seçildiğinde de Durum sütunu (Son Tarih'ten sonra). showStatusColumn staff görünümünde currentStaffUserId kısıtından çıkarıldı (`|| isStaffTasksView`). FE PASS.
- [x] `#732` — Kontrol Paneli'nden "Genel Talep Özeti" (summaryChart) kaldırıldı + "Vatandaş Talep Kanalları"nda ham "channel.EDevlet" düzeltildi (enum'da EDevlet vardı, channel.* çevirisinde yoktu → tr "E-Devlet"/en "e-Government" eklendi). FE PASS.
- [ ] `#731` — **ERTELENDİ (Doing'de bırakıldı, karta yorum düşüldü).** Dashboard: "Müdürlük İş Dağılımı"→"Personelimin Tüm Görevleri" + 4 bölüm (Birimdeki/Görevlerim/Birimden Giden/Birime Gelen) için banner-buton sayımlarına bağlı pie chart. Bu sayım verileri dashboard'da yok (her sayfa client-side hesaplıyor) → yeni backend aggregation gerekir; "banner butonlardaki veriler" tam net değil; rename mevcut grafik verisiyle uyuşmuyor; görsel doğrulanamaz + prod auto-deploy. Kullanıcı girdisi bekleniyor.

## Round 83 (otonom 30dk döngü — #734, #723 reopened)
- [x] `#734` — "Tümü/Tüm" gridview Durum pill'i içindeki tamamlanma/iptal tarihi metni bold (font-normal → font-bold) — #717'nin (siyah) devamı. 3 hücre. FE PASS.
- [x] `#723` (reopened) — "Görev Ekleri" sütunundaki ek isimleri artık indirilebilir (api.downloadAttachment auth'lu blob → object URL, AttachmentSection yöntemiyle aynı); önceden salt isimdi. `handleDownloadTaskAttachment` eklendi. FE PASS.
- NOT: `#731` hâlâ Doing'de ERTELENMİŞ durumda (kullanıcı girdisi bekliyor); döngü onu tekrar denemiyor.

## Round 84 (otonom 30dk döngü — #694)
- [x] `#694` — Görev detayı "İlgili Talep Detayları" sol kolonunda son satır "Öncelik" altında kapanış çizgisi yoktu (sol kolon orta kolondan kısa → boşluk). leftFields wrapper'a `label === 'Öncelik'` border-b eklendi; #712/#713 (Son Tarih) ve JobsPage Talep Detayları (zaten border'lı) ile aynı. Ekran görseli (694.png) ile teyit. FE PASS.
- NOT: `#731` hâlâ ertelenmiş (kullanıcı girdisi bekliyor).

## Round 85 (manuel tur — #735: Yönetici Notu silme onayı)
- [x] `#735` — Talep Detayları > Yönetici Notu düzenleme görünümündeki "Sil" eylemi artık doğrudan silmiyor: "Notu silmek istediğinize emin misiniz?" onay diyaloğu, `Sil` ve `İptal` seçenekleriyle açılıyor. Onay verilirse mevcut silme akışı çalışıyor. FE build + lint PASS. main+master, Done.

## Round 86 (manuel tur — #740: birim içi yönetici onay tarihi)
- [x] `#740` — Birim yöneticisinin kendi biriminde oluşturup kendine atadığı birim içi talepte hedef (`Target`) departman kaydı bulunmadığından "Talebi Gerçekleştiren Birim Yöneticisinin Onay Tarihi" boş kalıyor ve "Onay Bekleyen" yazıyordu. Talep Detayları artık bu yalnızca-birim-içi durumda Owner yöneticisinin `decidedAtUtc` değerini fallback olarak gösteriyor. FE build + lint PASS. main+master, Done.

## Round 87 (manuel tur — #743 güvenlik beklemesi)
- [ ] `#743` — Doing'de bırakıldı ve Trello'ya açıklayıcı yorum eklendi. Incoming detay popup'ındaki header `Onayla` mevcutta yalnızca `PendingOwnerApproval` yöneticisine gösteriliyor; T-2026-177 için gerçek onay bağlamı/görsel olmadan koşulu genişletmek yanlış onay veya personel atama yetkisi açabilir. Kullanıcıdan hangi onay eyleminin beklendiği netleştirilmeli. Push yapılmadı.

## Round 86 (otomasyon — #732 #736 #738 #739 #745)
- [x] `#732` — Önceki turda tamamlanan Kontrol Paneli "Genel Talep Özeti" kaldırma ve E-Devlet çevirisi için kart Done'a taşındı.
- [x] `#736` — Yönetici Notu, çıkış tarafındaki talep tamamlanana/iptal edilene kadar düzenlenebilir; mevcut #727 akışı kart gereksinimini karşılıyor. Kart Done'a taşındı.
- [x] `#738` — Görev Detayları'ndaki "Görevi Tamamla" bölümü daraltıldı; başlık küçültülüp yeşile alındı.
- [x] `#739` — Tamamlama bölümünde bu oturumda yüklenen ekler görev tamamlanmadan detay kapatılırsa siliniyor; dosya ekle düğmesi de küçültüldü.
- [x] `#745` — "Görev Ekleri" başlığı/yükleme alanı Görevi Tamamla kartının başlık alanına yerleştirildi.
- [x] `#737` — Detay modalı kapanırken aktif banner görünümünün sorgu parametreleri korunuyor; yalnızca geçici `taskId` temizleniyor. Ek değişiklik gerekmeden kart Done'a taşındı.
- Verification: `frontend npm run build` PASS; `frontend npm run lint` PASS (yalnızca önceden var olan JobsPage hook uyarısı). #738/#739/#745 commit `540fe54`, main+master push; kartlar Done'a taşındı. #731 önceki ertelenme gerekçesi nedeniyle yeniden denenmedi.

## Round 87 (otomasyon — #741; daha önce tamamlanan #736/#739 kapatıldı)
- [x] `#741` — Birime Gelen Talepler > Onay Bekleyen satırlarında Normal öncelik metni amber zemin üzerinde beyazdı; kontrast için `text-slate-900` yapıldı. FE build PASS; lint PASS (yalnızca mevcut JobsPage hook uyarısı). Commit `ca17103`, main+master push; Done.
- [x] `#736`, `#739` — Önceki Round 86'da doğrulanmış olan kartlar Doing'de kaldığından kod değişikliği olmadan Done'a taşındı.
- NOT: `#731` önceki ertelenme gerekçesiyle (kullanıcı kararı bekleniyor) yeniden denenmedi ve Doing'de bırakıldı.

## Round 73 (Doing — #677: "Sıra" başlığı sarılması, #670 regresyonu)
- [x] `#677` — Görevlerim → Tüm Görevlerim'de "Sıra" başlığı "Sı/ra" olarak alt satıra geçiyordu (15.6"/1920). Kök: #670 fix'i `.my-tasks-all-table thead th { white-space: normal }` ile TÜM başlıkları sarılabilir yaptı; kısa "Sıra" da dar ilk kolonda (4.5rem) bölündü. Çözüm: `.my-tasks-all-table thead th:first-child { white-space: nowrap }` — "Sıra" tek satır, uzun başlıklar hâlâ sarılır. globals.css. FE build + lint PASS. (Canlı doğrulama bekliyor.)

## Round 74 (Doing — #759: Kontrol Paneli pie chart başlık/lejant tıklanabilir)
- [x] `#759` — Kontrol Paneli'ndeki pie chart başlıkları + lejant (pie yanındaki) metinleri tıklanabilir yapıldı, ilgili sayfaya yönlendiriyor. DashboardPage'e `CHART_ROUTES` (titleKey→rota) eklendi: staffTasks→/staff-tasks, departmentTasks→/department-tasks?flow=all, myTasks→/my-tasks, myRequests→/my-requests, incomingRequests→/incoming-requests, outgoingRequests→/outgoing-requests, citizenChannels.title→/social. Başlık `<h2>` rota varsa `<button onClick navigate>` (hover underline) oluyor; `PieChart`'a `onSelect?` prop'u eklendi → lejant etiketleri tıklanabilir buton (hover underline), tıklanınca chart'ın rotasına gider. FE build + lint PASS (mevcut, ilgisiz useMemo deps uyarısı hariç).

## Round 75 (Doing — #760 #761)
- [x] `#760` — Kontrol Paneli pie chart renkleri: "İptal" kırmızı, "Bekleyen" sarı, "Son Tarihi Geçmiş" turuncu. Backend GetDashboardStatusChartsQuery: overdue colorHint "danger"→"orange", cancelled "neutral"→"danger" (task + job chartları). PieChart COLOR_MAP `warning` #f59e0b→#eab308 (Bekleyen net sarı, turuncu #f97316'dan ayrışsın). BE build + 18 test + FE build + lint PASS.
- [x] `#761` — Talep iptal/tamamlanmış (ve reddedilmiş = kapanmış) durumdaysa "Koordine Departman Ekle" pasif. JobsPage detay koordinasyon sütunu IIFE'ye alındı: `isClosedRequest = status ∈ {Completed,Cancelled,Rejected}`; MultiSelectDropdown ve Ekle butonu `disabled`'ına eklendi. FE build + lint PASS.

## Round 76 (Doing — #762: Kontrol Paneli standart kullanıcı görev tipi filtreleri + etiketler)
- [x] `#762` — (1) Standart kullanıcılarda da "Görevlerim" grafiğinde Atanmış/Rutin/Tümü butonları (sağa yaslı, default Tümü); sayılar+pie görev tipine göre değişir. (2) "Birimdeki Görevler" 2 dilimli grafiğinde aynı butonlar; slice etiketleri "Bana Atanan Görevler"→"Benim Görevlerim", "Birimdeki Tüm Görevler"→"Birimdeki Görevler". Backend BuildStandardUserChartsAsync: myTasks `FilterTasks(tasks, MyTaskType)`, departmentTasks 2 dilimi `FilterTasks(tasks, DepartmentTaskType)` + departmentTaskCount sorgusuna SourceType filtresi. FE: filtre butonu kapısı `isManagerOrAdmin && TASK_CHART_KEYS` → sadece `TASK_CHART_KEYS` (standart kullanıcıda myTasks+departmentTasks gösterir; staffTasks onların grafik listesinde yok). Locale assignedToMe/departmentTotal (tr+en) güncellendi. Butonlar zaten justify-between ile sağa yaslı. BE build + 18 test + FE build + lint PASS.

## Round 77 (Doing — #759 reopened + #764)
- [x] `#759` (reopened) — Pie chart lejant metinleri artık dilime özgü, hedef sayfanın ilgili scope-chip'iyle FİLTRELİ gridview'a yönlendiriyor (önceden hepsi grafiğin genel sayfasına gidiyordu). DashboardPage'e `SLICE_VIEW` (dilim→view paramı) + `getSliceRoute(titleKey, sliceLabel)` eklendi: durum dilimleri `?view=pending/overdue/completed/rejected/approved/in-progress` (department-tasks'ta `&view=`), vatandaş kanal dilimi `/social?channel=X`, personel dilimleri /staff-tasks (kişi adı→tekil filtre yok), standart 2 dilim assignedToMe→/my-tasks & departmentTotal→/department-tasks. PieChart `onSelect` artık `(slice)=>void`; başlık tıklaması genel sayfaya (değişmedi). FE build + lint PASS.
- [x] `#764` — Pie chart'ta "Yapılmakta Olan" ile "Tamamlanan" renkleri yer değiştirildi: completed colorHint "success"→"primary" (task+job chart), inProgress "primary"→"success" (job chart). BE build + 18 test PASS.

## Round 88 (manuel tur — #1007: "Görev Tamamlama Notu" kolonu geri al)
- [x] `#1007` — Kart, `65a901a` ("Show task completion notes in Görevlerim grid column") commit'inin **geri alınmasını** istedi. `git revert --no-commit 65a901a` ile temiz geri alındı: GetTasksQuery projeksiyonundan `task.Notes`/`task.Description`, TaskSummaryResponseFactory'den `Notes:`/`Description:`, TaskContracts'tan `Notes` alanı, TasksPage'deki "Görev Tamamlama Notu" FilterableTh + hücre + kolon sayacı, ve tr/en `tasks.columns.completionNote` locale. Bağımlılık kontrolü: list `task.notes` yalnızca silinen kolonda kullanılıyordu; detay `taskDetail.notes` (ConfirmDialog "Tamamlama Notu") ve completion modalı `tasks.actions.completionNote` ayrı, dokunulmadı. dotnet build PASS (0/0); FE build + lint PASS (yalnızca mevcut 4 hook-deps uyarısı). main+master, Done.

## Round 89 (manuel tur — #1009: Talep Detayları kanal text'i siyah)
- [x] `#1009` — JobsPage "Talep Detayları" özet kartında "Vatandaş Talep No" yanındaki `(Vatandaş Talebi [ikon] WhatsApp)` bloğunun tamamı `text-orange-500` idi; kart yalnızca KANAL etiketinin (ör. WhatsApp) siyah olmasını istedi. `getSocialChannelLabel(...)` `<span className="text-slate-900">` ile sarıldı; "(Vatandaş Talebi" + parantezler turuncu kaldı, ikon kendi rengini korudu. Blok yalnızca JobsPage:1876'da (Taleplerim/Birimden Giden/Birime Gelen'de ortak); TasksPage'de bu blok yok. FE build + lint PASS (mevcut 4 hook-deps uyarısı). main+master, Done.

## Round 90 (manuel tur — #1011: Görevi Tamamla başlığı altı ayraç)
- [x] `#1011` — TasksPage "Görevi Tamamla" pop-up'ının `<h2>` başlığına ayraç eklendi (`mb-3 border-b border-slate-200 pb-2`), aynı modaldaki "Görevi Birim İçi Yönlendir" başlık konvansiyonuyla aynı. Başlık boyutu (text-xl font-extrabold) korundu. FE build + lint PASS. main+master, Done.

## Round 91 (manuel tur — #1008: Görevi Birim İçi Yönlendir helper text yukarı)
- [x] `#1008` — "Görevi Birim İçi Yönlendir" pop-up'ında "Görev sadece aynı birim içinde yönlendirilebilir." helper text'i biraz yukarı alındı. Başlık ile helper arası boşluk = page-stack grid gap (1rem) + başlık `mb-3` (0.75rem) ≈ 1.75rem idi; başlık `mb-3`→`mb-1` yapılarak helper ~0.5rem yukarı çekildi (helper-copy'nin kendi margin'i yok). Yalnızca bu modal başlığı; #1011'de complete modalına eklenen ayraç ayrı `<h2>`. FE build + lint PASS. main+master, Done.

## Round 92 (manuel tur — #1012 + #1010: tamamlama notu tag temizliği + küçük popup buton hizası)
- [x] `#1012` — Görev tamamlama notunda eski kayıtlardan kalma `<p>...</p>` HTML etiketleri literal görünüyordu (kart görseli #1007'de kaldırılan grid kolonundandı; ama notlar detay "Tamamlama Notu" pop-up'ında ve dışa aktarımda hâlâ ham). Tamamlama notu PLAIN textarea'dan kaydedildiğinden yeni notlarda tag yok; etiketler eski veriden. Yeni `utils/richText.ts` → `richTextToPlainText()` (etiket temizler, blok kapanışını \n yapar, entity + &nbsp;/U+00A0 çözer). Uygulandı: TasksPage Tamamlama Notu ConfirmDialog (1), JobsPage Tamamlama Notu ConfirmDialog (2), JobsPage print/export status metni (2). FE build + lint PASS. main+master, Done.
- [x] `#1010` — Küçük popup'larda (görsel: "Görevi Tamamla") sola dayalı Vazgeç/aksiyon butonları sağa alındı. `.inline-actions` 31 yerde (Settings formları, detay panelleri dahil) kullanıldığından global DEĞİŞTİRİLMEDİ; yalnızca TasksPage'deki bare `inline-actions` (3 adet: Tamamla, İptal, Yönlendir modalları) `justify-end` ile sağa yaslandı. `justify-start`'lı detay-paneli kullanımları etkilenmedi. FE build + lint PASS. main+master, Done.

## Round 93 (manuel tur — #1003: WhatsApp konuşması yönetici/personel için salt-okunur)
- [x] `#1003` — Görev/Talep detayından açılan WhatsApp konuşması (WhatsAppConversationModal, JobsPage+TasksPage'de kullanılıyor) `ConversationPanel`'a `canReply={false}` ile salt-okunur yapıldı; yanıt textbox'ı + gönder/şablon butonları gizlendi. Operatörün talep oluşturma akışı (CitizenRequestModal) `canReply` default true ile yazmaya devam ediyor; operatör /whatsapp sayfasından da yazabilir. Karar: sadece-frontend kapsam (kullanıcı onayı). Backend ReplyToSocialMessageCommand yetki kontrolü kapsam dışı bırakıldı. FE build + lint PASS. main+master, Done.

## Round 97 (Doing — #1042 #1047 #1048 #1049 #1050)
- [x] `#1047` — Birim dışı taleplerde `getExternalUnitOwnerDisplayStatus` artık "İşleme Alındı" döndürmez; yalnızca vatandaş taleplerinde kalır. FE build + lint PASS.
- [x] `#1048` — Atama geçmişi çerçevesi kaldırıldı; bullet (•) + kullanıcı + tarih listesi.
- [x] `#1049` — Tamamlanmış/iptal görevlerde atama geçmişi Açıklama yanında (header hizalı); alttaki blok gizlenir.
- [x] `#1050` — Rutin görevlerde Görev Atama Geçmişi alanı kaldırıldı (#1043 geri alındı).
- [x] `#1042` (reopened) — Tamamlama popup: textarea tam genişlik; Dosya ekle Vazgeç/Tamamla satırının solunda. FE build + lint PASS. main+master, Done.

## STATUS: Round 97 complete — Doing list drained (5 cards).

## Round 98 (Doing — #1046: Vatandaş Talepleri pie chart)
- [x] `#1046` — Reporter + Operator dashboard'a "Vatandaş Talepleri" pie chart: İşleme Alındı, Son Tarihi Geçmiş, Yapılmakta Olan, Tamamlanan, İptal dilimleri. Backend `GetDashboardStatusChartsQuery` citizen job sınıflandırması (SocialMessagesPage ile uyumlu). FE: locale, CHART_ROUTES, dilim tıklama → `/social?requestStatus=…`. SocialMessagesPage URL `requestStatus` okur. BE build + 29 test + FE build + lint PASS.

## STATUS: Round 98 complete — Doing list drained (1 card).

## Round 99 (Doing — Vatandaş Talep Yöneticisi rolü)
- [x] `CitizenRequestManager` rolü: enum + ek rol ataması + sayfa erişimi (dashboard + Birime Gelen Talepler). IncomingRequestsPage yalnızca vatandaş talepleri; VT- kayıtlarda Onayla/İptal. Backend: görev atama, iptal, hedef onay yetkileri. BE build + 29 test + FE build + lint PASS.

## STATUS: Round 99 complete — Doing list drained (1 card).

## Round 96 (Doing — #1045: Görev Atama Geçmişi başlık + veri)
- [x] `#1045` — "Görev Atama Geçmişi" başlığı Açıklama ile aynı stil (`text-xs uppercase tracking-wide text-slate-500`). Atama geçmişi satırlarından birim kaldırıldı; yalnızca kullanıcı adı + tarih. FE build + lint PASS. main+master, Done.

## STATUS: Round 96 complete — Doing list drained (1 card).

## Round 95 (Doing — #1042 #1043 #1044)
- [x] `#1043` — Rutin + tamamlanmış görev detayında sağ sütundaki "Görev Ekleri" kaldırıldı; yerine "Görev Atama Geçmişi" (boşsa "Atama geçmişi yok"). FE build + lint PASS.
- [x] `#1044` — `RecomputeStandardJobCompletionAsync`: tüm görevler iptal → talep `Cancelled` (Completed'dan düşürür); karışık terminal → `Active`. `ChangeTaskStatusCommand` audit + tek recompute. Unit test eklendi. BE build + 1 test + FE PASS. NOT: Mevcut tutarsız kayıtlar (T-2026-309) için görev durumunu tekrar değiştirmek gerekir.
- [x] `#1042` — "Görevi Tamamla" popup'ına sol sütunda "Dosya ekle" + seçilen dosya listesi (CitizenRequestModal deseni); tamamlamadan önce `uploadTaskAttachment`, vazgeç/kapatınca orphan silme. FE build + lint PASS.

## STATUS: Round 95 complete — Doing list drained (3 cards).
- [x] `#1005` — Görevlerim'de Tamamlanmış ve İptal (rejected view = Cancelled+Rejected; yalnızca Cancelled satırları) görevlerde İşlemler'de "Detaylar"ın soluna teal "Durum Değiştir" butonu. Açılan pop-up "Görevi Birim İçi Yönlendir" tasarımında: başlık "Görev Durum Değişikliği" + ayraç, "Görev durumunu değiştirmek için neden belirtiniz." helper, Neden textbox, "Talep Durumu Seç" dropdown (default "Görev durumu seçiniz", seçenekler Yapılmakta/Tamamlanmış/İptal eksi mevcut durum), Vazgeç + yeşil "Durum Değiştir". **Backend**: yeni `ChangeTaskStatusCommand` (`POST /tasks/{id}/change-status`, `ChangeTaskStatusRequest`): yalnızca Completed/Cancelled görevde; hedef InProgress/Completed/Cancelled; yetki `EnsureCanActAsAssigneeAsync` (atanan/SystemAdmin, kullanıcı kararı); audit "TaskStatusChanged"; job recompute + WhatsApp bildirim. InProgress'e geri alma: RecomputeJobCompletionAsync terminal'i geri düşürmediğinden talep manuel `Active`+CompletedAtUtc=null yapılıyor (yeni invariant eklendi). Hedef: InProgress→CompletedAtUtc=null/%=0; Completed→%=100/Notes=neden; Cancelled→RevisionReason=neden. dotnet build + FE build/lint PASS. main+master, Done.
- NOT: Veriye bağlı (Tamamlanmış/İptal görev + atanan kullanıcı), seed yok → kod + build doğrulaması; kullanıcı kendi ortamında (gerçek veri var) gözle teyit edebilir. feature-invariants.md §1 (reopen komutu artık VAR) + §2 (recompute demote etmez) güncellendi.

## Round 100 (Doing — #1052–#1060: UI polish batch)
- [x] `#1052` — Pop-up'lar backdrop tıklamasıyla kapanmıyor (`ModalBackdrop` + tüm sayfa/modal overlay'leri).
- [x] `#1053` — Görevi Tamamla popup'ında turuncu Görev No.
- [x] `#1054` — Rol matrisinde checkbox olmayan hücreler "Pasif".
- [x] `#1055` — WhatsApp FAB footer'dan yukarı (`bottom-20`); dış tıklama kapatması kaldırıldı.
- [x] `#1056` — Vatandaş talebinde "Talebi Onaylayan" hedef onayına kadar gizli (`shouldShowRequestApproverField`).
- [x] `#1057` — "Durum Değiştir" detay header'a (koyu mavi); rutin Tamamlanmış/İptal için Düzenle aktif.
- [x] `#1058` — Tamamlama sonrası detay yenileniyor; Görev Ekleri'nde ekler görünür.
- [x] `#1059` — Vatandaş→görev detayında İlgili Talep Detayları'ndan Durum kaldırıldı.
- [x] `#1060` — Görev durumu değişince bildirim: "Görev Durumu Değişti" + Görev No / başlık / Eski → Yeni. BE+FE build/lint PASS. Commit `bc4e807`, deploy, Done.

## STATUS: Round 100 complete — 9 cards moved to Done (1 new card in Doing: #1061).

## Round 101 (Doing — #1061 #1054 reopened)
- [x] `#1061` — Bildirimlerde "tamamlandı" metni yeşil (`NotificationStatusText`, onaylandı ile aynı). FE build + lint PASS.
- [x] `#1054` (reopened) — Rol matrisinde geçersiz hücreler düz metin yerine diğer satırlarla aynı `role-matrix-toggle` (disabled checkbox + "Pasif"). FE build + lint PASS.

## STATUS: Round 101 complete — Doing list drained (2 cards).

## Round 102 (Doing — #1054 #1055 #1061 #1062 #1063 #1064 #1065)
- [x] `#1062` — Vatandaş Talep Yöneticisi görev oluşturma: `CreateTaskCommand` CRM yetkisi Staff dalından bağımsız.
- [x] `#1063` — Bildirim feed'inden kullanıcının kendi audit olayları çıkarıldı.
- [x] `#1064` — Talebi Onaylayan: `Birim Adı / Onaylayan` formatı (Jobs + Tasks).
- [x] `#1065` — Durum Değiştir butonu mavi (`bg-blue-600`).
- [x] `#1055` (reopened) — WhatsApp FAB `bottom-14`.
- [x] `#1054` (reopened) — Rol matrisi pasif hücreler tıklanabilir toggle.
- [x] `#1061` (reopened) — "Tamamlandı" bildirim metni yeşil. BE+FE build/lint PASS.

## STATUS: Round 102 complete — 7 cards moved to Done.

## Round 103 (Doing — #1066 #1067)
- [x] `#1067` — Görev tamamlandı/iptal bildirim başlıkları: `Görev Tamamlandı` / `Görev İptal Edildi`; `JobCompleted` eşlemesi; görev sonrası talep audit action düzeltmesi (`JobUpdated` when Active).
- [x] `#1066` — Tamamlanmış/İptal Görevlerim grid İşlemler sütununda "Durum Değiştir" geri eklendi (detay header ile birlikte). BE+FE build PASS.

## STATUS: Round 103 complete — 2 cards moved to Done.

## Round 104 (Doing — #1062 reopened #1055 reopened #1069)
- [x] `#1062` (reopened) — CRM görev oluşturma: `JobCitizenRequestHelper` ile `SourceType` (SocialMessage vb.) dahil vatandaş talep tanımı BE/FE ile hizalandı.
- [x] `#1055` (reopened) — WhatsApp FAB `bottom-7` (footer üstü); ScrollFab `6.75rem` — çakışma giderildi.
- [x] `#1069` — Bildirim modal banner'ı `sticky-page-header` gradient ile sayfa banner'larıyla aynı. BE+FE build PASS.

## STATUS: Round 104 complete — 3 cards moved to Done.

## Round 105 (Doing — #1068 #1070 #1065 reopened)
- [x] `#1068` — Görev durumu değişince otomatik talep audit bildirimleri gizlendi (`IsJobStatusSideEffectOfTaskChange`).
- [x] `#1070` — Rol Yetkileri matrisine `departmentTasks` (Birimdeki Görevler) eklendi; nav + route `PageAccessGate`.
- [x] `#1065` (reopened) — Durum Değiştir butonu açık mavi (`bg-sky-500`). BE+FE build PASS.

## STATUS: Round 105 complete — 3 cards moved to Done.

## Round 106 (Doing — #1065 #1071 #1072 #1073)
- [x] `#1065` (reopened) — "Durum Değiştir" butonu arka planı turuncu yapıldı: 3 yerde (detay header, grid İşlemler, modal onay) `bg-sky-500 hover:bg-sky-600` → `bg-orange-500 hover:bg-orange-600` (uygulamanın standart turuncusu #f97316, `text-orange-500` ile uyumlu). FE build + lint PASS. main+master, Done.
- [x] `#1073` — (a) Rol matrisi bug: `normalizeRolePageAccessMatrix` CRM için `departmentTasks=false`'ı konfigürasyondan bağımsız zorluyordu → save/load'da admin'in işaretlemesi siliniyordu. CRM bloğu EDevlet'ten ayrıldı; CRM'de yalnızca `outgoingRequests=false` zorlanıyor, `departmentTasks` artık matrise bağlı. Nav (AppShell pageKey) + route (PageAccessGate) zaten `canAnyRoleAccessPage` kullanıyor → tek satır fix uçtan uca açar. (b) TasksPage "Birimdeki Görevler" görünümünde CRM yalnızca vatandaş taleplerinin görevlerini görür (`isCitizenRequestJob` filtresi). FE build + lint PASS. main+master, Done.
- [x] `#1071` — Kod değişikliği gerekmedi: IncomingRequestsPage CRM için satır görünürlüğünü zaten `row.isCitizenRequest` (=`isCitizenRequestJob(job)`) ile vatandaş taleplerine filtreliyor (satır 619); eylemler `canManageIncomingActions = isManagerLike || isCitizenRequestManager` + `canCitizenRequestManagerActOnRow` (yalnızca VT- satırları) ile sağlanıyor. #1062 (R104) citizen-tespiti hizalamasından sonra gereksinim karşılanıyor. Koddan doğrulandı, Done. (Kullanıcı kendi ortamında gözle teyit edebilir.)
- [x] `#1072` — Görev-durumu bildiriminde (Görev Durumu Değişti/Tamamlandı/İptal Edildi) üst talebi **Reporter** (="Üst Düzey Yönetici") ya da **Operator** (="Vatandaş Talep Operatörü") oluşturmuşsa, bildirim başlığı yanına o kullanıcının **birim adı turuncu parantezle** eklenir. Rol terimleri locale etiketleriyle birebir doğrulandı (belirsizlik yok). **Backend**: `NotificationResponse.TitleTag` eklendi; `GetNotificationsQuery` audit-türetilmiş görev bildirimlerinde üst talebin oluşturanını (Reporter/Operator) + birim adını lookup edip `IsTaskStatusChange` olan satırlara `TitleTag` koyuyor (`CreatedByUserId` nullable → join `(Guid?)u.UserId`). **Frontend**: `AppNotification.titleTag` + NotificationBell başlık satırında `text-orange-500` parantez. dotnet build 0/0 + FE build/lint PASS. feature-invariants §5b (audit-türetilmiş feed) + §6 (rol etiket eşlemesi) eklendi. main+master, Done.

## STATUS: Round 106 complete — Doing list drained (4 cards: #1065 #1071 #1073 #1072).

## Round 107 (Doing — #1074 #1075 #1076 #1077)
- [x] `#1074` — "Birimdeki Görevler" banner chip barından Atanmış/Rutin/Tümü (görev tipi) butonları + ayraç kaldırıldı (yalnızca departmentTasks branch; staffTasks'taki aynı butonlar korundu). `currentTaskTypeFilter` 'all'da kaldığından filtre no-op; mantık dokunulmadı. FE build + lint PASS. main+master, Done.
- [x] `#1075` — Vatandaş Talepleri grid'inde (SocialMessagesPage) "Talep Düzenle" butonu, hedef birim yöneticisi onayladıktan sonra pasif. Citizen talep `Active` oluşuyor; hedef onayında task'lar yaratılıyor → onay sinyali `linkedJob.taskCount > 0` (FE getSocialMessageStatusKey İşleme Alındı/Yapılmakta ayrımıyla aynı). `isTargetApproved` true ise DisabledActionButton (hover: "Hedef birim yöneticisi onayladıktan sonra talep düzenlenemez"). FE build + lint PASS. main+master, Done.
- [x] `#1076` — Taleplerim/Birimden Giden "Onaylanmış" görünümünde düzenlenemeyen kayıtlarda (Operatör/CRM) hizalama için pasif "Düzenle" (DisabledActionButton) eklendi: pasif-fallback koşuluna `activeJobView === 'approved'` eklendi (önceden yalnızca all/overdue'da vardı; #648/#729 mantığı). FE build + lint PASS. main+master, Done.
- [x] `#1077` — Vatandaş talebi güncellenince Taleplerim'e düşme + VT→T numara sorunu. **Prod read-only inceleme** (T-2026-318): veri sağlam — requesttype=ExternalUnit, sourcetype=SocialMessage, linkli social message citizenrequestnumber=16 → gerçek no VT-2026-16; sorun yönlendirme+görünüm. **Kök-neden:** `getRequestEditPath` citizen talebi yalnızca Operator için kind=citizen'a yönlendiriyordu → CRM/diğer roller external'a → external submit → navigate('/my-requests'); ayrıca JobsPage `formatJobDisplayNumber` her zaman T- döndürüyordu. **Fix:** (a) `getRequestEditPath` her rol için `isCitizenRequestJob` → `kind=citizen&returnTo=social` (kaydedince /social = Vatandaş Talepleri, VT- korunur); `role` paramı kaldırıldı (2 call-site). (b) Backend `JobSummaryResponse`'a `CitizenRequestNumber`+Year eklendi (JobQueries social message map'i, factory default null) + FE JobSummary tipi + `formatJobDisplayNumber` citizen ise VT- döndürüyor (karar: B — Taleplerim'de VT- göster). dotnet build 0/0 + FE build/lint PASS. feature-invariants §2'ye citizen VT/T invariant'ı eklendi. main+master, Done.

## STATUS: Round 107 complete — Doing list drained (4 cards: #1074 #1075 #1076 #1077).

## Round 108 (Doing — #1079 #1080 #1071 #1072 #1078)
- [x] `z3QgRcCO` / #1079 — Talep oluşturma yetki uyarısı "Bu rol talep olusturamaz." olarak değiştirildi. BE build PASS. main+master, Done.
- [x] `bXWdaNhl` / #1080 — Vatandaş Talep Yöneticisi birim içi/birim dışı talep oluşturabilir: backend role guard'a CRM eklendi, sahip birim kendi çalışma birimiyle sınırlandı, Staff gibi sahip onayına düşürüldü; frontend createRequest varsayılan sayfa erişimi + sahip birim seçimi CRM'e açıldı. BE+FE build/lint PASS. main+master, Done.
- [x] `jZ8uDgJM` / #1071 — Vatandaş Talep Yöneticisi Birimdeki Görevler'de yalnızca vatandaş talebi görevlerini görür: backend department-scope query citizen filtreli, frontend CRM kapsamı müdürlük yerine çalışabildiği birimler, CRM'e citizen görevlerde yönlendirme/iptal/onay aksiyonları açıldı. BE+FE build/lint PASS. main+master, Done.
- [x] `E9hxhTM0` / #1072 — Görev durumu bildirimlerinde parent talep Reporter/Operator kaynaklıysa turuncu birim etiketi güvenilir dolsun diye titleTag lookup'ı Guid tabanlı + explicit user→department join yapıldı. BE build PASS. main+master, Done.
- [x] `IR3Lwi1K` / #1078 — Talep bildirimlerinde (Talep oluşturuldu/güncellendi vb.) talebi Reporter/Operator oluşturduysa aynı turuncu birim titleTag'i başlığa eklendi. BE+FE build/lint PASS. main+master, Done.
- [x] `rZkC2boY` / #1082 — WhatsApp Konuşması → Vatandaş Talebi Oluştur modalında Açıklama rich-text alanı Talep Başlığı satırının hemen altına taşındı; adres/dosya alanları açıklamadan sonra kaldı. FE build/lint PASS. main+master, Done.
- [x] `MGT0UWnK` / #1083 — Vatandaş Talebi düzenleme modalında VT numarası "Vatandaş Adı / Gönderen" alanının üstünde turuncu, altı çizili başlık olarak gösterildi. FE build/lint PASS. main+master, Done.
- [x] `xBPWOWZ9` / #1081 — Operator ve Vatandaş Talep Yöneticisi `Taleplerim` ekranından VT/vatandaş talepleri çıkarıldı; backend `mine` scope citizen filtreli, frontend cached-data guard eklendi. BE+FE build/lint PASS. main+master, Done.
- [x] `36258I0y` / #1084 — Sarı dikkat satırlarında `(Öncelik:...)` etiketi/değeri siyaha çekildi; Incoming ve Tasks gridleri + global row-attention guard güncellendi. FE build/lint PASS. main+master, Done.
- [x] `jXOerULY` / #1085 — Sol menüdeki `WhatsApp Konuşmaları` alt linki için scoped emphasized varyantı eklendi; ikon `size-5`, text `0.85rem`/bold oldu, diğer menüler korunuyor. FE build/lint PASS. main+master, Done.
- [x] `BAnHW5qz` / #1087 — Operator kaynaklı vatandaş talebi bildirimlerinde titleTag birim adı yerine statik `Vatandaş Talebi`; mesaj operatör adı + `Vatandaş Talep No: VT-...` + talep başlığı olacak şekilde güncellendi. BE+FE build/lint PASS. main+master, Done.
- [x] `MoQDJqP9` / #1088 — CitizenRequestModal sağ formunda Açık Adres ile Dosya/Fotoğraf alanı aynı satıra alındı; dosya ekle butonu ve seçilmedi/seçilen dosya paneli yan yana sığacak kompakt bloğa dönüştürüldü. FE build/lint PASS. main+master, Done.
- [x] `jXOerULY` / #1085 reopened — `WhatsApp Konuşmaları` alt linki emphasized kalırken `-ml-3` offset + genişlik telafisiyle sola alındı; text `0.82rem` nowrap yapıldı ve satıra tam sığması sağlandı. FE build/lint PASS. main+master, Done.
- [x] `9KG3Q4J0` / #1086 — `Onayla ve Personel Ata` kullanıcı listesi Staff yanında aynı birimdeki aktif Operator kullanıcıları da gösterecek ortak `isAssignableDepartmentUser` helper'ına taşındı; Incoming ve Jobs detay akışları hizalandı. FE build/lint PASS. main+master, Done.

## STATUS: Round 108 complete — Doing list drained.

## Round 109 (Doing — 2026-06-29 oturumu, sürekli besleme)
- [x] `6a4208f3` / #1090 — Vatandaş Talep Operatörü vatandaş talebini **kendi birimine** de yönlendirebilir. FE: `CitizenRequestModal` + `CreateRequestPage` hedef listesinden sahip birim çıkarılmıyor. BE: `CreateJobCommand` owner=target ayıklamasını yalnızca NON-citizen taleplerde yapıyor (`isCitizenSource`); citizen'de owner=target korunur, JobDepartment Owner(Approved)+Target(Pending) iki satır (onay sorgusu Role==Target). BE+FE build/lint PASS. main+master, Done.
- [x] `6a420ca5` / #3 — "Durum Değiştir" ile görev iptal edilip talep Cancelled/Rejected'a düşünce `ChangeTaskStatusCommand` artık `job.CancelReason=reason` yazıyor → talep "İptal Notu" yansıyor (tamamlama notu zaten `JobQueries`'te tamamlanan görevin Notes'undan türüyor). G-2026-245 bir görev no'ymuş. BE build PASS. main+master, Done.
- [x] `6a4207be` / #4 — WhatsApp "Vatandaş Talebi Oluştur" modalında "Dosya ekle" butonu küçültüldü. İlk: %50 (h-2.75rem, self-start). **Reopen**: %25 daha (h-2.0625rem) + Açık Adres textbox'ının alt hizasına (self-end), ekran görseline göre. FE build/lint PASS. main+master, Done.
- [x] `6a420e26` / #2 — Görevlerim görev detayında **Durum Değişikliği Geçmişi** sütunu (Açıklama'nın sağında). BE: `TaskDetailResponse.StatusChangeHistory` AuditLog `TaskStatusChanged`'den türüyor (Details "from->to", Notes neden); `ChangeTaskStatusCommand` audit'e `ActorDisplayName` yazıyor. FE: sağ panel 4 sütuna kadar; rutin görevde gizli. BE+FE build/lint PASS. main+master, Done.
- [x] `6a42116e` / #1 — Görev Atama Geçmişi sütunu: kullanıcı onayıyla mevcut hâli yeterli, kod değişikliği yok. Done.
- [x] `6a3faa7e` / #1091 — WhatsApp yanıtları **operatör onaylı gönderim**: `ReplyToSocialMessageCommand` WhatsApp'ta göndermez, `DeliveryStatus=Pending` entry; gerçek gönderim `SendPendingConversationEntryCommand` (POST .../conversation/{entryId}/send, yetki Operator/SystemAdmin). FE: `ConversationEntryBubble` Pending'de "Beklemede" + "Mesajı Gönder" (canSendPending); `WhatsAppConversationModal` artık yazabilir (kuyruğa) canSendPending=false; operatör görünümleri (CitizenRequestModal, WhatsAppConversationsPage) rol bazlı gönder butonu. Enum string-stored → migration yok. BE+FE build/lint PASS. feature-invariants §3 güncellendi. main+master, Done.
- [x] `6a3ed5cf` — Rutin Görev düzenleme "İptal" butonu kanonik "Vazgeç" stiliyle eşitlendi (variant secondary + common.dismiss). FE build/lint PASS. main+master, Done.
- [x] `6a42209c` — Görev Durum Değişikliği pop-up'ında yardım metninin başına turuncu Görev No eklendi (statusChangeModal'a displayNumber). FE build/lint PASS. main+master, Done.
- [x] `6a422308` / #1092 — Görev Detayları detay paneli tüm satır genişliğinde: `canCompleteTask` durumunda sağda boş kalan 0.75fr sütun (vestigial; tamamlama header butonlarında) kaldırıldı → sütunlar sıkışmıyor. FE build/lint PASS. main+master, Done.
- [x] `6a4223f6` / #1093 — Görev Detayları iç grid 3. sütunu (Açıklama + Atama/Durum Değişikliği Geçmişi) biraz genişletildi (1.38fr→1.75fr; sol özet 1.45→1.25, durum 0.72→0.65). FE build/lint PASS. main+master, Done.

## STATUS: Round 109 complete — Doing list drained.

## Round 110 (Doing — 2026-06-29, WhatsApp bekleyen mesaj + durum geçmişi iterasyonları)
- [x] `6a42266f` / #1095 — Durum Değişikliği Geçmişi'nde yalnızca durum + tarih (neden/aktör kaldırıldı). FE. main+master, Done.
- [x] `6a422563` / #1094 — Bekleyen mesaj yanında turuncu "Düzenle" butonu; balon metni yerinde textarea ile düzenlenip kaydedilir (`EditPendingConversationEntryCommand`, POST .../conversation/{entryId}/edit, Operator/SystemAdmin, Pending+Outbound). BE+FE build/lint PASS. main+master, Done.
- [x] `6a4225d7` / #1096 — "Mesajı Gönder" önce `ConfirmDialog` onayı gösterir; onaylanınca iletilir (ConversationPanel + WhatsAppConversationsPage). "İletilemedi" = WhatsApp 24s penceresi kapalıyken platform reddi; gönderim kodu değişmedi. FE build/lint PASS. main+master, Done.
- [x] `6a4228ca` / #1097 — Durum Değişikliği Geçmişi G-2026-247 gibi normal akışla (Atandı→Yapılmakta) değişen görevlerde görünmüyordu (sorgu yalnızca `TaskStatusChanged` audit'ine bakıyordu). Artık görevin TÜM audit'lerindeki `StatusAtEvent`'ten geçişler türetiliyor (ilk durum baseline, sonraki her farklı durum kayıt). BE+FE build/lint PASS. feature-invariants §1 güncellendi. main+master, Done.
- [x] `6a42251f` / #1098 — WhatsApp Konuşmaları "Mesajı Gönder" onay pop-up'ı: #1096 ile zaten eklenmiş ve canlı; kod değişikliği gerekmedi. Done.
- [x] `6a429848` / #1099 — "Yazışmaya Git" butonları Vatandaş Talepleri gridview hariç (TasksPage + JobsPage detay) açık mavi (bg-sky-400) yapıldı; SocialMessagesPage teal korundu. FE build/lint PASS. main+master, Done.
- [x] `6a422d3c` / #1104 — Görev Atama Geçmişi yalnızca ilk atanan personelden farklı kullanıcıya yönlendirme varsa görünür; kart İlgili Talep Detayları'nın hemen üstüne taşındı. FE build/lint PASS. main+master, Done.
- [x] `6a422e96` / #1105 — Bekleyen WhatsApp mesajı düzenlenirse `EditedAtUtc` tutulur ve balonda "Beklemede" solunda turuncu "Düzenlendi" etiketi gösterilir. BE+FE build/lint PASS. main+master, Done.
- [x] `6a422f55` / #1106 — WhatsApp bekleyen mesaj aksiyonlarında `Düzenle` ve `Mesajı Gönder` butonlarının yüksekliği biraz artırıldı (`py-1`→`py-1.5`). FE build/lint PASS. main+master, Done.
- [x] `6a4225d7` reopened / #1099 — Bekleyen WhatsApp mesajı gönderimi gerçek platform hatasında artık 404 dönüp refresh'i kesmiyor; entry bulunduysa API 204 dönüyor, konuşma yenilenip balonda `İletilemedi` görünüyor. BE+FE build/lint PASS. main+master, Done.
- [x] `6a42318d` / #1108 — WhatsApp konuşma balonlarında personel adı soyadı artık kısaltılmadan kaydediliyor/görünüyor (`Gamze Gürel`, `Gamze G.` değil). BE+FE build/lint PASS. main+master, Done.
- [x] `6a4230b4` / #1107 — `Mesajı Gönder` confirm pop-up başlığı altı çizili yapıldı (`titleUnderline`). BE+FE build/lint PASS. main+master, Done.
- [x] `6a423345` / #1109 — Tasks detayında `Görev Ekleri` sütunu yalnız görev eki varsa render ediliyor; ek yoksa alan tamamen gizleniyor. FE build/lint PASS. main+master, Done.
- [x] `6a4233e0` / #1110 — WhatsApp bekleyen mesajda `Düzenle` ve `Mesajı Gönder` butonları gönderim sırasında disabled + not-allowed cursor ile pasif görünüyor. FE build/lint PASS. main+master, Done.
- [x] `6a423486` / #1111 — Tasks detayındaki `Görev Atama Geçmişi` kartında ilk kayıt yukarı alındı; kart içi gap sıkılaştırıldı. FE build/lint PASS. main+master, Done.
- [x] `6a42371a` / #1112 — WhatsApp konuşma balonlarında eski `Vatandaş O.` sender label'ı `Vatandaş Operatörü` olarak genişletiliyor; personel/operator adı kısaltılmıyor. FE build/lint PASS. main+master, Done.
- [x] `6a4230b4` reopened / #1107 — `Mesajı Gönder` confirm pop-up'ında başlık metni underline değil, önceki modal standardındaki başlık-altı ayraç çizgisi (`titleDivider`) kullanılıyor. FE build/lint PASS. main+master, Done.
- [x] `6a4238dd` / #1113 — `/whatsapp` konuşma footer'ındaki 24 saat pencere uyarı satırı kaldırıldı. FE build/lint PASS. main+master, Done.
- [x] `6a42116e` reopened / #1093 — Tasks detayında `Görev Atama Geçmişi` ayrı karttan kaldırılıp Görev Detayları içindeki Açıklama'nın sağ sütununa taşındı. BE+FE build/lint PASS. main+master, Done.
- [x] `6a422e96` reopened / #1105 — `/whatsapp` conversation detail timeline artık `EditedAtUtc` taşıyor; düzenlenen bekleyen balonda turuncu `Düzenlendi` rozeti görünür. BE+FE build/lint PASS. main+master, Done.
- [x] `6a4228ca` reopened / #1101 — Status audit zinciri ilk kaydı doğrudan yeni durumla başlıyorsa Atandı→ilk durum geçişi üretiliyor; Durum Değişikliği Geçmişi Açıklama sağında Atama Geçmişiyle birlikte görünür. BE+FE build/lint PASS. main+master, Done.
- [x] `6a4223f6` reopened / #1096 — Personelimin Görevleri detay popup header'ında `Görevi Yönlendir` ve `Görevi İptal Et` kaldırıldı. FE build/lint PASS. main+master, Done.
- [x] `6a3fbfda` reopened / #1004 — Görevlerim `Tüm Görevler` terminal görev detayında sağ üstte `Durum Değiştir`, solunda varsa `Yazışmaya Git` görünüyor; pasif `Düzenle` placeholder'ı gizleniyor. FE build/lint PASS. main+master, Done.
- [x] `6a422b93` / #1103 — Atama Geçmişi ve Durum Değişikliği Geçmişi yan yana olduğunda `Durum Değişikliği` başlığı ilk satır, `Geçmişi` ikinci satır olacak şekilde sabitlendi. FE build/lint PASS. main+master, Done.
- [x] `6a422b93` reopened / #1103 — Birimdeki Görevler `Tüm Görevler` gridinde İşlemler sütunundaki `İptal Et` butonu sadece bu görünümden kaldırıldı. FE build/lint PASS. main+master, Done.
- [x] `6a4291a3` / #1114 — Görev Detayları'nda Atama Geçmişi ve Durum Değişikliği Geçmişi yan yanayken iki başlık da tek satırda sığacak kolon oranına alındı. FE build/lint PASS. main+master, Done.
- [x] `6a42974f` / #1117 — Görevlerim/Birimdeki Görevler grid `İşlemler` aksiyonları detay popup sağ üst header mantığıyla hizalandı: Birimdeki görevlerde `Yönlendir` yalnız Bekleyen/Son Tarihi Geçmiş görünümünde (pasif durum dahil), Birimdeki `Tüm Görevler` detayında `Görevi İptal Et` yok. FE build/lint PASS. main+master, Done.
- [x] `6a4291a3` reopened / #1114 — Tasarım bozulduğu için Görev Detayları üst kartında sol Görev No kolonunu yeniden daraltıp sağ Açıklama/Geçmişler panelini genişlettim; iki geçmiş başlığı `nowrap` ve yeterli kolon min-width ile tek satırda kalır. İlgili Talep Detayları'nda Talep No kolonu da daraltıldı. FE build/lint PASS. main+master, Done.
- [x] `6a42974f` reopened / #1117 — Kart metni güncellendi: Görevlerim/Birimdeki Görevler grid `İşlemler` sütununda artık `Detaylar` hariç buton kalmaz; aksiyonlar detay popup header'ında kalır. FE build/lint PASS. main+master, Done.
- [x] `6a429afa` / #1119 — Görevlerim/Birimdeki Görevler banner aramasına gridde görünen `Bağlı Olduğu Talep No` formatı eklendi (`formatTaskJobDisplayNumber`); `T-2026-328` gibi talep numarasıyla arama artık satırı düşürmez. FE build/lint PASS. main+master, Done.
- [x] `6a429bcc` / #1120 — Görevlerim `Tamamlanmış Görevlerim` ve `İptal Görevlerim` detay popup header'ına `Düzenle` geri eklendi; `Durum Değiştir` yanında mevcut aktif/pasif edit mantığıyla görünür, `Tüm Görevler` terminal detayındaki pasif Düzenle gizleme kuralı korunur. FE build/lint PASS. main+master, Done.
- [x] `6a429e79` / #1122 — Görevlerim gridlerinin `İşlemler` kolonu tek `Detaylar` butonuna göre daraltıldı (`17rem` → `7.5rem`) ve buton ortalandı; diğer tablo action düzenlerine dokunulmadı. FE build/lint PASS. main+master, Done.
- [x] `6a42a0b4` / #1123 — Birimdeki Görevler ve Personelimin Görevleri gridleri yatay alt scroll'a düşmesin diye aynı fixed colgroup planına alındı; personel/departman action kolonu da tek `Detaylar` butonuna göre 7.5rem ve ortalı. FE build/lint PASS. main+master, Done.

## STATUS: Round 117 complete — Doing list drained.

## Round 118 (Doing — 2026-07-02, Taleplerim detay popup kartları)
- [x] `6a450127` / #1192 — Taleplerim detay düzenlemede öncelik seçenekleri Talep Oluştur ile eşitlendi (Çok Yüksek/Yüksek/Normal); adres alt alanları mahalle seçilmeden kilitli; ek yükleme alanı rich-list modunda iki kolonlu, dosya adları sağda. FE build/lint PASS. main+master, Done.
- [x] `6a4558fa` / #1199 — Taleplerim detay ekleri rich-list olarak her rolde gösteriliyor; PDF/Office dosyaları belge ikonu, JPG/PNG dosyaları görsel ikonu ile ayrışıyor. FE build/lint PASS. main+master, Done.
- [x] `6a455845` / #1198 — Taleplerim adres etiketleri title-case kaldı, `Cadde / Sokak / Bulvar` etiketi kullanıldı; büyük harf zorlaması kaldırıldı. FE build/lint PASS. main+master, Done.
- [x] `6a455843` / #1197 — Tüm adres giriş yüzeylerinde Cadde/Sokak/Bulvar ve Açık Adres mahalle seçimine bağlandı; mahalle temizlenince alt adresler de temizleniyor. FE build/lint PASS. main+master, Done.
- [x] `6a4501f6` / #1193 — Taleplerim tamamlanan gridinde Tamamlanma Tarihi kolonu genişletildi. FE build/lint PASS. main+master, Done.
- [x] `6a4553ef` / #1195 — Taleplerim detay başlığı ikonu sol menüdeki Taleplerim `ClipboardList` ikonu ile eşitlendi. FE build/lint PASS. main+master, Done.
- [x] `6a45553c` / #1196 — Terminal talep not linkleri `Not` metniyle gösteriliyor; tamamlanan/iptal taleplerde Görev Detayları içindeki duplicate iptal/tamamlama not linkleri gizlendi. FE build/lint PASS. main+master, Done.

## STATUS: Round 118 complete — Doing list drained.

## Round 119 (Doing — 2026-07-02, ekler/fotoğraflar tekrar düzeltmesi)
- [x] `6a460240` / #1200 — Talepler detay popup'ındaki Ekler / Fotoğraflar alanları `rich-list` moduna alındı; yükleme dropzone'u yarı genişlikte, dosya adları sağ tarafta listelenir. FE build/lint PASS. main+master, Done.
- [x] `6a4558fa` reopened / #1199 — `AttachmentSection` ikon ayrımı tüm modlara yayıldı; list/gallery/rich-list görünümlerinde JPG/PNG görsel ikonu, PDF/Office doküman ikonu kullanılır. FE build/lint PASS. main+master, Done.
- [x] `6a45553c` reopened / #1196 — Taleplerim süreç satırında terminal tarih label'ındaki parantezli durum metni (`(İptal)` gibi) kaldırıldı; aktör adı ve `Not` linki korunuyor. FE build/lint PASS. main+master, Done.

## STATUS: Round 119 complete — Doing list drained.

## Round 120 (Doing — 2026-07-02, ek ikonları + timeline aktör formatı)
- [x] `6a4604e1` / #1201 — Ek ikonları ortak `AttachmentSection` dışındaki alanlara da yayıldı: görev eki listeleri, görev tamamlama geçici ekleri, Talep Oluştur/Vatandaş Talebi/Rutin Görev seçili dosya listeleri JPG/PNG için görsel, PDF/Office için doküman ikonu gösterir. FE build/lint PASS. main+master, Done.
- [x] `6a45553c` reopened / #1196 — Taleplerim süreç timeline'ında terminal tarih label'ında aktör adı parantez içine alındı (`İptal Tarihi (Gamze Gürel)`); `Not` linki tarih değerinin yanında kalır. FE build/lint PASS. main+master, Done.

## STATUS: Round 120 complete — Doing list drained.

## Round 121 (Doing — 2026-07-02, ek ikon kompakt stil)
- [x] `6a4558fa` reopened / #1199 — Ek dosya ikonları küçültüldü; dosya adları bold olmaktan çıkarılıp text boyutu düşürüldü; rich-list boyut bilgisi kaldırıldı. Aynı kompakt stil geçici seçili dosya listelerine de uygulandı. FE build/lint PASS. main+master, Done.

## STATUS: Round 121 complete — Doing list drained.

## Round 122 (Doing — 2026-07-02, ek yükleme + mobil/wallboard düzeltmeleri)
- [x] `6a461c87` / #1204 — Tüm ek yükleme yüzeylerinde kesik çizgili "Dosyayı buraya sürükleyin" alanları kaldırılıp ataç ikonlu kompakt `Dosya ekle` butonu kullanıldı.
- [x] `6a46373e` / #1205 — Mobil genişliklerde AppShell desktop zoom'u kapatıldı; telefonlarda içerik/sidebar native ölçek ve scroll ile çalışır.
- [x] `6a4558fa` reopened / #1199 — Ek dosya adları tüm ortak/gönderim listelerinde siyah, normal ağırlıkta ve altı çizgisiz hale getirildi.
- [x] `6a461085` / #1202 — Ekrana Yansıt wallboard listesi rutin görevleri filtreliyor; G-2026-250 gibi rutin kayıtlar görünmez.

## STATUS: Round 122 complete — Doing list drained.

## Round 123 (Doing — 2026-07-02, talep upload istisnası + wallboard sticky header)
- [x] `6a4646db` / #1206 — Birim içi, birim dışı ve vatandaş talebi oluştur formlarında dosya ekleme alanı eski "Dosyayı buraya sürükleyin" dropzone görünümüne döndürüldü; diğer ek alanları kompakt `Dosya ekle` olarak kaldı.
- [x] `6a46475c` / #1207 — Ekrana Yansıt tablosu sticky header için ayrı border modeline ve opak header arka planına alındı; grid başlıkları tablo scroll'unda sabit kalır.

## STATUS: Round 123 complete — Doing list drained.

## Round 124 (Doing — 2026-07-02, ek sil aksiyonu)
- [x] `6a4647a2` / #1208 — Düzenleme/ekleme sırasında `Dosya Ekle` sonrası görünen rich-list dosya satırlarında `Sil` yazısı hover beklemeden görünür hale getirildi.

## STATUS: Round 124 complete — Doing list drained.

## Round 125 (Doing — 2026-07-02, yönetici notu ikonu + wallboard renk geri alma)
- [x] `6a4648b8` / #1209 — Taleplerim detayındaki Yönetici Notu başlık ikonu konuşma balonu yerine not alanına daha uygun `NotebookPen` ikonuna çevrildi.
- [x] `6a46475c` reopened / #1207 — Ekrana Yansıt sticky header düzeltmesinde hücrelere verilen ayrı opak gradient kaldırıldı; eski sürekli header gradient rengi korunarak `thead` sticky yapıldı.

## STATUS: Round 125 complete — Doing list drained.

## Round 126 (Doing — 2026-07-02, wallboard vatandaş talebi kanal ikonu)
- [x] `6a464923` / #1210 — Ekrana Yansıt gridinde vatandaş talepleri için Oluşturan bilgisinin başına sosyal kanal/e-Devlet ikonu eklendi; vatandaş satırına verilen özel renk ve sıra numarası yanındaki sarı şerit kaldırıldı.

## STATUS: Round 126 complete — Doing list drained.

## Round 127 (Doing — 2026-07-02, ek sil aksiyonu düzenleme modu)
- [x] `6a4647a2` reopened / #1208 — Ek listelerinde `Sil` yazısı hover beklemeden görünmeye devam eder; ancak Taleplerim detayında `Düzenle` moduna geçmeden görünmez. Yükleme izni açık olsa bile silme aksiyonu gerçek düzenleme moduna bağlandı.

## STATUS: Round 127 complete — Doing list drained.

## Round 128 (Doing — 2026-07-02, ek dosya ekle düzenleme modu)
- [x] `6a464a83` / #1211 — Taleplerim detayındaki Ekler / Fotoğraflar bölümünde `Dosya ekle` butonu da `Düzenle` moduna bağlandı; düzenlemeye basmadan ek listesi salt okunur görünür.

## STATUS: Round 128 complete — Doing list drained.

## Round 129 (Doing — 2026-07-02, süreç onay tarihi formatı)
- [x] `6a464b72` / #1212 — `Talebi Gerçekleştiren Birim Yöneticisinin Onay Tarihi` satırında hedef birim yöneticisi adı etiket yerine tarih değerinin yanında parantez içinde gösteriliyor.
- [x] `6a464c04` / #1213 — `Talebin Birim Yöneticisinin Onay Tarihi` satırında parantez içindeki yönetici adı tarih değerinin yanına taşındı.
- [x] `6a464c5a` / #1214 — Manager/SystemAdmin/Reporter rollerinde Süreç altında `Talebin Birim Yöneticisinin Onay Tarihi` satırı gizlendi.

## STATUS: Round 129 complete — Doing list drained.

## Round 130 (Doing — 2026-07-02, süreç durum satırı)
- [x] `6a464d52` / #1215 — Taleplerim/Görev detay Süreç timeline'ındaki ayrı `Durum` step'i kaldırıldı; akış talep/onay/tamamlanma-son tarih satırlarıyla kalır.

## STATUS: Round 130 complete — Doing list drained.

## Round 131 (Doing — 2026-07-02, süreç onaylayan isim stili)
- [x] `6a464e53` / #1216 — Süreç onay tarihi satırlarında parantez içindeki yönetici adı tarih değerinin yanında küçük ve yeşil metin olarak ayrı render ediliyor.

## STATUS: Round 131 complete — Doing list drained.

## Round 132 (Doing — 2026-07-02, detay açıklama paneli ve bekleyen onay)
- [x] `6a4651b5` / #1217 — Taleplerim detay ana kartında `Açıklama` paneli ekran görselindeki soluk nötr arka planla eşitlendi.
- [x] `6a464d52` reopened / #1215 — Standart kullanıcıda owner approval beklerken ilk `Onay Bekleyen` değeri turuncu gösteriliyor ve yanında parantez içinde talebin birim yöneticisi (`statusActorDisplayName`) yazıyor.

## STATUS: Round 132 complete — Doing list drained.

## Round 133 (Doing — 2026-07-02, detay başlık tipografisi)
- [x] `6a4651ff` / #1218 — Taleplerim detay popup üst başlığı görseldeki daha büyük/açık gri/harf aralıklı stile yaklaştırıldı; ana `Talep Detayları` başlığı title-case ve daha bold yeşil görünüme alındı.

## STATUS: Round 133 complete — Doing list drained.

## Round 134 (Doing — 2026-07-02, düzenle ikonları ve başlık ölçüsü)
- [x] `6a465394` / #1219 — Düzenle aksiyonlarında ikon görseldeki stile yaklaştırılarak `SquarePen` ile tekilleştirildi; metinli düzenle butonlarına sol ikon eklendi.
- [x] `6a4654de` / #1220 — Taleplerim detay popup üst başlığı ve ana `Talep Detayları` başlığı önceki büyütmeye göre küçültüldü; title-case görünüm korundu.
- [x] `6a464d52` reopened / #1215 — Standart kullanıcı owner approval bekleyen satırında parantez içindeki yönetici adı da turuncu gösteriliyor.

## STATUS: Round 134 complete — Doing list drained.

## Round 135 (Doing — 2026-07-02, detay popup üst boşluğu)
- [x] `6a465593` / #1221 — Taleplerim detay popup header'ında üst boşluk payı artırıldı; başlık satırı modal üst kenarına yapışmıyor.

## STATUS: Round 135 complete — Doing list drained.

## Round 136 (Doing — 2026-07-02, detay popup görsel düzeltmeleri)
- [x] `6a46568e` / #1222 — Taleplerim detayında `Süreç` ve `Açıklama` kart içi başlıkları hafifletildi; bold kart başlığı gibi görünmüyor.
- [x] `6a4654de` reopened / #1220 — `Taleplerim` header başlığı modal gövdesindeki `Talep Detayları` ikon hizasına çekildi.
- [x] `6a465394` reopened / #1219 — Tüm Düzenle ikonları görseldeki çizgi kalem ikonuna uygun `PenLine` ile güncellendi.
- [x] `6a4656ef` / #1223 — Süreç timeline yuvarlakları referanstaki açık zeminli/halkalı stile yaklaştırıldı.

## STATUS: Round 136 complete — Doing list drained.

## Round 137 (Doing — 2026-07-02, grid tarihleri ve popup edit kompaktlığı)
- [x] `6a468841` / #1243 — Gridview terminal tarih değerlerinde `Tamamlanma Tarihi` yeşil, `İptal Tarihi` kırmızı oldu; `Son Tarih` davranışı korunuyor.
- [x] `6a4689c8` / #1244 — Süreç timeline çizgisinde tamamlanan yeşil adımdan güncel turuncu adıma yumuşak geçiş eklendi; yuvarlak ikon tasarımı korunuyor.
- [x] `6a468a79` / #1245 — WhatsApp konuşmaları alt aksiyonlarında `Talep oluştur` ve `Şablon mesajlar` ikonları yeşil yapıldı, metin renkleri korunuyor.
- [x] `6a467020` / #1238 — Taleplerim detay düzenleme modunda açıklama editörü kompakt min-height aldı; Öncelik/Süreç/Açıklama satırının altı gereksiz genişlemiyor.

## STATUS: Round 137 complete — Doing list drained.

## Round 138 (Doing — 2026-07-02, adres etiketi boyutu)
- [x] `6a468b0a` / #1246 — Taleplerim detay `Adres Bilgileri` etiketleri (`Mahalle`, `Cadde / Sokak / Bulvar`, `Açık Adres`) büyütüldü; değer fontları korunuyor.

## STATUS: Round 138 complete — Doing list drained.

## Round 139 (Doing — 2026-07-02, adres street input boyutu)
- [x] `6a468ba2` / #1247 — Birim içi/dışı/vatandaş talebi oluşturma adres bloklarında `Cadde / Sokak / Bulvar` input yazı boyutu `Açık Adres` textarea yazı boyutuyla eşitlendi.

## STATUS: Round 139 complete — Doing list drained.

## Round 140 (Doing — 2026-07-02, talep formu kompaktlığı ve detay edit)
- [x] `6a468a79` reopened / #1245 — WhatsApp konuşmalarındaki `Şablon mesaj ekle` butonunda yalnızca baştaki `+` ikonu yeşil yapıldı; metin rengi korunuyor.
- [x] `6a468ba2` reopened / #1247 — Talep oluşturma adres bloklarında `Cadde / Sokak / Bulvar` yazı boyutu ana sayfada `Açık Adres` textarea ölçüsüne, vatandaş modalında kompakt textarea ölçüsüne yeniden eşitlendi.
- [x] `6a466b07` / #1232 — Taleplerim detay düzenleme modunda `Talep Başlığı` alanı çok satırlı textarea oldu; uzun metin sağa kaymadan sarıp aşağı genişler.
- [x] `6a468d80` / #1248 — Birim içi talep oluşturma formundaki `Bitiş Tarihi` takvimi yukarı yönde açılacak şekilde ayarlandı.
- [x] `6a468d9b` / #1249 — Birim içi, birim dışı ve vatandaş talebi oluşturma formlarındaki input/dropdown/textarea kontrol yükseklikleri ilgili formlar içinde biraz küçültüldü.

## STATUS: Round 140 complete — Doing list drained.

## Round 141 (Doing — 2026-07-02, dashboard chart ve form yerleşimi)
- [x] `6a46a775` / #1250 — Birim içi talep oluşturma formunda `Görevi Yapan Kişi/Birim` alanı Öncelik/Bitiş/Proje satırının üstüne alındı.
- [x] `6a46a8e2` / #1252 — WhatsApp konuşma detay üst bilgi şeridi breadcrumb `Anasayfa` yüzeyiyle aynı açık zemine çekildi.
- [x] `6a46a88d` / #1251 — Kontrol paneli status pie chart sorgusunda görev kaynak tipi navigation bağımlılığı kaldırıldı; chart endpoint'i daha dayanıklı projeksiyonla çalışır.
- [x] `6a468ba2` / #1247 — Birim içi/dışı/vatandaş talebi oluşturma adres alanlarında `Açık Adres` girilen metin büyütüldü; cadde input'u aynı okunurlukta tutuldu.

## STATUS: Round 141 complete — Doing list drained.

## Round 142 (Doing — 2026-07-02, WhatsApp breadcrumb ve header metni)
- [x] `6a46a92b` / #1253 — Breadcrumb'daki `WhatsApp` pill'inin başına WhatsApp ikonu eklendi.
- [x] `6a46a991` / #1254 — Konuşma detay header'ında telefon numarasının altındaki `WhatsApp Konuşmaları` subtitle'ı kaldırıldı.

## STATUS: Round 142 complete — Doing list drained.

## Round 143 (Doing — 2026-07-02, vatandaş talebi aksiyonları ve otomatik cevaplar)
- [x] `6a46aaee` / #1255 — Vatandaş Talepleri gridinden `Son Tarih` sütunu kaldırıldı; grid işlemlerinde yalnız `Detaylar` bırakıldı, Yazışmaya Git / Düzenle / İptal aksiyonları detay popup header'ına taşındı.
- [x] `6a46a88d` reopened / #1251 — Breadcrumb ara segmentlerine kendi ikonları eklendi.
- [x] `6a46abd3` / #1258 — Ayarlar > Otomatik Yönlendirme altında `Vatandaşa Giden Cevaplar` bölümü eklendi; İşleme Alındı, Yapılmakta ve Tamamlandı şablonları tenant ayarına kaydediliyor.
- [x] `6a46ab40` / #1256 — Vatandaş Talebi detay popup'ında düzenleme modunda `Ekler / Fotoğraflar` bölümünde `Dosya ekle` aksiyonu görünür hale getirildi.
- [x] `6a46ab6b` / #1257 — Otomatik vatandaş cevaplarının varsayılan metnine `no'lu` ifadesinden sonra talep başlığı eklendi.

## STATUS: Round 143 complete — cards moved to Done; follow-up Doing cards picked up.

## Round 144 (Doing — 2026-07-02, detay alt kartları)
- [x] `6a46af30` / #1259 — Detay popup `Ekler / Fotoğraflar` kart zemini `Açıklama` paneliyle aynı soluk nötr renge çekildi.
- [x] `6a46afc9` / #1260 — Detay popup adres bölümünde `Açık Adres`, `Cadde / Sokak / Bulvar` alanının sağ tarafındaki aynı satır akışına alındı.
- [x] `6a46b083` / #1261 — Detay popup `Talebin Gittiği Birim` etiketi `Talebin Gittiği Birim / Görevi Yapan` oldu; atama yoksa değer `Birim / -` gösteriyor.

## STATUS: Round 144 complete — cards moved to Done; follow-up Doing cards picked up.

## Round 145 (Doing — 2026-07-02, görev detay öncelik satırı)
- [x] `6a4299a1` reopened / #1118 — Görev detay popup'ında `Görev Tipi = Atanmış` olduğunda `Öncelik` satırı gizlendi; rutin görevlerde görünmeye devam ediyor.

## STATUS: Round 145 complete — cards moved to Done; follow-up Doing cards picked up.

## Round 146 (Doing — 2026-07-02, vatandaş breadcrumb)
- [x] `6a46b2bf` / #1262 — `Vatandaş Talepleri` breadcrumb'ından `Vatandaş İlişkileri` ara katmanı kaldırıldı.

## STATUS: Round 146 complete — Doing list drained.

## Round 147 (Doing — 2026-07-02, detay alt kart reopen düzeltmeleri)
- [x] `6a46af30` reopened / #1259 — `Ekler / Fotoğraflar` soluk zemin sınıfı yanlışlıkla Adres kartına değil, gerçek Ekler kartına bağlandı.
- [x] `6a46afc9` reopened / #1260 — Detay popup adres alanları Mahalle / Cadde-Sokak-Bulvar / Açık Adres olarak üçlü yan yana zorlandı.
- [x] `6a46b083` reopened / #1261 — `Talebin Gittiği Birim / Görevi Yapan` etiketi tek satırda kalacak şekilde sarma engellendi.

## STATUS: Round 147 complete — Doing list drained.

## Round 148 (Doing — 2026-07-02, otomatik cevap sabit alanları)
- [x] `6a46b541` / #1263 — Ayarlar > Otomatik Yönlendirme altında `Vatandaşa Giden Cevaplar` bölümü üstteki Otomatik Yönlendirme kartının altına alındı; VT no, talep başlığı ve durum adları sabit chip/pill olarak gösterilip yalnız orta metin düzenlenebilir kaldı.

## STATUS: Round 148 complete — Doing list drained.

## Round 149 (Doing — 2026-07-02, adres etiketi satır kırma)
- [x] `6a46afc9` reopened / #1260 — Detay popup `Adres Bilgileri` içindeki `Cadde / Sokak / Bulvar` etiketi tek satır kalacak şekilde nowrap yapıldı.

## STATUS: Round 149 complete — Doing list drained.

## Round 150 (Doing — 2026-07-02, terminal not ve otomatik cevap metni)
- [x] `6a46b7c7` / #1264 — Talep detayında terminal `Not` popup başlığı iptalde `İptal Notu`, tamamlanmış talepte `Tamamlanma Notu` oldu.
- [x] `6a46b846` / #1265 — Vatandaşa Giden Cevaplar tamamlanma durum etiketi `Tamamlanmış` yerine `Tamamlandı` gösteriyor.

## STATUS: Round 150 complete — Doing list drained.

## Round 151 (Doing — 2026-07-02, vatandaş durum bildirimi ve detay stilleri)
- [x] `6a46b91a` / #1266 — Vatandaş talebi görünen durum geçişlerinde otomatik cevap tetiklenir: ilk görevle `Yapılmakta`, kapanış/tamamlama ile `Tamamlanmış`, oluşturma/başlangıçta `İşleme Alındı`; iptal/red/son tarihi geçmiş etiketleri bu üçlü şablona yanlış düşmez.
- [x] `6a46b7c7` reopened / #1264 — Detay popup terminal not başlıkları renklendirildi: `İptal Notu` kırmızı, `Tamamlanma/Tamamlama Notu` yeşil.
- [x] `6a46afc9` reopened / #1260 — Taleplerim detay `Adres Bilgileri` etiketleri (`Mahalle`, `Cadde / Sokak / Bulvar`, `Açık Adres`) altı çizili hale getirildi.

## STATUS: Round 151 complete — Doing list drained.

## Round 152 (Doing — 2026-07-02, adres etiketi çizgi stili)
- [x] `6a46afc9` reopened / #1260 — Taleplerim detay `Adres Bilgileri` etiketlerindeki alt çizgi, text underline yerine görseldeki gibi açık gri label alt sınır çizgisi yapıldı.

## STATUS: Round 152 complete — Doing list drained.

## Round 153 (Doing — 2026-07-02, vatandaş cevap iptal ve operatör onayı)
- [x] `6a46c200` / #1268 — Vatandaşa Giden Cevaplar ayarına en sonda `İptal` durumu eklendi; İptal şablonu tenant JSON ayarında saklanır ve vatandaş talebi iptale geçince otomatik cevap kuyruğa alınır. WhatsApp durum cevapları doğrudan gönderilmez, vatandaş operatörü `Mesajı Gönder` ile onaylayınca iletilir.
- [x] `6a46c19c` / #1267 — Vatandaş operatörü bekleyen Tamamlandı/İptal otomatik mesajlarında `Düzenle` yanında yeşil `Tamamlanma Notu` veya kırmızı `İptal Notu` butonu görür; tıklanınca görev/talep sahibinin notu popup'ta açılır.

## STATUS: Round 153 complete — cards moved to Done; follow-up Doing cards picked up.

## Round 154 (Doing — 2026-07-02, adres çizgi ve log metinleri)
- [x] `6a46afc9` reopened / #1260 — Taleplerim detay `Adres Bilgileri` boş değer çizgisi `—` yerine `-` oldu; label çizgisi ve değer font ağırlığı hafifletildi.
- [x] `6a46c43a` / #1269 — Log ekranında `Şlem` sütun başlığı `İşlem` oldu; audit aksiyonlarında `İş tamamlandı` yerine `Görev tamamlandı` / `Talep tamamlandı` ayrımı yapıldı.

## STATUS: Round 154 complete — Doing list drained.

## Round 155 (Doing — 2026-07-03, otomatik cevaplar ve talep grid/detail davranışları)
- [x] `6a46c200` reopened / #1268 — Vatandaşa Giden Cevaplar iptal otomatik mesajı artık giden/kaydedilen metinde `İptal Edildi` durumunu üretir; backend/frontend varsayılanları eşitlendi.
- [x] `6a474a6e` / #1272 — Vatandaş operatörü bekleyen ara durum (`İşleme Alındı`/`Yapılmakta`) mesajlarında `İptal Notu`/`Tamamlanma Notu` butonları gizlendi; terminal not butonu yalnız terminal durum mesajlarında görünür.
- [x] `6a474b39` / #1273 — Birime Gelen ve Birimden Giden grid `İşlemler` sütununda yalnız `Detaylar` kaldı; onay/iptal aksiyonları detay üst sağ alanında aktif/pasif mantığıyla kullanılmaya devam eder.
- [x] `6a474d0b` / #1275 — Birim yöneticisinin oluşturduğu birim içi aktif taleplerde Süreç timeline'ına Son Tarih öncesinde turuncu `Durum / Yapılmakta` adımı eklendi.
- [x] `6a46cb51` / #1271 — WhatsApp Konuşmaları detayında kullanıcı yukarı scroll yaptıysa refresh/tıklama otomatik dibe indirmez; yalnız dibe yakınken veya mesaj gönderirken otomatik scroll çalışır.
- [x] `6a474c18` / #1274 — Üst düzey yönetici (Reporter) kaynaklı taleplerde grid başlık metni turuncu gösterilir.
- [x] `6a4756fe` / #1276 — Yönetici Notu textarea arka planı Ekler / Fotoğraflar alanındaki soluk zeminle eşitlendi.
- [x] `6a46c4f4` / #1270 — Vatandaşa Giden Cevaplar durum chip renkleri güncellendi: `İptal` kırmızı, `İşleme Alındı` ve `Yapılmakta` turuncu.

## STATUS: Round 155 complete — cards moved to Done; follow-up Doing card picked up.

## Round 156 (Doing — 2026-07-03, süreç timeline yeşil/geçiş tonu)
- [x] `6a475ad7` / #1278 — Detay Süreç timeline'ında tamamlanmış çizgi/düğüm yeşili `Düzenle` butonu yeşiline eşitlendi; yeşil→turuncu geçişi amber ara tonla daha belirgin ve yumuşak yapıldı.

## STATUS: Round 156 complete — card moved to Done; follow-up Doing cards picked up.

## Round 157 (Doing — 2026-07-03, reopen ince ayarları)
- [x] `6a46c200` reopened / #1268 — Vatandaşa Giden Cevaplar iptal durum chip'i de artık `İptal Edildi` gösterir; iptal otomatik mesajındaki durum metniyle eşitlendi.
- [x] `6a474d0b` reopened / #1275 — Süreç timeline'ındaki özel `Durum` adımının durum metni `Talep Tarihi` başlığıyla aynı küçük metin boyutuna indirildi.
- [x] `6a475dbe` / #1279 — Birime Gelen ve Birimden Giden grid `İşlemler` sütunundaki onay/iptal butonları geri getirildi; Reporter başlık turuncusu korunur.

## STATUS: Round 157 complete — cards moved to Done; follow-up Doing cards picked up.

## Round 158 (Doing — 2026-07-03, popup ve timeline geçiş düzeltmesi)
- [x] `6a475ad7` reopened / #1278 — Süreç timeline yeşil→turuncu geçiş bandı azaltıldı; yeşil ton korunurken geçiş daha kısa/sakin yapıldı.
- [x] `6a47607f` / #1280 — Incoming detayında `Active` ve henüz görevi olmayan taleplerde `Onayla` artık confirm yerine `Onayla ve Personel Ata` popup'ını açar.

## STATUS: Round 158 complete — cards moved to Done; follow-up Doing cards picked up.

## Round 159 (Doing — 2026-07-03, WhatsApp ikon ve liste zamanı)
- [x] `6a475ad7` reopened / #1278 — Süreç timeline yeşil→turuncu geçişi çizginin orta hizasından başlatıldı.
- [x] `6a477f9f` / #1291 — WhatsApp konuşma listesindeki sağ üst zaman alanı göreli gün yerine son mesajın saat:dakika değerini gösterir.
- [x] `6a477e0c` / #1290 — Trello ekindeki yeni WhatsApp ikonu ortak `/icons/whatsapp.webp` asset'i olarak eklendi ve eski svg referansları güncellendi.
- [x] `6a477d77` / #1289 — WhatsApp konuşmaları bölümündeki konuşma/list/detail fallback ikonları WhatsApp ikonuna çevrildi.

## STATUS: Round 159 complete — Doing list drained.

## Round 160 (Doing — 2026-07-03, WhatsApp konuşma operatör araçları)
- [x] `6a476e7c` / #1284 — Vatandaş operatörü `/whatsapp` konuşmasından direkt mesaj gönderebilir; yeni direkt mesajlar bekleyen `Düzenle`/`Mesajı Gönder` aksiyonlarını üretmez.
- [x] `6a478b47` / #1292 — WhatsApp konuşma detayı varsayılan açılışta son mesaj konumuna gider; sonrasında kullanıcı yukarı scroll yaptıysa otomatik dibe çekilmez.
- [x] `6a476ea3` / #1285 — Operatörün manuel yazdığı mesajlar `sendImmediately` akışıyla vatandaşa doğrudan gönderilir.
- [x] `6a475ad7` reopened / #1278 — Süreç timeline geçişleri hedefin %75 hizasında başlar; turuncudan griye geçiş de gradient oldu.
- [x] `6a476e29` / #1282 — WhatsApp footer'a şablon butonunun sağına dosya ekle aksiyonu eklendi; seçilen ek konuşma alanında bekleyen balon olarak görünür ve altında `Düzenle` / `Mesajı Gönder` aksiyonları bulunur.
- [x] `6a4773b9` / #1287 — WhatsApp konuşma listesi/header talep sayısının yanında `İşleme Alındı`, `Yapılmakta`, `Tamamlandı`, `İptal` durum sayaçlarını gösterir.
- [x] `6a476fd5` / #1286 — WhatsApp konuşma detay sağ paneline vatandaş adı, numara, etiket, mahalle, cadde/sokak/bulvar ve açık adres düzenleme/kaydetme alanı eklendi; isim kaydı sol liste/header görünümüne yansır.

## STATUS: Round 160 complete — cards moved to Done; follow-up Doing cards picked up.

## Round 161 (Doing — 2026-07-03, Vatandaş Talepleri grid kolonları)
- [x] `6a476e47` / #1283 — Vatandaş Talepleri gridinde `Durum` sütunu kaldırıldı; yerine operatörün talep etiketi/kategorisini gösteren `Etiket` kolonu eklendi.
- [x] `6a478c8d` / #1293 — Grid başlıkları `Vatandaş / Talep No` ve `Vatandaş / Talep Tarihi` olarak iki satıra bölündü.
- [x] `6a478d6d` / #1294 — Gridde `Kanal` sütunu kaldırıldı; WhatsApp kanal ikonu `Vatandaş Talep No` değerinin başına alındı.

## STATUS: Round 161 complete — cards moved to Done; follow-up Doing cards picked up.

## Round 162 (Doing — 2026-07-03, WhatsApp konuşma sayaçları, FAB ve iç mesajlar)
- [x] `6a478fe8` / #1295 — WhatsApp FAB artık operatör dışındaki ilgili kullanıcılar için de çalışır; yalnız atanmış kişi/aktif departman ve terminal olmayan vatandaş talepleri bildirim kapsamına girer.
- [x] `6a479c66` / #1298 — `/whatsapp` detay sağ panelindeki `Talep Sayısı` başlıklı ayrı blok kaldırıldı.
- [x] `6a479c9f` / #1299 — Durum sayaçları sol panelde `Konuşmalar` başlığı altında görünür hale getirildi.
- [x] `6a478b47` reopened / #1292 — Konuşma detayı yenilenirken mevcut detail state'i boşaltılmıyor; numara tıklama/refresh görsel çerçeve zıplaması üretmez.
- [x] `6a4773b9` reopened / #1287 — Konuşma kartı ve detay header'ındaki `Talep Sayısı`/durum sayaç satırları kaldırıldı; sayaçlar tek toplam filtre alanında toplandı.
- [x] `6a479d1c` / #1300 — WhatsApp footer'da `Dosya ekle` aksiyonu `Şablon mesaj ekle` butonunun soluna alındı.
- [x] `6a476e29` reopened / #1282 — `Dosya ekle` seçimi konuşma içinde bekleyen ek balonunu açar ve kullanıcıyı yeni eke kaydırır.
- [x] `6a4795b1` / #1297 — `İşleme Alınan`, `Yapılmakta`, `Tamamlandı`, `İptal` toplam sayaçları tıklanabilir filtreye dönüştürüldü.
- [x] `6a476deb` / #1281 — Operatör `/whatsapp` konuşmasında birim seçerek aynı konuşmaya vatandaşa gitmeyen iç mesaj ekleyebilir.
- [x] `6a475ad7` reopened / #1278 — Süreç timeline geçişleri hedefin %50 hizasından başlar; yeşil→turuncu ve turuncu→gri geçişler iki renk ailesinde yumuşatıldı.

## STATUS: Round 162 complete — cards moved to Done.

## Round 163 (Doing — 2026-07-03, WhatsApp FAB ikon merkezi)
- [x] `6a4791d9` / #1296 — Sağ alt WhatsApp konuşma FAB'ında mevcut `/icons/whatsapp.webp` asset'i beyaz merkez disk içinde gösterildi; ikon artık içi boş görünmez.

## STATUS: Round 163 complete — cards moved to Done.

## Round 164 (Doing — 2026-07-03, WhatsApp footer ve başlıksız durum sayaçları)
- [x] `6a479d1c` reopened / #1300 — `/whatsapp` footer'da `Dosya ekle` butonu aksiyon satırının en sağına alındı.
- [x] `6a4773b9` reopened / #1287 — Yalnız `Talep Sayısı` metni kaldırılmış halde kalır; konuşma satırı ve detay header'ındaki `İşleme Alınan/Yapılmakta/Tamamlandı/İptal` durum kırılımları geri getirildi.

## STATUS: Round 164 complete — cards moved to Done.

## Round 165 (Doing — 2026-07-03, WhatsApp liste sayaçları ve timeline reopen)
- [x] `6a4773b9` reopened / #1287 — Sol konuşma kartındaki `Talep Sayısı: N` satırı kaldırıldı; altındaki durum kırılımları korunur.
- [x] `6a4791d9` reopened / #1296 — Sağ alt WhatsApp FAB beyaz merkez disk olmadan eski yalın yeşil baloncuk görünümüne döndürüldü.
- [x] `6a475ad7` reopened / #1278 — Süreç timeline geçişi %50'den başlar; yeşil→turuncu geçişi ara renk bandı olmadan iki renk karışımıyla yapılır, turuncu→gri de %50'den başlar.
- [x] `6a4795b1` reopened / #1297 — `Konuşmalar` altındaki toplam `İşleme Alınan/Yapılmakta/Tamamlandı/İptal` sayaçları tek satırda kalacak şekilde sıkılaştırıldı.

## STATUS: Round 165 complete — cards moved to Done.

## Round 166 (Doing — 2026-07-03, WhatsApp toplam sayaç fontu)
- [x] `6a4795b1` reopened / #1297 — `Konuşmalar` altındaki toplam durum sayaçlarının fontu tek satır korunarak büyütüldü.

## STATUS: Round 166 complete — card moved to Done.

## Round 167 (Doing — 2026-07-03, WhatsApp toplam Tümü filtresi)
- [x] `6a47b98e` / #1302 — `Konuşmalar` altındaki toplam sayaç satırına durum sayılarının toplamını gösteren `Tümü` eklendi; tıklanınca status filtresi temizlenip tüm numaralar gösterilir.

## STATUS: Round 167 complete — card moved to Done.

## Round 168 (Doing — 2026-07-03, WhatsApp Tümü üst satır hizası)
- [x] `6a47b98e` reopened / #1302 — `Tümü` butonu toplam sayaç satırından alınıp üst başlık satırında `Konuşmalar` sayısının yanına hizalandı.

## STATUS: Round 168 complete — card moved to Done.

## Round 169 (Doing — 2026-07-03, WhatsApp Tümü ayrı alt satır)
- [x] `6a47b98e` reopened / #1302 — `Tümü` butonu `Konuşmalar` başlığının altındaki kendi satırına taşındı; `İşleme Alınan/Yapılmakta/Tamamlandı/İptal` satırı onun altında aynı kaldı.

## STATUS: Round 169 complete — card moved to Done.

## Round 170 (Doing — 2026-07-04, WhatsApp profil/grid/wallboard görsel düzeltmeleri)
- [x] `6a47c593813c55afb9248370` / #1303 — `/whatsapp` birim seçimi yalnız seçili konuşmadaki aktif taleplerin hedef birimlerini listeler.
- [x] `6a4816ae567227760b5f03ab` / #1322 — Taleplerim detay popup'ında Talep No/Talep Başlığı satırları kaldırılıp başlık/açıklama/öncelik-proje özeti eklendi.
- [x] `6a4815d8faffe7618c65c5c6` / #1321 — Süreç timeline yeşil→turuncu geçişi sert orta geçişe alındı.
- [x] `6a47f59988e0447ada0a781e` / #1308 — WhatsApp arama placeholder'ı `Telefon no, vatandaş adı...` oldu.
- [x] `6a47fe417b1cc47b2592e95b` / #1313 — Wallboard Reporter satırında başlık/görev sahibi turuncu, oluşturan adı birim altında kaldı.
- [x] `6a480f483de67643ccecc873` / #1319 — Ortak grid/table dış çerçeveleri kaldırıldı.
- [x] `6a480eee5b7b3ba71e7be9cd` / #1318 — Grid header uppercase zorlaması kaldırıldı.
- [x] `6a480c41e9b2065849e78fc5` / #1315 — Rutin görev formunda dosya ekle butonu açık adres hizasına, dosya alanı geniş bölüme alındı.
- [x] `6a47f7714fdd976e42482047` / #1311 — Filterable grid header label/ikon aralığı dengelendi.
- [x] `6a47fd767dd6d5aacded1f0e` / #1312 — Frontend ana fontu Plus Jakarta Sans'a geçirildi.
- [x] `6a480cee27c9ab88d9b0c41d` / #1316 — Birim dışı talep formu 27 inç görünüm için daha kompakt hale getirildi.
- [x] `6a47f64b05929e46ddf91023` / #1309 — WhatsApp profil kaydında vatandaş adı Türkçe başlık biçimine normalize edilir.
- [x] `6a47ff974557d32b3594f86f` / #1314 — Wallboard `Görevin Talep Yeri` metni koyu zeminde daha görünür yapıldı.
- [x] `6a47f4d58bb3579c92aa1089` / #1307 — WhatsApp listesinde kayıtlı ad üstte, telefon altta korunur.
- [x] `6a47f6c9f42260d6da663afd` / #1310 — Kayıt payload'larında ilgili textbox değerleri Türkçe başlık biçimine normalize edilir.
- [x] `6a47f3e0f5c469d915943280` / #1306 — WhatsApp profilinde numara salt okunur/ülke kodsuz, etiket adı ve mahalle/adres kapısı güncellendi.
- [x] `6a4811a9eb9ad16c12020d35` / #1320 — Timeline mevcut turuncu noktasına pulse glow efekti eklendi.
- [x] `6a47f3829daa5e0566f7e7b9` / #1305 — WhatsApp iç mesaj butonu `Kurum İçi İlet` oldu.
- [x] `6a47f29711ae004d3550035a` / #1304 — WhatsApp detay header durum sayaçları kaldırıldı, `Talep Sayısı` seçili numaranın talep sayısından hesaplandı.
- [x] `6a480d44edd728c412cabad4` / #1317 — Wallboard Reporter görev sahibi/tarih değerleri turuncu vurguyla korunur.

## Round 171 (Hotfix — 2026-07-04, WhatsApp dosya eki gönderimi)
- [x] Kullanıcı raporu — `/whatsapp` Dosya ekle akışı dosyayı gerçek medya olarak göndermiyordu; frontend sadece dosya adını metne ekliyordu. Multipart reply endpoint'i, WhatsApp Cloud medya upload/send akışı ve yerel görsel/dosya önizlemesi eklendi.

## Round 172 (Hotfix — 2026-07-04, WhatsApp bildirim FAB ikonu)
- [x] Kullanıcı raporu — Sağ alt WhatsApp bildirim FAB'ı yalın yeşil baloncuk olarak kaldı; merkez ikon beyaz çizgisel/içi boş WhatsApp formuna çevrildi.
- [x] Rework — Çizgisel ikon uygulamadaki ikonla uyumsuz göründüğü için FAB merkezi beyaz disk içinde ortak `/icons/whatsapp.webp` asset'ine çevrildi.

## Round 173 (Hotfix — 2026-07-04, WhatsApp ek kaydı medya zorunluluğu)
- [x] Kullanıcı raporu — Canlı log/DB kontrolünde dosya gönderiminin eski `/reply` endpoint'inden gittiği ve `mediaid` boş düz metin balonu ürettiği görüldü. Eski endpoint artık `[Dosya eki: ...]` WhatsApp direkt gönderimini reddeder; frontend sürümü `0.1.2` yapıldı.

## Round 174 (Doing — 2026-07-04, 20 kart reopen — gridview/Taleplerim/WhatsApp/Wallboard/font)
- [x] `6a4815d8` reopened / #1321 — Süreç timeline yeşil→turuncu geçişi ekteki referans gibi tüm çizgi boyunca yumuşak (düz linear-gradient) geçişe alındı; sert orta bant kaldırıldı.
- [x] `6a480eee` reopened / #1318 — Gridview header font-size 0.84rem→0.98rem büyütüldü.
- [x] `6a480f48` reopened / #1319 — Gridview'ları saran `.section-card` dış çerçevesi `:has(.data-table)` ile hedeflenerek kaldırıldı (Round 170'te yalnız `table-wrap` temizlenmişti, dış kart border'ı kalmıştı).
- [x] `6a47fe41` reopened / #1313 — Wallboard reporter satırında birim adı + oluşturan adı aynı satıra "yapışıyordu" (`ReporterDepartmentName` + `.wallboard-creator-line` ikisi de `inline-flex` olduğu için yan yana diziliyordu); ikisi de `flex`'e çevrilip alt satıra düşürüldü.
- [x] `6a47f599` — WhatsApp arama placeholder zaten "Telefon no, vatandaş adı..." idi, değişiklik gerekmedi.
- [x] `6a48a5e0`/`6a48a50a`/`6a4816ae` reopened / #1322 — Taleplerim ana kart: `Talep Başlığı` küçük başlık artık verinin üst satırında, sağında Talep No + Birim İçi/Dışı rozeti; kutu arka planı `bg-white`; Öncelik/Proje satırı kutudan çıkarılıp `Talebin Gittiği Birim / Görevi Yapan`ın altına ayrı satır olarak eklendi; alt alan listesinin üstüne ayraç eklendi; `--request-info` value hizası sola çevrildi (`detail-modal-shell--my-request` scope'unda).
- [x] `6a48a764` — Rutin Görev Oluştur dosya ekle butonu üstten hizalandı (`items-end`→`items-start`).
- [x] `6a47fd76` reopened / #1312 — Plus Jakarta Sans token zaten ayarlıydı ama `@fontsource` yalnız 500/600/700 ağırlıklarını yüklüyordu; 400 (gövde metni) ve 800 eklendi — çoğu düz metin hâlâ sistem fontuna düşüyordu.
- [x] `6a48ac67` — Görevlerim "Görev Tipi / Görevi Yapan" başlık hücresine `pl-3` sol boşluk eklendi.
- [x] `6a47f771` — WhatsApp konuşma detay header avatarı `var(--color-header-from)` koyu yeşilinden sidebar listesindeki `bg-emerald-100`/`text-emerald-800` stiline çevrildi.
- [x] `6a48acd2` — WhatsApp detay header `Talep Sayısı` artık `detail.tickets.length` değil, İşleme Alınan+Yapılmakta+Tamamlandı+İptal toplamı.
- [x] `6a48ab86` — Kök neden: `Kurum İçi İlet` mesajı her zaman `primaryTicket.socialMessageId`'ye yazılıyordu; birden fazla aktif talep farklı birimlere gidiyorsa mesaj YANLIŞ talebin altına düşüyor, o birimin yöneticisi "yazışmaya git"te görmüyordu. Artık seçilen `internalDepartmentId`'ye sahip ticket'ın `socialMessageId`'sine yazılıyor.
- [x] `6a478fe8` — İnceleme: backend `GetCitizenConversationsQuery` zaten atanan personel/hedef birim + terminal-olmayan durum kuralını doğru uyguluyor; kod değişikliği gerekmedi.
- [x] `6a47f3e0` — WhatsApp profil panelindeki Mahalle native `<select>` idi; standart `SingleSelectDropdown` + `stringListSelectOptions`'a çevrildi.
- [x] `6a47ff97` — Wallboard "Görevin Talep Yeri" (`.wallboard-request-location`) rengi `ReporterDepartmentName`'in varsayılan `text-slate-700` utility'siyle eziliyordu (koyu zeminde silik); `!important` eklendi.
- [x] `6a48a8cf` — WhatsApp konuşma paneli ilk açılışta dibe kayma efekti `useEffect` yerine `useLayoutEffect`'e alındı; paint öncesi konumlanarak yukarıdan aşağı görünür scroll flaşı önlendi.
- [x] `6a48a825` — WhatsApp konuşma listesinde numara altındaki son mesaj önizleme satırı kaldırıldı.
- [x] `6a4791d9` reopened / #1296 — Sağ alt WhatsApp FAB merkez ikonu, yeni gönderilen dolu (filled) logo görseliyle (`/icons/whatsapp-fab.png`) değiştirildi; bu değişiklik yalnız bu FAB'a uygulandı, diğer `/icons/whatsapp.webp` kullanımları (nav, breadcrumb, liste) korundu.

## STATUS: Round 174 complete — cards moved to Done.

## Round 175 (Doing — 2026-07-04, pie chart başlığı + birim dışı dosya alanı yüksekliği)
- [x] `6a3ae2f4` — Üst Düzey Yönetici dashboard pie chart başlığı `dashboard.charts.externalRequestPending`
  "Birimde Bekleyen Talepler" → "Birimlerde Bekleyen Talepler" oldu.
- [x] `6a480cee` — Birim Dışı/İçi/Vatandaş Talebi oluşturma formlarında ortak `Dosya / Fotoğraf Ekle`
  alanının dropzone + dosya listesi kutularının `min-h` değeri `5.5rem`→`4rem` düşürüldü.

## STATUS: Round 175 complete — cards moved to Done.

## Round 176 (Doing — 2026-07-04, yeni özellik: Mahallelerde Tamamlanan Talepler grafiği)
- [x] `6a4775ad` / #1330 — Üst Düzey Yönetici kontrol panelinde yeni pie chart eklendi:
  "Mahallelerde Tamamlanan Talepler" — `Job.Neighborhood` dolu ve `Status=Completed` olan tüm
  taleplerin (talep tipinden bağımsız) mahalleye göre dağılımı. Backend: yeni
  `BuildNeighborhoodCompletedRequestsChartAsync` (`GetDashboardStatusChartsQuery.cs`), Reporter
  dalına eklendi. Frontend: yeni `dashboard.charts.neighborhoodCompletedRequests` i18n anahtarı +
  `isReadOnlyDepartmentChart` listesine eklendi (diğer Reporter-özel grafikler gibi tıklanınca
  yönlendirme yapmaz). `chartCards` backend'den dinamik geldiği için ek frontend wiring gerekmedi.

## STATUS: Round 176 complete — card moved to Done.

## Round 177 (Doing — 2026-07-04, global font Plus Jakarta Sans → Inter)
- [x] `6a47fd76` reopened — Kullanıcı Plus Jakarta Sans'tan (Round 174, card #1312) vazgeçip global fontu
  Inter'e çevirmek istedi. `@fontsource/inter` kuruldu (400/500/600/700/800), `@fontsource/plus-jakarta-sans`
  kaldırıldı; `tokens.css`'te `--font-sans`/`--font-display` `Inter`'e alındı; `main.tsx` import'ları güncellendi.

## STATUS: Round 177 complete — card moved to Done.

## Round 178 (Doing — 2026-07-04, Taleplerim sola-hizalama geri alındı)
- [x] `6a48a5e0` reopened / "Beğenmedim geri al" — Round 174'te eklenen
  `.detail-modal-shell--my-request .job-detail-field-row--request-info .job-detail-field-row__value { text-align: left; }`
  override'ı kullanıcı tarafından beğenilmedi, kaldırıldı; satır değerleri eski (sağa hizalı) görünümüne döndü.

## STATUS: Round 178 complete — card moved to Done.

## Round 179 (Doing — 2026-07-04, Taleplerim başlık satırı refine)
- [x] `6a48a50a` reopened — Taleplerim ana kart üst kutusu yeniden düzenlendi: `TALEP BAŞLIĞI` küçük
  başlığı artık tek başına kendi satırında; Talep No, başlık metninin YANINA taşındı (caption satırından
  değil); Birim İçi/Birim Dışı rozeti tamamen kaldırıldı; talep başlığı metni `normalizeTitleCaseField`
  ile Title Case gösterilir (yalnız görüntüleme, kayıtlı veri değişmez); "Öncelik / Proje" satır etiketi
  "Öncelik / Proje Niteliğinde mi?" oldu.

## STATUS: Round 179 complete — card moved to Done.

## Round 180 (Doing — 2026-07-04, Mahalle dropdown arama+yön + WhatsApp FAB beyaz disk kaldırma)
- [x] `6a48bf6e` — `SingleSelectDropdown`'a genel `searchable`/`searchPlaceholder` prop'u eklendi (paneldeki
  ilk satırda contains arama kutusu, `toLocaleLowerCase('tr')` ile); tüm Mahalle kullanım noktalarına
  (`CreateRequestPage`, `RoutineTaskPage`, `CitizenRequestModal`, `WhatsAppConversationsPage` profil paneli,
  `MyRequestAddressEditFields`) `searchable` + `openUp` eklendi (biri zaten `openUp` idi).
- [x] `6a4791d9` reopened — WhatsApp bildirim FAB'ındaki ikonu saran beyaz dairesel disk kaldırıldı; ikon
  artık doğrudan yeşil FAB zemininde görünüyor.

## STATUS: Round 180 complete — cards moved to Done.

## Round 181 (Doing — 2026-07-04, 3 reopen: placeholder locale + dosya ekle konumu + header padding)
- [x] `6a47f599` reopened — Kök neden: Round 174'te kod içi fallback zaten "vatandaş adı" idi ama locale
  dosyasındaki `whatsapp.searchPlaceholderExtended` anahtarı eski "Telefon no, kullanıcı adı…" metnini
  taşıyor ve fallback'i eziyordu. TR "vatandaş adı…", EN "citizen name…" olarak düzeltildi.
  DERS: t() fallback'i düzeltmek yetmez, locale dosyasındaki gerçek değeri kontrol et.
- [x] `6a48a764` reopened — Round 174'te yalnız dikey hiza değişmişti; asıl istek butonun kutunun
  SOLUNA taşınmasıydı. Rutin görev formunda grid kolon sırası değiştirildi: `Dosya ekle` butonu solda
  (`auto`), dosya listesi kutusu sağda (`1fr`).
- [x] `6a48ac67` reopened — Kök neden: header hücrelerinin varsayılan yatay padding'i
  `--table-chrome-row-px: 1rem`; Round 174'te eklenen `pl-3` (0.75rem) utility katmanı kazandığı için
  padding'i DÜŞÜRMÜŞTÜ. `pl-6` (1.5rem) yapıldı — artık gerçekten sol boşluk var.

## STATUS: Round 181 complete — cards moved to Done.

## Round 182 (Doing — 2026-07-04, 20 kart: timeline onay mantığı + popup yeniden yapılandırma + drilldown)
- [x] `6a47fd76` reopened — Font değişiklikleri İLK hale döndürüldü: Inter kaldırıldı,
  `@fontsource/plus-jakarta-sans` 500/600/700 (Round 174 öncesi durum) geri geldi; tokens.css PJS.
- [x] `6a48fb51` — Tüm gridview başlıkları (`data-table`, `table-container`, `wallboard-table` thead th)
  yeniden `text-transform: uppercase` yapıldı (card #1318'in tersine dönüşü).
- [x] `6a48ce9e` — Standart kullanıcı "Birimdeki Görevler" grafiğinde `Benim Görevlerim` dilimi artık
  `/my-tasks?view=all` (Tüm Görevlerim) gridine gider.
- [x] `6a48d22e` — CitizenRequestModal `Dosya ekle` butonunun ataç ikonu `text-emerald-700` yapıldı.
- [x] `6a48d200` — Rutin görev `Dosya ekle` butonu görseldeki gibi alt hizaya (`items-end`) alındı.
- [x] `6a47ff97` — Pie chart başlık altı çizgisi `border-current` yerine standart satır ayracı
  (`border-slate-200`) oldu.
- [x] `6a48fa87` — Reporter kendi Taleplerim gridinde kendi taleplerini turuncu görmez
  (`isReporterJob && !(isMyRequestsView && isReporter)`).
- [x] `6a48e8d4` — Bildirim başlığında durum kelimesi varsa TÜM başlık o renge boyanır (yeşil/kırmızı);
  `(Vatandaş Talebi)` etiketi turuncu kalır.
- [x] `6a48d31c` — WhatsApp iç mesaj balonu: `İç mesaj` → `Kurum İçi Mesaj` (kırmızı, ilk satır),
  birim · kullanıcı ikinci satırda. Backend yeni etiketi yazar, frontend eski kayıtları normalize eder.
- [x] `6a48d31e` — WhatsApp talep oluştur popup'ında `Vatandaş Telefon No` salt okunur; kayıtlı
  vatandaş adı varsa `Vatandaş Adı / Gönderen` dolu + salt okunur gelir (forceNewRequest dahil).
- [x] `6a48a8cf` reopened — Konuşma açılış scroll'u: `scrollIntoView` yerine doğrudan `scrollTop`
  ataması + ilk açılışta 800ms rAF dibe-sabitleme (medya yüklenince içerik uzasa da animasyonsuz).
- [x] `6a475999` — `SingleSelectDropdown`'a `menuClassName` prop'u; Taleplerim düzenleme Mahalle
  menüsü `min-w-full w-max max-w-[20rem]` ile genişledi (trigger genişliği değişmedi).
- [x] `6a48e32d`/`6a48e214` — Kök neden: `CreateJobCommand` yönetici birim dışı talebinde hedef birime
  oluşturan+oluşturma-zamanı damgalıyordu ("onaylanmış" görünüyordu). Artık otomatik onayda karar
  alanları boş; gerçek onaycı/tarih hedef birim yöneticisi personel atadığında yazılır
  (`CitizenJobTargetApproval` external'a genişletildi, eski yaratıcı-damgalı satırları da düzeltir).
  Frontend `shouldShowCitizenTargetApprovalDate`: adım yalnız Approved+gerçek karar+görev varsa görünür;
  birim içi taleplerde hiç görünmez.
- [x] `6a48e73a` — Standart kullanıcı `Onaylanmış Taleplerim` chip'i `Onaylanmış/Yapılmakta Taleplerim`
  oldu (chip yalnız standart kullanıcıda görünür); Active statüdeki standart kullanıcı taleplerinde
  timeline'a turuncu `Durum / Yapılmakta` step'i eklendi (mevcut yönetici-birim-içi istisnasına ek).
- [x] `6a48dcca` — Terminal (son) yeşil/kırmızı timeline noktasına turuncu-pulse'ın yeşil/kırmızı
  eşdeğeri eklendi (`--pulse-success`/`--pulse-danger`).
- [x] `6a48a3f2` — Taleplerim ana kart yeniden düzenlendi: kolon1 = `Talep Başlığı` (FileText ikonlu,
  diğer başlıklarla aynı stil + alt çizgi) başlık + açıklama; kolon2 = `Talep Bilgileri` (Info ikonlu)
  alan satırları; kolon3 = Süreç. Sağdaki Açıklama paneli kaldırıldı (içerik kolon1'de).
- [x] `6a48a50a` reopened — Talep No artık `Talep Başlığı` BAŞLIĞININ yanında; parantezli `(Birim İçi)`
  metni silinip turuncu zeminli rozet geri geldi; başlık verisi font-bold'a düşürüldü; açıklama siyah;
  `Öncelik / Proje Niteliğinde mi?` değeri `Normal · Hayır` biçimine sadeleşti.
- [x] `6a48e5c0` — Talep Bilgileri satırları gridview zebra deseni aldı (`nth-child(even) #f8fafc`).
- [x] `6a48cf6c` — YENİ ÖZELLİK: Reporter panosunda Taleplerim hariç 5 grafik diliminde tıklama,
  chart başlıklı popup + gridview detay açar. Backend `GetDashboardChartDrilldownQuery`
  (5 chartKey: citizenRequests/externalRequestCreators/Pending/Fulfillers/neighborhoodCompleted;
  Reporter/SystemAdmin gate, 200 satır limit), endpoint `GET /reports/dashboard-chart-drilldown`.
  Frontend `DashboardChartDrilldownModal` (body portal, zebra grid, VT-/T- numara, StatusPill).
- [x] Lint refactor — `resolveSliceLabel` → `utils/chartSliceLabel.ts`, `formatJobDisplayNumberText`
  → `utils/requestNumberText.ts` (react-refresh only-export-components kuralı).

## STATUS: Round 182 complete — cards moved to Done.

## Round 183 (Doing — 2026-07-04, birim havuzu seçeneği + açıklama 400 karakter)
- [x] `6a491f07` — KRİTİK: Standart kullanıcı birim içi talepte `Görevi Yapan Kişi/Birim` dropdown'ında
  `Birim Havuzu` yalnız placeholder'dı, seçilebilir SEÇENEK değildi (kendini seçince havuza dönüş yoktu).
  Standart kullanıcıda listeye `{value:'', label:'Birim Havuzu'}` ilk seçenek olarak eklendi
  (yönetici listesi değişmedi — o personel seçmek zorunda).
- [x] `6a491da8` — `RichTextEditor`'a düz-metin `maxLength` prop'u (varsayılan 400) eklendi: beforeinput
  ile fazla girişler engellenir, yapıştırmada kalan karaktere kırpılır. Tüm Açıklama alanları bu
  bileşeni kullandığından sınır otomatik uygulanır.

## STATUS: Round 183 complete — cards moved to Done.

## Round 184 (Doing — 2026-07-04, 9 kart: reopen düzeltmeleri + WhatsApp konuşma bütünlüğü)
- [x] `6a48ac67` reopened — Görevlerim/Birimdeki Görevler gridindeki `Görev Tipi / Görevi Yapan`
  başlık hücresinin sol boşluğu `pl-10` yapıldı; önceki `pl-6` görselde hâlâ sıkışık kalıyordu.
- [x] `6a478fe8` reopened — WhatsApp FAB görünürlüğü mevcut backend `isRelevantToCurrentUser`
  kuralıyla terminal olmayan, kullanıcıya atanmış veya aktif birimine yönlendirilmiş vatandaş
  taleplerine bağlı kalıyor; terminal conversation'lar ilgili kullanıcıdan gizli.
- [x] `6a48ab86` reopened — Detay popup `Yazışmaya Git` artık tek `SocialMessageId` entry'leriyle
  sınırlı değil; aynı vatandaş konuşmasındaki tüm ticket timeline'ı döner. Entry bazlı `socialMessageId`
  ile medya indirme, bekleyen mesaj gönderme ve düzenleme doğru ticket üzerinden çalışır.
- [x] `6a48cf6c` reopened — Reporter pie chart drilldown davranışı korunurken standart kullanıcı
  `Birimdeki Görevler > Benim Görevlerim` diliminin `/my-tasks?view=all` yönlendirmesi yeniden aktif edildi.
- [x] `6a491da8` reopened — Açıklama alanı başlıklarına görsel ibare eklendi:
  `(max 400 karakter) *` talep, vatandaş talebi, rutin görev ve e-Devlet açıklama girişlerinde görünür.
- [x] `6a48d31c` reopened — WhatsApp iç mesaj başlığı `Kurum İçi Mesaj` koyu kırmızıya alındı ve
  altındaki birim/kullanıcı satırıyla arasına ekstra boşluk verildi.
- [x] `6a48ce9e` reopened — Standart kullanıcı dashboard'unda `Birimdeki Görevler` grafiği başlığı
  yetki yoksa read-only kalsa bile slice click handler kapatılmıyor; `Benim Görevlerim` dilimi çalışır.
- [x] `6a48dcca` reopened — Timeline pulse yalnız terminal son noktada değil, turuncu current yoksa
  son aktif yeşil/kırmızı noktada da yanıp söner.
- [x] `6a48e214` reopened — Yönetici tarafından oluşturulan birim içi aktif taleplerde timeline
  `Talebi Gerçekleştiren Birim Yöneticisinin Onay Tarihi / Onay Bekleyen` satırını gri gösterir;
  ardından `Durum / Yapılmakta` turuncu güncel step olarak kalır.

## STATUS: Round 184 complete — cards moved to Done.

## Round 185 (Doing — 2026-07-04, WhatsApp konuşma açılış scroll'u)
- [x] `6a478b47` reopened — `/whatsapp` sol listeden manuel konuşma seçilince eski `phone/at/messageId`
  deep-link parametreleri temizleniyor; böylece farklı numaraya tıklanınca detay penceresi önceki
  anchor/scroll konumunu takip etmiyor, yeni konuşma doğrudan son mesajda/en altta açılıyor.

## STATUS: Round 185 complete — card moved to Done.

## Round 186 (Doing — 2026-07-04, mobil ölçekleme ve login)
- [x] `6a46373e` reopened / #1205 — Mobil genel kontrol: Login mobil formunda yüzde padding ve logo
  yüksekliği küçültüldü; AppShell telefonlarda içerik alanını `overflow-hidden` ile kilitlemiyor ve
  `main` native dikey scroll yapıyor; `/whatsapp` split panel telefonda liste+detay alt alta akıyor.

## Round 187 (Doing — 2026-07-05, local diff check)
- [x] `6a49fcd3` / #1360 — Taleplerim düzenleme detayında Cadde/Sokak/Bulvar ve Açık Adres alanları
  uzun değerde alt satıra büyüyor; adres grid'i değeri kart dışına taşırmıyor.
- [x] `6a49fbe2` / #1359 — Taleplerim düzenleme detayında Cadde/Sokak/Bulvar input'u textarea'ya
  çevrildi; Açık Adres ile aynı satır-büyüme davranışını kullanıyor.
- [x] `6a492c3d` / #1356 — Taleplerim ana kartında ayrı "Talep Başlığı" veri satırı kaldırıldı;
  talep başlığı doğrudan bölüm başlığında görünüyor.
- [x] `6a48cf6c` / #1338 — Reporter dashboard drilldown popup genişletildi ve ortak pagination eklendi.
- [x] `6a478fe8` / #1295 — Kurum içi WhatsApp iletileri de FAB bildirimi üretir; aktif konuşmada
  otomatik okundu işaretleme iç ileti için atlanır.
- [x] `6a48d31c` / #1341 — WhatsApp konuşmasında "Kurum İçi Mesaj" başlığı standart turuncu renge alındı.
- [x] `6a48ce9e` / #1337 — Standart kullanıcı dashboard grafiğinde "Benim Görevlerim" label'ına
  "(iptal olmayan)" eklendi; "Birimdeki Görevler" legend/dilimi tıklanabilir görünmez.
- [x] `6a48e214` / #1345 — Yönetici birim dışı talep timeline'ında `Durum / Yapılmakta` Talep Tarihi'nden
  hemen sonra gelir; hedef onay adımı onay öncesi gri, onay sonrası yeşil kalır.
- [x] `6a49efb3` / #1357 — Yönetici birim içi talep timeline'ında "Talebi Gerçekleştiren Birim
  Yöneticisinin Onay Tarihi" adımı gösterilmez.
- [x] `6a49f603` / #1358 — Doing snapshot'ta var, ancak Round 187 local diff içinde bu mobil/login kartına
  denk yeni kod değişikliği bulunamadı; Round 188'de ele alındı.

## STATUS: Round 187 — 9 kart eşleşti; #1358 açık kaldı.

## Round 188 (Doing — 2026-07-05, mobil düzeltme + Talep Bilgileri ağırlığı)
- [x] `6a4a08a6` / #1361 — Taleplerim detay popup `Talep Bilgileri` değer text'lerinin boldluğu
  azaltıldı (`font-weight: 500`).
- [x] `6a49f603` / #1358 — Mobilde içerik shell'i dikey scroll'u kesmiyor; çip/banner filtreleri
  telefonlarda daha büyük ve sarılabilir; detay modal alanları tek kolona akıyor; mobil login logo
  kutusu alçaltılıp logo görseli büyütüldü.

## STATUS: Round 188 complete — build/lint passed; cards moved to Done.

## Round 189 (Doing — 2026-07-05, reopen title meta + timeline order)
- [x] `6a492c3d` reopened / #1356 — Taleplerim detay başlığında Talep No + Birim İçi/Dışı rozeti
  sağa yaslı meta blok oldu; sığmazsa sağa yaslı alt satıra sarar.
- [x] `6a48e214` reopened / #1345 — Yönetici birim dışı talebinde hedef yönetici onayladıysa timeline
  sırası `Talebi Gerçekleştiren Birim Yöneticisinin Onay Tarihi` ardından `Durum / Yapılmakta` olur.

## STATUS: Round 189 complete — build/lint passed; cards moved to Done.

## Round 190 (Doing — 2026-07-05, Reporter drilldown popup polish)
- [x] `6a48cf6c` reopened / #1338 — Reporter dashboard pie drilldown popup Taleplerim detay modalı
  genişliğine alındı, grid text size küçültüldü ve Son Tarih öncesine terminal tarih kolonu eklendi:
  tamamlananlarda `Tamamlanma Tarihi`, iptal/iade satırlarında `İptal Tarihi`.

## STATUS: Round 190 complete — build/lint passed; card moved to Done.

## Round 191 (Doing — 2026-07-05, adres limitleri + Taleplerim başlık hizası)
- [x] `6a4a0eb0` / #1362 — Cadde / Sokak / Bulvar girişleri 50 karakter, Açık Adres girişleri
  100 karakter ile sınırlandı; talep oluşturma, rutin görev, vatandaş talebi, WhatsApp profil ve
  Taleplerim adres düzenleme UI'ları aynı frontend sabitlerini kullanıyor. Backend create/update job,
  rutin görev create/update ve WhatsApp profil komutları aynı 50/100 validasyonunu uyguluyor.
- [x] `6a492c3d` reopened / #1356 — Taleplerim detay ana kartında başlık yanındaki Talep No +
  Birim İçi/Dışı bloğu grid'in sağ kolonu olarak en sağa yaslandı; başlık sığmadığında meta bloğu
  yine sağ hizasını koruyor.

## STATUS: Round 191 complete — build/lint passed; cards moved to Done.

## Round 192 (Doing — 2026-07-05, Taleplerim timeline geçişleri)
- [x] `6a4a1038` / #1364 — Taleplerim süreç timeline'ında yeşil→kırmızı çizgi geçişi daha belirgin
  yapıldı; ara turuncu stop kaldırıldı, geçiş yalnız yeşil ve kırmızı arasında kaldı.
- [x] `6a4a0fba` / #1363 — Turuncu→gri çizgi geçişi koyu turuncudan başlayıp griye daha belirgin
  açılacak şekilde güncellendi.

## STATUS: Round 192 complete — frontend build/lint passed; cards moved to Done.

## Round 193 (Doing — 2026-07-05, reopen başlık hizası + reporter drilldown)
- [x] `6a492c3d` reopened / #1356 — Taleplerim detay ana kartında talep no ve Birim İçi/Dışı
  verisi sağ hizalı iki satırlı meta bloğa çevrildi; talep no üstte, rozet altında kalıyor.
- [x] `6a48cf6c` reopened / #1338 — Reporter pie chart drilldown popup başlığı yeşil ve Info
  ikonlu oldu; grid başlık fontu daha da küçültüldü, terminal tarih başlığındaki
  `Tamamlanma / İptal Tarihi` fallback'i kaldırıldı.

## STATUS: Round 193 complete — frontend build/lint passed; cards moved to Done.

## Round 194 (Doing — 2026-07-05, mobil banner çip yerleşimi)
- [x] `6a49f603` reopened / #1358 — Telefon breakpoint'inde banner altı çipler iki eşit kolonlu
  grid'e alındı; her satırda en az iki buton sığacak şekilde padding/font küçültüldü. Mobilde
  ayırıcılar gizleniyor, banner arama/tarih filtreleri iki kolon içinde taşmadan ölçekleniyor.

## STATUS: Round 194 complete — frontend build/lint passed; card moved to Done.

## Round 195 (Doing — 2026-07-05, Taleplerim popup boyutu)
- [x] `6a4a15b0` / #1365 — Taleplerim detay popup desktop ölçüsü referans görsele yaklaştırıldı:
  genişlik `min(72vw, 86.5rem)`, yükseklik `min(81dvh, 47rem)` oldu.

## STATUS: Round 195 complete — frontend build/lint passed; card moved to Done.

## Round 196 (Doing — 2026-07-05, Talep Bilgileri ayraç boyutu)
- [x] `6a4a1626` / #1366 — Taleplerim detay popup `Talep Bilgileri` altındaki
  `Öncelik / Proje Niteliğinde mi?` değer ayracı, süreç timeline tarih-saat ayracıyla aynı
  `.job-process-timeline__datetime-bullet` bileşenini kullanacak şekilde değiştirildi.

## STATUS: Round 196 complete — frontend build/lint passed; card moved to Done.

## Round 197 (Doing — 2026-07-05, Taleplerim başlık meta border hizası)
- [x] `6a492c3d` reopened / #1356 — Taleplerim detay ana kartında başlık satırı tam kart
  genişliğine yayıldı; Talep No + Birim İçi/Dışı meta bloğu başlık metnine değil, sol kartın
  sağ border çizgisine göre en sağa yaslanıyor.

## STATUS: Round 197 complete — frontend build/lint passed; card moved to Done.

## Round 198 (Doing — 2026-07-05, reporter drilldown header size)
- [x] `6a48cf6c` reopened / #1338 — Reporter pie chart drilldown tablo başlık fontu,
  genel `.data-table thead th` kuralından sonra daha yüksek specificity ile `0.8rem` olarak
  override edildi; portal/zoom farkı nedeniyle büyük görünen headerlar Taleplerim gridview
  görsel ölçeğine yaklaştırıldı.

## STATUS: Round 198 complete — frontend build/lint passed; card moved to Done.

## Round 199 (Doing — 2026-07-05, Taleplerim başlık edit konumu)
- [x] `6a492c27` / #1355 — Taleplerim detay düzenleme modunda `Talep Başlığı`, `Talep Bilgileri`
  altında ayrı satır olarak görünmüyor; textarea başlığın görüntülendiği sol kart başlık satırında
  açılıyor.

## STATUS: Round 199 complete — frontend build/lint passed; card moved to Done.

## Round 200 (Doing — 2026-07-05, Taleplerim popup boyutu ince ayar)
- [x] `6a4a15b0` reopened / #1365 — Referans görsel piksel oranına göre Taleplerim detay modalı
  `72.05vw / 86.45rem` genişlik ve `80.7dvh / 46.85rem` yükseklik değerlerine çekildi;
  `max-height` da aynı değere sabitlendi.

## STATUS: Round 200 complete — frontend build/lint passed; card moved to Done.

## Round 201 (Doing — 2026-07-05, Departman Adı metni)
- [x] `6a4a1882` / #1367 — Locale'deki `departments.name` metni `Departman Adı` yerine
  `Birim Adı`, placeholder da `Birim adı girin` oldu; İngilizce karşılık `Unit Name` olarak güncellendi.

## STATUS: Round 201 complete — frontend build/lint passed; card moved to Done.

## Round 202 (Doing — 2026-07-05, reporter pie drilldown tablo değerleri)
- [x] `6a4a18ec` / #1368 — Üst düzey yönetici dashboard pie chart drilldown popup'ında
  Durum sütunu rozet/pill yerine düz metin oldu; terminal tarih kolonu terminal olmayan
  satırlarda tarih basmıyor; Son Tarih boşsa `Belirsiz` yerine `Onay Bekleyen` gösteriliyor.

## STATUS: Round 202 complete — frontend build/lint passed; card moved to Done.

## Round 203 (Doing — 2026-07-05, mobil banner filtreleri ve grid kompaktlığı)
- [x] `6a49f603` reopened / #1358 — Mobilde banner filtre grubu içinde arama alanı tam satıra
  yayıldı; başlangıç/bitiş tarihleri aramanın alt satırında iki kolon olarak duruyor. Telefon
  breakpoint'inde tüm gridview tabloları daha düşük min-width, padding ve font ölçeğiyle kompaktlaştı.

## STATUS: Round 203 complete — frontend build/lint passed; card moved to Done.

## Round 204 (Doing — 2026-07-05, Taleplerim popup boyutu ve edit Talep No)
- [x] `6a4a15b0` reopened / #1365 — Taleplerim detay modalı referans görseldeki gibi sol menü
  bitişine yapışık görünmesin diye genişliği `70.9vw / 85.1rem` oranına çekildi; yükseklik korundu.
- [x] `6a4a1b11` / #1369 — Taleplerim detay düzenleme modunda `Talep No` / `Vatandaş Talep No`,
  `Talep Bilgileri` altında ayrı satır olarak görünmüyor; numara yalnız başlık yanındaki meta alanda kalıyor.

## STATUS: Round 204 complete — frontend build/lint passed; cards moved to Done.

## Round 205 (Doing — 2026-07-05, Talep Oluştur ve banner başlık ağırlığı)
- [x] `6a4a1c8e` / #1370 — Talep Oluştur tür seçim kartlarındaki `Birim İçi`,
  `Birim Dışı`, `Vatandaş Talepleri` başlıkları `font-extrabold` yerine `font-bold` oldu;
  bannerların 2. satırındaki `.page-title` ağırlığı sticky header içinde `600` seviyesine indirildi.

## STATUS: Round 205 complete — frontend build/lint passed; card moved to Done.

## Round 206 (Doing — 2026-07-05, reporter pie drilldown durum text rengi)
- [x] `6a4a18ec` reopened / #1368 — Üst düzey yönetici pie chart drilldown popup'ında
  Durum sütunu rozet/pill olmadan düz text kalıyor; `Tamamlandı` yeşil, iptal/iade kırmızı,
  `Yapılmakta Olan` turuncu renkte gösteriliyor.

## STATUS: Round 206 complete — frontend build/lint passed; card moved to Done.

## Round 207 (Doing — 2026-07-05, reopen font/mobil/pie ince ayarlar)
- [x] `6a4a1c8e` reopened / #1370 — Talep Oluştur tür seçim başlıkları `font-medium` oldu;
  banner 2. satır `.page-title` ağırlığı `500` seviyesine indirildi.
- [x] `6a49f603` reopened / #1358 — Mobil login logo alanı yatayda genişletildi; banner
  tarih filtrelerinde başlangıç/bitiş tarihleri mobilde aynı iki kolonlu satırda kalacak invariant'a işlendi.
- [x] `6a4a18ec` reopened / #1368 — Pie chart drilldown popup'ta `Active` yani
  `Yapılmakta Olan` durum text'i de turuncu renge alındı.

## STATUS: Round 207 complete — frontend build/lint passed; cards moved to Done.

## Round 208 (Doing — 2026-07-05, yeni kartlar toplu görsel/davranış)
- [x] `6a4a1c8e` reopened / #1370 — Talep Oluştur tür seçim başlıkları `font-semibold`,
  sticky banner 2. satır başlığı `600` ağırlığına alındı.
- [x] `6a4a288d` / #1376 — Görevlerim detay popup sol üst başlığı, Taleplerim detay popup
  başlığıyla aynı font/renk/letter-spacing değerlerini kullanıyor.
- [x] `6a4a294f` / #1377 — Taleplerim detay popup `Talep Bilgileri` değerleri biraz daha
  küçük text size ile gösteriliyor.
- [x] `6a4a2989` / #1378 — Taleplerim detay popup genişliği çok az azaltıldı.
- [x] `6a4a26b2` / #1374 — Ekrana Yansıt sayfasına login sayfasındaki ortak footer eklendi.
- [x] `6a4a262c` / #1373 — Ekrana Yansıt otomatik yenile aralığı ortak custom dropdown'a taşındı
  ve seçilen aralıkla interval yeniden kuruluyor.
- [x] `6a48bbe2` / #1333 — Ekrana Yansıt grid başlık verisi daha düşük font ağırlığında;
  görev sahibi ve oluşturan alt satırı reporter font ağırlığıyla nötr renkte kalıyor.
- [x] `6a4a21ba` / #1372 — WhatsApp konuşma header'ında görevi oluşmuş ve atanan personeli
  olan vatandaş talepleri için `Talep Sayısı | Görev Sahibi: ...` gösteriliyor.
- [x] `6a4a2791` / #1375 — Üst Düzey Yönetici dashboard'una mahalle bazlı yapılmakta olan
  talepler pie chart'ı ve drilldown popup'ı eklendi.
- [x] `6a4a18ec` reopened / #1368 — Mahallelerde Tamamlanan Talepler drilldown satırlarında
  vatandaş talep numarası (VT) taşınarak Talep No boşluğu düzeltildi.
- [x] `6a4a2133` / #1371 — Birim içi, birim dışı ve vatandaş talebi oluşturma form başlıklarına
  uygun ikonlar eklendi.

## STATUS: Round 208 complete — dotnet build, frontend build/lint passed; cards pending Done move.

## Round 209 (Doing — 2026-07-05, Görevlerim/Taleplerim başlık yönü düzeltmesi)
- [x] `6a4a288d` reopened / #1376 — Önceki uygulama ters yöndeydi; Görevlerim detay popup
  sol üst başlığı eski stilinde kaldı, Taleplerim detay popup üst başlığı Görevlerim başlığının
  font boyutu/ağırlığı/harf aralığı/rengine eşitlendi.

## STATUS: Round 209 complete — frontend build/lint passed; card pending Done move.

## Round 210 (Doing — 2026-07-05, Wallboard footer ve reporter renk reopen)
- [x] `6a4a26b2` reopened / #1374 — Ekrana Yansıt footer'ı sayfa padding'i içinde yukarıda
  kalmayacak şekilde viewport'un en alt kenarına oturtuldu.
- [x] `6a48bbe2` reopened / #1333 — Ekrana Yansıt gridinde Başlık font ağırlığı bir seviye daha
  düşürüldü; Görevi Yapan font ağırlığı azaltıldı. Üst Düzey Yönetici oluşturan metni ve
  reporter talebindeki Görevi Yapan metni turuncu renge geri alındı.

## STATUS: Round 210 complete — frontend build/lint passed; cards pending Done move.

## Round 211 (Doing — 2026-07-05, mahalle pie popup rutin filtre)
- [x] `6a4a18ec` reopened / #1368 — Üst düzey yönetici dashboard'ındaki
  `Mahallelerde Tamamlanan Talepler` ve `Mahallelerde Yapılmakta Olan Talepler` grafiklerinde
  ve tıklanınca açılan drilldown popup satırlarında rutin görevler dışlandı.

## STATUS: Round 211 complete — dotnet build passed; card pending Done move.

## Round 212 (Doing — 2026-07-05, Wallboard footer/Taleplerim başlık/WhatsApp görev sahibi)
- [x] `6a4a26b2` reopened / #1374 — Ekrana Yansıt footer'ı viewport genişliğinde full-bleed
  çalışacak şekilde sayfa padding'inden bağımsızlaştırıldı.
- [x] `6a4a288d` reopened / #1376 — Taleplerim detay popup başlık text size'ı küçük bir seviye
  büyütüldü.
- [x] `6a4a327e` / #1379 — WhatsApp konuşma header'ındaki görev sahibi bilgisi, atanan personel
  adından sonra birim adını parantez içinde gösterecek şekilde formatlandı.

## STATUS: Round 212 complete — dotnet build, frontend build/lint passed; cards pending Done move.

## Round 213 (Doing — 2026-07-05, mobil banner/login ve Wallboard Kapat)
- [x] `6a49f603` reopened / #1358 — Mobilde login logo çerçevesi yatayda genişletildi,
  logo boyutu sabit bırakıldı; mobil banner filtrelerinde arama kutusu daraltıldı, başlangıç
  ve bitiş tarihi aynı satırda çizgisiz gösteriliyor.
- [x] `6a4a374d` / #1381 — Ekrana Yansıt bölümündeki `Çıkış` buton metni `Kapat` oldu.

## STATUS: Round 213 complete — frontend build/lint passed; cards pending Done move.

## Round 214 (Doing — 2026-07-05, WhatsApp liste görev sahibi kaldırma)
- [x] `6a4a330d` / #1380 — WhatsApp konuşma listesi kartındaki `GG Ad Soyad` görev sahibi
  avatar/metni kaldırıldı; görev sahibi bilgisi yalnız detay header'ındaki taşınmış alanda kalıyor.

## STATUS: Round 214 complete — frontend build/lint passed; card pending Done move.

## Round 215 (Doing — 2026-07-05, mobil popup genişlik ve başlık aksiyonları)
- [x] `6a4a384e` / #1382 — Mobil üst düzey yönetici dashboard pie chart drilldown popup'ında
  paging bar gridview ile aynı yatay scroll genişliğine bağlandı.
- [x] `6a4a38ec` / #1383 — Mobil talep/görev detay popup header'ında başlık ve sağ üst aksiyon
  butonları çakışmayacak şekilde kompakt/wrap edebilir hale getirildi.

## STATUS: Round 215 complete — frontend build/lint passed; cards pending Done move.

## Round 216 (Doing — 2026-07-05, WhatsApp çoklu görev sahibi ve Wallboard tipografi)
- [x] `6a4a21ba` / #1372 — WhatsApp konuşma detay header'ında birden fazla talebin görevi
  atanmışsa görev sahipleri virgülle ayrılmış tek listede gösteriliyor.
- [x] `6a48bbe2` / #1333 — Ekrana Yansıt gridinde başlık font ağırlığı düşürüldü; Görevi yapan
  verisi Görevin Talep Yeri tonuyla eşitlendi ve Üst Düzey Yönetici taleplerinde turuncu kalıyor.

## STATUS: Round 216 complete — frontend build/lint passed; cards pending Done move.

## Round 217 (Doing — 2026-07-05, bildirimler, ek süre, banner ve wallboard)
- [x] `6a4a628d` / #1390 — Banner search textbox boyutu büyümeden input metni daha iri/bold yapıldı.
- [x] `6a4a493d` / #1387 — `Yapılmakta` status chip'i turuncu/beyaz stile, bugün dolan Son Tarih
  pill'i Wallboard sarı çerçeve/yazı diline alındı.
- [x] `6a4a54b4` / #1389 — Ekrana Yansıt `Birim Dışı` kutusunun alt border/accent rengi Başkanlık
  turuncusuna çekildi.
- [x] `6a4a48aa` / #1386 — Ek süre talebi bildiriminde kalıcı Notification + audit kaynaklı mükerrer
  kayıt üretimi engellendi; push gerçek zamanlı kaldı.
- [x] `6a4a21ba` / #1372 — WhatsApp detay header görev sahipleri yalnız Yapılmakta taleplerden
  toplanıyor; tamamlanmış/iptal taleplerin personel adları düşüyor.
- [x] `6a4a64fd` / #1393 — Bildirim modalındaki metin `Tümünü okundu yap` diline taşındı.
- [x] `6a4a63b5` / #1392 — Bildirim modalında `Tümünü / Okundu yap` butonu X'in soluna eklendi
  ve tüm bildirimleri okundu yapıyor.
- [x] `6a4a6387` / #1391 — Bildirim başlıklarındaki `güncellendi`, `oluşturuldu`, `atandı`,
  `Yönetici notu atandı` aksiyon kelimeleri bold gösteriliyor.
- [x] `6a4a4bd3` / #1388 — Terminal talep/görevlerde ek süre işaretleri Son Tarih yerine
  Tamamlanma/İptal tarihi veya Tümü görünümünde durum hücresi altında gösteriliyor.
- [x] `6a4a4885` / #1385 — Yönetici talep gridlerinde ek süre işaretleri kullanıcı gridleriyle
  aynı şekilde Son Tarih altında gösteriliyor.

## STATUS: Round 217 complete — backend build and frontend build/lint passed; cards pending Done move.

## Round 218 (Doing — 2026-07-05, Wallboard başlık ağırlığı ve reporter görev sahibi)
- [x] `6a48bbe2` / #1333 reopen — Ekrana Yansıt gridinde Başlık verileri normal font ağırlığına
  düşürüldü; Üst Düzey Yönetici talebindeki Görev Sahibi adı turuncu kuralı genel renge ezilmeyecek
  şekilde güçlendirildi.

## STATUS: Round 218 complete — frontend build/lint passed; card pending Done move.

## Round 219 (Doing — 2026-07-05, reopen ince ayarları)
- [x] `6a4a4bd3` / #1388 reopen — Ek süre isteği/onay/red sonrası görev grid satırındaki marker
  alanları liste yenilemesini beklemeden optimistik güncelleniyor.
- [x] `6a48bbe2` / #1333 reopen — Ekrana Yansıt Başlık text size biraz daha azaltıldı; reporter
  görev sahibi/talep no turuncusu korunuyor.
- [x] `6a4a63b5` / #1392 reopen — `Tümünü / Okundu yap` butonu küçük bildirim dropdown'unda X'in
  soluna, yeşil metinle taşındı; tüm bildirim modalındaki kopyası kaldırıldı.
- [x] `6a4a6387` / #1391 reopen — Bildirim başlığındaki `Ek süre talebi` ifadesi bold vurgulanıyor.
- [x] `6a4a7372` / #1394 — Bildirimden açılan görev/talep detay popup'ında ek süre marker'ı
  grid detaylarıyla aynı şekilde görünür oldu.
- [x] `6a4a54b4` / #1389 reopen — Ekrana Yansıt `Birim Dışı` kutusunun alt accent çizgisi çok koyu
  turuncuya çekildi.

## STATUS: Round 219 complete — backend build and frontend build/lint passed; cards pending Done move.

## Round 220 (Doing — 2026-07-05, banner arama ve Son Tarih uyarı ince ayarı)
- [x] `6a4a628d` / #1390 reopen — Banner/search textbox input metinleri 700-bold yerine
  yarı-kalın (`font-weight: 600`) seviyeye indirildi; iri okunurluk korunurken aşırı bold görünüm azaltıldı.
- [x] `6a4a493d` / #1387 reopen — Bugün dolan gridview `Son Tarih` pill'i dolgulu arka plan
  etkisinden çıkarılıp Wallboard uyarı diliyle uyumlu sarı çerçeve + amber metin stilinde sabitlendi.

## STATUS: Round 220 complete — frontend build/lint passed; cards pending Done move.

## Round 221 (Doing — 2026-07-05, ek süre talebi bildirim kapsamı)
- [x] `6a4a48aa` / #1386 reopen — Ek süre talebi bildirimi kalıcı `Notification` yazmadan
  tek audit-feed satırı olarak kalıyor; talebin onaycısı görevin atanmış/owner/oluşturan kullanıcısı
  olmasa bile `TaskRevision` approval üzerinden bildirim listesi ve okunmamış rozet kapsamına alındı
  (`T-2026-363` benzeri kaçan bildirimler için).

## STATUS: Round 221 complete — backend build passed; card pending Done move.

## Round 222 (Doing — 2026-07-05, detay Son Tarih ek süre marker'ı)
- [x] `6a4a77b6` / #1395 — Yönetici detay görünümünde görev `Son Tarih` değerinin yanında
  ek süre bileşenleri görünür oldu: `GridExtraTimeMarkers` inline kullanım destekliyor, TasksPage görev
  detayı ve JobsPage talep içindeki görev detayında bekleyen/onay/red marker'ları aynı ortak bileşenle basılıyor.

## STATUS: Round 222 complete — frontend build/lint passed; card pending Done move.

## Round 223 (Doing — 2026-07-05, mobil login ve banner filtre yerleşimi)
- [x] `6a49f603` / #1358 reopen — Mobil login logo paneli yatayda biraz daha genişletildi
  (`calc(100% + 1rem)` + negatif yatay margin); logo görsel boyutu sabit kaldı. Mobil banner
  filtrelerinde arama tam satıra alındı, başlangıç/bitiş tarihi aramanın altında iki eşit kolon
  halinde yan yana kaldı; tire/ayraç mobilde gizli.

## STATUS: Round 223 complete — frontend build/lint passed; card pending Done move.

## Round 224 (Doing — 2026-07-05, dashboard drilldown grid başlık ölçüsü)
- [x] `6a4a79b6` / #1396 — Üst Düzey Yönetici dashboard pie chart drilldown popup'ındaki
  gridview başlıkları portal içinde de Taleplerim grid başlık font/ölçeğiyle hizalandı; başlık satırı
  pagination bar yüksekliğiyle aynı chrome değişkenlerini kullanıyor.

## STATUS: Round 224 complete — frontend build/lint passed; card pending Done move.

## Round 225 (Doing — 2026-07-05, Wallboard overdue stat accent)
- [x] `6a4a54b4` / #1389 reopen — Ekrana Yansıt'ta yalnız `Son Tarihi Geçmiş` kutusunun
  alt border/accent çizgisi `Kapat` butonunun `var(--color-destructive)` kırmızısıyla eşitlendi;
  diğer stat kutularının accent renkleri korunuyor.

## STATUS: Round 225 complete — frontend build/lint passed; card pending Done move.

## Round 226 (Doing — 2026-07-05, mobil/header/font/wallboard/bildirim/Son Tarih reopen seti)
- [x] `6a4a38ec` / #1383 reopen — Mobil talep/görev detay header'larında tüm `Yazdır`
  butonları `.detail-print-action` ile telefon breakpoint'inde gizlendi; desktop print korunuyor.
- [x] `6a4a54b4` / #1389 reopen — Ekrana Yansıt `Birim Dışı` stat alt accent çizgisi çok koyu
  kahveden daha açık turuncuya (`#c2410c`) çekildi; `Son Tarihi Geçmiş` kırmızı kuralı korundu.
- [x] `6a4a7ddd` / #1399 — Kullanılmayan `source-serif-4` importları kaldırıldı; metinler yeniden
  Plus Jakarta Sans ailesinde kalıyor.
- [x] `6a4a7c9f` / #1398 — Mobil login logo paneli yatayda biraz daha genişletildi; logo görsel boyutu
  sabit bırakıldı, beyaz alanda yatay nefes payı artırıldı.
- [x] `6a4a7b5b` / #1397 — `Tüm bildirimleri gör` modal toolbar'ına `Tümünü okundu yap` aksiyonu
  geri eklendi.
- [x] `6a4a493d` / #1387 reopen — Bugün dolan `Son Tarih` pill'i sarı arka plan + sarı takvim ikonu
  + sarı çerçeve diline alındı.
- [x] `6a49f603` / #1358 reopen — Mobil banner arama ve başlangıç/bitiş tarihi filtre grubu sola
  hizalı kaldı.

## STATUS: Round 226 complete — frontend build/lint passed; cards pending Done move.

## Round 227 (Doing — 2026-07-05, bildirim butonu ve banner search font)
- [x] `6a4a7e1d` / #1400 — Bildirim dropdown `Tümünü / Okundu yap` aksiyonu çerçeveli buton
  görünümüne alındı; iki satır metin arasına küçük boşluk eklendi.
- [x] `6a4a628d` / #1390 reopen — Banner/search textbox input font family explicit `var(--font-sans)`
  yapıldı; gridview `Başlık` sütunu metniyle aynı ailede kalıyor.

## STATUS: Round 227 complete — frontend build/lint passed; cards pending Done move.

## Round 228 (Doing — 2026-07-06, Görevlerim ilgili talep detay tasarımı)
- [x] manual — Görevlerim detay popup'ındaki `İlgili Talep Detayları`, Taleplerim detayındaki
  3 kolon ana kart + alt kartlar düzenine taşındı; yönlendirilmiş talep rozeti ve sebep satırı korundu.

## STATUS: Round 228 complete — frontend build/lint passed; direct screenshot request, no Trello card to move.

## Round 229 (Doing — 2026-07-06, vatandaş/WhatsApp/ayarlar yeni kartları)
- [x] `6a4bb7b5` / #1435 — Vatandaş Talepleri kanal chip'lerinden Instagram, Facebook, X, E-posta,
  Web Formu kaldırıldı; WhatsApp/Çağrı/e-Devlet/Tümü kaldı.
- [x] `6a4bba6a` / #1437 — Vatandaş Talepleri `Detaylar` butonu pasif görünmez; linked talep yoksa
  vatandaş talebi oluşturma akışına yönlendirir.
- [x] `6a4bb3c6` / #1433 — Ayarlar > Taslak Mesajlar, WhatsApp Meta onaylı şablon mesaj düzenine
  sadeleştirildi; en fazla 3 şablon, tür/otomatik cevap/anahtar kelime/zamanlı yanıt alanları gizli.
- [x] `6a4bb6a9` / #1434 — Manuel Vatandaş Çağrı Talebi `Phone` kanalıyla oluşur; Vatandaş Talepleri
  Çağrı filtresinde VT numarası ve kanal ikonu ile görünür.
- [x] `6a4ba8fb` / #1432 — Talep Oluştur manuel vatandaş metinleri `Vatandaş Çağrı Talebi` olarak
  güncellendi; kanal seçimi yalnız Çağrı kaldı.
- [x] `6a4ba6f2` / #1431 — WhatsApp 24 saat penceresi kapalıyken operatör gönderiminde tek `Çıkış`
  butonlu `Onaylı Şablon Mesajı` popup'ı gösterilir.
- [x] `6a4b9968` / #1430 — WhatsApp konuşma listesi altına Taleplerim gridindeki ortak
  `TablePagination` paging barı eklendi.
- [x] `6a4b982a` / #1428 — WhatsApp/Vatandaş Talepleri grid başlıkları tek satır kaldı; Gittiği Yer
  altında atanmış personel adı gösteriliyor.
- [x] `6a4b96b4` / #1427 — Bildirim başlığı altındaki mesaj metninde kırmızı/yeşil durum renkleri kaldırıldı.
- [x] `6a4b902c` / #1426 — Desktop banner tarih aralığında başlangıç/bitiş arasında `-` ayırıcısı geri geldi;
  mobil/tablette gizli kalıyor.
- [x] `6a4b8894` / #1424 — Dashboard drilldown popup İşlemler/Detaylar aksiyonu mevcut tasarımla korunuyor.
- [x] `6a4b86dc` / #1422 — WhatsApp konuşma sayaçları ve detay header `Talep Sayısı`, Vatandaş Talepleri
  gridine ilgili kanal/durum/telefon filtresiyle yönlendirir.
- [x] `6a4bb805` / #1436 — Ayarlar > Sosyal Medya bölümüne Web Formu kartı eklendi.

## STATUS: Round 229 complete — frontend build/lint passed; cards pending Done move.

## Round 230 (Doing — 2026-07-06, WhatsApp konuşma listesi paging reopen)
- [x] `6a4b9968` / #1430 reopen — Basit toplam kayıt footer'ı kaldırılıp sol Konuşmalar panelinin
  altına Taleplerim gridview ile aynı `TablePagination` bağlandı; liste gerçek sayfalama kullanıyor.

## STATUS: Round 230 complete — frontend build/lint passed; card pending Done move.

## Round 231 (Doing — 2026-07-06, bildirim alt metin ve banner tire reopen)
- [x] `6a4b96b4` / #1427 reopen — Bildirim dropdown/modal başlık altı mesaj satırı düz metne
  çevrildi; kırmızı/yeşil renk ve bold vurgular kaldırıldı.
- [x] `6a4b902c` / #1426 reopen — Desktop banner başlangıç/bitiş tarihi arasındaki `-` ayırıcısı,
  iki tarih input'unun tam ortasına hizalandı; mobil/tablette gizli kalıyor.

## STATUS: Round 231 complete — frontend build/lint passed; cards pending Done move.

## Round 232 (Doing — 2026-07-06, dashboard drilldown Detaylar butonu reopen)
- [x] `6a4b8894` / #1424 reopen — Dashboard pie drilldown popup gridindeki `İşlemler > Detaylar`
  butonu Taleplerim grid aksiyon tasarımındaki `Button size="sm" variant="secondary"` ve
  `actions-cell/request-actions` yapısına alındı.

## STATUS: Round 232 complete — frontend build/lint passed; card pending Done move.

## Round 233 (Doing — 2026-07-06, WhatsApp konuşma kartı durum sayaçları reopen)
- [x] `6a4b86dc` / #1422 reopen — Sol WhatsApp konuşma kartlarındaki `İşleme Alınan`,
  `Yapılmakta`, `Tamamlandı`, `İptal` kırılımları hover'lı butona çevrildi; tıklanınca
  Vatandaş Talepleri gridine ilgili `requestStatus` filtresiyle gider.

## STATUS: Round 233 complete — frontend build/lint passed; card pending Done move.

## Round 234 (Doing — 2026-07-06, Taslak Mesajlar eski form restore)
- [x] `6a4bb3c6` / #1433 — Ayarlar > Taslak Mesajlar formu Meta-onaylı sade tasarımdan
  eski şablon formuna döndürüldü; `Yeni Şablon Oluştur`, `Şablon Türü`, `Otomatik Cevap`,
  `Anahtar Kelime`, `Zamanlı Yanıt` ve zaman planı kontrolleri geri geldi.

## STATUS: Round 234 complete — frontend build/lint passed; card pending Done move.

## Round 235 (Doing — 2026-07-06, Vatandaş Çağrı Talebi submit metni)
- [x] `6a4bc850` / #1438 — Vatandaş Çağrı Talebi oluşturma formunda alt submit butonu
  ve onay popup confirm metni `Talep Oluştur` olarak güncellendi.

## STATUS: Round 235 complete — frontend build/lint passed; card pending Done move.

## Round 236 (Doing — 2026-07-06, Vatandaş Çağrı Talebi kanal butonu)
- [x] `6a4ba8fb` / #1432 — Vatandaş Çağrı Talebi formunda `Talep Kanalı > Çağrı`
  seçimi tek satırı dolduran yatay buton görünümüne alındı.

## STATUS: Round 236 complete — frontend build/lint passed; card pending Done move.

## Round 237 (Doing — 2026-07-07, detay popup ve yeni kartlar)
- [x] `6a4bf94d` / #1448 — Detay popup sağ üst aksiyon butonları bir kademe büyütüldü;
  kapatma butonu da daha büyük yuvarlak butona alındı.
- [x] `6a4bf0c7` / #1443 — Görev Detayları `Durum Değişikliği` özeti saniyesiz, ortalı tarihli,
  normal ağırlıklı ve durum rengine göre renklendirilen metne çevrildi.
- [x] `6a4bb3c6` / #1433 reopen — Taslak Mesajlar aksiyon metni beyaz `+` ile
  `Yeni Meta Onaylı Şablon Oluştur` yapıldı; 3-şablon sınırı uygulanmıyor.
- [x] `6a4bcef4` / #1440 — WhatsApp konuşma kartında isim varsa telefon numarası adın altına,
  yanıt durumu satırıyla aynı hizaya taşındı.
- [x] `6a4bf3b3` / #1444 — Görevlerim detay popup ilgili talep özetinde `Talep Bilgileri`
  üst ana karta taşındı; talep açıklaması bu alandan kaldırıldı.
- [x] `6a4c012e` / #1451 — Vatandaş Çağrı Talebi form başlığı ikonu seçim kartındaki mavi
  telefon ikonuyla eşleştirildi.

## STATUS: Round 237 complete — frontend build/lint passed; cards pending Done move.

## Round 238 (Doing — 2026-07-07, dashboard kanal grafiği ve wallboard yeni kartları)
- [x] `6a4a26b2` / #1374 — Ekrana Yansıt footer'ı sayfa padding'ini aşan tam satır/full-bleed
  genişliğe ve flex footer olarak viewport en altına alındı.
- [x] `6a48bbe2` / #1333 — Ekrana Yansıt Başlık hücre yazısı küçültüldü; Üst Düzey Yönetici
  talebindeki Görev Sahibi turuncu override'ı genel owner rengini ezecek şekilde güçlendirildi.
- [x] `6a4a628d` / #1390 reopen — Banner ve bildirim search input yazı ağırlığı yarı-kalın
  `600`, `letter-spacing:0` ve kontrollü line-height ile grid Başlık font ailesinde sabitlendi.
- [x] `6a4a47b1` / #1384 — Birime Gelen Talepler > Tamamlanmış Talepler gridinde yalnız
  `Tamamlanma Tarihi` başlığına küçük sol boşluk eklendi.
- [x] `6a4b7f35` / #1421 — Kontrol paneli Vatandaş Talep Kanalları grafiği Reporter/SystemAdmin
  için tenant genelinde, Manager için scoped birimde VT numaralı talepleri kanalına göre sayacak
  şekilde `RequestType` dar filtresinden çıkarıldı.
- [x] `6a4bebbb` / #1442 — Yazdır popup'ı CSP ile ağ erişimine kapatıldı ve opener bağlantısı
  kesildi; print dokümanı app/API/local network kaynaklarına istek atamaz.
- [x] `6a4b8814` / #1423 — Birim yöneticisi Vatandaş Talep Kanalları grafiği, kendi birimine
  gelen VT numaralı sosyal/e-Devlet/vatandaş kaynaklı talepleri kanal sayımı içine alır.

## STATUS: Round 238 complete — backend build and frontend build/lint passed; cards pending Done move.

## Round 239 (Doing — 2026-07-07, yeni kartlar)
- [x] `gMRPRmkO` / `6a4b7f35` reopen — Dashboard Vatandaş Talep Kanalları grafiğinde
  SocialMessage kaynaklı ama sosyal mesaj kanalına bağlı olmayan VT kayıtları `Telefon/Çağrı`
  olarak sınıflandırıldı; `Sosyal Medya Mesajı` dilimi bu çağrı kayıtları için kullanılmıyor.
- [x] `BUh0gEYr` / `6a4bf0c7` reopen — Görev Detayları `Durum Değişikliği` özeti sağ border
  tarafına hizalı hale getirildi.
- [x] `NNt7S70j` / `6a4bb3c6` reopen — Ayarlar > Taslak Mesajlar `Sil` aksiyon metni daha
  büyük ve kalın yapıldı.
- [x] `gms8raES` / `6a4c936d` — WhatsApp Konuşmaları sağ vatandaş panelinin üst çizgisi üzerine
  `Talep Oluştur` butonu eklendi.
- [x] `9HIOVDBR` / `6a4c9b50` — WhatsApp konuşma kartlarındaki `İşleme Alınan / Yapılmakta /
  Tamamlandı / İptal` sayaç metinleri tıklanamaz salt metne çevrildi.
- [x] `jk4cPBUu` / `6a4c9cdd` — Vatandaş operatörü WhatsApp şablon seçicisinde aktif Meta
  onaylı şablonlar kullanıcı şablonlarının üstünde listeleniyor.
- [x] `5WKUDYfu` / `6a4c9d8a` — WhatsApp status-only webhook güncellemeleri açık konuşmayı
  yenileyecek `isStatusUpdate` SignalR payload'ı gönderiyor; çift tik sonrası teslim metni eski
  `Gönderildi` durumunda kalmıyor.
- [x] `Sb3SBh8o` / `6a4c931c` — WhatsApp sol panelde `Tümü` sayaç butonu, alt satırdaki `İptal`
  sayaç metniyle aynı satıra hizalandı.
- [x] `XLtxgHkW` / `6a4bf3b3` reopen — Görevlerim detay popup ilgili talep özetinde boş ikon
  satırı kaldırıldı; `Talep Bilgileri` başlığı üst satıra taşındı.
- [x] `TfwvHuHY` / `6a4bf94d` reopen — Detay popup sağ üst aksiyon butonları genel olarak bir
  kademe daha yüksek yapıldı.

## STATUS: Round 239 complete — backend build and frontend build/lint passed; cards moved to Done.

## Round 240 (Doing — 2026-07-07, yeni kartlar)
- [x] `LiZgmmie` / `6a4ca0d05602c970ac3b9688` / #1463 — Jobs/Tasks detay popup
  `Yazışmaya Git` butonlarına konuşma ikonu eklendi.
- [x] `OmHrm6tu` / `6a4ca031fdbe566c84a02480` / #1461 — Tasks detay popup
  `Görevi Yönlendir` butonuna yönlendirme ikonu eklendi.
- [x] `XXIk2pBf` / `6a4ca0abda4e10ea911edbb5` / #1462 — Detay popup
  `Yazışmaya Git` ile açılan konuşma paneli ilk yüklemede ve yeni entry geldiğinde son mesaja hizalanır.
- [x] `Ko0AM1fX` / `6a4bf6d8764098d76879a3c6` / #1447 — Görevlerim detay popup
  `Düzenle` butonu koyu turkuaz yapılarak `Tamamla` butonundan ayrıştırıldı.
- [x] `7dK5c7rP` / `6a4ca27a9a68cf290abaf89f` / #1464 — Otomatik vatandaş
  durum mesajları `Pending` entry üretirken WhatsApp konuşma listesi metadata/push güncellemesini de yapar.

## STATUS: Round 240 complete — backend build and frontend build/lint passed; cards moved to Done.

## Round 241 (Doing — 2026-07-07, yeni kartlar devam)
- [x] `XLtxgHkW` / `6a4bf3b3e208c82094de2c4d` reopen — Görevlerim detay popup
  `İlgili Talep Detayları > Talep Bilgileri` başlığının sağındaki talep no ve `Birim İçi/Birim Dışı`
  meta bloğu geri getirildi.
- [x] `3jl4WA0l` / `6a4ca38d7e336fa948d7cc3d` / #1465 — WhatsApp Konuşmaları sol panel
  üst sayaçlarında ve konuşma kartı alt sayaçlarında `İptal` kalemi gizlendi.

## STATUS: Round 241 complete — frontend build/lint passed; cards moved to Done.

## Round 242 (Doing — 2026-07-07, yeni kartlar devam)
- [x] `gms8raES` / `6a4c936dab5e7280fecca32a` reopen — WhatsApp Konuşmaları sağ profil
  panelindeki `Talep Oluştur` butonu satır ortasına hizalandı ve daha büyük `h-10` buton yapıldı.

## STATUS: Round 242 complete — frontend build/lint passed; cards moved to Done.

## Round 243 (Doing — 2026-07-07, yeni kartlar devam)
- [x] `P2q5ViXg` / `6a4ca619dcbf36c36efe1318` / #1466 — WhatsApp Konuşmaları footer
  `Talep oluştur` butonu kaldırıldı; `Dosya ekle`, `Şablon mesaj ekle` butonunun hemen sağına hizalandı.

## STATUS: Round 243 complete — frontend build/lint passed; cards moved to Done.

## Round 244 (Doing — 2026-07-07, yeni kartlar devam)
- [x] `NNt7S70j` / `6a4bb3c6093d1dc30fb054bc` reopen — Ayarlar > Taslak Mesajlar
  şablon editöründeki `Sil` aksiyonu kırmızı arka planlı butona çevrildi.
- [x] `5NJEd5kD` / `6a4ca6f87c3b6b8b79e8964d` / #1467 — Ayarlar > Taslak Mesajlar
  boş editör placeholder'ındaki büyük `WA` ifadesi kaldırıldı.

## STATUS: Round 244 complete — frontend build/lint passed; cards moved to Done.

## Round 245 (Doing — 2026-07-07, yeni kartlar devam)
- [x] `UWyHtsOb` / `6a4ca772288cc565c6b96c28` / #1468 — Ayarlar > Taslak Mesajlar
  yeşil classic oluşturma butonu eski `+ Yeni Şablon Oluştur` metnine döndürüldü.

## STATUS: Round 245 complete — frontend build/lint passed; cards moved to Done.

## Round 246 (Doing — 2026-07-07, yeni kartlar devam)
- [x] `3jl4WA0l` / `6a4ca38d7e336fa948d7cc3d` reopen — WhatsApp Konuşmaları
  üst durum sayaçlarındaki küçük `Tümü` butonuna belirgin yeşil hover state'i eklendi.

## STATUS: Round 246 complete — frontend build/lint passed; cards moved to Done.

## Round 247 (Doing — 2026-07-07, yeni kartlar devam)
- [x] `XLtxgHkW` / `6a4bf3b3e208c82094de2c4d` reopen — Görevlerim detay popup
  `İlgili Talep Detayları > Talep Bilgileri` başlığındaki talep no ve `Birim İçi/Birim Dışı`
  meta bloğu sağ border çizgisine hizalandı.
- [x] `XXIk2pBf` / `6a4ca0abda4e10ea911edbb5` reopen — `/whatsapp?phone=...`
  ile numaradan açılan konuşma, detay popup `Yazışmaya Git` gibi son mesajda/en altta açılır.

## STATUS: Round 247 complete — frontend build/lint passed; cards moved to Done.

## Round 248 (Doing — 2026-07-08, yeni kartlar)
- [x] `ayDVgBMU` / `6a4cf84e5e525fc616d41822` / #1493 — WhatsApp FAB kendi gönderdiği
  kurum içi iletiyi bildirim saymasın diye self-sent SignalR payload'ı ve kullanıcı bazlı
  `conversationId + lastMessageAt` dismissal ile bastırıldı; gönderen adı karşılaştırması
  trim/Türkçe normalize edildi.
- [x] `ShaqXH8Y` / `6a4d026eb4e9152552422a17` / #1499 — FAB panelinde konuşma satırına
  tıklanınca aynı son mesaj için bildirim localStorage'da söndürülüyor; polling pending/outbound
  veya unread state'i aynı `lastMessageAt` ile geri getiremiyor.

## STATUS: Round 248 complete — frontend build/lint passed; cards moved to Done.

## Round 249 (Doing — 2026-07-12, rol bazlı Taleplerim detay düzeni)
- [x] `6a53721749bc11584d519bf4` / #1548 — Görev Tamamlama Notu kartındaki mükerrer
  Görev Ekleri başlığı, boş durum metni ve terminal kilit uyarısı kaldırıldı; görev ekleri
  Görev Bilgileri satırında korunur.
- [x] `6a53753eed5d0e339f872efa` / #1549 — Standart kullanıcı Taleplerim detayında Süreç
  açıklama kolonuna, Adres Bilgileri eski Süreç kolonuna taşındı; Talep Ekleri ve varsa
  Yönetici Notu, Talep Bilgileri altında satır olarak gösterildi ve ayrı alt kartlar kaldırıldı.
- [x] `6a5376d41771aa4ab395d201` / #1550 — Yönetici Taleplerim görev özetinde düz Açıklama
  kartı kaldırıldı; Görev Tamamlama/İptal Notu terminal kartları korunur.

## STATUS: Round 249 complete — frontend build/lint passed; main+master pushed; cards moved to Done.

## Round 250 (Doing — 2026-07-12, WhatsApp placeholder + kurum içi paging reopen)
- [x] `6a5379079fe4354aca9d3f9e` / #1551 — WhatsApp konuşma mesaj textarea placeholder'ı
  pencere/şablon durumundan bağımsız `Mesaj yazın...` oldu; TR/EN locale anahtarı güncellendi.
- [x] `6a536136575f3a55687a604f` / #1542 reopen — Kurum İçi Mesajlar panel yüksekliği banner
  alt sınırını aşmayacak şekilde `min(66dvh, 37rem)` ile sınırlandı; paging gezinme düğmeleri
  ikinci satırda ortalandı ve 24px dokunma hedefi korundu.

## STATUS: Round 250 complete — frontend build/lint passed; cards moved to Done.

## Round 251 (Doing — 2026-07-12, #1549 rollback + kurum içi mesaj tasarımı)
- [x] `6a53753eed5d0e339f872efa` / #1549 reopen — Standart kullanıcı Taleplerim detayına
  eklenen rol bazlı kolon/alt-kart düzeni tamamen geri alındı; eski Talep Detayları ve ayrı
  Adres/Yönetici Notu/Talep Ekleri kartları geri geldi. Yönetici-only #1550 korunur.
- [x] `6a536136575f3a55687a604f` / #1542 reopen — Kurum İçi Mesajlar search/filtreleri
  küçültüldü; paging satırları ortalandı; personel baş harf avatarları ve noktalı yanıt durumu
  eklendi. Sohbette başlık sabit kaldı, geri aksiyonu koyu turkuaz `← Geri` oldu.
- [x] `6a537968880572dd0bf0774b` / #1552 — Kurum içi mesaj balonlarına `Birim • Ad Soyad`
  gönderen etiketi, tarihler değiştiğinde ortalı gün/ay ayırıcısı eklendi; liste yanıt durumu
  tarih/saatin alt satırına taşındı.

## STATUS: Round 251 complete — frontend build/lint passed; cards moved to Done.

## Round 252 (manual — 2026-07-12, mobil login/sidebar marka alanı)
- [x] Mobil login logo kartı açık gri yerine uygulamanın koyu yeşil tonuna alındı; Atatürk
  görseli sayfa kökünden kartın içine taşınıp border içinde sol üste hizalandı.
- [x] Giriş sonrası mobil drawer belediye logosunun çerçevesi küçültüldü (`h-20 w-44`), logo
  doluluk oranı artırıldı; desktop sidebar değişmedi.

## STATUS: Round 252 complete — mobile viewport verified; frontend build/lint passed.

## Round 253 (Doing — 2026-07-12, FAB yatay sırası)
- [x] `6a5384a6367f319887695d4d` / #1553 — Aşağı/yukarı scroll FAB'ı Kurum İçi Mesajlar
  butonunun üstünden sağına taşındı; sıra WhatsApp → Kurum İçi Mesajlar → scroll oldu.
  Panel sağ hizaları scroll FAB'ın render durumuna göre koşullu ayarlandı.

## STATUS: Round 253 complete — frontend build/lint passed; card moved to Done.

## Round 254 (Doing — 2026-07-12, WhatsApp vatandaş etiketi + kurum içi chat uyumu)
- [x] `6a5388d28e6a11e958a0e5a4` / #1554 — `/whatsapp` gelen vatandaş balonuna kayıtlı
  isim varsa `Ad Soyad • Telefon`, yoksa yalnız telefon üst bilgisi eklendi.
- [x] `6a536136575f3a55687a604f` / #1542 reopen — Kurum İçi Mesajlar sohbet header'ında
  geri/personel/birim/başlık hizası yenilendi; mesaj balonları WhatsApp padding, radius, gölge,
  font boyutu ve sender label tipografisine eşitlendi.

## STATUS: Round 254 complete — frontend build/lint passed; cards moved to Done.

## Round 255 (Doing — 2026-07-12, konuşma zaman/okunma/etiket düzeni)
- [x] `6a53a0772d626d46b6eadde3` / #1559 — Kurum içi outbound balonda çift tik + İletildi;
  `readAtUtc` sonrası mavi çift tik + Okundu gösterildi.
- [x] `6a53a040cc2116ea7f0ab2bf` / #1558 ve `6a53a89176d473a60b98506e` / #1560 — Kurum içi
  mesaj zamanı bugün HH:mm, dün Dün, daha eski gg.aa.yyyy oldu.
- [x] `6a5388d28e6a11e958a0e5a4` / #1554 reopen — Kayıtlı vatandaş inbound etiketi
  `Ad Soyad Telefon` oldu; bullet kaldırıldı, telefon geri eklendi.
- [x] `6a539f43901cabf74a680e60` / #1557 — WhatsApp balon zamanı aynı bugün/dün/tarih kuralına alındı.
- [x] `6a53afa4b24b5394894d6c35` / #1561 — WhatsApp profil Talep Etiketi salt okunur oldu;
  Vatandaş Çağrı Talebi modalına senkron salt-okunur etiket alanı + Etiketler/Etiket Ekle eklendi.
- [x] `6a538c5c06a6ddb55707cb9b` / #1555 — Vatandaş Talebi Oluştur konuşma header WhatsApp
  ikonu `size-9` → `size-7` küçültüldü.
- [x] `6a536136575f3a55687a604f` / #1542 reopen — Geri border'a yaklaştırıldı; balon sender
  sırası Personel • Birim oldu, bullet küçültüldü; paging dikey padding artırıldı.

## STATUS: Round 255 complete — frontend build/lint passed; cards moved to Done.

## Round 256 (Doing — 2026-07-12, konuşma görsel ince ayarları)
- [x] `6a53a040cc2116ea7f0ab2bf` / #1558 reopen — Kurum içi konuşma listesinde dün ve daha
  eski zaman etiketleri takvim günü esaslı `Dün` / `gg.aa.yyyy` olarak kesinleştirildi.
- [x] `6a5388d28e6a11e958a0e5a4` / #1554 reopen — Kayıtlı vatandaş balonunda telefon,
  vatandaş adından küçük ve daha açık renkte ayrıştırıldı.
- [x] `6a539f43901cabf74a680e60` / #1557 reopen — WhatsApp konuşma listesi zamanı bugün
  `HH:mm`, dün `Dün`, daha eskide `gg.aa.yyyy` gösterir.
- [x] `6a538c5c06a6ddb55707cb9b` / #1555 reopen — Vatandaş talebi oluştur konuşma
  header'ındaki WhatsApp ikonu bir kademe daha küçültüldü.
- [x] `6a536136575f3a55687a604f` / #1542 reopen — Kurum içi sohbet geri/avatar grubu sola
  yaklaştırıldı; küçük bullet'lar optik ortalandı ve paging üst/alt boşluğu artırıldı.

## STATUS: Round 256 complete — frontend build/lint passed; cards ready to move to Done.

## Round 257 (Doing — 2026-07-12, Talep Etiketi çift yönlü senkron)
- [x] `6a53afa4b24b5394894d6c35` / #1561 reopen — WhatsApp profilindeki etiket bileşenleri
  korundu; Vatandaş Çağrı Talebi formundaki Talep Kanalı yanı klonla birlikte her iki yüzeydeki
  etiket seçimi anında kaydedilip karşı yüzeye yenileme sinyaliyle yansıtıldı.

## STATUS: Round 257 complete — frontend build/lint passed; card ready to move to Done.

## Round 258 (Doing — 2026-07-12, isimsiz vatandaş telefon tonu)
- [x] `6a5388d28e6a11e958a0e5a4` / #1554 reopen — Kayıtlı vatandaş adı yokken telefonun
  mevcut punto boyutu korundu; kayıtlı isim yanındaki telefonla aynı açık renk ve orta ağırlık uygulandı.

## STATUS: Round 258 complete — frontend build/lint passed; card ready to move to Done.

## Round 259 (Doing — 2026-07-12, Talep Oluştur mükerrer kapatma aksiyonu)
- [x] `6a538c5c06a6ddb55707cb9b` / #1555 reopen — Talep Oluştur popup'ındaki konuşma
  header'ının mükerrer `X` aksiyonu kaldırıldı; dış kırmızı popup kapatma düğmesi korundu.

## STATUS: Round 259 complete — frontend build/lint passed; card ready to move to Done.

## Round 260 (Doing — 2026-07-12, telefon punto + kurum içi panel başlığı)
- [x] `6a5388d28e6a11e958a0e5a4` / #1554 reopen — İsimsiz vatandaş telefon etiketi açık
  renk/orta ağırlığı koruyarak bir kademe küçültüldü.
- [x] `6a536136575f3a55687a604f` / #1542 reopen — Kurum İçi Mesajlar liste başlığı eski sol
  iç boşluğuna döndürüldü; aktif sohbet geri/avatar hizası korunarak iki görünüm ayrıştırıldı.

## STATUS: Round 260 complete — frontend build/lint passed; cards ready to move to Done.

## Round 261 (Doing — 2026-07-12, kurum içi sender bullet)
- [x] `6a53eb9b1f4375625b39ca19` / #1562 — Kurum içi mesaj balonundaki personel/birim
  bullet ayırıcısı optik hizası korunarak 2px'e küçültüldü.

## STATUS: Round 261 complete — frontend build/lint passed; card ready to move to Done.

## Round 262 (Doing — 2026-07-12, popup Kanal/Talep Etiketi kaldırma)
- [x] `6a53ee95a49ff690fef98f36` / #1563 — WhatsApp Talep Oluştur popup sağ formundaki
  Kanal ve Talep Etiketi bloğu kaldırıldı; ana WhatsApp profilindeki etiket yönetimi korundu.

## STATUS: Round 262 complete — frontend build/lint passed; card ready to move to Done.

## Round 263 (Doing — 2026-07-12, teslim durumu bullet eşleme)
- [x] `6a53eb9b1f4375625b39ca19` / #1562 reopen — Okundu/İletildi ile zaman arasındaki
  bullet, üst satırdaki personel/birim bullet'ıyla aynı 2px ölçüye küçültüldü.

## STATUS: Round 263 complete — frontend build/lint passed; card ready to move to Done.

## Round 264 (Doing — 2026-07-12, WhatsApp kurum içi gönderen etiketi)
- [x] `6a53f19b8bed6e86747c927e` / #1565 — WhatsApp kurum içi mesaj balonundaki birim ve
  personel adı, seçilen hedef birim yerine gönderen kullanıcının profilinden üretilir hale getirildi.

## STATUS: Round 264 complete — backend solution build passed; card ready to move to Done.

## Round 265 (Doing — 2026-07-12, kurum içi gönderen italik ayrımı)
- [x] `6a53f0f57539112fa590fc74` / #1564 — Kurum İçi Mesajlaşma FAB balonunda birim adı;
  WhatsApp kurum içi mesaj balonunda personel adı italik gösterildi, mevcut sıra/bullet korundu.

## STATUS: Round 265 complete — frontend build/lint passed; card ready to move to Done.

## Round 266 (Doing — 2026-07-12, ortak dropdown standardı + etiket arama)
- [x] `6a53f43484698f24504a60a5` / #1568 — Etiketler menüsüne kayıt sayısı 7'yi aşınca
  ilk satırda Türkçe uyumlu arama alanı eklendi.
- [x] `6a53f3afafc42d88357eed80` / #1566 — WhatsApp ana sayfa ve Talep Oluştur konuşma
  footer'ındaki Birim seçin native select'leri mahalleyle aynı aramalı portal dropdown'a geçirildi.
- [x] `6a53f3f0278e9d9c6cfdc39b` / #1567 — Yeni dropdown'ların ortak mahalle dropdown
  standardını kullanma kuralı invariant olarak kaydedildi.

## STATUS: Round 266 complete — frontend build/lint passed; cards ready to move to Done.

## Round 267 (Doing — 2026-07-12, kurum içi birim italik rollback)
- [x] `6a53f0f57539112fa590fc74` / #1564 reopen — Kurum İçi Mesajlaşma FAB balonundaki
  birim italikliği geri alındı; WhatsApp kurum içi mesaj personel adı italik kalmaya devam etti.

## STATUS: Round 267 complete — frontend build/lint passed; card ready to move to Done.

## Round 268 (Doing — 2026-07-12, #1565 üretim verisi engeli)
- [ ] `6a53f19b8bed6e86747c927e` / #1565 reopen — Backend doğru gönderen kullanıcıyı ve
  birimini kullanıyor; ancak üretimdeki paylaşımlı `operator` hesabının DisplayName değeri
  `Vatandaş Operatörü`, gerçek ad-soyad/e-posta/unvan verileri boş. Gerçek personel adı kaynakta
  bulunmadığı için kart Doing'de bırakıldı ve Trello'ya veri düzeltme notu eklendi.

## STATUS: Round 268 blocked by source user data — no code change, no deploy.

## Round 269 (Doing — 2026-07-12, dropdown ince ayarları + otomatik WhatsApp gönderimi)
- [x] `6a53f3afafc42d88357eed80` / #1566 reopen — WhatsApp Birim seçin portal menüsündeki
  seçeneklerin punto/padding'i küçültüldü.
- [x] `6a53f43484698f24504a60a5` / #1568 reopen — Etiketler arama input metni küçültüldü;
  arama eşiği genel 7+ dropdown kuralıyla eşlendi.
- [x] `6a53f4d43ea787e2907ef3cf` / #1569 — İşleme Alındı, Yapılmakta, Tamamlandı ve İptal
  otomatik durum mesajları operatör kuyruğunu atlayarak WhatsApp'a doğrudan gönderilir hale getirildi.
- [x] `6a53f72db16227315e833762` / #1570 — Ortak `SingleSelectDropdown`, seçenek sayısı
  7 veya daha fazlaysa aramayı çağıran prop'undan bağımsız otomatik açar.
- [ ] `6a53f19b8bed6e86747c927e` / #1565 — Üretim kullanıcı verisi engeli değişmedi;
  paylaşımlı operator hesabında gerçek ad-soyad bulunmuyor ve kart Doing'de tutuluyor.

## STATUS: Round 269 complete — backend build + frontend build/lint passed; #1565 remains data-blocked.

## Round 270 (Doing — 2026-07-12, Birim dropdown arama eşiği)
- [x] `6a53f9877a9b611ff08971fb` / #1571 — WhatsApp ana sayfa ve Talep Oluştur konuşma
  footer'ındaki Birim dropdown araması zorunlu olmaktan çıkarıldı; ortak 7+ seçenek eşiğine bağlandı.

## STATUS: Round 270 complete — frontend build/lint passed; card ready to move to Done.

## Round 271 (Doing — 2026-07-12, personel görev çözme süresi)
- [x] `6a5097283c0e031ac3deec89` / #1517 — Manager dashboard'una, yalnız rutin olmayan
  atanmış terminal görevlerde CreatedAt→CompletedAt/TaskCancelled süresini personel bazında
  ortalama saat olarak gösteren `Personelimin Görevi Çözme Süresi` grafiği eklendi.

## STATUS: Round 271 complete — backend build + frontend build/lint passed; card ready to move to Done.

## Round 272 (Doing — 2026-07-12, Birim dropdown açılma yönü)
- [x] `6a53f9877a9b611ff08971fb` / #1571 reopen — WhatsApp Birim dropdown paneli tek
  seçenek olduğunda aşağı, 2 veya daha fazla seçenek olduğunda yukarı açılır hale getirildi.

## STATUS: Round 272 complete — frontend build/lint passed; card ready to move to Done.

## Round 273 (Doing — 2026-07-12, kurum içi Geri hizası)
- [x] `6a53fcbfa72b4b9b2b5d81a1` / #1572 — Kurum İçi Mesajlar sohbet header'ındaki ok
  işareti kaldırıldı; `Geri` metni yanındaki personel avatarının düşey merkezine hizalandı.

## STATUS: Round 273 complete — frontend build/lint passed; card ready to move to Done.

## Round 274 (Doing — 2026-07-12, kurum içi Geri/avatar iki satır)
- [x] `6a53fcbfa72b4b9b2b5d81a1` / #1572 reopen — Sohbet header üst satırına `← Geri`
  yerleştirildi; avatar + personel/birim bilgisi alt satırda sağa girintili hizalandı.

## STATUS: Round 274 complete — frontend build/lint passed; card ready to move to Done.

## Round 275 (Doing — 2026-07-13, kurum içi avatar sol hizası)
- [x] `6a5401286470e0b7bb37448e` / #1573 — Sohbet header alt satırındaki yuvarlak avatar,
  üst satırdaki geri okunun başlangıç hizasına kadar sola çekildi.

## STATUS: Round 275 complete — frontend build/lint passed; card ready to move to Done.

## Round 276 (Doing — 2026-07-13, kurum içi avatar mikro hizası)
- [x] `6a5401286470e0b7bb37448e` / #1573 reopen — Sohbet header alt satırındaki yuvarlak
  avatar 4px sağa alınarak üst satırdaki ok glyph başlangıcına hizalandı.

## STATUS: Round 276 complete — frontend build/lint passed; card ready to move to Done.

## Round 277 (Doing — 2026-07-13, mobil logo + Taleplerim standart düzen + Talep Etiketi klonu)
- [x] `6a53f19b8bed6e86747c927e` / #1565 — Round 264 (`093352f8`) düzeltmesi doğrulandı:
  kurum içi mesaj etiketi artık gönderenin kendi birimi + görünen adıyla yazılır; ekrandaki
  görsel fix öncesi kayıtlara aitti. Ek kod değişikliği gerekmedi, kart Done'a taşındı.
- [x] `6a46373eb24396a082d2aece` / #1205 — Mobil menü logosu `h-20 w-44` → `h-28 w-56`,
  başlık `text-2xl` → `text-xl`; `pr-12` kaldırılarak logo+başlık bloğu kart içinde ortalandı.
- [x] `6a53753eed5d0e339f872efa` / #1549 reopen — Standart kullanıcı Taleplerim popup'ı:
  Talep Ekleri + dolu Yönetici Notu, Talep Bilgileri'nde `Öncelik / Proje mi?` altına satır
  olarak taşındı; ayrı alt kartlar kaldırıldı; Görev Detayları kolonları Görev Bilgileri →
  Adres Bilgileri → Süreç oldu, düz Açıklama gizlendi (terminal not korunur, düzenleme
  modunda eski kutucuklar geri gelir). Round 251 geri alması müşteri reopen'ıyla geçersiz.
- [x] `6a53afa4b24b5394894d6c35` / #1561 reopen — Talep Etiketi bloğu (salt-okunur değer +
  Etiketler + Etiket Ekle) Talep Oluştur > Vatandaş Çağrı Talebi formunda Talep Kanalı'nın
  sağına klonlandı; `SocialMessageDetailResponse`'a `CitizenConversationId` eklendi, kaynak
  mesaj konuşmaya bağlıysa etiket seçimi profile anında kaydedilir.

## STATUS: Round 277 complete — backend + frontend build, lint passed; cards ready to move to Done.

## Round 278 (Doing — 2026-07-13, 11 kartlık UI/mesajlaşma paketi)
- [x] `6a46373eb24396a082d2aece` / #1205 reopen — Mobil drawer belediye logo çerçevesi
  küçültüldü, logo çerçeve içinde daha küçük ve ferah gösterildi.
- [x] `6a547c02b3e485de373fe88c` / #1575 — Cadde/Sokak/Bulvar ve Açık Adres girişleri
  Türkçe kelime başı büyük/kalan harfler küçük biçiminde normalize edildi.
- [x] `6a547cec9b23ae02b4363fc1` / #1576 ve `6a547d5e58cb57c11ea03930` / #1577 —
  Standart kullanıcı düzenlemesinde Yönetici Notu edit kutusu kaldırıldı; dolu not Talep
  Bilgileri'nin son satırında korunuyor.
- [x] `6a5479ad25a174ab0b33f48d` / #1574 ve `6a547eecd999ddd9674b9f61` / #1578 —
  Görev Tamamlama/İptal Notu kartı Süreç kartının önüne taşındı.
- [x] `6a5485cc0c3bf29f540a09cd` / #1580 — Talep Oluştur popup'ındaki şablon ve kurum içi
  iletim kontrolleri yalnız bu yüzeyde kompaktlaştırıldı.
- [x] `6a5401286470e0b7bb37448e` / #1573 reopen — Kurum içi sohbet Geri + avatar bloğu
  birlikte biraz sağa alındı.
- [x] `6a54885e119765a2f1b9e075` / #1581 — Tamamlandı/İptal terminal otomatik WhatsApp
  mesajları operatör onayı için Pending kuyruğuna alındı; ara durumlar doğrudan gönderilir.
- [x] `6a53afa4b24b5394894d6c35` / #1561 reopen — Yalnız Vatandaş Çağrı Talebi oluşturma
  formundaki Etiketler/Etiket ekle metinleri büyütüldü.
- [x] `6a54825876d473a60be19845` / #1579 — Kurum içi okundu bilgisi gönderen kullanıcıya
  SignalR ile anında iletilip açık sohbet yenileniyor.

## STATUS: Round 278 complete — frontend build/lint, backend build and 34 backend tests passed; cards ready to move to Done.

## Round 279 (Doing — 2026-07-13, durum mesajı tekilleştirme + kurum içi FAB ikonu)
- [x] `6a5488eb0bf5cc8986360fce` / #1582 — Aynı vatandaş talebi ve aynı otomatik durum
  metni Pending/gönderilmiş durumdayken ikinci kez oluşturulmaz; Failed kayıt yeniden denenebilir.
- [x] `6a548c13888d61f91ef2b8f3` / #1583 — Kurum İçi Mesajlar yuvarlak FAB ikonu, ekli
  referanstaki üst üste iki konuşma balonu + üç nokta görünümüne çevrildi.

## STATUS: Round 279 complete — frontend build/lint, backend build and 34 backend tests passed; cards ready to move to Done.

## Round 280 (Doing — 2026-07-13, mobil logo + etiket/dropdown mikro küçültme)
- [x] `6a46373eb24396a082d2aece` / #1205 reopen — Yalnız mobil drawer belediye logo
  çerçevesi 96×192px'den 88×176px'e az küçültüldü; logo iç nefes payı ve desktop korundu.
- [x] `6a53afa4b24b5394894d6c35` / #1561 reopen — Talep Oluştur > Vatandaş Çağrı Talebi
  formunda yalnız Talep Etiketi salt-okunur input değeri `text-xs` yapıldı.
- [x] `6a5485cc0c3bf29f540a09cd` / #1580 reopen — WhatsApp Talep Oluştur popup'ındaki
  `Birim seçin` kontrolü yalnız kompakt modda 24px yüksekliğe ve 144px minimum genişliğe indirildi.

## STATUS: Round 280 complete — frontend build/lint passed (0 error, 4 existing hook warnings); cards ready to move to Done.

## Round 281 (Doing — 2026-07-13, FAB ikon ayrımı + popup dropdown ara ölçü)
- [x] `6a548c13888d61f91ef2b8f3` / #1583 reopen — Kurum İçi Mesajlar FAB ikonu 28px'e
  küçültüldü; ön balon ince konturlu, arka balon daha belirgin dolgu ve ayrı katman olarak çizildi.
- [x] `6a5485cc0c3bf29f540a09cd` / #1580 reopen — WhatsApp Talep Oluştur popup'ındaki
  `Birim seçin` kontrolü çok küçük 24×144px ölçüden ara ölçü 28×160px'e çıkarıldı.

## STATUS: Round 281 complete — frontend build/lint passed (0 error, 4 existing hook warnings); cards ready to move to Done.

## Round 282 (Doing — 2026-07-13, FAB panel katmanı + ikon/send hizası reopen)
- [x] `6a547eecd999ddd9674b9f61` / #1578 — WhatsApp ve Kurum İçi Mesajlar panelleri
  birlikte açıkken WhatsApp paneli `z-20` ile önde gösterildi.
- [x] `6a548c13888d61f91ef2b8f3` / #1583 reopen — Öndeki balon kaldırıldı; kalan dolu
  konuşma balonu 32px'e büyütülüp %90 opaklıkla belirginleştirildi.
- [x] `6a5485cc0c3bf29f540a09cd` / #1580 reopen — Popup yanıt ileti butonu textarea boyunca
  uzamak yerine tekrar küçük buton olarak alt kenara hizalandı.

## STATUS: Round 282 complete — frontend build/lint passed (0 error, 4 existing hook warnings); cards ready to move to Done.

## Round 283 (Doing — 2026-07-13, kurum içi FAB ikon mikro küçültme)
- [x] `6a548c13888d61f91ef2b8f3` / #1583 reopen — Tek dolu konuşma balonunun yapısı ve
  %90 belirginliği korunarak ikon 32px'den 28px'e küçültüldü.

## STATUS: Round 283 complete — frontend build/lint passed (0 error, 4 existing hook warnings); card ready to move to Done.

## Round 284 (Doing — 2026-07-13, FAB ikon + incoming görev açıklaması)
- [x] `6a548c13888d61f91ef2b8f3` / #1583 reopen — Tek dolu kurum içi mesaj FAB ikonu
  28px'den 24px'e küçültüldü.
- [x] `6a54a1339665726dbb7bf1d8` / #1584 — Birime Gelen detay popup'ındaki Görev
  Detayları düz `Açıklama` kartı gizlendi; terminal tamamlama/iptal notları korundu.

## STATUS: Round 284 complete — frontend build/lint passed (0 error, 4 existing hook warnings); cards ready to move to Done.

## Round 285 (Doing — 2026-07-13, Yönetici Notu 100 karakter sınırı)
- [x] `6a54a9ce71906a866bd5ae21` / #1585 — Yönetici detay popup'larındaki Yönetici Notu
  textarea'ları `maxLength=100` oldu; başlığa `(max 100 karakter) *` eklendi. Backend komutu da
  100 karakter üstünü Türkçe validasyon mesajıyla reddeder.

## STATUS: Round 285 complete — backend build passed; frontend build/lint passed (0 error, 4 existing hook warnings); card ready to move to Done.

## Round 286 (Doing — 2026-07-13, kurum içi okundu bilgisini anlık gösterme)
- [x] `6a54825876d473a60be19845` / #1579 reopen — Alıcının konuşma satırına tıklamasıyla okundu
  isteği detay yüklenmeden başlar; gönderen SignalR okundu makbuzunu açık konuşmadaki kendi
  mesajlarına yerel olarak uygular ve `İletildi` etiketi GET beklemeden `Okundu` olur.

## STATUS: Round 286 complete — frontend build/lint passed (0 error, 4 existing hook warnings); card ready to move to Done.

## Round 287 (Doing — 2026-07-13, Taleplerim Proje/Priorite satırları)
- [x] `6a54ac97a8e480b562f135c4` / #1586 — Taleplerim detay popup'ında birleşik
  `Öncelik / Proje mi?` satırı kaldırıldı; salt-okunur Talep Bilgileri listesinde önce `Proje mi`,
  hemen alt satırda `Öncelik` gösterilir. Değişiklik diğer ortak detay bağlamlarına yayılmaz.

## STATUS: Round 287 complete — frontend build/lint passed (0 error, 4 existing hook warnings); card ready to move to Done.

## Round 288 (2026-07-13, kurum içi okundu canlı güncelleme ikinci sertleştirme)
- [x] `#1579 second reopen` — SignalR bağlantısı cookie yanında varsa geçerli Bearer tokenı da
  gönderir; hub kullanıcı grubu `sub` yanında NameIdentifier claim'ini de kabul eder. Açık kurum içi
  konuşma görünür sekmede 1 saniyelik yedek senkronizasyonla karşı tarafın `ReadAtUtc` güncellemesini
  sayfa yenilemeden yakalar; gelen okunmamış ileti de aynı döngüde okundu işaretlenir.

## STATUS: Round 288 complete — backend build passed; frontend build/lint passed (0 error, 4 existing hook warnings); runtime unavailable because Docker daemon is stopped.

## Round 289 (Doing — 2026-07-13, panel yüksekliği ve Proje mi etiketi)
- [x] `6a54b5e66de5f9e9c8278fde` / #1588 — Kurum İçi Mesajlar panelinin yükseklik tavanı
  `37rem` → `42rem`; alt konumu korunurken üst kenar görseldeki banner alt hizasına uzanır.
- [x] `6a54ac97a8e480b562f135c4` / #1586 reopen — Taleplerim salt-okunur Talep Bilgileri proje
  satırı form çevirisi yerine `jobs.columns.project` kullanır ve kesin olarak `Proje mi` görünür.

## STATUS: Round 289 complete — frontend build/lint passed (0 error, 4 existing hook warnings); cards ready to move to Done.

## Round 290 (Doing — 2026-07-13, mesaj X hover ve görev proje etiketi)
- [x] `6a54b9757f6012159fbb8da6` / #1590 — Kurum İçi Mesajlar panel sağ üst X butonu
  hover'da açık kırmızı zemin ve kırmızı ikon kullanır.
- [x] `6a54b89550b4bb947b23d404` / #1589 — Görevlerim/Birimdeki Görevler/Personelimin Görevleri
  İlgili Talep Detayları birleşik etiketi `Öncelik / Proje mi`; soru işareti kaldırıldı ve tr/en
  çeviri anahtarı açıkça tanımlandı.

## STATUS: Round 290 complete — frontend build/lint passed (0 error, 4 existing hook warnings); cards ready to move to Done.

## Round 291 (Doing — 2026-07-13, Taleplerim konum/oluşturan birleşimi)
- [x] `6a54bb1bd4efdcd78e532659` / #1592 — Taleplerim detay popup Talep Bilgileri'ndeki ayrı
  `Talep Yeri` ve `Talebi Oluşturan` alanları `Talep Yeri / Oluşturan` başlığında birleşti;
  talep yeri üstte, oluşturan altta gösterilir. Hedef birim/görevi yapan ayrımı korunur.

## STATUS: Round 291 complete — frontend build/lint passed (0 error, 4 existing hook warnings); card ready to move to Done.

## Round 292 (2026-07-13, kurum içi FAB canlı bildirim dayanıklılığı)
- [x] SignalR ilk bağlantı hataları 2/5/10/30 sn geri çekilmeyle sürekli yeniden denenir; otomatik
  reconnect sonrasında ve sekme görünür olduğunda konuşma listesi hemen yenilenir.
- [x] FAB polling SignalR bağlıyken 15 sn güvenlik ağı, bağlantı yokken 3 sn geçici fallback olur;
  böylece kaçan olay sayfa yenilemeden hızlı yakalanır.
- [x] Mesaj ve okundu makbuzu push'ları HTTP request cancellation'dan ayrıldı, 5 sn timeout aldı;
  best-effort push hataları artık backend warning loguna yazılır.

## STATUS: Round 292 complete — backend build passed; frontend build/lint passed (0 error, 4 existing hook warnings); Docker runtime unavailable.

## Round 293 (Doing — 2026-07-13, WhatsApp otomatik durum mesajları ve görev alan sırası)
- [x] `6a53f4d43ea787e2907ef3cf` / #1569 — İşleme Alındı, Yapılmakta, Tamamlandı ve İptal Edildi
  otomatik WhatsApp mesajlarının tamamı operatör onayı/Pending aksiyonları olmadan doğrudan gönderilir.
- [x] `6a54bbcf1cdd5858a0ba60a1` / #1593 — Görevlerim ailesi ile Birimden Giden/Birime Gelen görev
  detaylarında `Talep Yeri / Oluşturan` değeri birim üstte, oluşturan altta gösterilir.
- [x] `6a54cbb8fe5dcd8a33b04545` / #1594 — Vatandaşa Giden Cevaplar şablonlarında durumdan sonra
  gerçek hedef birim adını basan sabit `{GönderilenBirim}` ve ardından düzenlenebilir ikinci metin alanı eklendi.

## STATUS: Round 293 complete — backend build + 36 tests passed; frontend build/lint passed (0 error, 4 existing hook warnings); Docker daemon kapalı olduğu için runtime doğrulaması yapılamadı.

## Round 294 (Doing — 2026-07-13, hedef birim onaycısı düzeltmesi)
- [x] `6a54e3e0833c79cd1f8ea9c9` / #1595 — Birim dışı talebin ilk hedef görevi oluşturulurken
  otomatik sahibi-birim onaycı damgası gerçek hedef yöneticisiyle yenilenir; geçmiş hatalı kayıtlarda
  Timeline ve yazdırma hedef onaycısı ilk hedef görevini atayan yönetici üzerinden çözülür.

## STATUS: Round 294 complete — backend build + 38 tests passed; frontend build/lint passed (0 error, 4 existing hook warnings); Docker daemon kapalı olduğu için runtime doğrulaması yapılamadı.

## Round 295 (Doing — 2026-07-13, vatandaş adı/telefon ve şablon boşluk girişi)
- [x] `6a54e97d6132f3e117729b8c` / #1596 — Görevlerim, Birimdeki Görevler ve Personelimin Görevleri
  ilgili vatandaş talebi detayında vatandaş adı üstte, telefon numarası altta gösterilir.
- [x] `6a54cbb8fe5dcd8a33b04545` / #1594 reopen — Otomatik cevap gövde ve son ek textarea'ları
  yazım sırasında boşluk karakterlerini korur; trim yalnız Kaydet sırasında uygulanır.

## STATUS: Round 295 complete — frontend build/lint passed (0 error, 4 existing hook warnings); Docker daemon kapalı olduğu için runtime doğrulaması yapılamadı.

## Round 296 (Doing — 2026-07-13, dashboard Talep Etiketi grafiği)
- [x] `6a54ba0b63b2ca26cfea7f92` / #1591 — Üst Düzey Yönetici ve Vatandaş Operatörü
  dashboard'ına Talep Etiketi pie chart'ı eklendi; sağ lejant etiket adı/sayısını gösterir ve
  Yapılmakta Olan/Tamamlanan/Tümü butonları talep durumuna göre backend aggregation'ını filtreler.
  Yeni/düzenlenen vatandaş taleplerinde seçili etiket SocialMessage.Category alanına da kaydedilir.

## STATUS: Round 296 complete — backend build + 41 tests passed; frontend build/lint passed (0 error, 4 existing hook warnings); Docker daemon kapalı olduğu için runtime doğrulaması yapılamadı.

## Round 297 (Doing — 2026-07-13, dashboard pie lejant scroll)
- [x] `6a54f27d59c75a1a8425716a` / #1597 — Dashboard pie chart lejantı 5 satırı aşınca
  yalnız sağdaki etiket listesi dikey scroll olur; uzun liste dashboard grid satırını ve kartları
  aşağı doğru büyütmez.

## STATUS: Round 297 complete — frontend build/lint passed (0 error, 4 existing hook warnings); card ready to move to Done.

## Round 298 (Doing — 2026-07-13, GönderilenBirim sonrası otomatik boşluk)
- [x] `6a54ff14205b7b8aa970da02` / #1598 — Ayarlar > Otomatik Yönlendirme otomatik cevap
  şablonlarında `{GönderilenBirim}` sonrasına tek ayraç boşluğu otomatik eklenir; eski bitişik veya
  çok boşluklu kayıtlar backend tarafından tek boşluğa normalleştirilir.

## STATUS: Round 298 complete — backend build + 42 tests passed; frontend build/lint passed (0 error, 4 existing hook warnings); card ready to move to Done.

## Round 299 (Doing — 2026-07-13, detay başlık metaları ve vatandaş alt kartları)
- [x] `6a54ff14205b7b8aa970da02` / #1598 reopen — `{GönderilenBirim}` sonrasındaki ayraç,
  kayıt normalizasyonuna ek olarak gerçek otomatik mesaj üretilirken de tek boşluk olarak garanti edildi;
  bitişik/eski token biçimleri testlerle kapsandı.
- [x] `6a55022d276ab5aea465d3ff` / #1599 — Taleplerim, Birime Gelen ve Birimden Giden detaylarında
  Öncelik bilgisi Talep Bilgileri başlığının sağ sınırına, etiketi üstte/değeri altta taşındı;
  vatandaş kanal bilgisi bunun solunda korundu.
- [x] `6a54afa0e6e0465ecdd94fe8` / #1587 — Vatandaş Talepleri detayında Proje mi ve satır içi
  Talep Ekleri kaldırıldı; Adres Bilgileri ile Talep Ekleri ayrı kutular olarak gösterildi.

## STATUS: Round 299 complete — backend build + 45 tests passed; frontend build/lint passed (0 error, 4 existing hook warnings); cards ready to move to Done.

## Round 300 (Doing — 2026-07-13, detay öncelik tipografisi)
- [x] `6a55022d276ab5aea465d3ff` / #1599 reopen — Taleplerim, Birime Gelen ve Birimden Giden
  detay başlığındaki `Öncelik` uppercase zorlamasından çıkarıldı; değer yazısı küçültüldü ve
  `Normal` öncelik değeri yeşil gösterildi.

## STATUS: Round 300 complete — frontend build/lint passed (0 error, 4 existing hook warnings); card ready to move to Done.

## Round 301 (Doing — 2026-07-13, detay düzenleme öncelik konumu)
- [x] `6a54afa0e6e0465ecdd94fe8` / #1587 reopen — Vatandaş Talepleri detay içi Düzenle
  modunda Öncelik dropdown'u başlıktaki mevcut Öncelik değerinin yerinde açılır; Talep Yapılan
  Birim altında tekrarlanmaz.
- [x] `6a552af06d2e531c17a23927` / #1600 — Taleplerim ortak detay düzenleme düzeninde de Öncelik
  dropdown'u başlık konumunda kalır ve alan listesindeki eski kopyası gizlenir.

## STATUS: Round 301 complete — frontend build/lint passed (0 error, 4 existing hook warnings); cards ready to move to Done.

## Round 302 (Doing — 2026-07-13, Öncelik etiketi boyutu)
- [x] `6a55022d276ab5aea465d3ff` / #1599 second reopen — Taleplerim, Birime Gelen ve Birimden
  Giden detay başlığındaki `Öncelik` etiketi 10px → 12px büyütüldü; küçültülmesi istenen değer
  metni 11px olarak korundu.

## STATUS: Round 302 complete — frontend build/lint passed (0 error, 4 existing hook warnings); card ready to move to Done.

## Round 303 (Doing — 2026-07-13, detay düzenleme kontrollerini kompaktlaştırma)
- [x] `6a552d8db1c587ac7329feda` / #1601 — Detay içi Düzenle modunda Öncelik ve Mahalle
  dropdown seçenek metinleri küçültüldü; başlık textarea'sı ile Son Tarih kontrolü daraltıldı;
  `Dosya ekle` butonu daha küçük ölçüye getirildi. Değişiklik yalnız ortak talep detay modalına
  scope edildi.

## STATUS: Round 303 complete — frontend build/lint passed (0 error, 4 existing hook warnings); card ready to move to Done.

## Round 304 (Doing — 2026-07-13, standart alt kutular ve timeline sahip onayı)
- [x] `6a5539608d238e87bf65c76b` / #1602 — Standart kullanıcı Taleplerim detayına ayrı
  `Adres Bilgileri` ve `Talep Ekleri` kutuları eklendi; satır içi ek/adres tekrarları kaldırıldı.
- [x] `6a552d8db1c587ac7329feda` / #1601 reopen — Başlık textarea'sı daha da daraltıldı,
  Son Tarih placeholder'ı tam görünecek biçimde genişletildi ve `Dosya ekle` yeniden küçültüldü.
- [x] `6a553b58f44069729941dbca` / #1603 — Birimden Giden onaylanmış talep timeline'ında
  `Talebin Birim Yöneticisinin Onay Tarihi`, `Durum` katmanından önce gösterilir.
- [x] `6a553d8c906cf19dfb2cb4db` / #1604 — Birime Gelen hedef-onay bekleyen talep timeline'ında
  sahip-birim yönetici onayı, `Durum / Onay Bekleyen` katmanından önce gösterilir.

## STATUS: Round 304 complete — frontend build/lint passed (0 error, 4 existing hook warnings); cards ready to move to Done.

## Round 305 (Doing — 2026-07-13, inline ek dosyası ikonları)
- [x] `6a554114b7c6c15bbb85f206` / #1605 — Detay popup Görev Bilgileri içindeki Görev Ekleri
  ve Talep Bilgileri içindeki Talep Ekleri dosya adlarının önüne, uzantıya göre görsel veya
  doküman ikonu eklendi; boş değerler ikonsuz `—` kalır.

## STATUS: Round 305 complete — frontend build/lint passed (0 error, 4 existing hook warnings); card ready to move to Done.

## Round 306 (Doing — 2026-07-13, başlık ve Dosya ekle mikro ölçü revizyonu)
- [x] `6a552d8db1c587ac7329feda` / #1601 third reopen — Detay içi düzenlemede Başlık
  textarea'sı 1.5rem minimum yükseklik/11px metne, `Dosya ekle` butonu 1.5rem/10px'e
  indirildi; scoped `!important` değerlerle genel textarea/button ölçülerinin ezmesi önlendi.

## STATUS: Round 306 complete — frontend build/lint passed (0 error, 4 existing hook warnings); card ready to move to Done.

## Round 307 (Doing — 2026-07-13, hedef onay bekleyen timeline ve yönlendirme dropdown'u)
- [x] `6a554577321dfc4317795d41` / #1607 — Görevi Birim İçi Yönlendir personel seçimi
  standart portal tabanlı dropdown'a geçirildi; placeholder ve seçenek metinleri küçültüldü.
- [x] `6a553b58f44069729941dbca` / #1603 reopen — Birimden Giden timeline'ında hedef-birim
  onayı bekleniyorsa Durum'dan sonra mavi `Talebi Gerçekleştiren Birim Yöneticisinin Onay Tarihi /
  Onay Bekleyen` adımı eklendi.
- [x] `6a55443a329f3c33759c1293` / #1606 — Aynı hedef-onay bekleyen adımı standart kullanıcının
  Taleplerim Onaylanmış/Yapılmakta detay timeline'ına eklendi.

## STATUS: Round 307 complete — frontend build/lint passed (0 error, 4 existing hook warnings); cards ready to move to Done.

## Round 308 (Doing — 2026-07-13, ek bağlantısı yazımı ve buton dengeleme)
- [x] `6a552d8db1c587ac7329feda` / #1601 fourth reopen — `Dosya ekle` butonu önceki 24px
  ölçüden hafifçe büyütülerek 26px/10.5px'e dengelendi.
- [x] `6a554114b7c6c15bbb85f206` / #1605 reopen — Görev/Talep Bilgileri ek dosyası
  bağlantılarının alt çizgisi kaldırıldı; yalnız görüntülenen uzantı küçük harfe normalleştirildi,
  gerçek indirme dosya adı korundu.

## STATUS: Round 308 complete — frontend build/lint passed (0 error, 4 existing hook warnings); cards ready to move to Done.

## Round 311 (Doing — 2026-07-14, Onay Bekleyen katmanı + otomatik boşluk + FAB bildirimi)
- [x] `6a553b58f44069729941dbca` / #1603 reopen + `6a55443a329f3c33759c1293` / #1606 reopen —
  Mantık hatası kökü: tek hedefli dış talepte sahip onayı hedef JobDepartment'ı da otomatik
  `Approved` + `DecidedAtUtc` damgalıyor (one-step approval); `!targetDecided` koşulu bu yüzden
  hiç tutmuyordu. `buildJobProcessSteps`e `hasRealTargetDecision` eklendi (card #1595 sezgisi:
  farklı onaycı adı veya hedef birimde atanmış görev = gerçek karar); Birimden Giden + standart
  Taleplerim'de Durum'dan sonra mavi `Talebi Gerçekleştiren Birim Yöneticisinin Onay Tarihi /
  Onay Bekleyen` katmanı artık çıkıyor.
- [x] `6a54ff14205b7b8aa970da02` / #1598 2. reopen — `{GönderilenBirim}` sonrası otomatik boşluk
  tamamen kaldırıldı (önceki fix tek boşluğu garanti ediyordu, müşteri tam tersini istiyormuş:
  "'ne iletilmiştir." bitişik yazılabilmeli). BuildStatusMessage + EnsureTargetDepartmentToken
  verbatim; SettingsPage compose/extract verbatim (Kaydet'te yalnız sondan trim); default
  şablonlardaki kuyruk boşluğu kalktı; testler yeni davranışa çevrildi (46 test yeşil).
- [x] `6a554a06b71c5f0ace85c2c5` / #1608 — Kurum içi mesaj rozet gecikmesi: frontend nginx'inde
  `/hubs/` location'ı yoktu → SignalR istekleri SPA fallback'ine düşüyor/upgrade'siz kalıyordu;
  WebSocket upgrade'li + buffering kapalı `/hubs/` proxy eklendi. Ayrıca FAB,
  ReceiveInternalMessage'da rozeti API yanıtını beklemeden iyimser artırıyor. NOT: gecikme
  sürerse host-level proxy'nin (yenitim.tire.bel.tr) /hubs için Upgrade header geçirdiği
  doğrulanmalı (tarayıcı devtools'ta ws:// yerine SSE/long-poll görünüyorsa proxy sorunu).

## STATUS: Round 311 complete — backend build + 46 test, frontend build/lint passed; cards ready to move to Done.

## Round 313 (Doing — 2026-07-14, görev detay sunumu yeniden açılan kartlar)
- [x] `6a563a623158fe07784905d4` — Görev Bilgileri başlığında Öncelik sağ sınıra taşındı;
  Normal değeri yeşil, diğer değerler ortak öncelik rengiyle gösteriliyor.
- [x] `6a5642d748694e2e391808a2` + `6a564431a4a143047381792b` reopen — Talep/Görev
  düzenleme ekleri bordersız ve iki eşit sütunlu rich-list düzenine alındı.
- [x] `6a56553f21b1c6a63deb279b` + `6a5653fe5e8fbe12c2823600` — Durum Değişikliği
  özeti Görev Bilgileri'nden Süreç timeline'ının altına taşındı; gerçek neden ve aktör audit
  projeksiyonundan gösteriliyor.

## STATUS: Round 313 complete — backend build + 46 test, frontend build/lint passed; cards moved to Done.

## Round 314 (Doing — 2026-07-14, tamamlama eki hizası + durum dropdown tipografisi)
- [x] `6a564f988447c6a83ad6cd85` / #1617 reopen — Görevi Tamamla geçici eklerinde ikonun
  üst marjı kaldırıldı, dosya adı 20px satır yüksekliğine alındı; tek satırda dikey orta hizası
  sağlanırken uzun dosya adlarının doğal biçimde alt satıra geçmesi korundu.
- [x] `6a5651629a3e69161c146529` / #1612 reopen — Görev Durum Değişikliği popup'ındaki durum
  seçicinin trigger/placeholder ve açılır menü seçenekleri 12px'e küçültüldü.

## STATUS: Round 314 complete — frontend build/lint passed (0 error, 4 existing hook warnings); cards ready to move to Done.

## Round 315 (Doing — 2026-07-14, mobil detay aksiyon grid'i yeniden açıldı)
- [x] `6a554af5aa9f90a9fcc61c75` / #1609 reopen — Mobil detay header'larındaki iki kolon
  düzeni `:has()` tarayıcı desteğinden ayrıldı; talep, görev, ortak talep ve bildirim detaylarında
  açık mobil-grid sınıflarıyla butonlar kompakt ve satır başına iki adet akıyor.

## STATUS: Round 315 complete — frontend build/lint passed (0 error, 4 existing hook warnings); card ready to move to Done.

## Round 316 (Doing — 2026-07-14, detay popup ek/not/status/mobil rötuşları)
- [x] `6a56642f7e0ebfc8574e5147` / #1626 — Rutin görev düzenleme geçmişinde tekil ek
  çerçeveleri kaldırıldı; birden fazla ek Önceki/Sonraki kartlarında iki sütun yan yana akar.
- [x] `6a566fedea8c31f5a74ea320` / #1628 — Görevlerim/Birimdeki Görevler/Personelimin
  Görevleri detayında Tamamlama veya İptal Notu Görevi Yapan satırının altına eklendi.
- [x] `6a5665b20ac7bdacfbc0d11b` / #1627 — Gerçek Durum Değişikliği Nedeni Süreç'ten
  Görev Bilgileri içindeki Görevi Yapan satırının altına taşındı.
- [x] `6a5642d748694e2e391808a2` / #1613 reopen — Düzenleme eklerinde Dosya ekle alanı
  doğal genişliğe indirildi; iki sütunlu dosya listesi kalan tüm yatay alanı kullanıyor.
- [x] `6a554af5aa9f90a9fcc61c75` / #1609 reopen — Mobil detay popup X butonu grid
  akışından çıkarılıp küçültülmüş biçimde sağ üst köşeye sabitlendi.
- [x] `6a56553f21b1c6a63deb279b` / #1621 reopen — Süreç altındaki durum değişikliği
  okunun iki yanındaki durum metinleri 12px'e küçültüldü.

## STATUS: Round 316 complete — frontend build/lint passed (0 error, 4 existing hook warnings); cards ready to move to Done.

## Round 446 (Doing — 2026-07-25, Sorumlu multi + UI rötuşları)
- [x] `6a63a363` / #1898 — Sorumlu birden fazla olabilir; `skipManagerQuota` ile müdür kontenjanı yok.
- [x] `6a63491f` / #1893 reopen — Sayfa Yetkileri: Varsayılanlara Dön Kaydet sağında.
- [x] `6a64521c` — Yönetici Ata: Müdür/Sorumlular inline dropdown + büyük aksiyon butonları.
- [x] `6a62feef` / #1876 reopen — Boş Adres Bilgileri alt etiketleri ortalı.
- [x] `6a6453e2` — Audit Log ID metni büyütüldü.
- [x] `6a6350cd` — Kullanıcı Rol/Birim dropdown menü metni küçültüldü.
- [x] `6a632a5e` — Vatandaş dizin talep popup: Durum sonrası Son Tarih (`dueDateUtc`).
- [x] `6a634c56` + `6a644f46` — Yazdır: ortalı/geniş kolonlar; çift print penceresi kaldırıldı.
- [x] `6a645734` — Logo kaydırma yalnız Birime Gelen + onaysız VT (değişiklik yok / gated).
- [x] `6a634fee` / #1896 reopen — Operator/CRM edit: Talep Etiketi RequestTagPicker + updateSocialMessage.
- [x] `6a645351` — Yeni Birim Ekle / Yeni Kullanıcı Ekle buton metinleri.
- [x] `6a6455ae` — Oluşturma Modu: LDAP → Manuel sırası.
- [x] `6a634a04` / #1894 reopen — Grid `—` tekrar görünür (mono/slate, transparan değil).

## STATUS: Round 446 complete — backend+frontend build/lint green; shipping.

## Round 447 (Doing — 2026-07-25, sticky grid header overlap)
- [x] `6a6458c7` — Vatandaş Talepleri grid scroll: sticky thead opak + z-index; satırlar başlığın üstüne binmez.

## STATUS: Round 447 complete — frontend build/lint green; shipping.

## Round 448 (Doing — 2026-07-25, kullanıcı düzenle Birim dropdown genişliği)
- [x] `6a645f36` — Düzenle satırında Birim/Ek birimler dropdown sütunu daraltıldı (~7.5rem / menü 9rem).

## STATUS: Round 448 complete — frontend build/lint green; shipping.

## Round 449 (Doing — 2026-07-25, 11 kart)
- [x] `6a3cd77f` — Dış birim Gittiği Yer çerçeve büyüt + atanan alt satır.
- [x] `6a646b3a` — Dış birim Talep Yeri / Oluşturan çerçeve (Gittiği Yer ile aynı).
- [x] `6a634fee` — Talep Etiketi edit → grid Etiketler senkron.
- [x] `6a62feef` — Boş adres etiketleri ortalı, kısa alt çizgi.
- [x] `6a634c56` — Yazdır Başlık/Durum taşması + about:blank (blob).
- [x] `6a645f36` — Kullanıcı düzenle Birim/Rol menü text küçült.
- [x] `6a6466fe` — Yönetici Ata: Müdür seçiniz... + buton küçült.
- [x] `6a6350cd` — Ek birimler dropdown menü text küçült.
- [x] `6a63491f` — Sayfa Yetkileri not + Varsayılanlara Dön Kaydet solunda aynı satır.
- [x] `6a646103` — Oluşturma Modu varsayılan LDAP.
- [x] `6a646185` — Dahili yalnız rakam; Ünvan rakamsız.

## STATUS: Round 449 complete — frontend build/lint green; shipping.

## Round 450 (Doing — 2026-07-25, dizin yazdır blob geri alma)
- [x] `6a634c56` — Yazdır Başlık kolonu görünür/wrap/geniş; blob URL yok.
- [x] `6a647200` — Yazdır penceresi eski document.write haline döndü.
- [x] `6a6471aa` — Adres çubuğunda blob: kaldırıldı (origin replaceState).

## STATUS: Round 450 complete — frontend build/lint green; shipping.

## Round 451 (Doing — 2026-07-25, Sayfa Yetkileri Kaydet FAB hizası)
- [x] `6a63491f` — Kaydet sağ kenarı WhatsApp bildirim FAB soluna hizalı (`settings-roles-actions`).

## STATUS: Round 451 complete — frontend build/lint green; shipping.

## Round 452 (Doing — 2026-07-25, LDAP pulse + dept dropdown text)
- [x] `6a6350cd` — Ek görev birimler dropdown satır fontu ~0.78rem.
- [x] `6a6473f7` — Seçili LDAP oluşturma modu yanıp sönen yeşil.

## STATUS: Round 452 complete — frontend build/lint green; shipping.

## Round 453 (Doing — 2026-07-25, Kaydet FAB + Birimler Yönetici Ata)
- [x] `6a63491f` — Kaydet daha sola; tam FAB yığını clearance.
- [x] `6a6466fe` — Sorumlu/Müdür panel = trigger genişliği; Yeni Birim Ekle yarım satır aksiyonlarını temizler.

## STATUS: Round 453 complete — frontend build/lint green; shipping.

## Round 454 (Doing — 2026-07-25, nested Detaylar popup boyutu)
- [x] `6a647757` — Vatandaş Bilgi Listesi nested Detaylar popup biraz küçültüldü.

## STATUS: Round 454 complete — frontend build/lint green; shipping.

## Round 455 (Doing — 2026-07-25, Kaydet genişlik + dış birim çerçeve geri alma)
- [x] `6a63491f` — Sayfa Yetkileri Kaydet `min-w-[13rem]`.
- [x] `6a64782c` — Detay popup Talep Yeri / Talep Yapılan Birim yeşil çerçeve kaldırıldı.

## STATUS: Round 455 complete — frontend build/lint green; shipping.

## Round 456 (Doing — 2026-07-25, Kullanıcılar Birim/Rol panel = trigger)
- [x] `6a645f36` — Düzenle Birim/Rol panel genişliği = trigger; satır fontu ~0.6rem.

## STATUS: Round 456 complete — frontend build/lint green; shipping.

## Round 457 (Doing — 2026-07-25, Kullanıcılar yarım aksiyon temizliği)
- [x] `6a6479b1` — Yeni Kullanıcı / Düzenle / Sil birbirinin yarım durumunu temizler.

## STATUS: Round 457 complete — frontend build/lint green; shipping.

## Round 458 (Doing — 2026-07-25, banner İptal genişlik)
- [x] `6a6466fe` — Birimler/Kullanıcılar banner İptal `min-w-[12.5rem]`.

## STATUS: Round 458 complete — frontend build/lint green; shipping.

## Round 459 (Doing — 2026-07-25, Kaydet/İptal/edit dropdown genişlikleri)
- [x] `6a63491f` — Kaydet biraz sağa (FAB clearance -3rem).
- [x] `6a6466fe` — Banner İptal = Yeni … Ekle genişliği (ölçüm grid).
- [x] `6a647c2c` — Birim paneli Ek roller sağına (~16.5rem).
- [x] `6a645f36` — Rol paneli LDAP sonuna (~14rem).

## STATUS: Round 459 complete — frontend build/lint green; shipping.

## Round 999 (Doing — 2026-08-18, Birime Gelen geciken onay + pie drilldown thead)
- [x] `6a83f4f55c350b5188174930` — Pie drilldown popup grid thead yeşil şerit (`background-attachment: fixed`).
- [x] `6a83f16419946de9858af10a` — Birime Gelen Geciken grid: Onay Bekleyen + `(Geciken)` alt satır.
- [x] `6a83f2bdcc5ae01a8eec4bb5` — Birime Gelen detay popup: `Onay Bekleyen Geciken`.

## STATUS: Round 999 complete — frontend build/lint green; shipping.

## Round 1000 (Doing — 2026-08-18, WA konum + grid Durum + VT popup layout)
- [x] `6a83fece5fdd692402e98f6d` — VT popup Konum Koordinatı No yanında; Mahalle/Cadde daraltıldı.
- [x] `6a84032839add3cd76ceca73` — Gridview Durum sütunu hafif geniş (9.5rem).
- [x] `6a81b23c63806e7d7b7678eb` — WA VT popup Açıklama editör K/A + liste ikonları hafif büyük.
- [x] `6a83fd49c542d726df5f95f8` — WA konuşma: koordinat yoksa konum ikonu + Haritada Göster yok.

## STATUS: Round 1000 complete — frontend build/lint green; shipping.

## Round 1001 (Doing — 2026-08-18, pie thead + WA popup adres + operatör direkt mesaj)
- [x] `6a83f4f55c350b5188174930` — Pie drilldown thead yeşil (fixed attachment kaldırıldı, #2833 retry).
- [x] `6a8407eddb7a8219676e1d27` — WA VT popup Mahalle/Cadde/No/koordinat genişlikleri (#2837).
- [x] `6a84089020312212e77e25fc` — WA operatör `sendImmediately` direkt metin+ek (#2838).

## STATUS: Round 1001 complete — build/lint green; `1949f04b` pushed + deploy.

## Round 1256 (Doing — 2026-09-18, geciken SMS + WA bold + mesaj onayı)
- [x] `6aaccddedc79a602efe40507` — WA İleten Operatör bold = Düzenlendi (`conversation-entry-meta-badge`).
- [x] `6aa4faf69c152274c935c3e7` — Geciken talep yönetici SMS ayar + `OverdueJobSmsPollingHostedService`.
- [x] `6aacd6d7627e848396ed776d` — Mesaj Onayı Notu Düzenle: düzenleyiniz.
- [ ] `6aac36b8b01808988e434e17` — Tim mobil harita renkleri (atlandı).

## STATUS: Round 1256 complete — `bcaca199` develop + testtim deploy.

## Round 1257 (Doing — 2026-09-18, geciken SMS 2 textarea)
- [x] `6a9bff9a803a0a035cbc163b` — Geciken SMS: 2 textarea + ortada talep token satırı.
- [ ] `6aac36b8b01808988e434e17` — Tim mobil harita renkleri (atlandı).
- [ ] `6a97ae9ee352e681fa7ab39d` — Mobil Uygulama Yetki (Tim mobil sayfa listesi yok — atlandı).

## STATUS: Round 1257 complete — `7e39d62b` develop + testtim deploy.

## Round 1258 (Doing — 2026-09-18, geciken personel SMS)
- [x] `6aa6f5c76ad3949b7432ab8e` — Birim personeline geciken SMS (`overdueStaffSms` + `OverdueStaff` poller).
- [ ] `6aac36b8b01808988e434e17` — Tim mobil harita renkleri (atlandı).
- [ ] `6a97ae9ee352e681fa7ab39d` — Mobil Uygulama Yetki (Tim mobil sayfa listesi yok — atlandı).

## STATUS: Round 1258 complete — `3a77bd3a` develop + testtim deploy.

## Round 1259 (Doing — 2026-09-18, WA liste renkleri)
- [x] `6aad09c905fd15c55d558480` — Liste chip seçili: Yanıt bekleyen turuncu, Mesaj Onayı Bekleyen kırmızı.
- [x] `6aad01187c8d533860b46f68` — Onay bekleyen satır: kırmızı metin + kırmızı avatar nokta.
- [ ] `6aac36b8b01808988e434e17` — Tim mobil harita (atlandı).
- [ ] `6a97ae9ee352e681fa7ab39d` — Mobil Uygulama Yetki (atlandı).

## STATUS: Round 1259 complete — `f9723cd7` develop + testtim deploy.

## CCC e-Devlet sözleşme doğrulaması (2026-11-06)

- [x] Talep/Öneri ve Bilgilendirilme İsteği için WSDL XSD doğrulaması ve gerçek middleware/operasyon yaşam döngüsü testleri (34 yeni test).
- [x] Telefon eleman adları, ayar listesi, zorunlu hata alanları ve notsuz detay yanıtı düzeltildi; boş/geçersiz dosya sessizce atılmıyor.
- [x] Toplam 412 backend testi (87 SOAP) ve backend build başarılı; ayrıntılar `docs/edevlet-soap-dogrulama.md`.
- [x] testtim SOAP'a tanımsız belediye ile veri yazmayan erişim kontrolü: namespace düzeltmesi gözlendi, yeni zorunlu hata alanları henüz yok.
- [x] VPN sonrası `0b8f29fe` test sunucusuna bundle ile alındı; yalnız API deploy edildi, healthy. Tire e-Devlet ayarları kullanıcı isteğiyle kaydedildi; şifre repoya/loga yazılmadı.
- [x] Gerçek HTTPS endpoint + PostgreSQL üzerinde 23 SOAP çağrısı ve XSD doğrulaması başarılı. Yazma testleri ayrı geçici tenant'ta yapılıp tüm kayıt/dosyalar temizlendi; SMS/bildirim yok.
- [ ] Operatör ekranı/Job iş akışı kabulü, Tire için opsiyonel özelliklerin kararı ve TÜRKSAT kabulü. GitHub push veya production deploy yapılmadı.
