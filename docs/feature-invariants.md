# Özellik Invariant'ları — Kart yapmadan ÖNCE oku, SONRA güncelle

> Bu dosya "ne bozulmamalı" kurallarının **yaşayan** listesidir. Trello kartlarını
> yaparken tekrar tekrar bozduğumuz şeyler burada. Amaç: yeni istek eskiyi bozmasın.

## Nasıl kullanılır (zorunlu akış)

1. **Karttan ÖNCE:** dokunacağın alanın bölümünü oku (ör. Görevler kartıysa §1).
2. **Karttan SONRA:** yeni öğrendiğin bir "bozulabilir kural"ı tek satır olarak ekle.
   Bu dosya **kısa** kalmalı — implementation anlatımı değil, sadece "bunu bozma" kuralı.
3. **Çelişki görürsen kodu kaynak al.** Bu dosya bayatlamış olabilir; önce kodu doğrula,
   sonra buradaki satırı düzelt. (Kodla doğrulanmış son tarih: 2026-06-27.)

İlgili: regresyon hikâyeleri → [`../tasks/lessons.md`](../tasks/lessons.md);
kart bazlı log → [`../tasks/todo.md`](../tasks/todo.md); doc indeksi → [`README.md`](README.md).

---

## 0. Global (tüm proje)

- **Branch/ortam:** Günlük geliştirme `develop` → testtim (`./deploy-test.sh`, `.37`); onay sonrası
  `main`/`master` → prod yenitim (`./deploy.sh`, `.36`). `main` push = PRODUCTION (gerçek Tire
  verisi). Bkz. [`environments.md`](environments.md).
- **Harita / Konum UI (#2572 / #6a6cf0d1 / #2610):** Uygulama içi Google Maps
  `Vatandaş Talep Haritası` (`/citizen-request-map`, vatandaş lisansı) ve
  `Birim Talep Haritası` (`/department-request-map`, yalnız Kurum İçi İş Takip lisansı, #2610)
  sayfalarında. Anasayfa'da harita yok.
  Vatandaş Talepleri grid’inde Konum satırı yok. Talep detayında lat/lng metni olabilir;
  WhatsApp balonunda dış `maps.google.com` linki kalabilir.
- **Demo seed YOK** → doğrulama = `dotnet build` + FE `npm run build` + `npm run lint`.
- **Demo markası** yalnız `CCC_DEMO_MUNICIPALITY_NAME` doluysa görünen adı değiştirir (migration / HasData yok). `MunicipalityName` lisans slug'ı için Tire kalır. Boşsa yenitim ve testtim Tire kalır. Harita ve geocode Tire'de kalır.
  Veriye bağlı akışlar runtime'da E2E edilemiyor; kod + build + (varsa) ekran görseli.
- **Türkçe casing tuzağı (tekrar eden bug):** arama/filtrede default `toLowerCase()` Türkçe
  "İ"yi bozar → **her zaman `toLocaleLowerCase('tr')`** (hem sorgu hem haystack). Bkz.
  `hooks/useColumnFilters.ts`.
- **Tüm hata/validasyon mesajları Türkçe.**
- **Tarayıcıdan yerel ağa istek atma (#6a6e1900 / #2192):** herkese açık bir host'ta açılan sayfa
  private-range bir adrese istek atarsa Chrome "Yerel ağınızdaki diğer cihazlara erişin" izni
  sorar. `api/config.ts` bunu **şemadan bağımsız** engeller (http'de de) ve aynı origin'e düşer;
  bu geri düşüş sayfanın origin'inin `/api`, `/connect`, `/hubs` proxy'lemesine dayanır (nginx
  yapıyor). Frontend production imajı `nginx:1.30.7-alpine` (stable yama) veya sonraki güvenlik
  sürümünde kalır; `1.27` tabanına dönülmez. Konteyner `listen 80` HTTP/1.1 kalır, HTTP/2 açılmaz.
  Frontend'de LAN'a giden tek yol `VITE_API_ORIGIN`'dir — yeni mutlak URL ekleme.
  HTML yanıtlarında `Permissions-Policy: local-network-access=()` olmalı; `location /` ve
  `location = /index.html` kendi `add_header` kümesiyle server kalıtımını kestiği için politikayı
  **orada da** tekrarla (yoksa kutusu çıkar). Uygulama başka LAN cihazına bağlanmaz — yalnız
  aynı HTTPS origin.
- **Modallar `zoom` stacking-context içinde** (~0.81 scale). Tam ekran / her şeyin üstünde
  durması gerekenler `createPortal(..., document.body)`. Portal sonrası modal scale 1.0'a
  döner → **`max-h-[min(85dvh,52rem)]`** kullan, sabit `h-[..dvh]` DEĞİL (bkz. lessons.md).
  Özellikle Görevlerim iptal/tamamla/durum popup'ları da Taleplerim gibi body'ye portal
  edilmeli; aksi halde `.app-content-shell .form-card` kompakt stilleri popup'ı küçültür.
- **Detay popup ESC (#2816):** `MyRequestDetailModal`, Görevlerim/Birime Gelen detay portal'ları ve
  `ModalBackdrop onEscapeClose` — ESC = kırmızı X ile aynı kapatma; üstte yüksek öncelik overlay
  (`data-escape-overlay="high"`) açıkken alt detay ESC almaz.
- **Popup içi grid ölçüsünü sayfa grid'iyle eşitlerken aynı rem değerini KOPYALAMA (#6a6cffd1):**
  portal edilen popup shell zoom'unu (0.76–0.90) almaz, aynı rem orada daha büyük görünür.
  `AppShell` zoom'u `--app-content-zoom` olarak `documentElement`'e yazar; popup kuralları
  `calc(... * var(--app-content-zoom, 1))` ile çarpmalı. Ayrıca **`min-height` table-cell'de
  yok sayılır** — başlık yüksekliğini sabitlemek için `height` kullan (`--table-header-row-height`).
- **Grid paging (#4367):** İç ağ ve public IP’de grid `pageSize` ile sunucu tarafında filtrelenir, sıralanır ve sayfalanır; `pageSize` yoksa rozet/arama/FAB için tam dizi döner. `loadGrid` kimliği sabit kalmalı; aksi halde grid sonsuz yeniden yüklenir. Görevlerim/Birimdeki Görevler geciken rozeti `serverChipCounts.overdue` kullanır. WhatsApp `?phone=` ve Vatandaş Talepleri `?jobId=` sayfadaki satıra bağlı kalmadan kaydı açar. İade iptalinden sonra `returnedGridQuery` yenilenir.
- **Grid thead + paging sabit yükseklik (#2824):** sayfa boyutu değişince başlık şeridi büyümemeli —
  `thead th` `height`/`max-height: var(--table-header-row-height)`; paging bar `max-height:
  `var(--table-chrome-row-min-height)`; genel `.data-table thead th`'de `background-attachment:
  fixed` kullanılmaz (#2824); Birime Gelen / Taleplerim / Birimdeki Görevler / Personelimin
  Görevler / Vatandaş ve SMS mesaj onayı / Vatandaş Bilgi Listesi (ana grid + talep popup) /
  Vatandaş Talepleri / Yönetim gridleri
  (Birimler, Kullanıcılar, Log, Sayfa Yetkileri / `.role-matrix-table`) tablolarında sütunlar arası tek gradient için `fixed` kullanılır (#r447). Pie drilldown popup grid (`dashboard-drilldown-table`) aynı kalıp —
  genel `.data-table thead th`'de `fixed` yok (#2824). ≤1023px (iPhone Safari/Chrome) `fixed` kapatılır —
  WebKit tablo hücresinde siyah bant basar; gradient `thead`'e alınır, `th` saydam olur. Hücre başına
  gradient verilmez — sütunlar ayrı bloklar gibi görünüyordu (koyu SIRA, yeniden başlayan TALEP NO).
- **Popup gridview başlık şeridi standart gridview gibi üstten kavislidir** (0.9rem): scroll kabı
  olan tablolarda kavis `thead th:first-child/:last-child`'a verilir (araya `overflow:hidden` bir
  sarmalayıcı koymak sticky thead'i bozar); ayrı wrap'i olanlarda (`.dashboard-drilldown-table-wrap`)
  wrap'e verilir.
- **Footer yüksekliği değişirse `--fab-footer-clearance` de güncellenmeli**, yoksa WhatsApp/scroll
  FAB'ları footer'ın üstüne biner.
- **Tailwind utility'sini CSS'ten ezerken `!important` ŞART (#6a664c6f):** globals.css `@layer
  components` içinde; Tailwind v4'te utilities katmanı bunu yener, importance'sız kural sessizce
  hiç uygulanmaz. `w-*`, `shrink-0`, `gap-*` gibi bir utility'yi override eden her kuralda kullan
  ve tarayıcıda computed value ile doğrula — "yazdım ama olmadı" kartlarının tipik nedeni budur.
- **Dropdown / DateTimePicker** overflow bar tarafından kırpılır → body'ye portal.
  Kullanıcılar/Birimler grid'de `forceDown` yok: scroll üstteyse aşağı, altta yukarı (#3332).
  `SingleSelectDropdown` hover tooltip yok (#2754).
- **DateTimePicker paneli konumu `useLayoutEffect` içinde DOM'a doğrudan yazılır (#6a9c2d57):**
  panel `position: fixed` + `visibility: hidden` ile basılır, ölçüm sonrası `left/right/top/bottom`
  ve `visibility` `dropdownRef.current.style` üzerinden set edilir. `setState` ile stil vermek
  paneli bir frame akış içinde bırakıp sayfada dikey scrollbar çaktırıyordu; bu yol React
  hook lint'i de tetiklemez. Portal panelinde konum için state kullanma.
- **Tüm ortak dropdown'lar 7+ seçenekte otomatik arama gösterir:** çağıran ayrıca `searchable`
  vermese de `SingleSelectDropdown` ilk satıra Türkçe casing uyumlu arama alanı ekler.
- **Yeni dropdown'larda native `<select>` açma:** mahalle seçimindeki ortak `SingleSelectDropdown`
  standardını (portal paneli, ortak satır/hover, gerektiğinde arama) kullan; yeni özel/native menü üretme.
  Üst düzey yönetici Taleplerim `Tüm Birimler` filtresi de bu menüdür (`forceDown`, chip yüksekliği, #6ad4740f).
  7'den az birim olsa da bu menünün ilk satırı arama alanıdır (`searchable`, #6ad4740f).
  Açık menü satırı varsayılandan bir kademe daha kısadır: Mahalle/Cadde/No (`create-request-address-menu`)
  ve Talebin Gideceği Birim (`create-request-target-department-menu`, arama ilk satır, #6ad475ae/#6ad497a3).
  Üst düzey yönetici Talep Oluştur Öncelik menüsü bir kademe daha kısadır (`reporter-create-priority-menu`, #6ad4852c).
  Aynı formdaki Proje Mi açık listesi biraz daha kısadır (`reporter-create-project-menu`, #6ad4852c).
  Birim İçi Talep Oluştur Proje Mi listesi de aynı kısalıktadır (`create-request-project-menu`, #6ad4852c).
  Vatandaş çağrı adresi menüsü (`citizen-call-address-menu`) daha da kısa kalır.
- **`MultiSelectDropdown` menüsü de body portal + fixed** (`SingleSelectDropdown` ile aynı); tablo
  hücresinde absolute panel komşu sütunlara binmez (card #1706).
- **Yerel (Manual) kullanıcı düzenleme:** Kullanıcı Adı / Ad Soyad / Ünvan / e-posta satır içi
  düzenlenebilir; LDAP'da bu dört alan salt okunur. Kullanıcı adı tenant içinde benzersiz kalır.
  Aynı e-posta birden çok personele verilebilir (#3935; mail bildirimi ortak kutu). Login
  `Username OR Email` — e-posta çakışırsa ilk eşleşme.
  Manual kullanıcının ana birimi `SingleSelectDropdown` kullanır; LDAP kullanıcısının ana birimi
  dizinden geldiği için salt metindir ve backend değişikliği reddeder. LDAP kullanıcısına yalnız
  `MultiSelectDropdown` üzerinden ek birim verilebilir. Birincil rol düzenlenebilir
  (`SingleSelectDropdown`) kalır (cards #1705/#2270/#2274).
- **Müdür ek rol kısıtı:** Birincil rolü `Manager` (UI'da Müdür/Sorumlu) olan kullanıcıya
  `Staff` veya `CitizenRequestManager` ek rolü verilemez; frontend seçenekleri gizler ve backend
  `UserRoleAccess.ApplyAdditionalRoleCodes` kuralı zorunlu uygular (card #2273).
- **Müdür + Üst Düzey Yönetici:** Birincil rolü `Manager` olup ek rolü `Reporter` olan kullanıcı
  Üst Düzey sol menü başlıklarını (Anasayfa - Vatandaş, harita, bilgi listesi, Anasayfa - Birimler,
  Vatandaş Talepleri, Whatsapp Mesaj Logları) ve o sayfaların Reporter verisini görür.
  Müdür anasayfası `/dashboard/mudurluk` altında kalır. `Staff` / `CitizenRequestManager` ek rol yasağı
  ve SystemAdmin sayfaları (ayar, kullanıcı, birim, denetim) değişmez.
- **Mobil genişliklerde (<1024 CSS px) desktop zoom uygulanmaz:** içerik/sidebar `zoom=1`
  kalmalı; aksi halde telefonlarda native dikey scroll ve form ölçekleri kırılır.
- **Desktop zoom (#3471):** 1280–1920 arası sidebar/content **sürekli** interpolasyon; pencere
  küçülünce sol menü başlıkları ve içerikteki Birime Gelen / Mesaj Onayı İşlemler butonları
  anlık küçülür. 1920 ekranda %70 kilit yok (başlıklar sabit kalmasın).
  Mobil sol menü sola kaydırılınca parmağı takip ederek kapanır; aniden kaybolmaz (#2739).
  Menü butonuyla açılış da soldan sağa kayar; ekranda birden belirmez (#6ab421db).
  Sol kenardan sağa kaydırarak menü açma yok (#3025 geri alındı).
- **Mobil sayfalarda kabuk/login dikey scroll'u kesmemeli:** `overflow-hidden` yalnız desktop
  breakpoint'lerinde kullanılmalı; iki kolonlu/split panel yerleşimleri telefonda alt alta akmalı.
- **Mobil login/sidebar marka alanı:** login logo kartı kullanılan koyu yeşil yüzeydir ve Atatürk
  silüeti kart border'ının içinde sol üstte kalır. Mobil drawer belediye logo çerçevesi logoya göre
  gereksiz büyük tutulmaz; logo çerçevenin içinde belirgin beyaz nefes payıyla daha küçük kalır.
  Desktop sidebar `MunicipalitySeal` çerçevesi `h-[5.25rem] w-[85%] max-w-[11.5rem]` sabit kalır;
  logo görseli `imageClassName ~86%` ile çerçeve içinde büyütülür (çerçeve boyutu değişmez);
  yüklenen görselin intrinsic boyutu login/sidebar çerçevesini büyütemez (card #2252).
- **Banner başlığının (2. satır) ağırlığı kontrollü kalır:** `.sticky-page-header .page-title`
  `font-weight: 500` kullanır; Anasayfa / Vatandaş Bilgi Listesi gradient banner
  `.section-card > .grid.border-b .page-title` da `font-weight: 500` (#2511 / #2894 / #6a92e37b);
  Vatandaş Talep Haritası
  banner başlığı aynı `page-title` sınıfını kullanır (#2579).   En büyük banner metni
  `page-title` clamp tavanı ~1.28rem (masaüstü) / ~0.8rem (mobil) (#2637 / #6a9284d8).
  Talep Oluştur tür seçim kartları (`Birim İçi/Birim Dışı/Vatandaş Talepleri`)
  `font-semibold` seviyesinde kalır, `font-bold`/`font-extrabold`'a geri alınmaz.
  Banner `page-kicker` `font-weight: 500`, banner `page-title` `500` (#6a92e37b).
  Sol menü sayfa bannerları (sticky-header + dizin eyebrow `font-medium`). **Canlı Özet** kicker
  `font-semibold` kalır.
- **Vatandaş Talep Haritası alt yazı (#2892):** "açık adres bilgileriyle haritada gösterilir" —
  mahalle/cadde/no sıralaması yok.
- **Rutin Görev Oluştur banner (#2893):** alt yazı `Yönetici onay gerektirmeyen rutin görev oluşturun.`
  Form alanı etiketi `Görev Başlığı` (`routineTask.formTitle`, #4003).
  ve `page-subtitle` (diğer banner alt yazılarıyla aynı punto; `text-base` yok).
- **Mobil filtre/çip satırları tek satıra zorlanmaz:** telefonlarda çipler ve banner filtreleri
  iki eşit kolonlu grid'e akar, bir satıra en az iki buton sığar; banner filtrelerinde arama
  kutusu tam satırdır, başlangıç/bitiş tarihleri aramanın altında iki eşit kolon olarak yan yana durur
  ve filtre grubu banner içinde sola hizalı kalır; aralarında tire/çizgi gösterilmez. Desktop banner
  tarih aralığında başlangıç ve bitiş tarihi arasında `-` ayırıcısı tam ortada görünür. Mobil gridview tablo yazıları/padding'i desktop ölçeğinden
  daha kompakt kalır. Detay modal formları tek kolon akar.
- **Banner arama input metni:** banner ve bildirim modalındaki search textbox boyutu büyümez; iç metin
  0.8rem+ ve yarı-kalın (`font-weight:600`) kalır, font family gridview Başlık metniyle aynı
  `var(--font-sans)` olur; `letter-spacing:0` ve kontrollü line-height korunur, placeholder/ikon
  yeşil banner üstünde okunur kalır.
- **Mobil detay popup başlıkları aksiyonlarla çakışmaz:** talep/görev detay header'ında başlık alanı
  esnek kalır; sağ üstte iki veya daha fazla aksiyon varsa butonlar 10px kompakt ölçüde ve bir
  satırda en fazla iki buton olacak grid düzeninde akar; tek aksiyon mevcut hizasını korur
  (card #1609 reopen: Tailwind `flex` utility'sini yenmek için grid display `!important`, çoklu
  aksiyonda header tek kolon ve aksiyon alanı tam genişliktir). Bu davranış tarayıcı `:has()`
  desteğine bağlı değildir; header ve aksiyon alanındaki açık mobil-grid sınıflarıyla uygulanır.
  Kapatma X'i grid akışına katılmaz; mobil header'ın mutlak konumlu sağ üst köşesinde kalır.
  Başlık satırı X yüksekliği kadar minimum alan ayırır; X ile alt aksiyon satırı birbirine değmez.
  Dashboard pie chart
  drilldown popup'ında pagination bar yatay scroll içinde gridview genişliğiyle aynı genişliktedir.
- **Mobil detay popup yazdır aksiyonu:** telefon breakpoint'inde talep/görev detay header'ındaki
  tüm `Yazdır` butonları gizlidir; desktop/tablet print aksiyonları korunur.
- **Yazdır popup'ı ağ erişimi açmaz:** `printHtmlDocument` yazdırma penceresine CSP enjekte eder
  (`default-src 'none'`); ayrıca tüm yazdırma pencerelerine `@page` üst marjı ekler — ilk sayfa
  hariç devam sayfalarında üst boşluk (#3434).
  (`default-src 'none'`) ve `opener` bağlantısını keser; print HTML'i app/API/local network
  kaynaklarına istek atamaz.
- **Global font `@fontsource/<font>` importları kullanılan TÜM font-weight'leri kapsamalı:**
  `main.tsx`'te yalnız birkaç ağırlık yüklenirse `font-normal`/`font-extrabold` gibi eksik
  ağırlıklardaki metinler tarayıcı fallback fontuna düşer (görünüşte "font değişmemiş" gibi görünür).
  Font tarihçesi: PJS → Inter (Round 177) → geri **Plus Jakarta Sans 500/600/700** (Round 182,
  "ilk haline getir"). `tokens.css` `--font-sans`/`--font-display` ve `main.tsx` import'ları birlikte
  güncellenmeli, kullanılmayan fontun `@fontsource` paketi kaldırılmalı (dead weight bırakma).
- **Koyu zeminde (Wallboard gibi) ortak açık-tema bileşeni (`ReporterDepartmentName` vb.) kullanılıyorsa
  bileşenin varsayılan `text-slate-*` utility'si, sarmalayan sayfanın kendi rengini `!important` olmadan
  ezemez** (Tailwind utility > custom class); wallboard-request-location bu yüzden `!important` gerektirdi.
- **İki kardeş `inline-flex` div üst üste değil yan yana dizilir:** dikey stack beklenen (örn. birim adı +
  oluşturan adı) iki blok, ikisi de `inline-flex` ise satır içi gibi davranıp yan yana yapışır — `flex`
  (block-level) kullan (card #1313 reopen, `ReporterDepartmentName` + `.wallboard-creator-line`).
- **Onaylanan / Tamamlanan UI (#3016/#3017):** kullanıcıya görünen `Onaylanmış` / `Tamamlanmış`
  etiketleri (banner çipleri, durum pill, breadcrumb) `Onaylanan` / `Tamamlanan`; `Tamamlandı` ayrı kalır.
  `t('key', 'fallback')` ikinci argümanı yalnız anahtar locale'de yokken görünür; anahtar
  `locales/tr/common.json`'da varsa oradaki metin kazanır (card #1308 reopen, `searchPlaceholderExtended`).
- **Aynı `t()` anahtarı birden çok bağlamda (talep/görev gibi) farklı metin göstermeli olduğunda
  yeni bir locale anahtarı aç, mevcut anahtarın fallback'ini değiştirme** — anahtar zaten locale'de
  varsa tüm çağrı yerleri aynı metni gösterir (`attachments.sectionTitle` → context'e göre
  `attachments.requestSectionTitle`/`attachments.taskSectionTitle`'a ayrıştırıldı, card #1537).
- **Bildirim başlıkları generic `İşlem gerçekleşti` göstermez:** audit action mapping eksikse
  `GetNotificationsQuery.ActionTitle` entity/action tipine göre en az `Talep güncellendi` /
  `Görev güncellendi` gibi anlamlı bir başlığa düşer.
- **Departman adı form/grid etiketi public UI'da `Birim Adı`dır:** `departments.name` ve placeholder
  `Birim adı` dilini kullanır; eski `Departman Adı` metni geri gelmez.
- **Grid header hücrelerine `pl-3` gibi küçük padding utility'si EKLEME:** `.data-table thead th`
  varsayılanı `--table-chrome-row-px: 1rem`'dir; 1rem altı bir utility (utilities katmanı kazandığından)
  padding'i düşürür. "Boşluk ekle" isteğinde 1rem'den büyük değer kullan (`pl-6` vb.) (card #1329 reopen).

- **Mobil PWA yükleme kartı:** ≤1023px iken `beforeinstallprompt` `preventDefault` ile
  kesilir (`index.html`, sayfa açılır açılmaz). Service worker ve manifest kalır. Masaüstünde
  engellenmez. Dinleyici geç kalırsa Chrome kartı yine basar.

- **F5 BIG-IP ASM (WAF) JSON emoji koruması:** `api/http.ts` (`fetchWithCredentials`) JSON istek gövdelerinde 4-byte UTF-8 / surrogate pair (`[\uD800-\uDBFF][\uDC00-\uDFFF]`) emojilerini silmeden `[[U+1F64F]]` ASCII token'ına kodlar (F5 WAF ham 4-byte dizileri `Malformed JSON data: Illegal encoding sequence` olarak bloklar); `ExceptionMiddleware` isteği alınca bu token'ları tekrar gerçek UTF-8 emojiye çevirir. Ayrıca `ensureOk` / `getErrorMessageFromText` HTML blok yanıtlarında (`text/html` / `<html>`) ham `Unexpected token '<'` yerine Türkçe `fallbackMessage` döndürür.

## 1. Görevler (Görevlerim / Tasks) — `pages/TasksPage.tsx`

- **Tamamlama notu PLAIN TEXT** saklanır (`CompleteTaskCommand`: `Notes = ResultNote`,
  düz `<textarea>`). RichText/HTML değil — `<p>` etiketi beklenmez.
- **Görev popup metin limitleri (#3400/#3401):** Durum Değişikliği nedeni, Tamamlama Notu ve
  İptal Nedeni en fazla **300** karakter (FE `maxLength` + BE FluentValidation).
- **Completed/Cancelled görev yeniden tamamlanamaz** (`CompleteTaskCommand` guard). Durumu
  geri almak için `ChangeTaskStatusCommand` var (card #1005): Completed/Cancelled görevi
  Yapılmakta(InProgress)/Tamamlanmış/İptal'e çeker; yetki = atanan, SystemAdmin, birim
  müdürü/vekil/sorumlusu veya hedef birimde Vatandaş Talep Yöneticisi.
  Görevlerim'de Tamamlanmış + İptal görünümlerinde "Durum Değiştir" butonu (teal) tetikler.
  Görevlerim "Tüm Görevler" detay popup'ında terminal görevde sağ üstte "Durum Değiştir"
  görünür; "Yazışmaya Git" varsa solunda kalır.
  Görevlerim / Birimdeki Görevler / Personelimin Görevleri detay popup'ında **Düzenle** yok (#3587).
  **Birimdeki Görevler** Tamamlanan/İptal chip detay popup'ında terminal görevde
  **Yazdır**'ın solunda "Durum Değiştir" görünür (atanmış olmasa bile birim liderliği/VTY).
  Birim liderliği/VTY bu yolla durum değiştirince talep `Vatandaşa Gönderilecek Mesaj Onayı`
  to-send listesinde görünmez (`CitizenMessageJobSuppressedViaTaskStatusChange` audit;
  talep yeniden terminal olunca tekrar listelenir).
- **Detay popup üzerinde Tamamla/İptal onay modal'ı (card #1656):** onay tamamlanınca üst
  modal kapanır; arka plandaki görev detay popup açık kalır ve durum/butonlar/Süreç/notlar
  sunucudaki son hale yenilenir (yalnızca liste `reload` yetmez).
- **Personelimin Görevleri detay popup header'ı izleme odaklıdır:** sağ üstte "Görevi Yönlendir"
  ve "Görevi İptal Et" gösterilmez.
- **Görevlerim/Birimdeki Görevler grid `İşlemler` sütununda yalnız "Detaylar" kalır;**
  aksiyonlar detay popup header'ındadır ve eşdeğer buton varsa çoğaltılmaz. Birimdeki Görevler'de
  "Görevi Yönlendir" sadece Bekleyen/Geciken detayında görünür (yönlendirilemeyende pasif),
  Tüm Görevler detayında "Görevi İptal Et" gösterilmez. Görevlerim gridlerinde actions kolonu
  tek butona göre dar ve "Detaylar" ortalıdır.
- **Birimdeki Görevler ve Personelimin Görevleri gridleri yatay alt scroll'a düşmemelidir;**
  fixed colgroup kullanır, actions kolonu tek `Detaylar` butonuna göre dar/ortalıdır.
- **Görevlerim/Birimdeki Görevler banner araması, gridde görünen "Bağlı Olduğu Talep No" değerini
  (`formatTaskJobDisplayNumber`, ör. `T-2026-328`) de tarar.**
- **Yönlendirilmiş dış birim talebinden oluşturulan görevlerde**, görev gridindeki `Bağlı Olduğu Talep No`
  değerinin alt satırında koyu turkuaz `(Yönlendirilen Talep)` etiketi görünür ve bu hücre ortalı kalır. Rozet tıklanınca son yönlendiren birim, kişi ve saat popup'ta açılır. Vatandaş talebi detayında `Talep Yapılan Birim` satırının hemen altında `Birimler Arası Talebi Yönlendiren` vardır: üstte birim, altta kişi, onun altında tarih ve saat. Görev
  detayındaki `İlgili Talep Detayları > Talep No` satırında `Birim Dışı` etiketinden sonra aynı
  rozet görünür. Aynı kartta hedef departman `Notes` değeri `Talebin Yönlenme Sebebi` olarak koyu
  turkuaz `Talebi Yönlendiren Birim • sebep` formatında gösterilir.
- **"Görev Detayları" özet kartı, TasksPage (Görevlerim) ile JobsPage (Birime Gelen) arasında
  BİREBİR AYNI tutulur** (card 649/705). Birine alan eklersen diğerine de ekle.
  Taleplerim / Birime Gelen / Birimden Giden talep detay popup'larında bölüm başlığı
  `İlgili Görev Detayları`dır (card #1663); Görevlerim popup'ında kendi görev başlığı
  `Görev Detayları` kalır.
  Vatandaş talebinde `İlgili Görev Detayları` **Talebi Yönlendiren** satırı
  **yalnız mobilde** gizlenir (`job-detail-field-row--request-router`, ≤1023px, #3253).
  Masaüstünde durur. Görevlerim `Görev Bilgileri` ve yazdır şablonu değişmez.
  Vatandaş olmayan işlerde `Talep Yeri / Oluşturan` satırı durur.
  Görevlerim detay → Düzenle’de **Başlangıç Tarihi** satırı hiç gösterilmez; kayıtta mevcut `startDateUtc` gönderilir (#2736 reopen).
- **Atanmış görev detay popup'ında `Öncelik` satırı gizlidir:** `Görev Tipi = Atanmış`
  olduğunda Görevlerim `Görev Detayları` altındaki Öncelik etiketi ve değeri görünmez; rutin
  görevlerin öncelik satırı korunur (card #1118).
  **İstisna (#r537):** Taleplerim / Birime Gelen / Birimden Giden `İlgili Görev Detayları`
  (`MyRequestTaskDetailsSection`) içinde Öncelik, `Görevi Yapan` satırından hemen sonra her
  görev tipinde görünür; renk `getPriorityColorClass`.
- **AMA TasksPage "İlgili Talep Detayları" (üst-talep özeti) ile JobsPage "Talep Detayları"
  arasında "aynı tutulur" kuralı YOKTUR.** İkisi ayrı düşünülür.
- **TasksPage "İlgili Talep Detayları" alanı Taleplerim detay kart düzenini kullanır:**
  ana kart 3 kolon (`Talep Başlığı` + `Talep Bilgileri` + `Adres Bilgileri`) olarak görünür;
  talep açıklaması bu görev popup'ındaki ilgili talep özetinde basılmaz, süreç/manager note/ekler alt kartlarda kalır
  ve yönlendirilmiş talep rozeti + sebep satırı korunur.
- **İptal/İade buton mantığı:** yalnızca `ExternalUnit` görevlerde İade; internal/routine →
  yalnızca İptal. Label + skipChoose `jobRequestType`'a göre belirlenir, role'e göre DEĞİL.
- **`createdByDisplayName` = TALEP oluşturan** (`GetTasksQuery`, `job.CreatedByUserId`'den).
  Dikkat: JobQueries'te aynı isim FARKLI şey demek (bkz. §2).
- **Görev Sahibi gösterimi:** `assignedUserDisplayName ?? ownerDisplayName` (yönlendirme
  sonrası güncel atanan). `AssignTask` `OwnerUserId`'i değiştirmez, sadece `AssignedUserId`.
- **Görev Atama Geçmişi:** ilk atanan kullanıcıdan farklı bir kullanıcıya yönlendirme yoksa
  gösterilmez; varsa Görevlerim detayında `Görev Bilgileri` içinde `Görevi Yapan` satırının
  hemen altında, `Durum Değişikliği` ile aynı geçiş özeti tasarımında (ilk atanan → son atanan +
  tarihler) görünür — ayrı alt kart/kutucuk yok (card #1746).
- **Görev Detayları durum değişikliği özeti:** Durum değiştiyse `Durum Değişikliği`, Görev Bilgileri
  içinden çıkar ve sağdaki `Süreç` timeline'ı bittikten sonra satır olarak görünür; okun iki yanındaki
  durum metinleri 12px kalır. `Durum Değişikliği Nedeni` ise `Görevi Yapan` satırının hemen altında,
  audit `Notes` alanındaki gerçek textbox verisini gösterir. Backend
  hem `GetTaskByIdQuery` hem `JobQueries` projeksiyonunda `Notes`/`ActorDisplayName` taşır.
  Özet ilk durum → son durumdur; metinler normal ağırlıkta, tarihler saniyesiz ve durumların altında
  ortalıdır. `İptal`/iade kırmızı, `Yapılmakta` mavi (`text-sky-500`), `Tamamlanmış` yeşildir
  (card #2105; eski turuncu #1624/#1619 geri alındı).
- **Görev Detayları geçmiş kolonları (eski):** Açıklama yanında Atama Geçmişi sütunu kaldırıldı
  (#1746); atama özeti artık Görev Bilgileri satırıdır.
- **CitizenRequestManager `Birimdeki Görevler`:** müdürlük ilişkisiyle değil, çalışabildiği
  birimlerle scoped edilir; backend+frontend yalnızca `JobCitizenRequestHelper` citizen görevlerini
  gösterir ve CRM bu görevlerde yönetici aksiyonlarını kullanabilir (card #1071).
- **Durum Değişikliği Geçmişi (TasksPage detayı, card #2/#1097):** `TaskDetailResponse.StatusChangeHistory`
  yalnız `ChangeTaskStatusCommand` (`TaskStatusChanged` audit) geçişleridir — normal Cancel/Complete
  akışı burada yoktur. İptal Süreç tarihi için `TaskDetailResponse.UpdatedAtUtc` kullanılır; iptalde
  bu alan son `TaskCancelled` audit `EventTimeUtc` (yoksa entity `UpdatedAtUtc`) değeridir (card #1795).
  Sadece Görevlerim detayında, Açıklama'nın sağında ek sütun (rutin görevlerde gizli).
- **Log Detay `RoutineTaskEditSnapshot`:** ham JSON/`\\u` kaçışları gösterilmez; başlık/öncelik/adres/
  açıklama/ekler özetlenir (card #1806). Detayda `Log ID` (`auditLogId`) satırı vardır (card #1807).
  Banner'da Jobs/Tasks ile aynı search + tarih aralığı vardır (card #1811); ayraç `—` yeşildir (#1809).
- **Anlık LDAP sync popup:** `updatedUsers` eski→yeni alan farklarını listeler; özet mesaj tek satırdır
  (cards #1813/#1815).
- **Görev Ekleri sütunu (Tasks / Taleplerim / harita Detaylar):** tamamlanmış görevde yalnızca gerçek görev eki varsa
  görünür; ek yoksa boş "Görev Ekleri" satırı hiç oluşmaz (#2705).
- **DateTimePicker NAİF yerel duvar-saati sözleşmesi (round 380, #1677):** `DateTimePicker` value'su
  "YYYY-MM-DDTHH:mm" yerel saattir; ISO'dan dönüşüm HER ZAMAN `utils/dateTimePicker.ts` içindeki
  `toDateTimePickerValue` ile yapılır. `toISOString().slice(0,16)` (UTC dilimi) YASAK — saati UTC
  ofseti kadar erken gösterir ve her kayıtta tarihi geriye kaydırır. Sayfa içi kopya helper yazma.
- **Banner Başlangıç/Bitiş tarih chip'i (round 532–#r539):** `.scope-chip-date` genişliği `≥11.5rem`
  (saat dahil `dd.mm.yyyy HH:mm` sığsın, #r539). Takvim ikonu `size-3.5` / chip ~0.8125rem.
  `ScopeChipDateRange` saati gösterir (dateOnly YOK — #r539; #r533 dateOnly geri alındı).
  Takvim portalında sağ üst X: default çerçeve yok; hover'da kırmızı + yuvarlak (#r538 / #2008).
  Range: Başlangıç seçiliyse Bitiş'te önceki günler disable; Bitiş seçiliyse Başlangıç'ta sonraki
  günler disable (`minDateTime`/`maxDateTime`, #r538).
- **Talep son tarih bildirimi (round 380, #1677):** `UpdateJobCommand`'da son tarih değiştiyse
  `JobDueDateUpdated` audit'i KOŞULSUZ yazılır ("yalnızca son tarih değiştiyse" guard'ı geri getirme —
  kozmetik alan diff'leri bildirimi yutar); jenerik `JobUpdated` yalnız başka alan da değiştiyse eklenir.
- **Ek listesi sunumu (round 317, #1614/#1617 / #r488/#r490):** Talep/Görev Ekleri listeleri view ve edit
  modunda AYNI görünür: iki kolon, bordersız satır, dosya adı **koyu mavi** `blue-700`
  (`#1d4ed8` / `rgb(29 78 216) !important`, ikon dahil); `!important` CSS kuralı utility layer'ı ezer.
  Görev Bilgileri satırında ikon/metin biraz küçük. İki satırı aşınca scroll. Rutin düzenleme geçmişi Önceki/Sonraki İSTİSNA: tam liste.
  Görsel ek adının hemen sağında küçük yeşil **Ön İzle** (Eye) vardır (`flex-1` yok — buton ada
  yapışık); lightbox `document.body` portal + `z-[400]` ile detay modalının üstünde açılır (#2709/#2732).
  Detay popup'ta **Talep Bilgileri** altında Talep Ekleri satırı yalnız ek varsa görünür (#2734 reopen).
  **Talep Bilgileri** ve **Görev Bilgileri** altındaki ek satırında dosya adı + Ön İzle, üst değer satırının sağ kenarıyla aynı düşey hizadadır (değer kolonu `align-items: flex-end`; scrollbar-gutter ek kümesini içeri kaydırmaz) (#2733 reopen); diğer rich-list yüzeyleri sola hizalı kalır. Ad ile Ön İzle arası
  biraz açıktır (#2735). **Dosya ekle** tıklanınca progress bar görünmez; seçim ve yükleme
  sırasında da gösterilmez (#3357) — WA, `CitizenRequestModal`, `AttachmentSection`, kurum içi FAB dahil.
  Talep Oluştur sayfasında oluşturma/kayıt sonrası bildirim sesi yok (`suppress` + sayfa mute, #4000).
  Native dosya diyaloğu iptalinden sonra input remount edilir; dropzone/buton üzerinde
  `opacity:0` overlay `<input type="file">` gerçek tıklama alır (`label`/`.click()` yok).
  `cancel` + `focus` sonrası `pointer-events` sıfırlanır — iptal sonrası hover beklenmez (#3985).
  Güvenli bağlamda Talep Oluştur + `AttachmentSection` `showOpenFilePicker` kullanır (`utils/attachmentFilePicker.ts`, `startIn: 'documents'`): klasik diyalog ağ dışında sayfayı 5-10 sn kilitliyordu; input yalnız fallback (#3985 r3).
- **Adres etiketi (#r488):** UI/validasyon metinlerinde `Cadde / Sokak` (eski `… / Bulvar` yok).
- **Talep Bilgileri WhatsApp etiketi (#r486/#r487):** kanal metni `#169A45`; ikon
  `.channel-icon--whatsapp` (`brightness(0.78)`).

## 2. Talepler (Jobs) — `pages/JobsPage.tsx`

- **"Talep Detayları" Taleplerim / Birimden Giden / Birime Gelen'de ORTAK** render edilir.
  Birinde yaptığın değişiklik üçünü de etkiler.
- **`createdByDisplayName` semantiği JobQueries'te ≠ GetTasksQuery.** JobQueries görev
  projeksiyonunda = GÖREVİ oluşturan (onaylayan yönetici). Görüntülemede talep oluşturan
  isteniyorsa `detail.createdByDisplayName` (talep oluşturan) tercih edilir.
- **EF projeksiyonunda Response record'a opsiyonel alan eklerken TÜM pozisyonel argümanları
  ver** (CS9307: isimli/pozisyon-dışı argüman expression-tree'de çalışmaz). Diğer call-site'lar
  default `null` ile kalır.
- **Düzenle (UpdateJob):** terminal (Completed/Cancelled/Rejected) hariç düzenlenebilir;
  hedef-departman değişikliği yalnızca onay-öncesi durumda.
- **Onayla ve Personel Ata kullanıcı listesi:** atanabilir aktif kullanıcılar `Staff` +
  `Operator` + `CitizenRequestManager` (birincil veya ek rol) + mevcut yönetici; hepsi seçilen/aktif
  departmanda çalışıyor olmalı. Operator kendi birim içi/dışı talebini görev olarak alabilmelidir
  (card #1086); müdür birimdeki VTY'ye de atayabilmelidir. **Birime Gelen** personel atama
  modalında yalnız **tek** kullanıcı seçilir (radio; çoklu checkbox yok — #3385); grid
  (`IncomingRequestsPage`) ve detay popup (`JobsPage` `context=incoming`) aynı kural.
- **Vatandaş talepleri `requestType=ExternalUnit` + `sourceType=SocialMessage` olarak saklanır**
  (her job gibi bir `JobNumber`/T-'leri de vardır) ama görünen numara **VT-**'dir; VT numarası
  linkli `SocialMessage.CitizenRequestNumber`'da tutulur. Gridlerde citizen ise `formatJobDisplayNumber`
  VT- döndürür (T-'ye DÖNÜŞEMEZ). Düzenleme her zaman `kind=citizen` formunda yapılır
  (`getRequestEditPath` tüm roller için), kaydedince `returnTo=social` ile Vatandaş Talepleri'ne döner —
  Taleplerim'e düşmez (card #1077). Operator/CRM `Taleplerim` ayrıca VT kayıtlarını backend
  `mine` scope + frontend guard ile tamamen dışlar; bu ekran yalnızca birim içi/dışı standart
  talepler içindir (card #1081). `isCitizenRequestJob` = requestType Citizen ya da sourceType ∈
  {SocialMessage, CitizenRequest, EDevlet}.
- **Talep oluşturma yetki hatalarında kullanıcı metni "talep" der, "iş" değil**
  (`CreateJobCommand`, card #1079).
- **Talep Oluştur ek yükleme ilerlemesi:** Birim İçi/Birim Dışı/Vatandaş Çağrı formlarının
  seçili dosyaları kayıt oluştuktan sonra XHR progress callback'iyle yüklenir; progress bar
  Dosya ekle tıklanınca bar görünmez; dosya seçildikten sonra (bekleyen ek) veya kayıt sonrası XHR
  `report` ile gerçek yükleme oranına göre ilerler (#2821).
- **Ek yükleme (iOS):** `uploadAttachmentWithProgress` dosyayı `await` öncesi `File.slice` ile
  snapshot'lar; iPhone/iPad'de XHR multipart `onerror` verdiği için `fetch`+`credentials` kullanılır
  (masaüstü XHR progress korunur). Hata metni `getErrorMessage` / Türkçe `errors.attachmentUploadFailed`.
  Vatandaş create/edit akışı da seçili dosyaları oluşan job'a gerçekten yükler (card #1610).
- **Adres girişleri mahalle kapılıdır:** talep/rutin/e-Devlet/Taleplerim düzenleme formlarında
  Cadde/Sokak, No ve Adres Tarifi alanları Mahalle seçilmeden aktif olmaz; mahalle temizlenirse
  alt adres alanları da temizlenir. Mahalle seçildikten sonra Cadde/Sokak **ve No** zorunludur
  (etikette `*`, `required`); **Adres Tarifi zorunlu değildir** (`*` yok) — #2582.
  Detaylar → Düzenle'de Mahalle / Cadde / No CBS dropdown'dır; Adres Tarifi metin kalır (#3586).
  Mahalle seçilince başlıkta `*` ve dropdown chevron sağında kırmızı X (clearable) — #2715. Taleplerim terminal talep notu süreç satırında tekil **Not**
  linkidir; terminal tarih etiketinde `(İptal)`/durum parantezi basılmaz; Görev Detayları terminal
  not kopyasını tekrar göstermez (cards #1196/#1197/#1198).
- **Adres alan limitleri:** Cadde / Sokak tüm giriş yüzeylerinde en fazla 50 karakter,
  No (kapı/sokak numarası) en fazla **6** karakter ve yazılan her karakter büyük harf
  (`toLocaleUpperCase('tr')`, #2585), **Adres Tarifi** (eski Açık Adres) en fazla **400** karakterdir
  (`ADDRESS_OPEN_ADDRESS_MAX_LENGTH` / `AddressFieldLimits.OpenAddressMaxLength`, #3589);
  backend komut validasyonları da aynı sınırı korur. e-Devlet açıklama / yönetici notu / iptal
  nedeni 100-karakter sınırına dokunma.
  WhatsApp Vatandaş Bilgileri ve yazdırma çıktısında etiket `Adres Tarifi`; yazdırmada Cadde/Sokak
  altında ayrı `No` satırı vardır (#2586/#2588). Adres Tarifi placeholder:
  `Mevki, daire, kat bilgisi giriniz...` (#2660/#2669). Cadde placeholder her yerde
  `Cadde seçiniz` (#2721). No `No seçiniz` (#2669). Konum Linki placeholder
  `Link giriniz...` (#2722); taşan metin ellipsis + hover tooltip, punto biraz küçük (#2725).
- **Adres metni yazımı:** Cadde / Sokak ve Açık Adres değerleri Türkçe locale kurallarıyla
  her kelimenin ilk harfi büyük, kalan harfleri küçük olacak biçimde normalize edilir
  (`normalizeTitleCaseField` — onBlur + kayıt). Rutin görev detay Düzenle dahil tüm adres
  giriş yüzeylerinde uygulanır (#r499).
- **Ekler / Fotoğraflar ortak bileşendir:** Talepler detay popup'larında düzenlenebilir ek alanı
  kompakt ataç ikonlu **Dosya ekle** butonu + sağda dosya listesi (`rich-list`) düzenini
  kullanır; "Dosyayı buraya sürükleyin" dropzone metni popup/ortak bileşene tekrar eklenmez.
  Talep Oluştur (birim içi/birim dışı/vatandaş) formları istisnadır ve eski drag/drop
  yükleme alanını korur. Tüm ek listesi
  modlarında ve geçici seçili dosya listelerinde doküman/görsel dosya ikonu uzantıya göre görünür;
  ikonlar küçük, dosya adı normal ağırlıkta/küçük/siyah/altı çizgisiz kalır. Sil aksiyonu
  hover beklemeden görünür ama yalnız gerçek düzenleme modu açıksa basılır; düzenlemeye
  basmadan görüntüleme yüzeyinde görünmez. Taleplerim detayında `Dosya ekle` butonu da
  yalnız `Düzenle` modu açıkken görünür. Boyut bilgisi gizli kalır
  (cards #1199/#1200/#1201/#1204/#1208/#1211).
  Rutin görev detayının düzenleme modunda `Görev Ekleri`, rich-list'in iki sütunlu düzenini
  kullanır: son görsel dengede 1.75rem/11px `Dosya ekle` solda, mevcut ekler sağ kart
  sınırına yaslıdır; bu scope Taleplerim/Talep Ekleri buton ölçüsünü değiştirmez
  (card #1601 sixth reopen).
  Detay popup düzenleme yüzeylerindeki yükleme progress bar'ı Dosya ekle tıklanınca görünmez;
  dosya seçildikten sonra görünür (#2821). XHR progress callback'i korunur. Görevi Tamamla / Görevi İptal Et popup'larındaki `Dosya ekle` anlık yüklemesi de aynı
  ortak progress bileşenini kullanır (card #1610).
  Düzenleme modundaki `rich-list` ekleri yatay sarılır; dosya kutusu border/zemin taşımaz, dosya
  adı mavi ve uzantısı küçük harftir. Yükleme butonu yalnız doğal genişliğini alır, liste kalan
  yatay alanın tamamını kullanır ve `display:grid !important` ile iki eşit kolondur;
  ikon kutusu 20px ve ikon/metin aralığı 2px'tir; dosya adı alanı en az 12ch olduğundan ilk
  10 karakterin kesilmeden görünmesine yer bırakır.
  JSX düzenleme öğesine border utility eklemez. İki görsel satırdan sonrası kendi alanında scroll olur
  (cards #1615/#1616/#1618). Görevi Tamamla geçici ekleri de yatay sarılır, küçük harf uzantı
  kullanır ve iki satırdan sonra scroll olur; dosya adının 20px satır yüksekliği ikonla dikey
  hizayı korurken uzun adların doğal biçimde alt satıra geçmesine izin verir (card #1617 reopen).
  Detay popup'larında `Görev Bilgileri > Görev Ekleri` veya `Talep Bilgileri > Talep Ekleri`
  satırında gerçek dosya varsa dosya adının önünde uzantıya göre küçük görsel/doküman ikonu
  bulunur; bağlantı metni altı çizgisizdir ve yalnız dosya uzantısı küçük harfle gösterilir
  (indirmedeki gerçek ad değişmez). Boş `—` değerinde ikon gösterilmez (card #1605 reopen).
- **Rutin görev düzenleme geçmişi ek karşılaştırması:** Önceki/Sonraki karşılaştırma kartları
  korunur; kartların içindeki tekil ekler ayrıca çerçevelenmez ve birden fazla ek iki sütunda
  yan yana akar (card #1626).
- **Süreç Gecikti mi (#2855/#3509):** terminal talepte kapanış (`completedAtUtc` / iptalde
  `updatedAtUtc`) son tarihten önceyse Hayır; sonra ise Evet. Açık taleplerde `isJobDueDateOverdue`.
  Detay popup'ta **Süreç** başlık satırının sağında Öncelik ile aynı hizada (`showOverdueYesNo`);
  Talep Bilgileri listesinde değil.
  Detay popup’ta Gecikti mi? Evet ve Durum `İşleme Alındı` ise metin `İşleme Alındı (Geciken)` olur
  (başlık + Süreç Durum). Süreç’te `Onay Bekleyen` ve son tarih geçmişse yanına `(Geciken)` (#2832).
- **Süreç onay tarihleri:** `Talebin Birim Yöneticisi Onay Tarihi` ve `Hedef Birim Yöneticisi
  Onay Tarihi` etiketleri sade kalır (#2925/#2975); onaylayan yönetici adı varsa tarih
  değerinin yanında parantez içinde, küçük ve yeşil renkte gösterilir. Manager/SystemAdmin/Reporter
  rolünde Taleplerim Süreç altında owner approval (`Talebin Birim Yöneticisi Onay Tarihi`) satırı
  gösterilmez — **istisna birim dışı** (`ExternalUnit`, vatandaş değil): yönetici oluşturmuş olsa
  da katman durur (#3309). **İstisna (card #1654):** Görevlerim / Birimdeki Görevler / Personelimin Görevleri
  detay popup'ındaki İlgili Talep Süreç'inde sahip onay katmanı (varsa) her zaman gösterilir.
  Standart kullanıcıda owner approval bekliyorsa `Onay Bekleyen` değeri turuncu
  görünür ve yanında parantez içinde `statusActorDisplayName` yönetici adı yine turuncu gösterilir.
  Süreç timeline'ında ayrı `Durum` step'i normalde gösterilmez; istisna olarak birim yöneticisinin
  oluşturduğu birim içi aktif taleplerde Talep Tarihi ile Son Tarih arasında turuncu `Durum / Yapılmakta`
  step'i gösterilir (cards #1212/#1213/#1214/#1215/#1216/#1215-reopen/#1275). Vatandaş talebi popup
  Süreç'inde terminal olmayan işlerde Talep Tarihi ile Son Tarih arasında `Durum` vardır:
  `İşleme Alındı` / `Yapılmakta` (mavi) / `Geciken` (turuncu, birleşik `Yapılmakta (…)` değil)
  — `getCitizenRequestStatusLabel` backend `CitizenJobStatusLabelHelper` ile aynı — #2574 reopen.
  **Plana Alındı** (#4218–#4224) ayrı `JobStatus` değildir: `jobs.plannedatutc` dolu, durum terminal değil
  ve `Active` + açık görev yokken gösterilir. Onayla canlı damgayı temizler; `planrecordedatutc` ve
  `plannedbydisplayname` kalır, Süreç adımı ve Plana Alan satırı onaydan sonra da durur (#6ad5a2c8).
  Talep hâlâ planlıyken Süreç'te `Durum` katmanı yoktur; plana alan adı `Plana Alındı` ifadesinin
  sağında parantez içindedir (#6ad5c0b0/#6ad5a516).
  Personel atanınca normal İşleme Alındı/Yapılmakta döner; `JobDetail.tasks` doluysa `taskCount` olmasa da planlı sayılmaz (#6ad5da44). Vatandaş talebinde Plana Al onayı, otomatik mesaj cümlesini de gösterir (#6ad6ff79). Birime Gelen'de bu onay birim müdürü, birim sorumlusu ve hedef birimdeki vatandaş talep yöneticisi için geçerlidir (#6ad9b572). Onayla, vatandaş mesajını ve gizli iş listesini beklemez; mesaj kayıt bitince arkada gider (#6ad9b572). Zemin altın `#d4a017`; chip, grid pill, `(Geciken)` alt satırı ve
  Plana Al butonu yazısı beyaz. Süreç halkası, bağlantı çizgisi ve Durum değeri aynı altın geçişle
  boyanır (gecikince de maviye dönmez).   Planlanan chip Tamamlanan'ın solundadır (Taleplerim / Gelen / Giden) ve kayıt varken Geciken chip'i
  ile aynı sağ üst sayaç rozetini gösterir. Plana Al aynı satırdayken diğer aksiyon butonları biraz büyür.
  Açık ve Tüm pastalar yeni dilim açmaz; planlı iş `Classify()` ile `ProcessingReceived` içinde kalır.
  Birime Gelen, Birimden Giden ve Taleplerim pastalarında Tamamlanan'dan önce altın `Plana Alınan` dilimi vardır;
  süresi geçmiş planlı iş bu dilimdedir, Geciken diliminde sayılmaz (#6ad5c65b).
  Drilldown Durum hücresi `plannedAtUtc` doluysa Plana Alındı yazar. Vatandaş Talepleri pastasında
  İşleme Alındı'dan hemen sonra altın Plana Alındı dilimi vardır; süresi geçmiş planlı iş de bu dilimdedir,
  Geciken diliminde sayılmaz. Vatandaş talep haritası: İşleme Alındı açık mavi `#38bdf8`, Plana Alındı altın,
  Yapılmakta turuncu, Geciken kırmızı `#dc2626`, Tamamlanan yeşil. Birim haritası renkleri aynı kalır.
  Ekrana Yansıt sekmesi açıkken önceki sekme bildirim sesi çalmaz (kalp atışı 120 sn).
  Onayla, Tamamla, Plana Al ve İptal sonrası hedef chip (Onaylanan, Yapılmakta, Planlanan,
  Tamamlanan, İptal) varsayılan sırası işlem zamanıdır; en son işlem ilk satırdadır.
  Anasayfa - Birimler «Mahallelerdeki Tüm Talepler» dilim popup'ı pastayla aynı kümeyi açar:
  vatandaş talebi ve birim içi/dışı birlikte. Vatandaş panosu dilimi yalnız vatandaş talebidir.
  Mahalle sayıları büyük/küçük harfi yok sayarak gruplanır (`4 EYLÜL` ile `4 Eylül` aynı anahtar);
  aksi halde Anasayfa mahalle grafiği 500 döner.
- **Taleplerim detay ana kartı:** `Açıklama` kolonunun arka planı ekran görselindeki soluk
  nötr yüzeyle aynı kalır; yalnız başlık değil, açıklama panelinin tamamı bu yüzeyi taşır
  (card #1217). Detay popup üstündeki `Taleplerim` başlığı Görevlerim detay popup sol üst
  başlığından biraz büyük kalır (`0.8125rem`, `font-weight:800`,
  `letter-spacing:0.18em`, slate-600);
  header başlığı, modal gövde içeriğiyle aynı sol hizada başlar. Kart içi `Süreç` ve `Açıklama`
  başlıkları alt kart başlıklarıyla aynı hafif ağırlıkta kalır; bold yapılmaz. Süreç yuvarlakları
  görsel referanstaki gibi açık zeminli/halkalı görünür; tamamlanan adım ve tamamlanmış çizgi
  `Düzenle` butonundaki emerald-700 yeşiliyle eşleşir; tamamlanan adımdan güncel turuncu adıma
  giden çizgi hedefin %50 hizasına kadar yeşil kalır, sonra ara renk bandı eklemeden yeşil ile
  turuncu karışarak geçiş yapar; güncel turuncu adımdan gri gelecek adıma giden çizgi de %50
  hizasından sonra koyu turuncudan griye belirgin açılır. Yeşilden kırmızıya terminal çizgi
  geçişinde ara turuncu bant kullanılmaz; doğrudan yeşil→kırmızı akar.
  Ana kart `Talep Detayları` başlığı title-case, yeşil, orta boy ve bold görünür; CSS uppercase
  zorlaması uygulanmaz. Header satırında üst boşluk payı korunur; başlık modalın üst kenarına
  yapışmaz.   Detaylar popup sol üst başlığının altında boydan boya şerit `2px` kalır (card #1661;
  #1657 reopen); rengi bölüm başlık çizgisiyle aynı transparan primary'dir (card #1685). Düzenleme modunda ana kartın ilk satırı açıklama editörü yüzünden gereksiz uzamaz;
  açıklama editörü kompakt kalır (cards #1218/#1220/#1221/#1222/#1223/#1238/#1244).
  Talep başlığı yanındaki meta bloğu başlık metnine değil, sol kartın sağ border çizgisine hizalanır;
  en sağda iki satırdır: üstte talep no, altında `Birim İçi` / `Birim Dışı` veya vatandaş talebinde
  `Vatandaş Talebi` rozeti (#2575). Görev popup `İlgili Talep Detayları` Talep Bilgileri sağındaki
  VT numarasının alt satırı da vatandaş talebinde `Vatandaş Talebi` yazar, `Birim Dışı` değil (#2583).
  Taleplerim/görev detay popup gövdesi ortak `.detail-modal-shell` / `--my-request`
  ölçülerini kullanır (card #1682 ile küçültülmüş band); sayfa bazında yeniden ayrıştırma.
  Taleplerim salt-okunur Talep Bilgileri listesinde `Proje mi` ayrı satırdır ve formdaki
  `Proje niteliğinde mi?` çevirisini kullanmaz; `Öncelik` ise Talep Bilgileri başlığının sağ
  sınırında etiketi üstte, değeri altta olacak biçimde gösterilir (cards #1586/#1599).
- **Taleplerim/Vatandaş Talebi detay alt kartları:** `Talebin Gittiği Birim / Görevi Yapan`
  etiketi tek satır kalır; atanmış kullanıcı yoksa yalnız birim adı (` / -` yok, #r481);   `Adres Bilgileri`
  içinde Mahalle, `Cadde / Sokak`, `No` ve `Adres Tarifi` durur; adres etiketleri
  kendi içinde satır kırmaz (etiket tek satır). Yanında yalnız Talep Ekleri varken (`--attachments-only`)
  Mahalle / Cadde / Sokak / No / Adres Tarifi / Konum Linki **eşit 3 kolon** ızgarada sola yaslı
  (`repeat(3, 1fr)`, transform/padding hack yok, #3327 reopen). Yanında 1'den fazla kutu
  (`--three-cards`) iken dört adres başlığı **ve** `-` `translateX(0.45rem)` sağa (aynı
  düşey eksen); **No** başlık+değer `2.4rem` (`.address-detail-my-request__item--street-no`); boş Adres Tarifi
  Mahalle ile aynı `0.7rem` sol kenar (#2576).
  `Ekler / Fotoğraflar`
  kart zemini, Adres kartı değil, `Açıklama` paneliyle aynı soluk nötr yüzeyi kullanır (cards #1259/#1260/#1261).
  `İlgili Talep Detayları > Talep Bilgileri` başlığının sağındaki talep no ve `Birim İçi/Birim Dışı`
  meta bloğu başlık alt çizgisinin sağ sınırına hizalı kalır.
- **Talep terminal not popup başlıkları:** Talep iptalse `Not` linki popup başlığı `İptal Notu`,
  tamamlanmışsa `Tamamlanma Notu` açar; generic `Not` başlığına geri dönmez (card #1264).
- **Düzenle ikonları:** Metinli veya ikon-only `Düzenle` aksiyonları lucide `PenLine` ikonunu
  kullanır; eski `Pencil`/`SquarePen` ikonları edit aksiyonlarında geri getirilmez (card #1219).
- **Gridview terminal tarih renkleri:** Gridlerde `Tamamlanma Tarihi` değerleri yeşil,
  `İptal Tarihi` değerleri kırmızı gösterilir; `Son Tarih` ve süresi geçmiş son tarih
  davranışına bu renklendirme uygulanmaz (card #1243).
- **Birime Gelen > Tamamlanmış grid başlığı:** yalnız bu görünümdeki `Tamamlanma Tarihi`
  `FilterableTh` başlığında küçük sol boşluk bulunur; genel grid header padding'i değiştirilmez.
- **Ek süre talebi grid işaretleri:** aktif talep/görevde işaret `Son Tarih` altında, tamamlanmışta
  `Tamamlanma Tarihi` altında, iptal/reddedilmişte `İptal Tarihi` altında görünür; `Tümü` görünümünde
  terminal satırlarda durum hücresinin altında aynı marker kullanılır. Ek süre isteği/onay/red sonrası
  görev grid satırı liste yenilemeyi beklemeden marker alanlarını optimistik günceller.
- **Ek süre talebi isteyen/onaylayan adı (#3892):** Görevlerim detay `Son Tarih` bekleyen işareti
  `(Ek süre talebi)` parantezinin içinde sağda isteyenin `DisplayName` ile gösterilir
  (`PendingExtraTimeRequesterDisplayName` / `formatExtraTimePendingMarker`); onaylandığında `Son Tarih`
  başlık satırında yeşil `(onaylayan adı)` (`LastExtraTimeApproverDisplayName` + `dueDateLabelExtra`);
  yönetici «talebi gör» akışı değişmez.
- **Mobil yönlendirilen talep grid alt satırı (#3893):** `table-number-cell--forwarded` ile yalnız mobilde
  `(Yönlendirilen Talep)` rozeti ve aynı hücredeki `Öncelik:` satırı bir kademe küçültülür; masaüstü boyutları korunur.
- **WhatsApp konuşma footer aksiyonları:** Alt aksiyon satırında `Talep oluştur` butonu görünmez;
  `Şablon mesajlar`, `Şablon mesaj ekle` ve `Dosya ekle` yan yana durur. Bu aksiyonların ikonları
  yeşil kalır; buton metinleri yeşile boyanmaz (card #1245/#1466).
  Vatandaş Çağrı Talebi oluşturma popup'ında Şablon mesajlar/Şablon mesaj ekle/Dosya ekle
  kontrolleri yalnız o popup'a özel kompakt 28px. Genel dropdown ölçüleri etkilenmez.
  **Rutin Görev Oluştur (card #1821/#1869):** `Açıklama` başlığının sağında WhatsApp ile aynı
  `Şablon mesajlar` + `Şablon mesaj ekle` bileşenleri; seçim açıklama RichText'e yazılır.
  Kayıt sonrası yönlendirme `/my-tasks?view=pending` (Bekleyen Görevlerim — card #2548).
  Şablon menü `menuAlign="start"` ile buton soluna hizalanıp **sağa doğru** açılır (card #1869).
  **Kişisel şablon popup (card #1822):** `Kayıtlı şablonlar` native `<select>` değil;
  `SingleSelectDropdown` (portal + standart stil).
  Yanıt textarea'sının sağındaki ileti butonu textarea boyunca uzamaz; küçük buton olarak alt
  kenara hizalanır (`self-end`).
- **Taleplerim adres detay etiketleri:** `Adres Bilgileri` altındaki `Mahalle`,
  `Cadde / Sokak` ve `Açık Adres` etiketleri değerlerden bağımsız daha büyük okunur;
  adres değerlerinin font boyutu değiştirilmez (card #1246).
- **Talep oluştur adres girişleri:** Birim içi, birim dışı ve vatandaş talebi oluşturma
  formlarında `Cadde / Sokak` input değer fontu `Açık Adres` textarea değeriyle
  aynı okunurlukta kalır; açık adres değeri özellikle küçük düşürülmez (card #1247).
- **Birim içi talep oluşturma alan sırası:** `Talep Başlığı`ndan sonra `Görevi Yapan Kişi/Birim`
  gelir; `Öncelik / Son Tarih / Proje niteliğinde mi?` satırı bunun altında kalır (card #1250).
  `Proje niteliğinde mi?` yalnız **birim yöneticisi** (`Manager`) görür; Evet seçilince Görevi
  Yapan kilitlenir ve oluşturan yöneticinin adı gelir (#2619). Personel/SystemAdmin bu alanı görmez.
- **Birim Dışı Talep Oluştur (#2617/#2672/#2675):** `Proje niteliğinde mi?` yok (Reporter’da
  hedef birimin sağında, Öncelik ile aynı `1fr` — hedef dropdown’un yarısı, #2675). Öncelik,
  `Talebin Gideceği Birim` ile aynı satırda sağda ve o dropdown’un yarısı genişlikte
  (`2fr`/`1fr`). Reporter’da proje etiketi `Proje Mi` ve Öncelik ile üst hizalı (#2675).
  Birim İçi Manager’da da `Proje Mi` (#2670). Birim İçi/Vatandaş formlarına başka dokunulmaz.
- **Vatandaş talebi sahip birime de yönlendirilebilir (card #1090):** `CreateJobCommand`
  hedef listesinden sahip birimi yalnızca NON-citizen (birim içi/dışı) taleplerde ayıklar;
  vatandaş kaynaklı (`RequestType==Citizen` veya `SourceType ∈ {SocialMessage,CitizenRequest,EDevlet}`)
  taleplerde owner=target korunur (FE `CitizenRequestModal`/`CreateRequestPage` de sahip birimi listede tutar).
  Owner=target citizen talebinde JobDepartment hem Owner(Approved) hem Target(Pending) satırı alır; onay
  sorgusu `Role==Target` filtrelediği için çakışmaz.
- **Görev durum değişikliği talebin İptal Notu'na yansır (card #3):** `ChangeTaskStatusCommand`
  görevi iptal edip talebi `Cancelled/Rejected`'a düşürdüğünde `job.CancelReason = reason` yazar
  (tamamlama notu zaten `JobQueries` tarafından tamamlanan görevin `Notes`'undan türetilir).
- **Yönlendirilmiş dış birim talebi tekrar yönlendirilemez:** hedef `JobDepartment.Notes`
  doluysa Birime Gelen detayında `Talebi Yönlendir` butonu çıkmaz; grid Talep No yanında koyu
  turkuaz `(Yönlendirilen Talep)` rozeti görünür. Detay `Talebin Yönlenme Sebebi` değerinde
  yönlendiren birim + yönlenme sebebi koyu turkuaz ama bold olmayan metinle gösterilir.
- **Kurum içi T- numarası:** gridlerde `T-` numarasının solunda kurum logosu yoktur (kart sahibi vazgeçti); numara düz metin kalır.
- **e-Devlet SOAP saat:** `TurkeyTime.FormatSoap` Türkiye duvar saatini `yyyy-MM-ddTHH:mm:ssZ` yazar. Offset `+03:00` kapı UTC sanıp 3 saat erken gösterir (başvuru ve cevap tarihi).
- **e-Devlet Adres Tarifi:** olay yeri Mahalle/Cadde/No'dur. Adres Tarifi yalnız iç kapı (`Hane No:`); `BasvuranAcikAdres` / iletişim adresi Adres Tarifi'ne yazılmaz, `Adresi Gör` metninde kalır. Dönüşüm `openAddress`'e `Hane No:{IcKapiNo}` yazar. Eski ham değer (`5/A`) kısa kapı kalıbıysa gösterilir, boşluklu iletişim metni gizlenir. Tüm e-Devlet detay popup'larında Adres Bilgileri'nde Konum Linki yoktur (Cevap Onayı dahil; `sourceType === EDevlet`, yalnız `context=edevlet` değil). Mahalle/Cadde/No/Adres Tarifi her kelimenin ilk harfi büyük (`formatEdevletIncidentAddress`).
- **Vatandaş Talep Haritası e-Devlet:** pin listesi yalnız `SocialMessages` VT numarasına bakmaz; `SourceType=EDevlet` işler de olay yeri (mahalle/cadde/no/koordinat) ile haritaya düşer.
- **Vatandaş pie drilldown e-Devlet (#4396):** `WhereHasCitizenRequestNumber` `SourceType=EDevlet` işlerini de VT sayar (SocialMessage yok). Anasayfa pie popup gridleri (Birimlerde Açık/Tüm, mahalle, Vatandaş Talepleri) e-Devlet satırlarını gösterir; VT no `EDevletBasvurular` / `BilgilendirmeIstekleri` kaydından dolar. Talep Etiketi pie e-Devlet içermez (etiket yok).
- **Pie popup sayısı:** birim drilldown önce tenant’ın en yeni kayıtlarını kesmez; hedef birim SQL’de süzülür. Grid tavanı pie dilimi ile aynı küme için ~4000 satır (yıllık VT).
- **e-Devlet Bilgilendirilme detay (#4426):** Talep Bilgileri'nde Bilgi İstenen Mahalleler / Alınacak Aksiyon bir kez (Cevap Onayı dahil); kolon sonuna tekrar eklenmez.
- **e-Devlet SMS:** yalnız Türkiye numaralarına gider (`90` + NSN 2–5 ile başlar). Talep/Öneri metninde `e-Devlet talebinizin`; Bilgilendirilme'de `e-Devlet` küçük e. Cevabı Gönder e-Devlet durumunu `CitizenTerminalEdevletReplySent` ile günceller; SMS başarısız olsa da durum TAMAMLANDI olur.
- **e-Devlet Vatandaş Adres Bilgisi (Talep/Öneri):** Adresi Gör yalnız `BasvuranAcikAdres` (İletişim Adresi) gösterir. İlçe/mahalle/cadde/bina/hane olay yeri Adres Bilgileri'ndedir, bu popup'ta yoktur. Dönüşmüş işte `citizenContactAddress` başvuru kaydından gelir; `job.OpenAddress` hane no'dur.
- **e-Devlet sayfası:** ilgili görev detayında Açıklama kutusu yoktur. Tümü gridinde Son Tarih'ten sonra Durum kolonu Vatandaş Talepleri ile aynıdır: renkli `StatusPill`, etiketin altında tarih, gecikende `(Geciken)`. Onay bekleyen başvuruda tarih yoktur. Tümü gridinde İşlemler'de Onayla yoktur; Onayla yalnız Onay Bekleyen'dedir.
- **Birimler Arası Talebi Yönlendiren:** rozet popup'ında solda yönlendiren birim, altında kişi, onun altında `tarih • saat`; sağda `Yönlendirme Sebebi:` (`jobs.forward.popupReasonLabel`; `jobs.forward.reasonLabel` dil dosyasında `Talep Yönlenme Sebebi`dir, fallback'i ezer) ve turuncu sebep. Detay Talep Bilgileri'nde Talep Yapılan Birim'in hemen altında turuncu `Birimler Arası` / alt satırda `Talebi Yönlendiren` etiketi (değer: birim, kişi, alt satırda `tarih • saat`) ve altında turuncu `Yönlendirme Sebebi` satırı vardır (`buildInterDepartmentForwardFields`). Sebep önce detaydaki `forwardReason` alanından (son `JobTargetForwarded` denetim kaydının `Notes` değeri) gelir, yoksa hedef `JobDepartment.Notes`; operatöre iade hedef kaydını sildiği için yalnız Notes'a güvenmek iade edilen talepte `—` gösterir. İade Edilen Talepler gridinde daha önce yönlendirilmiş talepte Talep No altında tıklanabilir `(Yönlendirilen Talep)` rozeti vardır (`JobSummary.hasInterDepartmentForward`).
- **Vatandaş Talep Kanalları e-Devlet dilimi** e-Devlet taleplerini listeler ve Talep Etiketi kolonu yoktur. Dilim anahtarı `sourceType.EDevlet` kanal çözümünden önce ele alınır; aksi halde liste boş döner. Birime Gelen'e giden rolde aynı dilim `channel=EDevlet` ile yalnız e-Devlet taleplerini açar.
- **Talep yönlendirme butonu (#4206):** detay popup yazısı tek satır `Talebi Yönlendir`'dir;
  diğer başlık butonlarıyla aynı punto ve yükseklik. İki satırlık `Farklı Birime` etiketi yoktur.
  Modal başlığı `Talebi Yönlendir` kalır.
- **Talep yönlendirme yetkisi (#3449/#3629):** Birime Gelen detay popup'ta hedef birimin müdürü,
  vekil müdürü, birim sorumlusu veya o hedefteki VTY `Talebi Yönlendir` kullanabilir; BE
  `CanManageJobAsDepartmentLeaderAsync` + VTY `CanManageCitizenRequestInTargetDepartmentAsync`.
  SocialMessage kaynaklı taleplerde yalnızca VTY şartı yok (#3629). VTY dropdown için departman
  kataloğu `canManageCoordination` dışında yüklenir (#3449 reopen).
- **Sorumlu rol (#3443/#3558):** Kullanıcılar rol dropdown'unda `Sorumlu` **Müdür'ün altında** durur;
  kayıt `roleCode=Manager` + `skipManagerQuota`. VT-only gizleme kart #3558 ile geri alındı.
- **Talep yönlendirme notu etiketi (#3450):** modal alan adı `Talep Yönlendirme Notu`; max 400 karakter (#3451/#3466); placeholder `Talep yönlendirme sebebini yazınız...` (#3453); birim seçimi metni «…seçiniz.» (#3454); birim dropdown yüksekliği hafif düşük (#3452).
  Yönlendir API hatası modal içinde kırmızı banner ile gösterilir (`detailOnly` embed'de sayfa
  hatası gizli kalmasın, #3629).
- **Görev Durum Değiştir modal (#3455–#3457):** üstte `GÖREV DURUMU` dropdown, altta `DURUM DEĞİŞİKLİĞİ NOTU`;
  not placeholder/input punto `workflow-note-dialog__textarea` (= Tamamlama Notu).
- **`RecomputeJobCompletionAsync` çoğu terminal geçişini yapar; `Completed` talebi tüm görevler
  iptal edildiğinde `Cancelled`'a düşürür (card #1044). Karışık terminal durumda (tamamlanmış +
  iptal görev bir arada) talep `Active`'e geri alınır. Bir görevi terminal'den non-terminal'e
  (InProgress) geri alırsan ve recompute hâlâ terminal bırakıyorsa komutta manuel
  `JobStatus.Active` + `CompletedAtUtc=null` yap (bkz. `ChangeTaskStatusCommand`, card #1005).

## 3. WhatsApp / Sosyal mesaj — `ConversationPanel`, `CitizenRequestModal`, `WhatsAppConversationModal`

- **WhatsApp webhook forensics:** imzası doğrulanmış webhook gövdesi `WhatsApp webhook body` satırında, `CorrelationId` ile, en fazla 16 KB Information loglanır (telefon ve mesaj metni dahil; Serilog saklama 14 gün). Geçersiz imzada gövde loglanmaz. Her istek `CorrelationId` (`TraceIdentifier`, yanıt başlığı `X-Correlation-Id`) ile Information loglanır. `receivedCount: 0` özeti `Created` / `Duplicate` / `IgnoredNoise` / `StatusOnly` / `Blocked` / `PhoneNumberMismatch` sayaçlarıyla ayrılır. Payload'daki `phone_number_id` tenant ayarından farklıysa o olay kaydedilmez. Telefon varsa normal akış ve telefon alanına yazılır. Telefon yoksa telefon boş kalır; `profile.name`, `profile.username` ve `from_user_id` (BSUID, ör. `TR.13491208655302741`) `CitizenConversation` üzerindeki WhatsApp profil adı, kullanıcı adı ve user_id alanlarına yazılır. Profil adı Vatandaş Adı kutusuna kopyalanmaz (#4209). Cevap bu user_id ile `to` yerine `recipient` alanına gider. Panelde profil adı ve user id alanları görünmez; log ve kolonlarda durur (#4215). Kullanıcı adı alanı kalır; boşsa `-`, webhook ile gelince ad yazılır (#6acf72cd). Telefonsuz sohbette liste, sohbet başlığı ve balon kullanıcı adını gösterir, user id yazılmaz; operatör ad ve telefon kaydedince standart isim + telefon görünür (#4212). WhatsApp Mesaj Logları telefon hizası: numara yoksa kullanıcı adı, numara sonradan kaydedildiyse numara (#6ad5c7b4). Telefon kutusu çağrı formundaki ülke kodu + `5XX XXX XX XX` alanıdır, etikette `*` vardır; numara boşken Talep Oluştur pasiftir ve imleçte `Vatandaşın telefon numarası zorunludur.` yazar (#4210/#4211). Türkiye seçiliyken rakamlar yazıldıkça `XXX XXX XX XX` gruplanır; başka ülkede basılan rakam kutuda görünür. Görünen hane kayıtlı numaradan her tuşta çözülmez.
- **Talep Başlığı kolonu geri alındı (#4198/#4199):** Vatandaş Talepleri gridinde Talep Etiketi
  ve `RequestTagPicker` durur. WhatsApp mesaj logu Talep Oluşturan görünümünde Talebi Oluşturan'ın
  sağında ayrı Talep Başlığı kolonu yoktur.

- **Gelen WA balonunda üst satır gönderen etiketi:** isim varsa isim (+telefon), yoksa telefon;
  `ConversationPanel` → `inboundSenderLabel` (card #1716). Vatandaş Talebi Oluştur dahil.

- **Mesajı İncelemeye Gönder (#6aad490e):** operatör `/whatsapp`'ta talep olan birimlere dropdown ile gönderir;
  kapalı placeholder `İncelemeye Gönder` (#6ab2212a), solunda yeşil göz ikonu (#6ab23f79);
  masaüstünde (`min-width: 1024px`) Dosya ekle ile aynı satırda, hemen yanında; mobilde şablon/Dosya ekle satırına çıkmaz, kendi satırında kalır (#6ab26b77)
  ve kapalı kontrol ile açılan liste, alttaki mesaj kutusunun genişliğindedir (`min-width: 100%`, gönder düğmesi tekrar kırpılmaz, #6ab362d3);
  açılan listedeki birim adı soldan `0.75rem` içeride (#6ab23fb0);
  onay metni: `Bu mesaj incelenmek üzere seçim yapılan "{Birim}" birimine gönderilecek…`; balon yalnız seçilen hedef birimin **müdürü**
  (`ManagerUserId` / vekil), **sorumlusu** (`ResponsibleUserIdsJson`) ve o birimdeki **Vatandaş Talep Yöneticisi**nde görünür (#6ab25e9f);
  `İncelenmesi Gereken Mesajı Oku` altındaki ad ve birim, incelemeye gönderen operatöründür (hedef birim / vatandaş değil, #6ab23754);
  satır talep Detaylar popup + üstte Yazışmaya Git açar. FAB `İncelenmesi Gereken Mesajı Oku` hedef birimde
  `open-for-reading` ile aynı gönderen operatörün o birime bekleyen tüm inceleme kayıtlarında
  `TargetDepartmentOpenedAtUtc` yazır; `/whatsapp` inceleme rozeti o birim için düşer (#4132).
  FAB yalnız panelde turuncu `İncelendi Yap` ile kapanır (`AcknowledgedAtUtc`; okuma tek başına onay değildir).
  Müdür, sorumlu ve o birimdeki VTY için düğme `İncelendi Yap`tır;
  `Bildirimi Temizle` bu üçünde kullanılmaz (#6ab25af6). Onay `AcknowledgedAtUtc` yazar ve üçünün balonundan da düşer.
  Aynı onay, bu üç kişinin ve incelemeye gönderen Vatandaş Talep Operatörünün zil listesine `Mesaj incelendi` yazar (#6ab2627f);
  metin `{Birim} {{onaylayan}} tarafından {operatör} personelinin ilettiği mesaj incelendi.`;
  onaylayan adı yeşil, operatör adı turuncu (`text-orange-500`); operatör incelemeye gönderen kullanıcının görünen adıdır (#6ab25b70, #6ab26637, #6ab2811c).
  Kayıt sayfa yenilenmeden zilde görünür: SignalR `suppressToast` taşınır, liste önbelleğe hemen eklenir,
  onaylayan istemci de acknowledge yanıtından sonra bildirim sorgusunu tazeler (#6ab265c7).
  Sağ üst köşe uyarısı çıkmaz (#6ab23883).
  Personel (Staff) bu inceleme bildirimini görmez.
  Baloncuk panelindeki `İncelendi Yap` onay popup'ı ister: başlık `İncelemeyi Onayla` + alt çizgi,
  metin `Mesajı incelediğinizi onaylıyor musunuz?` (#6ab19108); `Onayla` acknowledge eder (#6ab18bd1).
  Mobilde (`max-width: 1023px`) açılan inceleme paneli tetikleyiciyle aynı genişliktedir; +48px yalnız masaüstü, sağa (#6ab19450, #6ab23335).
  Bu dropdown yalnız WhatsApp Mesajları sayfasındadır; Vatandaş Talebi Oluştur popup'ında yoktur (#6ab18e55).
  Kapalı tetikleyici placeholder rengi Dosya ekle ile aynıdır (`slate-700` / `#334155`, #6ab190a5).
- **WA Mesaj Onayı Bekleyen liste/header (#6ab13aac/#6ab13e72, #4204/#4205):** Liste satırında hem **Yanıt bekliyor** hem `hasPendingMessageApproval` varsa ifade ve avatar noktası **Yanıt bekliyor** (turuncu) olur. **Mesaj Onayı Bekleyen** chip'i seçiliyken aynı satır kırmızı **Mesaj Onayı Bekleyen** yazar. Yalnız onay kuyruğu varsa her listede kırmızı durur.
  Header'da `Mesaj Onayı/Cevabı Verildi Yap` yalnız bu kuyruk aktifken görünür (24s penceresi engeli yok) ve yanıt bekleme butonundan önce gelir.

- **WhatsApp medya sınırı:** aynı numaradan aynı Türkiye dakikasında gelen 10'dan sonraki fotoğraf/video iletilmez; metin sınırı yoktur. Fazlası konuşma kaydı, okunmamış sayacı ve bildirim oluşturmaz.
- **Npgsql zaman parametresi UTC olmalı:** `timestamptz` sorgusuna giden `DateTimeOffset` offset'i 0 olmalı (`TurkeyTime.StartOfMinute(...)` sonucu `.ToUniversalTime()`); `+03:00` offset Npgsql'de istisna atar. WhatsApp dakika başı medya sınırı bu yüzden UTC ile sorgular; aksi halde medyalı her webhook 500 döner ve tüm batch kaybolur. Reddedilen medya `LastMessageAt`'i önceki değerin gerisine çekmez. Mahalle grafiklerinin dördü de `MergeNeighborhoodCounts` ile harf duyarsız toplanır.
- **Numara engeli sebebi:** Numarayı Engelle penceresinde Engelleme Sebebi zorunludur (en fazla 100 karakter); etiketin sağında `(Max 100 karakter)` ve kırmızı yıldız vardır. Boş sebep kaydı kapatmaz. Engel kalkınca sebep silinir. Başarı metinleri `Numara engellendi.` ve `Numara engeli kaldırıldı.` olur. Engellenenler listesi biraz daha dardır; başlık aralığı sıkıdır; kayıtlı ad yoksa telefon ad olarak görünür; Engelleyen Personel solda kullanıcı ikonuyla, ad ve zaman alt alta durur. Arama sebebe de bakar. Liste zebra `data-table`'dır (başlık renkleri Vatandaş Talepleri gridiyle aynı listede, `whatsapp-blocked-list-table`; başlık yazısı ve yüksekliği standarttan biraz küçük; kullanıcı ve personel hücreleri alt satırlarıyla ortalı; `.data-table` en az `58rem` olduğundan pencere `64rem`dir, daraltılırsa İşlem kolonu kesilir): Sıra, Engellenen Kullanıcı, Engelleyen Personel, Engelleme Sebebi (sıralama + sütun filtresi) ve İşlem (Engeli Kaldır). Altta grid sayfalaması (varsayılan 5); sayfada 5 kayıt olunca düşey scroll. Engeli Kaldır (liste ve detay menüsü) başlık çizgili, açıklamalı, Vazgeç + yeşil Onayla onay popup'ı açar. WhatsApp Mesajları listesinde engelli konuşmanın başlığının (ad, yoksa numara/kullanıcı adı) sağında kırmızı zemin beyaz yazılı `Engellenmiş` etiketi vardır.
- **Operatör WhatsApp yanıtları "Beklemede" kuyruğa girer; iletme yetkisi yalnızca operatördedir (card #1091 / #2600).**
  `ReplyToSocialMessageCommand` WhatsApp kanalında mesajı GÖNDERMEZ (`SendImmediately` yok sayılır), `DeliveryStatus=Pending` entry
  oluşturur (diğer kanallar eskisi gibi anında gider). Yazışmaya Git / `/whatsapp` yazımı da doğrudan vatandaşa gitmez. `ICitizenJobStatusNotifier` tarafından
  üretilen İşleme Alındı/Yapılmakta mesajları operatör onayı beklemeden WhatsApp'a doğrudan
  gönderilir. Tamamlandı/İptal otomatik mesajları artık job tamamlanır/iptal olur olmaz
  **otomatik olarak** `Pending` kuyruğa girmez (R421 değişti — card #2039): `CitizenJobStatusNotifier`
  terminal durumda erken `return` ile deferral loglar ve `Job.CitizenTerminalMessageReleasedAtUtc`
  `null` kalır. Mesaj+not, Manager/CitizenRequestManager `Vatandaşa Gönderilecek Mesaj Onayı`
  (`/citizen-message-approval`, yalnız WhatsApp/Çağrı kanallı VT — `CitizenRequestNumber` dolu;
  `SocialMessage.JobId` veya `Job.SourceRefId` bağları, card #2036) ekranından
  chip'ler **Mesaj Onayı Bekleyen** / **Mesaj Gönderimi Onaylanan** / **Tümü**;
  `Mesajı Gönder` ile `ReleaseCitizenMessageApprovalCommand` → `ICitizenJobStatusNotifier
  .ReleaseTerminalMessagesAsync` çağırana kadar bekler; bu an itibariyle eskisi gibi `Pending`
  kuyruğa girer ve `CitizenTerminalMessageReleasedAtUtc` doldurulur (idempotent). FE release
  sonrası `view=sent` chip'ine geçer (card #2058).   **Mesaj Onayı Bekleyen** chip'inden açılan
  Detaylar popup'ta Tamamlama/İptal Notu Onaylayan satırları gizlenir (#3519);
  **Vatandaşa Giden Mesaj** Görev Bilgileri'nde (ve görevsiz iptalde Talep Bilgileri'nde)
  Bekleyen + Tümü için durur, değer yoksa açık mavi `Onay Bekleyen` (#3563/#3565).
  Sıradan Detaylar Talep Bilgileri'nde onaylayan + outbound satırı yoktur (#3562). Release şablon yoksa da varsayılan metinle
  Pending kuyruğa yazar; iptal notu follow-up da kuyruğa eklenir. Sol menüde "Onayı" yanına
  bekleyen sayı rozeti (`nav-pending-badge`, beyaz çerçeve yok — card #2056). Aynı rozet
  WhatsApp nav satırında `Yanıt bekliyor` rozeti yok (#6a6ba9ac); sayım yalnız sayfa içi
  `Yanıt bekliyor` filtresinde. Chip satırında «Yanıt Verildi Yap» yok (#3347); aksiyon konuşma
  detay header'ında telefon numarasının **hemen sağında** — kayıtlı ad varsa alt satırda,
  yalnız numara varsa üst satırda (#3403). **Yanıt Verildi** + **Mesaj Onayı Bekleyen**
  birlikteyken aynı hizada yanıp sönen **Mesaj Onayı/Cevabı Verildi Yap** (#3446);
  yalnız son vatandaş inbound'undan ≥24 saat geçmişse (Meta 24s penceresi kapalı — #3448);
  `POST .../mark-pending-approval-cleared` → `PendingApprovalClearedAtUtc`. İşaretlendikten sonra aynı yerde **Yanıt Verildi**
  durum etiketi görünür (#3389).
  `/whatsapp` liste chip seçili renk (#6aad09c9): **Yanıt bekleyen** turuncu (`bg-orange-500`), **Mesaj Onayı Bekleyen**
  kırmızı (`bg-red-500`), **Tümü** yeşil (`bg-emerald-800`). Satır durumu (#6aad0118, #4204): `hasPendingMessageApproval`
  + açık talep + yanıt beklenmiyorsa yeşil **Yanıt Verildi** yerine kırmızı **Mesaj Onayı Bekleyen** metni
  ve avatar sağ-alt kırmızı nokta (yeşil nokta değil). İkisi birden yanıt bekliyorsa turuncu **Yanıt bekliyor**; **Mesaj Onayı Bekleyen** chip'inde kırmızı etiket (#4205).
  `/whatsapp` listesinde **Mesaj Onayı Bekleyen** chip `Yanıt bekleyen` sağında; `hasPendingMessageApproval`
  = iletilmemiş Beklemede giden (personel yanıtı + yönetici onaylı Tamamlandı/İptal şablon; re-engagement
  Failed dahil). `PendingApprovalClearedAtUtc` ("Mesaj Onayı/Cevabı Verildi Yap") ≥ iletilmemiş
  mesajın `SentAt` ise sayıyı/listeyi düşürür; yeni bekleyen mesaj (`SentAt` > cleared) tekrar girer.
  İletilmeden otomatik düşmez — yalnız operatör işareti veya `Sent`+ teslim (#3750).
  WA balonu sohbet alanının **en fazla %50** genişliği (`.conversation-entry-bubble` `max-width: 50% !important`,
  Tailwind `max-w-full` ile ezilmesin — #3755).
  Otomatik durum ve birimden tamamlanma eki başlığı `kurum · birim` (`FormatAutomaticOutboundSenderLabel`);
  personel `Birim · Ad` ayrı kalır. Eski yalnız-kurum ek kayıtları timeline okumasında zenginleşir.
  Tamamlanma eki metni `VT-… no'lu talebinizin eki gönderilmiştir.` (işaret satırı UI'da gizlenir, WhatsApp caption gider).
  WA balon gövdesi `formatConversationDisplayContent` → `richTextToPlainText`: talep başlığındaki ham `<`
  (ör. `<zx<zx`) RichText HTML sayılmaz; DOMParser öncesi kaçırılır — aksi halde şablon metni kesilir.
  Yönetici `Mesajı Onayla` `ReleaseTerminalMessagesAsync`'e **ActorUserId vermez** — aksi halde
  `ReleasedAtUtc` basılmaz, operatör WA'da terminal bekleyen gizlenir (#3761). SMS ikinci adımında
  ActorUserId verilir (operatör birimi). `CitizenMessageApprovalReleased` audit, ReleasedAtUtc yoksa
  görünürlük yedeğidir.
  Liste sırası ve saati konuşmada görünen son balonun saatidir — gelen **veya** giden
  (`lastVisibleMessageAt`, `ResolveSortKey`; Beklemede personel yanıtı ve telefon kanalındaki şablon
  dahil; #6ab525ed/#6ab52823). Vatandaşın bugün yazdığı mesaj da listeye saatini yazar; yalnız
  giden balona bakılmaz. Yönetici onayı bekleyen gizli terminal balon sayılmaz. Operatörün
  onaylayıp gönderdiği Tamamlandı/İptal şablonu, güncellenen `SentAt` ile sayılır; serbest bırakma
  konuşma detayıyla aynı (`ResolveReleasedAtByMessageIdAsync`: `JobId` veya `SourceRefId`). Gün içinde
  `HH:mm`, dün `Dün`, daha eski `gg.aa.yyyy`. Açık konuşma ve `Mesajı Gönder` liste saatini de
  günceller. Görünen balon yoksa `lastMessageAt`.
  Rozet konuşma/numara
  sayısı, `Yanıt bekliyor` gibi butonun sağ üstünde (`-top-2` / `-right-1.5`, #3348). Üç chip `h-7` + `text-xs` + `px-1.5` + `whitespace-nowrap`
  (#3348 yükseklik; #3330 nowrap). Üç chip arası `gap-2.5` (#3354 reopen). `overflow-x-auto` yok — gizli scroll üçüncü chip’i kesiyordu; dar punto
  üçünü yan panele sığdırır. Rozet için `pt-1.5 pr-1` + `overflow-visible`. `max-w` ile satır kırma yok. FAB `hasPendingOutboundMessage`
  hâlâ yalnız personel Beklemede (otomatik hariç). Bu chip açıkken üst durum sayaç filtresi uygulanmaz
  ki İptal bekleyenler de görünsün (#3330).
  **Sms Onayı** nav satırında phone `to-send` bekleyen sayısı (card #6a6b6824).
  **Görevlerim / Birime Gelen / Birimden Giden** nav satırlarında da aynı `nav-pending-badge`
  rozeti (layout `1.125rem`, satırın sağında `absolute`; sidebar zoom `scale(1 / --sidebar-zoom)`
  ile sağ kenardan telafi — ölçü büyütmek 1680×1050'de scrollport'un sayıyı kesmesine yol açar, #3442): Görevlerim = `myPendingTaskCount`, Birime Gelen = Onay Bekleyen grid toplamı
  (`useIncomingPendingApprovalCount` / `matchesIncomingStatusFilter` pending-approval — dashboard
  `pendingApprovalCount` ile aynı değil; VT yöneticisi CRM için yalnız vatandaş satırları), Birimden Giden =
  `outgoingPendingCount` (dashboard snapshot; Sms Onayı stili — card #2516 / #2820 / #2823).
  **Sayfa bildirim sesi (#3390 reopen / #3435):** Yeni kayıt gelince ~2 sn melodisi
  (`playNewRecordSound`) oturum açıkken anında çalar (ilgili sayfadayken de); sayfa
  açılışında/veri ilk yüklendiğinde ve sayfaya girildiğinde mevcut kayıtlar için çalmaz
  (`useNewRecordIdsSound` + `targetPathPrefix`). Görevlerim'de nav rozeti sesi sayfadayken
  kapalı (`playOnTargetPage: false`) — yalnızca `useNewRecordIdsSound` çalar. Birimden Giden'de
  de sayfa açıkken nav rozeti sesi kapalıdır; yeni kayıt kimliğini sayfa hook'u tek kez çalar
  (#6abec038). WA talep
  oluşturma sonrası `suppressNewRecordSound` ile liste yenilemesinde ses susturulur. Sayfalar:
  `/incoming-requests`, `/my-tasks`, `/outgoing-requests`, `/citizen-message-approval`,
  `/sms-delivery-approval` — nav rozeti artışı `useNavBadgeCountSound` ile. Mesaj Onayı chip
  değişince `useNewRecordIdsSound` `resetKeys` ile yeniden baseline alır, tıklamada ses yok (#3540).
  **WhatsApp:** ses merkezi `useWhatsAppInboundMessageSound`
  (`ccc:whatsapp-message`; konuşma `(citizenConversationId, lastMessageAt)` ile dedupe — zaten
  yanıt bekleyen konuşmaya gelen ikinci mesajda da bir kez çalar; nav `waitingReplyCount` artışına
  bağlı değil). Fab/sayfa handler'ları ses çalmaz, yalnız pulse/güncelleme (#3415). Talep
  oluşturma submit başında `suppressNewRecordSound` (#3414). Whatsapp Mesaj Logları açıkken
  bildirim sesi çalmaz (`muteNewRecordSoundWhileMounted`).
  Sol menü etiketleri kısardır: `WhatsApp` / `Sms Onayı`; Sms ikonu Lucide `MessageSquareText`
  (renkli `/icons/sms.svg` değil); Manager Sms Onayı varsayılan/zorla kapalı (card #6a6b6c8e).
  WhatsApp konum balonu: `[konum mesajı]` + koordinat **veya** metin içinde Google Maps paylaşım linki (`maps.app.goo.gl` vb.) → MapPin + Haritada Göster (#2838 / #3723); link mesajında thread lat/lng sızmasın. Yer açıklaması varsa açıklama, yoksa **Konum**
  + alt satırda Haritada Göster; enlem/boylam metni gösterilmez; kayıtlı yer (`Name - Address`)
  SocialMessage lat/lng ile tanınır. Vatandaş Talebi popup konuşmasında konum metni compact `12px` / normal `13px` (#2748).
  Medya placeholder (`[image]` vb.) ve medya balonunda konum UI yok (#6a74de2a reopen / #6a6b9fac).
  Inbound MapPin çerçevesi Taleplerim ek ikonuyla aynı emerald rozet
  (`border-emerald-100 bg-emerald-50 text-emerald-700`, `size-5` kutu + `size-3` ikon; #6a74de2a / #6a75958d).
  Detayda turuncu
  **Talep Durumunu Değiştir** → `ReopenCitizenMessageJobCommand` (`POST …/reopen-to-in-progress`)
  Job'u Active + terminal görevleri InProgress yapar, release bayrağını temizler (card #2057/#2062).
  Edit/Release/Reopen uygunluğu liste ile aynıdır (`FindEligibleTerminalJobAsync`): Completed/Cancelled
  + WA/Çağrı VT bağı — `RequestType` Citizen şartı yok (VT modal `ExternalUnit` yazar; #2063/#2066).
  Grid: kanal ikonu (#2052), **Notu Düzenle** turuncu (#2051/#2053), mobilde işlem butonları
  `nowrap` (#2050). Not kaydı Completed görevlerde `CompletedAtUtc` olmasa da çalışır (#2063).
  Tamamlanmada
  görev ekleri + tamamlanma notu, iptalde iptal notu da aynı kuyruğa eklenir. Bu otomatik
  mesajlar release edildikten sonra operatör tarafında yine `Düzenle`/`Mesaj Gönder` üretir; not
  boşsa release reddedilir (Manager/CRM önce "Notu Düzenle" ile not girmelidir — `Job.CancelReason`
  veya son tamamlanan `WorkTask.Notes`). Terminal not butonları yalnız diğer ilgili bekleyen mesaj
  terminal durumu (`Tamamlandı/Tamamlanmış` veya `İptal/İptal Edildi`) içeriyorsa görünür; ara durum
  (`İşleme Alındı`, `Yapılmakta`) mesajlarında görünmez. Gerçek gönderim `SendPendingConversationEntryCommand`
  (`POST /social/messages/{id}/conversation/{entryId}/send`) ile yapılır; yetki = `Operator` veya
  `SystemAdmin` (`ForbiddenAccessException`) — Manager/CRM yalnızca release eder, `SendPending` yapamaz.
  Mesaj `Responded`'a yalnızca gerçek gönderimde geçer.
  İstisna: `/whatsapp` konuşma footer'ından vatandaş operatörünün yazdığı direkt mesaj
  `sendImmediately=true` ile gider ve balonda `Düzenle`/`Mesajı Gönder` bekleyen aksiyonları üretmez.
- **WhatsApp `/whatsapp` dosya eki gerçek medya gönderimidir:** `Dosya ekle` seçimi yalnız dosya adını
  metne eklemez; önizleme balonu yerel görsel/dosya kartı gösterir, gönderimde multipart
  `POST /social/messages/{id}/reply/attachment` çağrılır, backend WhatsApp Cloud API'ye medya yükleyip
  dönen `MediaId`/`MediaMimeType` değerlerini konuşma entry'sine yazar. Eski `/reply` endpoint'ine
  `[Dosya eki: ...]` metniyle gelen WhatsApp direkt gönderimleri reddedilir; aksi halde açılabilir medya
  olmadan sahte "Gönderildi" balonu oluşur.
- **`ConversationPanel.canReply` default `true`; `canSendPending` ile "Mesajı Gönder" butonu.**
  Operatör görünümleri (`CitizenRequestModal`, `WhatsAppConversationsPage`) `canSendPending`'i operatör/
  SystemAdmin rolüne göre verir → beklemedeki giden balonun altında buton. Görev/talep bağlamından açılan
  `WhatsAppConversationModal` salt okunurdur (`canReply=false`, `canSendPending=false`) — yönetici/personel/VTY
  buradan WhatsApp mesajı yazamaz; iletme yalnız `/whatsapp` operatör ekranında.
- **24 saat pencere uyarı metni gösterilmez:** `/whatsapp` konuşma footer'ında
  pencere durumunu anlatan açıklama satırı render edilmez.
- **WhatsApp konuşma scroll'u kullanıcı niyetini korur:** `/whatsapp` detayında kullanıcı mesaj alanında
  yukarı scroll yaptıysa 8 saniyelik refresh, sağ/sol tıklama veya pasif güncelleme otomatik dibe indirmez;
  yalnız kullanıcı tekrar dibe yakınsa veya kendi mesaj gönderiyorsa dibe kayılır. Detay yükleme sırasında
  mevcut konuşma boşaltılıp çerçeve yeniden çizdirilmez; konuşma değişimi görsel zıplama üretmemelidir.
  Kutucuk değişince gri pulse iskelet (`ConversationSkeleton`) gösterilmez — o “görünüp kaybolan
  gri ifade”ydi (#3246). Eski timeline `activeDetail` ile gizlenir; `setDetail(null)` yok.
  Composer footer `loading` yüzünden açılmaz; her iki footer `min-height: 10.75rem`.
  Sol listeden manuel konuşma seçimi eski `phone/at/messageId` deep-link anchor'ını temizler ve yeni
  konuşma her zaman son mesajda/en altta açılır. Vatandaş Talepleri detay popup `Yazışmaya Git` →
  `WhatsAppConversationModal` (Vatandaş Bilgi Listesi ile aynı); `/whatsapp` sayfasına yönlendirme yok.
  Telefon parametresiyle (`/whatsapp?phone=...`) açılan anchorsız konuşmalar son mesajda/en altta açılır.
- **`ConversationPanel` vatandaş talebi modal gönderim (Round 718b):** metin yanıtı
  `/whatsapp` ile aynı — `sendImmediately=true`; ilet butonu onay sormaz. Bekleyen kuyruk
  mesajlarında `Mesajı Gönder` onay pop-up'ı korunur.
- **Vatandaş Talebi modal pending aksiyon boyutu (Round 718b):** `compact` balonda
  Düzenle / Onaylayan Yönetici / Mesajı Gönder `text-[10px] px-2 py-1`.
- **"Mesajı Gönder" onay pop-up'ı + "Düzenle" (card #1094/#1096):** gönder butonu önce `ConfirmDialog`
  gösterir; başlıkta metin altı çizilmez, modal konvansiyonundaki başlık-altı ayraç çizgisi kullanılır.
  Onaylanınca iletir. Yanında turuncu "Düzenle" → balon metni
  yerinde textarea ile düzenlenir (`EditPendingConversationEntryCommand`, `POST .../conversation/{entryId}/edit`,
  yetki Operator/SystemAdmin, yalnızca Pending+Outbound). Düzenleme modu balonun genişlik/yüksekliğini
  korur; metin şeffaf textarea ile balon içinde düzenlenir (iç içe beyaz kutu yok). Düzenlenen bekleyen mesajlarda `EditedAtUtc` doludur
  ve hem sosyal mesaj konuşmasında hem `/whatsapp` konuşma detayında "Beklemede" solunda turuncu
  "Düzenlendi" etiketi görünür. Operatör aksiyon butonları (`Düzenle`/`Mesajı Gönder`)
  daha yüksek `py-1.5` pill görünümünü ve gönderim sırasında pasif (`disabled`, opacity + not-allowed cursor)
  durumunu korur. Gönderim başarısız olsa bile API 204 döner, konuşma refresh olur ve balon
  `Failed`="İletilemedi" gösterir; 404 sadece mesaj/entry bulunamadığında döner.
- **Meta pazarlama deney grubu hatası (#6aa917e4):** `deliveryerror` içinde `130472` veya
  `part of an experiment` geçtiğinde ham İngilizce metin gösterilmez; BE/FE formatlayıcı
  *"Bu numara, Meta'nın pazarlama mesajı deney grubunda yer aldığı için mesaj gönderimi
  kısıtlanmaktadır."* döndürür. CCC hatası değil — Meta platform reddi; retry aynı sonucu verir.
- **WhatsApp konuşma balonu sender label:** personel adı soyadı kısaltılmaz; backend `FormatStaffLabel`
  tam `DisplayName` yazar. Frontend eski `Dept / Name` biçimini `Dept · Name` yapar ve eski
  `Vatandaş O.` kayıtlarını `Vatandaş Operatörü` olarak gösterir.
- **WhatsApp gelen vatandaş balonu sender label (card #1554 reopen):** kayıtlı vatandaş adı varsa
  `Ad Soyad Telefon` (bullet yok) gösterilir; telefon addan küçük ve daha açık renktir. Ad yoksa yalnız
  biçimlendirilmiş telefon addan biraz küçük ve aynı açık renk/orta ağırlıkta gösterilir; boş üst satır basılmaz.
- **Konuşma balonu zaman formatı (cards #1557/#1558/#1560):** WhatsApp ve kurum içi mesajlarda
  bugün `HH:mm`, önceki takvim günü saatten bağımsız `Dün`, daha eski mesaj `gg.aa.yyyy` gösterir.
- **WhatsApp Talep oluştur konuşma header (card #1555 / #2390):** `headerMode=phone` iken ortak
  `/icons/whatsapp.webp` kullanılır (beyaz dış daire yok); `Whatsapp Telefon No` altındaki değer
  küçük punto + `+90` önekli biçimlenir; kayıtlı vatandaş adı varsa numaranın önüne yazılır.
  Vatandaş Talebi Oluştur modalında vatandaş adı/telefon modal gradient başlığında (küçük WA ikonu
  ile) gösterilir; `ConversationPanel` iç header `hideHeader` ile gizlenir.
  Formda kilitli telefon alanında `(başında 0 olmadan ekleyin)` ipucu gösterilmez. Talep Oluştur
  popup kapatma X'i Talebi İptal Et ile aynı ghost stil + kırmızı hover (`ModalCloseButton`);
  dolu kırmızı yuvarlak X kullanılmaz (#6a75d47c). İç konuşma header'ında mükerrer `X` yok.
- **WhatsApp konuşma detay header zemini:** seçili konuşmanın üst bilgi şeridi breadcrumb `Anasayfa`
  yüzeyiyle aynı açık `slate-50` zemininde kalır; chat mesaj alanı standart `color-background`
  zemini kullanır (Kurum İçi FAB paneli ile aynı renk).
- **WhatsApp breadcrumb ve konuşma başlığı:** Breadcrumb'daki `WhatsApp` pill'inin başında
  WhatsApp ikonu görünür; konuşma detay header'ında telefon altına `WhatsApp Konuşmaları`
  fallback subtitle'ı basılmaz (cards #1253/#1254).
- **WhatsApp ikon ve liste zamanı:** WhatsApp'a özel nav/breadcrumb/channel/konuşma fallback ikonları
  ortak `/icons/whatsapp.webp` asset'ini kullanır. Sağ alt WhatsApp bildirim FAB'ı eski yalın yeşil
  baloncuk görünümünde kalır; merkezinde küçük beyaz disk içinde ortak `/icons/whatsapp.webp`
  görünür. `/whatsapp` konuşma listesinin sağ üst
  zaman alanı bugün saat:dakika, önceki takvim günü `Dün`, daha eskide `gg.aa.yyyy` değeridir.
- **WhatsApp konuşma profil paneli:** `/whatsapp` detay sağ panelinde vatandaş adı, numara, etiket,
  mahalle, cadde/sokak/bulvar ve açık adres konuşma kaydında saklanır; isim kaydedilince sol liste ve
  detay header'ı telefon yerine adı öncelikli gösterir. Profil alanları `DeferredComposer` + blur'da
  senkron flush (Kaydet stale draft #6a75c91c); yazarken 8 sn detail poll atlanır.
  Sol konuşma kartında isim varsa telefon
  numarası ismin alt satırında, yanıt durumu (`Yanıt Verildi` vb.) ile aynı yatay satırda görünür.
  Bu satırda Okundu / İletildi / Gönderildi teslimat durumu gösterilmez; o bilgi yalnız yazışma balonundadır.
  Kilitliyken Kilidi Aç / Talep Oluştur / Mesaj İlet hover'ında ikon değişmez (Ban overlay yok).
  `Kilitleyen: {ad}` yalnız kilidi açamayan kullanıcıda görünür: Mesajı İlet yukarı ve diğer
  bileşenin üstünde (portal, z-index 10060); Kilidi Aç ve Talep Oluştur aşağı. Kilidi açabilen
  kullanıcıda kilit tooltip'i yok. Mesajı İlet (gönder) hover'ında kilit yoksa **Mesaj Gönder**
  250ms sonra yukarı açılır (#4163). Kilit yokken imleç eldir (`cursor-pointer`), yasak imleç yok (#4166).
  Konuşma kilitliyken (kilidi tutan kişi dahil) Mesaj Gönder soluk ve kapalıdır; Enter da göndermez (#4170).
  Kilit butonu renk geçişi yapmaz. Başka konuşmaya geçince buton liste kilit bilgisinden hemen
  Kilidi Aç / Kilitle olur, detay beklenmez (#4158).   Kilit uyarısı kırmızı **Mesaj kilitlenmiştir.**;
  açma uyarısı yeşil **Mesaj kilidi açılmıştır.** (#4167/#4168).
  Konuşma değişince şablon satırı ve mesaj kutusu detay gelene kadar yerinde kalır; `Bağlı talep yok`
  yalnız detay yüklendikten ve yanıt bileti yoksa görünür (#4158). Yazarken her tuşta okundu API'si
  ve üst ağaç render'ı yok; metin ref'te tutulur (#4169). Gönderim başarılı olunca kutu
  `composerResetKey` ile yeniden kurulup boşalır (#4170).
  Detay header'ında telefon satırında **Yanıt Verildi Yap** (yanıt beklerken) veya **Yanıt Verildi**
  etiketi numaranın hemen sağında (#3403 / #3389).
  Sağ profil paneli üstündeki `Talep Oluştur` aksiyonu satır ortasında, büyük `h-10` buton olarak kalır;
  yeşil gradient üst alan sağ panelin üst köşelerinde `rounded-t-xl` ile ana kartın köşe motifine uyumlu kalır (#2391).
  Sol konuşma kartındaki `Talep Sayısı: N`
  satırı gösterilmez; `İşleme Alınan`, `Yapılmakta`, `Tamamlandı` durum kırılımı
  başlıksız olarak görünür kalır; `İptal` kart alt sayacında basılmaz.
- **WhatsApp banner / sol başlık (#2914):** `/whatsapp` banner `page-title` `WhatsApp Mesajları`;
  sol panel başlığı `Mesajlar` (`whatsapp.title` / `whatsapp.conversationsTitle`).
- **WhatsApp banner tarih chip scroll flicker (#3417 reopen):** md+ viewport'ta banner
  `ScopeChipDateRange` tıklanınca `#main-content` scroll çubuğu açılıp kapanmamalı. `AppShell`
  `/whatsapp` rotasında `md:overflow-y-hidden`; unlayered `#main-content:has(.whatsapp-page-shell)
  { overflow-y: hidden !important }` (Tailwind `overflow-y-auto` utilities katmanını yenilir).
  Banner tarih bloğu `self-center` (mt-auto yok); `DateTimePicker` `preventFocusScroll` + `forceDown`
  ile dropdown viewport içinde kalır.
- **WhatsApp konuşma toplam sayaç filtreleri:** `/whatsapp` sol panelinde `Mesajlar` başlığı altında
  `İşleme Alınan`, turuncu `Yapılmakta`, yeşil `Tamamlandı` sayaçları görünür; `İptal` kalemi burada
  ve konuşma kartı alt sayaçlarında gösterilmez. Görünen sayaçlar tek satırda ve okunur büyüklükte kalır. `Tümü`, `Konuşmalar` başlığının altındaki kendi
  satırında tek başına durur; durum sayaçlarının toplamını gösterir ve tıklanınca Vatandaş Talepleri
  gridine WhatsApp kanalında gider; hover'da belirgin yeşil zemin/metin/ring state'i vardır.
  Diğer sayaçlar `Tümü` satırının altındaki satırda kalır ve
  tıklanınca Vatandaş Talepleri gridini ilgili talep durumuyla (`requestStatus`) filtreler. Sol
  konuşma kartlarındaki aynı görünür durum kırılımı salt metin kalır.
  Sayaçlar WhatsApp kanallı **benzersiz JobId** (#2883/#2884); aynı talep birden fazla mesajda sayılmaz.
- **WhatsApp FAB ilgili kullanıcı görünürlüğü (#2286):** WhatsApp bildirim FAB'ı yalnız
  `Operator` (Vatandaş Talep Operatörü) rolünde görünür; SystemAdmin dahil diğer rollerde çıkmaz.
  Konuşma listesi filtresi: aktif/açık konuşmalarda operatörler için; diğer kullanıcılar için
  kendisine atanmış/aktif departmanına yönlendirilmiş terminal olmayan talepler (eski kural).
- **WhatsApp footer birim/iç mesaj hizası (#2381/#2392/#2391 reopen):** `/whatsapp` ve Vatandaş Talebi modal
  footer'ında şablon/dosya/birim/Sadece Kurum İçi İlet **tek üst satırda** kalır; birim dropdown'u butonun
  hemen solunda; iç mesaj butonunun sağ kenarı textarea ile hizalıdır (grid spacer).
- **WhatsApp operatör dosya eki (#2394 reopen):** Dosya ekle seçimi pending önizleme gösterir; iletim
  `Mesajı Gönder` ile onaylanır (doğrudan gönderim yok).
- **WhatsApp konuşma balonu uzun metin:** boşluksuz/çok uzun içerik `max-w` içinde kırılmalı (`min-w-0 w-fit` + `overflow-wrap:anywhere`); balon ekran genişliğine şişmemeli.
- **WhatsApp giden ek balonu (#2399 reopen):** iletilmiş ekler chip olarak gösterilir; görsel eklerde
  görsel ikonu, dokümanda FileText; orijinal dosya adı `[Dosya eki: …]` içeriğinden okunur (#2385 reopen);
  caption varken de marker her zaman yazılır (#6a75878c — yoksa UI `whatsapp-{tel}` fallback).
  uzantı küçük harf; modal/kompakt konuşmada ad metni `text-xs` (#2209). Bekleyen ek önizlemesi iletilmiş
  ek ile aynı chip bileşenini kullanır (#2267); üstte birim · ad soyad başlığı, normal outbound balon
  genişliği (`max-w-[min(70%,26rem)]` / kompakt `68%/22rem`), dar `16rem` sınırı yok.
- **Gelen WA ek dosya adı (#2406 / #6a75c6fa):** webhook `document.filename` alanı `[Dosya eki: …]` olarak
  içerikte saklanır (path/encoding normalize, ad değiştirilmez); gelen ek adı orijinal büyük/küçük harf
  korunur. Medya indirirken `X-Original-File-Name` + Content-Disposition orijinal adı taşır; UI
  `whatsapp-{tel}` fallback'ini orijinal ad varken kullanmaz. İndirme dosya adı
  vatandaşın orijinal adıdır (kanal/telefon öneki yok — #2710 reopen).
- **Inbound video ortala (#6a75c6e8):** video balonu görsel gibi `w-full max-w-full object-contain`
  (dik format sağ boşluk kapanır / ortalanır).
- **WA textarea gecikmesi (#2397):** yanıt textarea metni chat scroll alanında ayrıca render edilmez; yalnız
  footer input'ta tutulur.
- **Vatandaş Talebi modal başlık (#2398):** gradient header'da `Vatandaş Talep Akışı` kicker'ı basılmaz.
- **Medya balon Talep Eki hizası (#2401/#2410/#2744):** modalda görsel+doküman gelen eklerde Ön İzle · İndir aynı satırda, **Talep Eki Olarak Ekle** alt satırda; üçü görsel genişliğine göre ortalanır (`items-center` + `w-fit`); sağ kenar İndir ile aynı (`w-full`); butonlar biraz daha dar (`h-6` / `10px`). Modal gelen görsel `max-w-[14rem]` (#2413 reopen); modal
  gelen doküman adı çerçevesi `text-[11px] px-2.5 py-1.5` (#2411 reopen). Bekleyen giden görsel önizleme
  yüksekliği kompakt `max-h-32`, normal `max-h-36`; görsel `w-full object-contain` (yüksek
  görseller standart yüksekliğe küçültülür — #2843); giden görsel balonu
  `max-w-[min(58%,15.5rem)]` / kompakt `54%` (#2711 reopen). Giden doküman adı kompakt
  `text-[10px]` (#2841).
  Görsel ek adı **alt** satırda;
  X fotoğrafın **içinde sağ üst** (#2711 reopen); görsel X çerçevesi kırmızı (#2731). Giden mesajda birim · ad soyad **aynı satırda**, ad birimin yanında (#2405);
  mobilde (`max-width: 1023px`) yalnız `/whatsapp` balon başlığında birim · ad ve vatandaş adı `12px` (#6ab3665d); masaüstü ve telefon satırı değişmez.
  `/whatsapp` giden balonda `"İşleme Alındı"` sarı (`text-yellow-300`), `"Yapılmakta"` turuncu, `"İptal Edildi"` ve `Not:` kırmızı.
  `"Tamamlandı"` ve `Yapılan İş:` İleten Operatör ile aynı turkuaz (`text-teal-300`, #6ab3e50e / #6ab3e58a).
  Otomatik giden balonun üst başlığında kurum adı ve birim adı siyah (`text-black`, #6ab40f1e).
  Ayırıcı ve mesaj gövdesi boyanmaz. Personel `Birim · Ad` başlığı beyaz kalır. Talep popup konuşması boyanmaz.
  Mobilde (`max-width: 1023px`) İleten Operatör `10px`, satır kırılmaz (#6ab3e40e). Masaüstü `11px` kalır.
  Aynı mobil satırda İleten Operatör, İletildi/Okundu’dan üst satırdaysa aradaki bullet yok; mesaj saati
  alt satırdaysa İletildi/Okundu sonundaki bullet yok (#6ab3e40e). Tek satıra sığınca bullet durur.
  görsel dosya adı punto biraz büyük (#2711).
  Görsel dosya adı yanındaki küçük ikonda emerald çerçeve **yok** (#6a7592b2); doküman satırında
  Taleplerim rozeti kalır: `rounded-md border-emerald-100 bg-emerald-50 text-emerald-700`
  (#6a758a88 / #6a75958d). Modal gelen görsel `max-w-[15.5rem]`; sayfa inbound
  `max-w-[18rem] object-contain` (bubble genişliği aynı kalır). WA gelen doküman adı çerçevesi
  `text-[11px] px-2.5 py-1.5`. Modal Dosya ekle pending: balon altında **Düzenle** + **Mesajı Gönder**
  (`ConversationPanel`, WA sayfasıyla aynı — #6a7586e9); balon içinde **Beklemede** (#6a75994d).
  WA konuşma medyası (sayfa + Vatandaş Talebi popup) `socialMediaBlobCache` ile bellek içi LRU
  önbelleğe alınır (max 40 / ~48MB); tekrar görüntülemede ağ isteği yok (#6a758a88). Logout cache temizler.
- **Kurum İçi pending ek (#2395 reopen):** mime/boyut alt satırı basılmaz. Ek yüklendikten sonra alıcıya
  SignalR yenilemesi gider; indirme yalnızca konuşmanın gönderen/alıcı tarafına açıktır. Açık sohbet poll
  eşitliği `attachment.attachmentId` alanını da karşılaştırır — ek yüklendikten sonra UI güncellenmez
  regresyonu olmamalı (#2395 reopen).
- **Kurum içi ek dosya adı (#2407):** pending, balon ve indirme adında uzantı küçük harf; upload sırasında
  normalize edilir.
- **Kurum içi görsel ek önizlemesi (#2415):** iletilmiş görsel ekler gönderen ve alıcı balonunda thumbnail
  (`max-h-32`) + dosya adı chip'i gösterir; indirme chip veya thumbnail tıklamasıyla.
- **Kurum içi pending ek (#2409):** dosya seçimi otomatik iletmez; önizlemede birim · ad soyad + dosya adı,
  altında **Eki Gönder** butonu (`h-6` / `text-[10px]` — #6a75721d); footer Gönder yalnızca metin içindir.
- **Gelen WA doküman ek adı (#2404 reopen):** vatandaştan gelen doküman balonunda dosya adı metni
  `text-[10px]` / ikon `size-3` / çerçeve `px-2 py-1`.
- **WhatsApp bekleyen dosya önizlemesi (#2385/#2389):** sohbet alanındaki pending-file balonu kompakt
  kalır; yalnız dosya adı + (görsel ise küçük thumbnail) gösterilir, mime/boyut alt satırı basılmaz.
- **WhatsApp birim içi konuşma notu:** `/whatsapp` footer'ındaki birim seçimi + `Birim İçi İlet` aksiyonu
  aynı konuşmaya iç mesaj kaydı ekler, vatandaşa WhatsApp gönderimi yapmaz; mesaj balonda iç mesaj etiketiyle
  görünür ve konuşma son mesaj zamanını günceller. Balondaki `Birim · Ad Soyad`, footer'da seçilen hedef
  birimden değil mesajı gönderen kullanıcının kendi birim/display-name bilgisinden üretilir.
- **WhatsApp detay iç yönlendirme birimleri:** `/whatsapp` footer birim dropdown'u genel departman
  listesini değil, seçili konuşmadaki işleme alınan/yapılmakta aktif taleplerin hedef departmanlarını gösterir;
  native select değil mahalle dropdown'uyla aynı ortak portal bileşenini kullanır. Arama zorla açık
  tutulmaz; ortak 7+ seçenek eşiğine uyar. Tek birim seçeneğinde panel aşağı, 2+ seçenekte yukarı açılır.
- **`Birim İçi İlet` mesajı SEÇİLEN birimin ticket'ına yazılır, `primaryTicket`'a değil:** aynı konuşmada
  birden fazla aktif talep farklı birimlere gidiyorsa, iç mesaj `internalDepartmentId`'ye eşleşen ticket'ın
  `socialMessageId`'sine kaydedilmeli — yoksa o birimin yöneticisi/personeli kendi görevinden "Yazışmaya Git"
  ile açtığında mesajı göremez (card #1322 reopen, `handleSendInternal`).
- **Detay popup "Yazışmaya Git" konuşması tek ticket'la sınırlanmaz:** `GetSocialConversationQuery`
  sosyal mesaj aynı `CitizenConversationId`'ye bağlıysa tüm ticket entry'lerini döndürür ve her entry kendi
  `socialMessageId`'sini taşır; medya indirme/gönder/düzenle aksiyonları entry'nin gerçek id'siyle çalışır.
- **WhatsApp profil telefonu salt okunur:** sağ panelde `Numara` başındaki ülke kodu olmadan gösterilir,
  kayıtta değiştirilemez; `Vatandaş Adı` düzenlenebilir ve yalnız `CitizenConversation` profiline
  yazılır (`Job.CitizenName` talep bazlı ayrı kalır — card #2288). **Aynı telefon = aynı
  `CitizenConversation`:** WhatsApp ve çağrı (Phone) ayrı `SocialMessage` + Job üretir (iki VT).
  Çağrı VT konuşmaya bağlanır; dolu WA `CitizenName` ezilmez, boşsa çağrı adından doldurulur.
  WA sayfasından Talep oluştur her zaman `channel=WhatsApp`; çağrı formu mevcut WA mesajını
  Phone'a çevirmez. `UpdateSocialMessage` WhatsApp → Phone çevirisini reddeder.
  Konuşmada yanıtlanmamış WhatsApp inbound varken otomatik durum bildirimi ve `/whatsapp`
  yanıtı çağrı SMS'ine değil o WhatsApp thread'ine gider; `Yanıt bekliyor` yalnız
  WhatsApp-kanal entry yönüne bakar. Elle yanıt (Yazışmaya Git, `ReplyToSocialMessage` metin + ek)
  `ResolveReplyMessageAsync` kullanır: konuşmada WhatsApp thread'i varsa son WA kaydı yanıtlanmış
  olsa bile yanıt o thread'e Beklemede düşer (durumsuz telefon notu olmaz); otomatik bildirim
  yalnız yanıtlanmamış inbound kuralında kalır. Talep oluştur yanıt hedefi (`pickReply`) olmasa da
  açık konuşmada durur (çağrı-önce: yalnız Phone ticket varken de). Konuşmada mevcut VT
  varsa (çağrı dahil) `forceNew` ile yeni WhatsApp `SocialMessage` + Job açılır; işsiz WA
  thread yalnız hiç VT yoksa yerinde dönüşür.
  **Numarayı Engelle (#3537):** konuşma 3-nokta menüsünde `Numaranın Talepleri` altında;
  yalnız Operator/SystemAdmin (`SetConversationBlockedCommand` + menü). `IsBlocked` iken inbound
  persist/unread/push/auto-reply/`LastMessageAt` yapılmaz.
  Confirm başlığının altında çizgi vardır (`titleDivider`, #3549).
  **Engellenenler (#3550/#3559/#3560/#3561):** sol panel `Sırala` yok; yerine `Engellenenler` butonu + popup liste
  + `Engeli Kaldır` (`SetConversationBlockedCommand` false). Engel kalkınca inbound yeniden alınır.
  `Engeli Kaldır` sağ border kesilmesin diye buton biraz solda (`mr-1` / `pr-1`).
  Satırda Ban ikonu solda, küçük (`size-3`); ad (veya adsızsa numara) Ban ile aynı hizada
  (`items-center`, #3559). Engellenen numara biraz küçük (`0.75rem`); adsız satırda numara
  tek satırda kalır. Engelleyen + tarih **parantezsiz çerçevede**, grid Durum gibi istif:
  ad üstte ortalı, tarih altında ortalı ve biraz daha küçük (`0.625rem`); Engeli Kaldır’ın
  solunda. Çerçeve grid **Yapılmakta** pili gibi açık mavi dolgu (`bg-sky-100 text-sky-700
  ring-sky-200`) ve **oval** (`rounded-full`, #3559 reopen); engelleyen/tarih çerçevesi dar
  (`min-w-[5.25rem] max-w-[7.5rem]`, `px-2 py-0.5`, #3559 reopen-2).   Satır `items-start`: vatandaş adı ile engelleyen çerçevesi üst hizada (#3559 reopen-3).
  İsim satırları `leading-snug` (descender kesilmesin, #3559 reopen-4); çerçeve `py-1`.
  Başlık satırında dar arama (`w-[13.75rem] h-[1.25rem]`, placeholder **Telefon No, vatandaş adı...**,
  yazı `text-[0.8125rem]`, #3613/#3618/#3621); doluysa kırmızı X `right-2` + `pr-7` + `cursor-pointer` (#3614/#3619 reopen-2).
  >5 kayıtta liste
  `max-h-[16.25rem] overflow-y-auto`.
  Eski kayıtlarda actor/zaman yoksa çerçeve/tarih yok.
  Block/unblock `CitizenConversation` üzerinde `BlockedBy*` / `BlockedAtUtc` / `UnblockedBy*` / `UnblockedAtUtc`
  tutulur (#3560/#3561).
  **WA inbound ses (#3544):** yalnız `Operator` (Vatandaş Talep Operatörü); diğer roller çalmaz.
  **Sekme rozeti (#3531):** operatör sekmesindeki `(N)` ve favicon, sol menü WhatsApp yanıt rozetiyle aynı sayıdır (açık talep + son mesaj gelen + temizlenmemiş). Menüde bu rozet yoksa başlıkta `(N)` yoktur.
  **Kayıtlı Vatandaş Bilgileri** (ad/etiket/adres) yalnız sağ panel veya
  dizin Kaydet ile değişir/silinir; talep oluşturma veya etiket seçimi profili silmez.
  Convert/UpdateJob mevcut dolu profil alanını ezmez (yalnız boş adı doldurur).
  BSUID (`TR....`) hiçbir zaman vatandaş adı olarak popup'a doldurulmaz veya `Job.CitizenName` / `CitizenConversation.CitizenName` alanına yazılmaz; sağ panelde ad/telefon girilip doğrudan `Talep Oluştur` tıklandığında `profileDraftRef` üzerindeki güncel ad/telefon popup'a aktarılır.
  Çağrı formu (`/requests/new?kind=citizen`) aynı telefondaki WA `CitizenConversation`
  mahalle/cadde/no/açık adresi yazmaz; talep adresi yalnız Job'da kalır.
  Profil PUT kısmi: `null` alanlar silinmez. Boş string kayıtlı değeri **silmez**
  (`AllowClear` yoksa); silme yalnız WhatsApp / dizin **Kaydet** (`allowClear: true`)
  ile elle yapılır. Talep oluşturma profili asla temizlemez. Kaydedilen ad/etiket/adres metinleri Türkçe
  başlık biçimine normalize edilir.
  **Adres konuşma bazlı (#3553):** WA Vatandaş Bilgileri Kaydet yalnız o
  `CitizenConversationId` / numarayı günceller. Konuşma değişince taslak sıfırlanır;
  başka numaranın mahalle/cadde/no'su taşınmaz (`key={conversationId}` + id eşleşmeyen
  detay yutulur).
- **WhatsApp detay header sayaçları (#3295):** seçili konuşma header'ında `Talep Sayısı` satırı
  ve yanındaki `Görev Sahibi` yok; ad + numara + `Numaranın Talepleri` butonu durur.
- **WhatsApp detay header görev sahibi:** görev sahibi bilgisi header'da basılmaz (#3295);
  `Numaranın Talepleri` butonu / menü ile taleplere gidilir.
- **WhatsApp konuşma listesi görev sahibi:** görev sahibi bilgisi artık detay header'ına taşındı;
  sol konuşma kartında `GG Ad Soyad` avatar/metni tekrar gösterilmez.
- **WhatsApp sol panel arama kutusu `type="text"` kalır, `type="search"` olmaz** (tarayıcının kendi
  silme ikonu özel X butonuyla çakışır — card #1496). Arama eşleştirme mantığında (`normalizedSearchName`
  vb.) her OR dalı kendi uzunluk guard'ını taşımalı; guard'sız bir `.includes('')` her satırı
  vacuously eşleştirip filtreyi no-op'a çevirir (card #1496 reopen kökü).
  `+90` / `+49` gibi `+` ile başlayan 2 haneli ülke kodu telefon aramasıdır (`normalizePhone`
  2 hane bırakır; 3 hane eşiği atlanır, #3610).
- **WhatsApp konuşma listesi paging:** `/whatsapp` sol Konuşmalar panelinin altında basit toplam
  footer değil, Taleplerim gridleriyle aynı ortak `TablePagination` barı kullanılır; liste gerçek
  sayfalama yapar ve bar panelin iki alt sınır çizgisini kaplayan koyu paging yüzeyi olarak görünür.
- **Kurum İçi Mesajlar panel sınırı/paging (card #1542 reopen):** konuşma listesi büyüdüğünde panel
  banner alt sınırına kadar uzanır ve yukarı taşmaz (`max 42rem`, card #1588); paging gezinme düğmeleri ikinci satırda ortalıdır
  ve en az 24px dokunma hedefini korur.
- **Kurum İçi Mesajlar liste/sohbet düzeni (cards #1542/#1552/#1556):** panel başlığı sohbet açılınca
  kaybolmaz; liste görünümünde başlık sol kenara yapışmaz, aktif sohbette geri/avatar için dar sol
  padding korunur. Personel avatarı ad/soyad baş harflerini kullanır. Durum rozeti avatarın sağ alt
  köşesinde WhatsApp konuşma listesiyle aynıdır (yeşil = yanıt verildi, turuncu = yanıt bekliyor);
  durum metni birim satırının sağına yaslanır; birim + son mesaj zamanın altında tek satır aşağıda
  kalır (önceki “zaman altı durum” satırı kaldırıldı). Mesaj balonunda `Birim • Ad Soyad` etiketi ve
  takvim günü değiştiğinde ortalı `gün ay` ayırıcısı bulunur.
- **Kurum İçi Mesajlar sohbet header/balonları (cards #1542/#1572/#1573):** üst satırda `← Geri`,
  alt satırda aynı sol başlangıca hizalanan personel avatarı + bilgi bloğu bulunur; iki satır da
  panelin solundan kontrollü 12px iç boşlukla biraz sağda durur;
  personel adı ana satırda,
  sohbet header’da üst satır `← Geri` + `Kurum İçi Mesajlar` + X; alt satırda avatar + ad +
  `Birim - Ünvan` panel genişliğinde (truncate yok, satır sonuna kadar — #r508/#r509/#r510);
  ünvan `font-mono`. Liste satırında ünvan birimin altında ayrı satırda kalır (#r506).
  Gelen balonda birim•ad etiketi siyahtır (turuncu değil); balon padding/font WhatsApp
  balonundan bir kademe küçüktür (`text-xs` / `px-2.5 py-1.5`).
- **Kurum İçi Mesajlar kapatma hover'ı (card #1590):** panel sağ üst X butonu hover'da
  standart açık kırmızı zemin (`red-50`) ve kırmızı ikon (`red-600`) kullanır.
- **Kurum içi gönderen italik ayrımı (card #1564 reopen):** Kurum İçi Mesajlaşma FAB sohbet
  balonunda personel ve birim normal stildedir; WhatsApp kurum içi mesaj balonunda yalnız personel
  adı italiktir. Mevcut `Birim · Ad Soyad` sırası korunur.
- **Kurum İçi Mesajlar teslim/okunma durumu (card #1559):** kullanıcının kendi balonunda zamanın
  solunda çift tik + `İletildi` bulunur; `ReadAtUtc` dolunca çift tik ve `Okundu` mavi olur.
  Alıcı sohbeti açıp okundu işaretlediğinde gönderen SignalR okundu bildirimiyle beklemeden yenilenir.
  Okundu POST'u konuşma satırına tıklama anında, detay GET'ini beklemeden başlar; gönderen istemci
  okundu makbuzunu açık konuşmanın yerel state'ine anında uygular, yeniden GET'i beklemez (card #1579 reopen).
  SignalR cookie ve varsa Bearer token ile yetkilendirilir; açık konuşma görünür sekmede 1 saniyelik
  yedek senkronizasyonla `ReadAtUtc` değişimini sayfa yenilemeden yakalar (card #1579 second reopen).
  İlk SignalR bağlantı hatası 2/5/10/30 saniye geri çekilmeyle tekrar denenir; reconnect ve sekmenin
  yeniden görünür olması konuşma listesini hemen yeniler. FAB polling bağlıyken 15 saniye, bağlantı
  yokken 3 saniyedir. Kalıcı mesaj/read kaydından sonraki push HTTP iptalinden bağımsız 5 saniyelik
  timeout kullanır ve başarısızlık warning olarak loglanır (live delivery hardening, 2026-07-13).
- **Kurum İçi Mesajlar küçük ayraç/paging hizası (card #1542 reopen):** gönderen ve teslim durumu
  bullet'ları metnin optik ortasında küçük kalır; personel/birim ve Okundu/İletildi-zaman bullet'ları
  aynı 2px ölçüdedir.
  Paging yazıları üst/alt border'a yapışmaz.
- **WhatsApp talep etiketi (cards #1561/#1563/#1865/#6a75d1bf):** `CitizenRequestModal` içinde salt-okunur
  etiket textbox'ı yoktur; seçim yalnız Etiketler dropdown (+ Etiket ekle) ile yapılır. `Talep Etiketi`
  başlığı dropdown ile aynı satırda (üst hiza). Textbox'ın boşalttığı dikey alan `Talep Başlığı`
  textarea yüksekliğine eklenir (genişlik değişmez). WhatsApp profil paneli Talep Etiketi bloğunu
  göstermez — blok `Talep Oluştur` popup'ında Açıklama'nın hemen üstündedir (#1865). WhatsApp'tan
  açılan Vatandaş Çağrı Talebi oluşturma POPUP'ında Kanal/Talep Etiketi bloğu gösterilmez (#1563);
  CreateRequestPage (çağrı formu) Talep Kanalı yanındaki klonu korur. Modal submit `requestLabel` →
  `SocialMessage.category` olarak kaydedilir (VT grid Talep Etiketi, #3630). Modal submit `requestLabel` →
  `SocialMessage.category` olarak kaydedilir (VT grid Talep Etiketi, #3630).
  Talep Oluştur SAYFASINDAKİ Vatandaş Çağrı Talebi formunda ise Talep Kanalı'nın sağında aynı
  salt-okunur değer + Etiketler + Etiket Ekle bloğu bulunur (#1561 reopen);
  kaynak mesaj bir konuşmaya bağlıysa seçim conversation profile'a kaydedilir.
  Kayıtlı etiket sayısı 7 veya daha fazlaysa Etiketler menüsünün ilk satırında küçük puntolu arama gösterilir.
  `CitizenRequestModal` Etiketler/Etiket ekle kompakt (`h-7`/`~1.75rem`, ~10px, #2703/#3353); menü her zaman
  aşağı açılır, genişlik ~220–280px, satır `text-xs` + belirgin hover (`emerald-50`) (#1865).
  Öncelik dropdown tetikleyici/liste `13px` (#2703). Konuşma balonu compact `11px` (#1711/#2634; #2702 küçültme geri alındı).
  CreateRequestPage Vatandaş Çağrı Talebi bloğunda Etiketler/Etiket ekle bir kademe büyük
  (`largeText` → `text-sm`) kalır.
- **Sağ alt FAB sırası (cards #1543/#1553):** yatay sıra WhatsApp → Kurum İçi Mesajlar →
  aşağı/yukarı scroll butonudur; scroll butonu Kurum İçi Mesajlar'ın üstüne/altına dönmez.
  Vatandaş Paneli ve Ayarlar’da yığın footer’dan biraz yukarıdadır (`+0.25rem`, #3913).
  Tüm sayfalarda yığın `+0.2rem` daha yukarı (#4004). Vatandaş Paneli kaydır FAB varken
  WA/kurum içi `gap: 0.75rem` — üstüne binmez (#4005).
- **Kurum İçi Mesajlar FAB ikonu:** yeşil yuvarlak butonda tek, 24px ve belirgin dolu konuşma
  balonu görünür; ikinci/öndeki balon ve üç nokta gösterilmez (card #1583 reopen).
  Scroll FAB render edilmediğinde panel offset'leri koşullu kalır ve dar ekranda taşma oluşturmaz.
  WhatsApp bildirim paneli yatay yığında biraz daha solda (`right: -2.5rem` / kaydır varken `-6rem`, #3352)
  ki sağ kenar viewport’a sığsın. **Yığın dikeyleştiğinde (`--vt-only`, kurum içi FAB yok) ve kaydır
  düğmesi de basılmadığında `right: -0.75rem`** (#6aadd676): negatif offset yatay sırada komşu
  butonun altını kullanmak içindir, dikey tek butonda paneli viewport dışına taşırıyordu. Kural
  `body:not(:has(.citizen-request-map-controls))` + `:not(:has(.scroll-fab-button))` ile daraltılır.
- **FAB panel katmanı:** WhatsApp ve Kurum İçi Mesajlar birlikte açıkken WhatsApp bildirim paneli
  `z-20` ile kurum içi panelin önünde görünür (card #1578).
- **WhatsApp konuşma satırı durum sayaçları salt metindir:** konuşma kartındaki `İşleme Alınan /
  Yapılmakta / Tamamlandı` değerleri tıklanabilir buton gibi davranmaz; `İptal` bu satırda basılmaz ve yalnız sol panel
  üstündeki özet sayaçları Vatandaş Talepleri filtrelerine götürür.
- **WhatsApp FAB paneli operatörde yalnız Yanıt bekleyen (#4172):** FAB zaten yalnız `Operator`.
  Panel satırı ve rozeti `isWaitingForConversationResponse` ile `/whatsapp` **Yanıt bekleyen**
  filtresinin aynısıdır (açık talep, son mesaj vatandaştan, bekleyen yanıt temizlenmemiş).
  Personel giden / Beklemede satırları bu pencerede durmaz.
- **Rutin görev oluştur ek (#4173/#4174):** seçilen dosyanın uzantısı küçük harfle saklanır ve
  listelenir. JPG/JPEG/PNG satırında yeşil **Ön İzle** Sil'in solundadır; diğer türlerde yalnız Sil.
- **WhatsApp FAB bildirimi aynı son mesaj için geri dirilmez:** kendi gönderdiğin kurum içi ileti
  veya FAB satırına tıklama, kullanıcı bazlı `conversationId + lastMessageAt` bastırması yapar;
  polling aynı son mesajı yeniden rozet/panel satırı olarak göstermez, yeni mesaj zamanı değişirse bildirim geri gelir.
  Panel X altında **Bildirimi Temizle** tüm görünür satırları aynı bastırma ile boşaltır; paneli kapatmaz,
  `Okunmamış WhatsApp mesajı yok.` gösterilir (#3000). Konuşma sunucuda okundu işaretlenmez.
  Bildirimi Temizle hover’da yalnız underline (span + `!important`; `<button>` Tailwind
  `hover:underline` çizmez) (#3000). Bildirim varken panel X en sağda (`items-end`, #3036).
- **WA FAB otomatik giden mesaj (#2562):** sistem otomatik iletilen durum şablonu / zamanlı WA yanıtı
  (belediye adı gönderen, personel `Birim · Ad` değil; veya önizlemede `talebinizin durumu`) WhatsApp
  baloncuk rozet/panel/pulse tetiklemez. `lastMessageIsAutomaticOutbound` son giden entry'nin enum
  yön/teslimat + gönderen etiketiyle hesaplanır (reopen #2562). Konuşmada eski Beklemede personel
  yanıtı veya Beklemede Tamamlandı/İptal şablonu olsa bile **son mesaj durum şablonuysa satır
  gelmez**; `hasPendingOutboundMessage` yalnız personel Beklemede yanıtını sayar (otomatik
  İşleme Alındı/Yapılmakta/Tamamlandı/İptal hariç).
- **WA konuşma mesaj kutusu odak (#2528):** `/whatsapp` açık konuşmada yanıt kutusuna odaklanıldığında
  `mark-read` + `ccc:whatsapp-composer-engaged` ile sağ alt WhatsApp baloncuk rozeti temizlenir.
- **WhatsApp teslim durumu status-only webhook ile de canlı yenilenir:** `sent/delivered/read`
  güncellemesi açık konuşmaya `isStatusUpdate` payload'ı yollar; istemci konuşmayı yeniler ama
  bunu yeni mesaj gibi `mark-read` yapmaz.
- **Otomatik vatandaş durum mesajı konuşma kuyruğunu da günceller:** `ICitizenJobStatusNotifier`
  WhatsApp `Sent`/`Failed` entry eklediğinde ilgili `CitizenConversation.LastMessageAt` güncellenir
  ve SignalR WhatsApp payload'ı yollar; otomatik **iletilmiş** (`Sent`) durum şablonları `UnreadCount`
  artırmaz (FAB #2562). WhatsApp **baloncuk** otomatik durum şablonlarını (Pending Tamamlandı/İptal
  dahil) saymaz; son mesaj durum şablonuysa personel Beklemede taslağı olsa bile satır gelmez.
  Personel Beklemede yanıtı, son mesaj durum şablonu değilse FAB'da görünebilir. `/whatsapp`
  listesinde Beklemede terminal mesaj operatör gönderimi için durur.
- **Durum Değişikliği Geçmişi audit reason taşır:** #1095'te kaldırılan neden, #1619 reopen ile
  geri gelmiştir; veri `TaskStatusChanged` audit `Notes` alanından okunur ve Süreç altında gösterilir.
- **`CitizenRequestModal` `Talep Başlığı`:** saran textarea + dikey scroll; etiket textbox kaldırılınca
  yükseklik artar (`min-height` ~4.25rem). Başlık kolonu Öncelik’ten biraz daha geniş, Öncelik dar
  (`7.25rem`, #2743). Öncelik menü sırası Normal → Yüksek → Çok Yüksek (`prioritySelectOptions`, #2749). Gideceği Birim ve Öncelik menü punto `0.75rem`; Adres Tarifi input Açıklama ile aynı `0.8rem`; Açıklama
  editör yüksekliği `6.85rem` (#2743/#2746). Mahalle/Cadde/No boş placeholder punto biraz küçük (#2747). Gideceği Birim / Öncelik kapalı placeholder punto biraz küçük (`citizen-request-placeholder-trigger`, #2747 reopen). Öncelik kapalı seçili metin `12px` (#2747). Açık Mahalle/Cadde/No menü punto Gideceği Birim ile aynı `0.75rem` (`citizen-request-department-menu`, #2730).
- **`SingleSelectDropdown` placeholder puntosu (#3692):** metin dış `span.text-slate-400` değil onun
  içindeki `span.truncate` içinde durur. Punto kuralı yalnız dış span'i hedeflerse görünen boyut
  değişmez; Mahalle ve Cadde/No aynı kalsın diye her iki selector de (`span.text-slate-400`
  **ve** `span.text-slate-400 span`) aynı değeri almalı — WA Vatandaş Talebi Oluştur'da `0.64rem`.
- **`CitizenRequestModal` sağ form sırası:** Açıklama rich-text alanı Talep Başlığı satırının
  hemen altında gelir; adres ve dosya alanları açıklamadan sonra kalır (card #1082).
- **`CitizenRequestModal` adres/dosya yerleşimi:** Mahalle + Cadde satırından sonra Konum Koordinatı
  No’nun yanında aynı satırda (`CbsStreetNoDropdowns` + koordinat, #2835); Mahalle/Cadde daraltıldı.
  ardından Açık Adres ve Dosya/Fotoğraf aynı satırda yan yana durur; dosya seçilmedi metni butonla aynı blokta
  sığar (card #1088). Açıklama RichTextEditor ve Açık Adres textarea üst padding kompakt
  (`0.45rem 0.55rem`, #2403/#2416). Dosya ekle butonu `w-[6.35rem] h-[1.875rem] text-[11px] whitespace-nowrap`
  (Round 719). Açıklama `spellCheck={false}` + Windows autocorrect kapalı; Enter → `insertLineBreak`
  (liste hariç); satır aralığı yalnız `line-height` (#6a74e697). Açık Adres `h-[5rem]` — dosya
  kutusu alt kenarıyla hizalı (#2440 reopen). Boş dosya metni `Henüz dosya seçilmedi.` `text-[0.65rem]` (#2875).
  Dosya ekle `w-[5.35rem]` / `text-[10px]` / ikon `size-3`; boş dosya kutusu `flex-[1.28]` (#2875).
  Açıklama editör
  `font-size: 0.8rem`, yükseklik `6.85rem` (#2743/#2746). Modal gelen görsel balon içinde `w-full` (Round 719).
- **Görsel lightbox yüksekliği (Round 720):** `SocialConversationMediaPreview` kabuk
  `max-h-[70vh]`, görsel/video `max-h-[56vh]` (WA + kurum içi — #6a75848c / #6a75722a).
  Fotoğrafın üzerine gelince büyüteç (büyüt/küçült) çıkar. Ölçek, pencere genişliğine değil
  1x’te görünen fotoğraf genişliğine uygulanır. Tıklama 1x↔1.5x, düğmeler 0.25 adım,
  en fazla 2.25x (#4175). Ctrl+tekerlek ve Ctrl+artı/eksi aynı adımı uygular. Görsel önizlemede
  İndir'in solunda küçük beyaz yazı iki satırdır: `CTRL+Mouse Orta Tuş` / `zoom yapabilirsiniz.` (#4176).
  Önizlemenin altındaki çubuk zoom seviyesine göre dolar (#4180). 1x ölçüsü değişmez.
- **`CitizenRequestModal` edit mode:** Vatandaş Talep No, "Vatandaş Adı / Gönderen" alanının
  üstünde turuncu ve altı çizili başlık olarak gösterilir (card #1083).
- **Vatandaş `Yazışmaya Git` butonu:** Vatandaş Talepleri gridindeki aksiyon butonu mevcut teal
  tonda kalır; Jobs/Tasks detay modallarındaki aynı buton açık mavi görünür.
- **Vatandaş Talepleri grid aksiyonları:** Gridde `Son Tarih` sütunu gösterilmez; `İşlemler`
  kolonunda yalnız `Detaylar` kalır. Yazışmaya Git / Düzenle / İptal aksiyonları detay popup
  header'ında görünür (card #1255).
- **Vatandaş Talepleri grid kolonları:** Gridde `Kanal` ve `Durum` sütunları gösterilmez; kanal
  talep numarasının başındaki kanal ikonu ile anlaşılır. `Vatandaş Talep No` ve
  `Vatandaş Talep Tarihi` başlıkları tek satır kalır. Tarih hücresinin alt satırında talebi
  oluşturan personel (`job.createdByDisplayName`, #4187) görünür; punto alt satırdan biraz
  büyüktür (masaüstü `0.80rem`). `Etiket` kolonu operatörün talep
  etiketi/kategorisini gösterir. Telefon No, Vatandaş Adı sütununun alt satırındadır (#3759).
  Tamamlandı/iptal + vatandaş mesaj onayı yoksa talep no altında turuncu yanıp sönen
  `Yönetici Onayı Bekleyen` (`extra-time-pending-blink`, parantez yok).
  **Operatör iptalinde yazılmaz** (#3756/#3760). Yönetici `CitizenMessageApprovalReleased`
  audit varsa ReleasedAtUtc boş olsa da etiket yazılmaz (#3762).
- **Detay popup header aksiyonları:** Detaylar butonundan açılan iş/talep/görev detay popup'larında
  sağ üst aksiyon butonları (Düzenle/Tamamla/Yazdır vb.) ve kapatma (X) kompakt ölçülüdür
  (~2.05rem yükseklik, ~0.72rem yazı; card #1632 + #1747). Küçük mobil
  (`max-width:767`) kompakt ölçüler korunur. Sol üst popup başlığı
  (`.my-request-detail-header__title`) de kompaktır (~0.7rem / 0.14em tracking; card #1632 reopen).
  768px üstü fakat viewport yüksekliği 900px ve altındaki dizüstü ekranlarda gövde/kart padding ve
  kontroller ayrıca kompaktlaşır; üçlü adres alanı iki kolona düşerek iç içe geçmez (card #1614).
- **Süreç "Durum Değişikliği" özeti (cards #1621/#1633):** `Tamamlanmış` gibi uzun durum etiketleri
  tek satırda kalır; değer satırın sağ border'ına yaslanır ve ~0.75rem fontla okunaklıdır
  (`StatusChangeTransition`).
- **Birimden Giden Tamamlanmış / ortak görev detayı (cards #1634/#1635):** düz `Açıklama` kartı
  Birimden Giden Tamamlanmış'ta gösterilmez. Taleplerim / Birime Gelen / Birimden Giden'de
  `Görev Bilgileri` ve `Süreç` kartları eşit yükseklikte gerilir (`items-stretch` + `h-full`);
  başlık metinleri kart üstünde `items-start` ile aynı düşey hizada kalır.
- **Talep Oluştur manuel vatandaş akışı:** `Vatandaş Çağrı Talebi` olarak adlandırılır; kanal seçimi
  yalnız `Çağrı`dır, form ve onay aksiyon metni `Talep Oluştur` kalır ve oluşturulan kayıt Vatandaş
  Talepleri `Çağrı` filtresinde VT numarasıyla görünür. Sol kolonda talep **Adres Bilgisi** (job
  alanları); sağ kolonda konuşma profili **Vatandaş Adres Bilgisi (İsteğe Bağlı)** — Mahalle /
  Cadde / Açık Adres ayrı kaynaklardan (#2554). Dosya Ekle yalnız sol adres bölümünde bir kez
  (`renderAddressFields`); mükerrer blok yok (#2559). Açıklama editörü `min-h-40`; toolbar
  `#citizen-request-form` `min-height: 1.6rem`, buton `1.4rem` (#2568). Kanal (Çağrı) butonu
  `py-1.5` (#2560). Adres Tarifi textarea `#citizen-request-form` `4.5rem` (#2584; Tailwind
  `min-h-[5.5rem]` `!important` ile ezilir). Cadde/Sokak biraz dar, No biraz geniş
  (`1.12fr` / `9.15rem`, #2584/#3547). Vatandaş Adres Bilgisi Mahalle `1fr` / Cadde+No `1.12fr`
  (#3547 reopen). `request-form--readable` 3.2rem ezilir.
  **Mobil Talep Oluştur taşma (#3426):** `max-lg` formlar/input/dropdown `min-w-0` + `max-width:100%`;
  Cadde/No satırı mobilde tek kolon; masaüstü `#citizen-request-form` 3-sütun adres kuralları yalnız `≥1024px`.
  Sol kolon **Talebin Adres Bilgisi (İsteğe Bağlı)** başlığı yanıp sönen yeşil renkte (`citizen-call-job-address-label-blink` / `ccc-blink`, `#16a34a`, #4290); Cadde/No placeholder `0.875rem`; Mahalle aynı punto
  (`citizen-call-neighborhood-trigger`, #2847). Talep Başlığı / Gideceği Birim / Telefon No /
  Öncelik placeholder da Mahalle ile aynı `0.875rem` (#3087). Vatandaş Çağrı seçili Öncelik
  metni de `0.875rem`. Birim İçi / Dışı Cadde placeholder `0.88rem`; Mahalle placeholder aynı
  (#3116). Seçili Öncelik, Başlangıç/Son Tarih tetikleyici ve Görevi Yapan Kişi/Birim
  placeholder/değer `0.88rem` (`create-request-core-placeholder`, #3087 reopen).
  Sağ kolon vatandaş alanları `0.76rem`.
  **Talep adresi ≠ vatandaş profil adresi (#2563):** `ConvertSocialMessageToJob` / `UpdateJob`
  `CitizenConversation` mahalle/cadde/no/açık adresini job alanlarıyla güncellemez; profil yalnız
  `updateCitizenConversationProfile` ve WA **Vatandaş Bilgileri** panelinden yazılır.
  yatay buton görünümünde kalır; form başlığındaki ikon, seçim kartındaki mavi zeminli telefon ikonuyla aynıdır.
- **Talep Oluştur Vatandaş kartı lisans (#2357, #4202):** tür seçim ekranındaki `Vatandaş Çağrı Talebi`
  kartı `Operator` veya `SystemAdmin` **ve** `citizen` modülü kullanılabilirken görünür (`canShowCitizenRequest`).
  Sistem Yöneticisinde sol menü `Talep Oluştur`, sayfa matrisinden bağımsız lisansa bağlıdır:
  yalnız vatandaş lisansı → çağrı talebi; yalnız kurum içi → Birim İçi ve Birim Dışı; ikisi birden → üçü.
  Yalnız vatandaş lisansında form doğrudan açılır (#2376).
- **Vatandaş Talebi detay düzenleme:** Detay popup'ta `Düzenle` aktifken `Ekler / Fotoğraflar`
  bölümünde `Dosya ekle` görünür; salt okunur modda ekleme aksiyonu gizli kalır (card #1256).
- **Job status değişince `ICitizenJobStatusNotifier` otomatik vatandaş mesajı atar**
  (İşleme Alındı / Yapılmakta / Tamamlandı / İptal). Kaynak çağrı (Phone) olsa bile aynı
  konuşmada yanıtlanmamış WhatsApp inbound varsa metin WhatsApp thread'ine gider, SMS atılmaz.
  Varsayılan mesajda VT no'dan sonra talep başlığı
  yer alır ve metinler tenant `CitizenAutoReplyTemplatesJson` ayarından değiştirilebilir.
  İlk görev eklenince `Yapılmakta`, görev kapatma/tamamlama akışı talebi terminale taşıyınca
  `Tamamlanmış`, talep/görev iptali talebi terminale taşıyınca `İptal` şablonu gönderilir;
  red/son tarihi geçmiş etiketleri bu otomatik şablonlara düşürülmez (cards #1266/#1268).
  **Plana Alındı** (#4221) aynı anda gönderilir (operatör onay kuyruğu yok). Ayarlar kutusunda
  Yapılmakta kartı yoktur; kayıt yine mevcut Yapılmakta metnini ve `inProgressEnabled` değerini yollar.
  Plana Alındı kartı Tamamlandı gibidir: hitap, gövde, `{GönderilenBirim}`; `{Plan Notu}` yoktur. Aktif/Pasif yok.
  Plan onayında not alınmaz.
  Ayarlar > Otomatik Yönlendirme > Vatandaşa Giden Cevaplar bölümü, Otomatik Yönlendirme
  kartının hemen altında durur; `{VatandaşTalepNo}` öncesinde düzenlenebilir hitap
  (`Değerli vatandaşımız,` varsayılan, #2901) `field-textarea min-h-[4.5rem]` — gövde ve ek metin
  kutularıyla aynı boyut (#2911). `{VatandaşTalepNo}`, `{VatandaşTalepBaşlığı}` ve durum adı
  kullanıcı tarafından düzenlenemez.   **İşleme Alındı** kartında (Vatandaşa Giden Cevaplar + Phone
  SMS İşleme Alındı) `{GönderilenBirim}` **yoktur**; durum sonrası serbest metin textarea'sı
  kalır (#3686 reopen). Diğer durumlarda
  durum adından sonra sabit `{GönderilenBirim}` gelir ve aktif hedef birim adlarıyla değiştirilir,
  ardından ikinci serbest metin düzenlenebilir. Eski İşleme Alındı kayıtlarından birim token'ı
  okunurken/yazılırken temizlenir; diğer durumlara eksik token otomatik eklenir (card #1594, #3686).
  Her iki textarea yazım sırasında baştaki/sondaki boşluğu korur; trim ve boş gövde varsayılanına
  dönüş yalnız `Kaydet` normalizasyonunda yapılır, böylece kelimeler arasına boşluk girilebilir
  (card #1594 reopen).   İlk gövde textarea kompakt `min-h-[4.5rem]`; Kaydet `bodyText.trim()` yapar
  (#2911 revert). Hitap (greeting) dört durum kartında paylaşılan üst textarea’dır; birine
  yazınca hepsi güncellenir (#3085 geri alındı). Durum gövde/ek metin kutuları ayrı kalır.
  Aynı sekmede Vatandaşa Giden Cevaplar altında **Birim Müdürü/Sorumluları/Vatandaş Talep
  Yöneticileri'ne** + alt satır **Mesai Dışı Giden SMS Bildirimleri** vardır (#2907/#3582);
  Bildirim Mesajı iki textarea + ortada sabit `{VatandaşTalepNo} no'lu {VatandaşTalepBaşlığı}`
  (#3949). Personel mesai dışı kutusu aynı düzen + `{GörevNo} no'lu {GörevBaşlığı}` (#3950).
  Kaydet toast’ı `Birim yöneticilerine giden bildirim mesajı kaydedildi.` (#2905).
  **Bildirim Mesajı** içeriği SMS gövdesidir — boşluk ve satır sonları olduğu gibi saklanır, vatandaş hitabı eklenmez
  (#2906). Görev jetonları gönderim anında `G-{yıl}-{n}` + görev başlığı dolar. Mesai dışı talep oluşturulunca yönetici şablonu birim müdürü, sorumlu
  (`ResponsibleUserIdsJson`) ve (vatandaş talebinde) hedef birimde çalışabilen `CitizenRequestManager`
  cep numaralarına gider; tenant'taki **tüm** VTY değil (#3472, 2026-09-09). Yardımcı müdür ve tüm
  personel **dahil değil** (#2903/#2904, 2026-09-03). Vatandaş kaynağı `JobCitizenRequestHelper`
  (`Citizen` / `SocialMessage` / `CitizenRequest` / `EDevlet`) — WA/çağrı formunun yazdığı
  `ExternalUnit` + `SocialMessage` dahil; hedef birim VTY'si yönetici SMS'ini talep açılışında alır.
  Mesai dışı kontrolü **bildirim birimlerinin herhangi biri** kapalıysa tetiklenir — sahip birim
  7/24 açık olsa bile Hedef Birim mesai dışındaysa oluşturma SMS'i gider (#3602).
  Gerçek birim-dışı (`ExternalUnit` + `Manual`) VTY almaz; yalnız müdür + sorumlular.
  **Birim Personeline Mesai Dışı SMS** ayrı kutu (#3305); her ikisinde **Aktif** anahtar
  (#3306). Aktif kapalıysa o kutu gönderilmez. Yönetici kutusu eski kayıtlarda bayrak yoksa
  açıktır; personel kutusu varsayılan kapalı. Personel şablonu **yalnız görev bir kullanıcıya
  atandığında** (`CreateTask` / `AssignTask`, mesai dışı) atanan kişinin cep numarasına gider.
  Standart personel aynı; salt müdür atlanır. Başkası atadığında atanan VTY veya birim sorumlusu
  ikinci (görev) SMS alır (#3601). Müdür/sorumlu/VTY görevi **kendine** atadığında veya talebi
  kendisi yönlendirdiğinde mesai dışı SMS **gitmez** (`actorUserId == assigneeUserId`, #3620 reopen).
  Mesai dışı yönetici/personel SMS gövdesi kimlik içermeli (`AfterHoursSmsTemplateRenderer`;
  şablonda `{VatandaşTalepNo}` / `{GörevNo}` yoksa `Talep: VT-…` eklenir) — aynı şablon metni Teknomart
  `ERR_SMS_PKG_DUPLICATION` üretir (#3751). VT no, CreateJob SMS anında `SourceRefId` sosyal
  mesajından çözülür (JobId henüz bağlanmamış olabilir). Mesai dışında talep
  oluşturulunca/yönlendirilince (görev atanmadan) hedef birim müdür/sorumlu/VTY SMS'i gider
  (#3741; `ForwardJobTarget`, `ForwardReturnedCitizenRequest` dahil). Yönetici SMS yalnız **hedef birim** kapsamında çözülür — sahip/operatör birime
  gitmez. Talep mesai içinde açılıp ilk atama mesai dışındaysa yönetici SMS ilk atamada gider;
  talep zaten mesai dışında açıldıysa ilk atamada mükerrer yönetici SMS atlanır. Self-assign
  eden müdür/sorumlu/VTY o turda hiç SMS almaz; talebi yönlendiren aktör yönetici listesinden
  çıkarılır.
  **Vatandaşa Giden SMS Gönderimi "İşleme Alındı" Durumu** (#3386/#3604): Vatandaşa Giden Cevaplar ile mesai dışı SMS
  kutularının arasında ayrı bölüm; yalnız `Phone` kanalından gelen taleplerde `İşleme Alındı`
  otomatik SMS'i bu şablonu kullanır (WhatsApp/sosyal kanallar genel İşleme Alındı şablonunda
  kalır). **Aktif** kapalıysa Phone kanalı İşleme Alındı SMS'i gönderilmez.
  Yapılmakta kartının başlığındaki **Aktif/Pasif** (`inProgressEnabled`, varsayılan açık, #6ab21e10)
  kapalıyken durum mesajı ne WhatsApp ne çağrı SMS'i olarak vatandaşa gitmez.
  Başlığın hemen altında şu cümle durur (#6ab2637a): «Vatandaşın 24 saat içinde cevap vermemesi, talebin vatandaş mesajından 24 saat sonra yapılması durumunda, Meta'nın mesaj gönderme kısıtlaması nedeniyle, talebin hızlı tamamlandığı durumlarda kullanılması önerilir.»
  Durum hitabı
  (`greetings.smsProcessingReceived`) diğer durumlardan bağımsızdır.
  `{GönderilenBirim}` token'ından sonra şablonda her zaman tam bir otomatik ayraç boşluğu bulunur;
  Tamamlandı kartında `{Tamamlama Notu}`, İptal kartında `{İptal Notu}` birim ek metninden sonra
  gelir (chip, #3215/#3222); gönderimde token notla değişir, yoksa boşalır. Token'lı
  şablonda `AppendSmsTerminalNote` **tekrar eklemez** (çift not olmasın). Token birim ekinden
  sonra **boş satır olmadan** tek boşlukla eklenir (#3250); eski `\n\n{Tamamlama Notu}` kayıtları
  okunurken boş satır tek boşluğa düşer.
  `BuildStatusMessage(..., terminalNote: null)` token'ı **silmez** — çağıran
  `EnsureBlankLineBeforeTargetDepartments` sonra `ApplyTerminalNote` ile yerleştirir (#3239).
  Boş not (`""`) token'ı siler.
  eski bitişik veya çok boşluklu kayıtlar okunurken/yazılırken tek boşluğa normalleştirilir
  ve mesaj üretilirken de gerçek hedef birim ile devam metni arasındaki tek boşluk son kez garanti
  edilir (card #1598 reopen). Kullanıcının ikinci textarea'da ayrıca başına boşluk yazması gerekmez.
- **İptal/Tamamlanma terminal notu durum mesajına gömülür (card #2103, #1829 supersede):**
  `SendWhatsAppAsync` terminal notu durum şablonunun altına `\n\n` ile ekler; `EnqueueTerminalFollowUpsAsync`
  yalnız tamamlanma eklerini (medya) kuyruğa alır — not için standalone `ConversationEntry` üretmez
  (eski: tamamlanmada ek yoksa not ayrı balondu). Ek `SenderLabel` durum mesajıyla aynı
  `kurum · birim` biçimidir (eski yalnız-kurum kayıtlar okumada zenginleşir). Ek gövdesi
  `{VT-no} no'lu talebinizin eki gönderilmiştir.` + `[Dosya eki: dosya]`; eski yalnız-işaret
  ve kısa `… eki` / noktasız `… gönderilmiştir` kayıtlar okumada ve operatör gönderiminde yeni metne yükseltilir. Popup/terminal not metadata (Not chip) korunur.
  Otomatik İptal şablon mesajı ve Süreç kartı/detay popup notları değişmez.
  İptal alanının görsel
  chip'i ve giden/kaydedilen otomatik mesaj durumu `İptal Edildi` olarak üretilir.
  `İşleme Alındı` ve `Yapılmakta` chip'leri turuncu kalır (cards #1258/#1263/#1270/#1268-reopen).
  Aynı SocialMessage/talep için aynı üretilmiş durum mesajı Pending/Sent/Delivered/Read olarak
  zaten varsa ikinci kez oluşturulmaz; yalnız Failed kayıt yeniden denemeye izin verir.
  (cards #1257/#1258).
- **İletilmiş İptal/Tamamlanma WA mesajında Not chip yok (card #2109, #1861/#2103 supersede):**
  Terminal not durum mesajına gömülü olduğu için ayrı `Not` butonu gösterilmez.
  `Onaylayan Yönetici` chip turkuaz (`teal-600`) + `User` ikonu (card #2109/#2110).
  BE `GetCitizenConversationDetailQuery` / `GetSocialConversationQuery` terminal metadata'yı yalnız
  Pending değil, iletilmiş outbound entry'lere de ekler. Pending sıradaki Düzenle/Gönder aksiyonları
  değişmez.
- **WA otomatik durum tırnakları (card #2104):** `BuildStatusMessage` / `ParseOrDefault` durum
  etiketlerini `"İşleme Alındı"` / `"Yapılmakta"` / `"Tamamlandı"` / `"İptal Edildi"` olarak üretir
  (eski tırnaksız şablonlar okunurken normalize edilir).
- **Mesaj Onayı reopen → İşleme Alındı (card #6a6ae7e2):** `Talep Durumunu Değiştir` confirm
  metninde mavi `İşleme Alındı` (turuncu Yapılmakta değil). Reopen terminal görevleri InProgress'e
  almaz; job Active + açık görev yok → UI `İşleme Alındı`. Liste `taskCount` yalnız açık
  (non-terminal) görevleri sayar.
- **Grid Durum İşleme Alındı ikon yok (card #6a6b3e39):** `GridStatusLabel` Durum hücresinde
  `İşleme Alındı` önünde kanal ikonu göstermez.
- **Mesaj Onayı reopen scope (card #2108 / #6a6aecbc):** `wasReopenedViaCitizenMessageApproval`
  yalnız vatandaş + Active + (completedAtUtc|cancelReason). Birime Gelen'de **İptal Et** gizlenir;
  **Onayla** (hedef onay / personel atama) reopen sonrası aktif kalır — pasif/disabled Onayla
  gösterilmez.   Timeline: İptal/Tamamlanma → Durum adımı vatandaşta grid ile aynı etiket
  (`getCitizenRequestDetailStatusLabel`, örn. açık görev yoksa İşleme Alındı — #3896 reopen);
  birim içi/dışı reopen’da `Yapılmakta`. İptal Tarihi kırmızı (`terminal-danger`). Hedef onay adımı tarih varsa (decidedAtUtc veya hedef görev atama)
  gösterilir, yoksa Onay Bekleyen.
- **Onayla toast (#3254/#3264):** Taleplerim / Birime Gelen / Birimden Giden grid ve detay
  `Onayla` (personel ata, yalnız ata, düz onay, kapatma) başarıda hemen `emitPageToast` →
  `AppShell` (`z-[400]`, `Talep onaylandı.` / `Görev kapatma onaylandı.`). Toast `reload()`
  **öncesi** — aksi halde modal/reload toast’ı yutar. `assign` yolu da Onayla sayılır.
  Birime Gelen **İptal Et** aynı desen: `emitPageToast(..., 'error')` reload öncesi,
  `Talep iptal edildi.` kırmızı çerçeve (#3275; Görev iptal toast’ı gibi).
  **Birime Gelen detay popup (#3430):** Onayla/İptal grid ile aynı görünürlük — VTY dahil; Yapılmakta/Onaylanmış chip'inde gizli.
- **Mesaj Onayı reopen hedef onay adımı (card #6a6aecbc):** reopen sonrası Süreç'te
  `Talebi Gerçekleştiren Birim Yöneticisinin Onay Tarihi` korunur (onaylıysa tarih; değilse
  `Onay Bekleyen`). `shouldShowCitizenTargetApprovalDate` reopen'da `taskCount === 0` iken de
  Approved+decidedAtUtc ile açılır; Talep Bilgileri `Talebi Onaylayan` Süreç öncesi silinmez.
- **Süreç timeline çizgi geçişi (card #6a6b3b5b):** yeşil(completed)→gri(upcoming) ve
  kırmızı(terminal-danger)→gri(upcoming) çizgilerde `linear-gradient` renk geçişi zorunlu;
  düz gri/düz kırmızı tek renk kabul edilmez.
- **Yazışmaya Git Phone flash (card #2107):** SocialMessage kaynağında kanal yüklenmeden buton
  gösterilmez; Phone/çağrı kanalında hiç görünmez. Kanal `JobDetail.sourceChannel` ile de çözülebilir
  (atanan VTY prod'da sosyal liste filtresine takılmasın diye — #3438).
- **Görev atanan kullanıcı sosyal mesaj listesi:** `GetSocialMessagesQuery` görev ataması (`AssignedUserId`)
  eşleşmesinde aktif birim filtresine bakmaz; atanan personel/VTY kendi görevindeki VT yazışmasını görür.
- **Detay popup'tan açılan WhatsApp konuşması son mesajda açılır:** Jobs/Tasks
  `Yazışmaya Git` aksiyonlarının kullandığı `WhatsAppConversationModal`/`ConversationPanel`
  ilk yüklemede ve yeni entry geldiğinde konuşmayı en alta hizalar; eski üstten açılma geri gelmez.
- **Görevlerim ilgili talep özetinde Talep Bilgileri başlığı meta taşır:** `İlgili Talep Detayları`
  sol kart başlığında sağda talep numarası ve `Birim İçi/Birim Dışı` rozeti kalır; başlığı alt
  alanlara taşırken bu meta tekrar silinmez.
- **Ayarlar > Taslak Mesajlar:** klasik şablon mesaj formudur; sol üst aksiyon butonu
  `+ Yeni Şablon Oluştur` metnini gösterir; form içinde
  `Şablon Türü`, `Otomatik Cevap`, `Anahtar Kelime`, `Zamanlı Yanıt` ve zaman planı kontrolleri
  görünür kalır. Şablon Türü listesinde `Phone` etiketi `Çağrı`dır, `Other` yoktur; açık menü
  metni `0.78rem` (card #2912). Mevcut `Other` kayıt tetikleyicide `Diğer` olarak kalır. Meta onaylı şablonlar için birincil yol **Meta'dan Senkronize Et** butonudur
  (`POST /whatsapp-templates/sync-from-meta`); yalnızca Graph'ta `APPROVED` olanlar upsert edilir,
  artık onaylı olmayan yerel `WhatsApp Meta` kayıtları `IsActive=false` yapılır. Elle Meta oluşturma
  butonu gizlidir — Meta onaylı şablonlar Meta Manager üzerinden oluşturulur, uygulamada birincil
  yol senkrondur. Şablon editöründeki `Sil` aksiyonu kırmızı arka planlı buton
  olarak görünür; boş edit panelinde büyük `WA` placeholder'ı basılmaz.
- **WhatsApp Meta şablon gönderimi `type: template`:** Operatör Meta kanalı şablon seçtiğinde reply /
  send-pending yolu serbest metin değil Cloud API `SendTemplateMessageAsync` kullanır; body
  değişkeni (`{{1}}` vb.) içeren şablonlar v1'de Türkçe validasyon ile reddedilir. 24s penceresi
  dışında yalnızca Meta şablon seçiliyken gönderim açılır.
- **Taleplerim detay `Adres Bilgileri` etiketleri** (`Mahalle`, `Cadde / Sokak`,
  `Açık Adres`) üçlü yan yana düzende tek satır kalır; alt çizgi metin dekorasyonu değil,
  görseldeki gibi hafif açık gri label alt sınır çizgisidir. Boş değer çizgisi bu görünümde
  `-` karakteridir ve değer font ağırlığı düşük kalır (card #1260 reopen).
- **RichText `&nbsp;` çift-kodlama tuzağı:** `RichTextContent.normalizeNbsp` ile çözüldü;
  rich-text (`dangerouslySetInnerHTML`) ve plain-text dalları ayrı işlenir (card 551).
- **Gelen WA medyası webhook anında arşivlenir (#6aac5ca5 / #3953):** Meta media ID'leri ~7-8 gün
  sonra Graph'ta 404 döner, o yüzden `ReceiveWhatsAppWebhookCommand` inbound + echo entry'lerin
  medyasını indirir; `MediaId` alanı **silinmez** (dedupe ve Graph fallback ona bağlı).
  NAS/FTP boşsa yerel kopya `uploads/{tenant}/conversation-media/{entryId}{ext}` altında kalır.
  NAS veya FTP doluysa yerel yazım yalnız geçici evredir; başarılı uzak yüklemeden sonra silinir
  — kalıcı kopya yalnız `{kanal}/{vatandaşNo}/{dosya}` yolundadır. Kurallar: (1) dosya uzantısı
  **yalnız** MIME beyaz listesinden gelir — `uploads/` kimlik doğrulamasız statik servis edildiği
  için Meta'nın `Content-Disposition` adına güvenilmez, `.html`/`.svg` aynı origin'de XSS olurdu;
  (2) indirme webhook thread'inde çalıştığı için 20 s timeout + 25 MB tavan zorunlu, aşan içerik
  arşivlenmez ama akış bozulmaz; (3) arşiv hatası yalnız `LogWarning` — webhook 200 dönmeye devam
  eder, yinelenen teslimde `RetryMissingMediaArchivesAsync` tekrar dener; uzak hata olursa yerel
  kopya düşüş olarak kalır; (4) `SocialMessagesController.GetMedia` uzak etkinse önce NAS/FTP
  okur (yerel artığı siler), yoksa yerel; **Graph'a düşmez** (NAS'tan silinen dosya Meta'dan
  geri gelmesin). NAS/FTP boşsa yerel-önce + Graph + cache-on-read.
- **Mobil Uygulama Yetki matrisi gridde görünmeyen çifti kaydetmez (#6aaf7d54):** matris
  `TenantSetting.MobileRolePageAccessJson`'da durur ve mobil uygulama `/auth/profile`
  yanıtından okur. Vatandaş Takip bölümü yalnız `SystemAdmin`+`Reporter`, Kurum İçi yalnız
  `SystemAdmin`+`Manager` sütunu gösterir; `normalizeMobileRolePageAccessMatrix` kapsam dışı
  rol/sayfa çiftini koşulsuz `false` yazar (aksi halde yöneticinin hiç görmediği bir yetki
  açık kaydedilirdi). Sütun listesi tek kaynaktan — `mobileRolesForModule(module)`.

## 4. Modallar / UI bileşenleri

- **`.inline-actions` (globals.css) `justify-content` taşımaz → sola dayalı.** Küçük modalda
  butonları sağa istiyorsan açıkça `justify-end`.
- **Modal başlığı altı ayraç konvansiyonu:** `mb-3 border-b border-slate-200 pb-2`
  (örnek: "Görevi Birim İçi Yönlendir" başlığı, TasksPage).
- **Terminal not popup başlıkları:** `İptal Notu` başlığı kırmızı, `Tamamlanma/Tamamlama Notu`
  başlığı yeşil görünür; bu renk `ConfirmDialog.titleTone` ile yalnız ilgili bilgi popup'larına
  verilir (card #1264).
- **Grid'ler boş filtrede başlığı korur:** tabloyu HER ZAMAN render et, boş mesajı `tbody`
  satırı olarak göster (Jobs/Tasks/Incoming).
- **Sarı `.row-attention` grid satırlarında `table-number-cell__priority` siyah kalır**;
  öncelik renk paleti amber zemin üzerinde kullanılmaz (card #1084).
- **Grid Son Tarih Onay Bekleyen (#2590):** `DueDatePill` / `DateCell` boş son tarihte
  `Onay Bekleyen` metni ve takvim ikonu `sky-500` (`#0ea5e9`); tarihli satırların
  warning/danger/reporter tonları değişmez.
- **Ortak bileşenleri kullan:** `DueDatePill`, `DateCell`, `FilterableTh`,
  `SingleSelectDropdown` (openUp), `StatusPill`, `ChannelIcon`. Yeni grid kolonunda yeniden icat etme.
- **Breadcrumb parent segmentlerinde her ifade kendi ikonunu taşır:** ör. `Birimdeki Görevler`,
  `Vatandaş Talepleri`, `Yönetim` gibi ara segmentler metinden önce ilgili lucide ikonunu gösterir
  (card #1251).
- **Vatandaş Talepleri breadcrumb:** `/social` sayfasında `Vatandaş İlişkileri` ara katmanı
  gösterilmez; breadcrumb doğrudan `Anasayfa > Vatandaş Talepleri` olur (card #1262).
- **Login logosu (#2315 / #2318 / #2326):** Login ekranı `appearance.loginLogoUrl` kullanır; boşsa
  `/tire-belediyesi-logo.png`, kayıtlı `/default-institution-logo.png` lumespec wordmark. Login/popup upload
  **Kaydet** sonrası uygulanır. `shell.subtitle` (`Tire İletişim Merkezi`) `font-medium` (#3110).
- **Login logo oval çerçeve (#2316):** desktop `h-15 w-36` (`2xl:h-[4.25rem]`); mobil
  `h-[4.5rem]` (`sm:h-[6.25rem]`).
- **Mobil login Atatürk görseli:** `/header-ataturk.png` (beyaz silüet) sayfa sol üst köşesinde
  `lg:hidden` ile gösterilir; açık login zemininde görünürlük için `brightness-0` (koyu silüet)
  uygulanır. Desktop hero koyu zeminde beyaz silüet kalır.
- **Mobil sol menü belediye logosu:** drawer marka alanında varsayılan 96px kare değil, daha geniş
  `MunicipalitySeal` (yaklaşık 88×176px) kullanılır; Atatürk sol üstte kalır.
- **Mobil login logo çerçevesi yatayda geniş kalır:** kompakt login logo kartının yatay
  padding'i ve kart genişliği daraltılıp kare karta geri döndürülmez; panel viewport içinde biraz
  dışa taşarak genişler, logo etrafındaki beyaz alanda yatay nefes payı olur ve logo boyutu sabit kalır.
- **Sol menüde `/whatsapp` ve `/sms-delivery-approval` alt linkleri `SidebarNavLinkItem.emphasized`
  ile aynı hiza/punto ve renkli ikonla kalır** (`whatsapp.webp` / `sms.svg`); Sms Onayı WhatsApp
  alt başlığı gibi küçük/gri görünmez (card #1085 / #6a6b6c8e reopen).
- **WhatsApp sayfa geçiş performansı (#2417):** `AppShell` içinde nested `Suspense` + in-content
  `PageLoadingFallback` shell'i bloke etmez; sidebar hover'da route chunk prefetch; `CitizenRequestModal`
  lazy; konuşma listesi ilk API turunda açılır, şablon/birim/hazır yanıt `requestIdleCallback` ile ertelenir.
- **WhatsApp `Şablon mesaj ekle` aksiyonunda yalnızca baştaki `+` ikonu yeşildir; buton metni
  nötr slate renginde kalır** (card #1245).
- **Talep oluşturma formlarında adres `Cadde / Sokak` input metni aynı formdaki `Açık Adres`
  textarea metin ölçüsüyle eşleşir**; ana oluşturma sayfası ve WhatsApp vatandaş modalı kompakt
  ölçüleri ayrı korunur (card #1247).
- **Talep Oluştur > Vatandaş Çağrı Talebi Talep Etiketi değeri:** salt-okunur input `text-xs` kalır.
  Input + `Etiket seçiniz` + Etiket ekle **aynı satırda** (`request-tag-create-block` row, #3329).
  Etiket ekle yazısı masaüstü `0.78rem`, mobil `0.68rem`.
- **Talep Oluştur Cadde/No (#3267):** iç/dış talepte Konum Linki Cadde/No ile aynı satırda
  değil — Rutin Görev gibi `coordinatesBelowNeighborhood` + `minmax(0,1fr)_8.25rem`. Kalan
  3’lü satırlarda mobilde Konum alt satıra iner (`.address-street-no-row--with-link`).
- **Birim içi/dışı/vatandaş talep oluşturma formlarının input/dropdown yükseklikleri kompakt
  tutulur**; genel `.field-input` / `.field-select` ölçeği bu istek için değiştirilmez (card #1249).
- **Birim içi talep oluşturma `Bitiş Tarihi` picker'ı yukarı açılır**; diğer tarih picker'larının
  yönü kart istemeden değiştirilmez (card #1248).
- **Talep oluşturma/düzenleme Bitiş Tarihi minimumu:** seçilen gün **bugünle aynı takvim günü**
  ise `now+2s`; farklı gün seçildiğinde saat **mevcut duvar saati** — +2s kuralı günler arası
  taşınmaz (card #2515 reopen).
- **Taleplerim detayında düzenleme modundaki `Talep Başlığı` çok satırlı textarea olarak sarar ve
  aşağı doğru büyür; Talep Bilgileri listesine taşınmaz, sol kartta başlığın görüntülendiği yerde
  açılır. Yatay scroll/input kayması geri getirilmez** (card #1232/#1355).
- **Taleplerim detayında `Talep No` / `Vatandaş Talep No` düzenlenebilir alan değildir:** edit
  modunda da `Talep Bilgileri` listesine ayrı satır olarak geri dönmez; başlık yanında meta olarak kalır.
- **Taleplerim detay ana kartı 3 kolonludur (card #1336/#1335 — Round 182):** kolon1 = `Talep Başlığı`
  bölümü (FileText ikonlu başlık; başlığın YANINDA talep no + turuncu zeminli `Birim İçi/Birim Dışı`
  rozeti sağa yaslıdır ve sığmazsa yine sağa yaslı alt satıra sarar — parantezli tip metni KULLANILMAZ;
  altında Title Case talep başlığı `font-bold` ve SİYAH açıklama metni); kolon2 = `Talep Bilgileri`
  (Info ikonlu) alan satırları — satırlar gridview zebra
  desenlidir, değer metinleri `font-weight: 500` civarında kalır; salt-okunur görünümde `Proje mi`
  satırı `Öncelik` satırının hemen üstündedir; kolon3 = `Süreç`
  timeline. Ayrı `Açıklama` paneli YOKTUR.
  `Talep Yeri / Oluşturan` tek satır başlığıdır; değer alanında talep yeri üstte, oluşturan kişi
  altta `StackedFieldValue` ile gösterilir. Aynı sıra Görevlerim, Birimdeki Görevler,
  Personelimin Görevleri, Birimden Giden ve Birime Gelen görev detaylarında da korunur.
  `Talep Yapılan Birim` ve `Görevi Yapan` ayrı kalır (cards #1592/#1593).
  Vatandaş talebinin ilgili detayları Görevlerim, Birimdeki Görevler ve Personelimin Görevleri
  popup'larında `Vatandaş Adı / Telefon No` değerini de ad üstte, telefon altta
  `StackedFieldValue` ile gösterir (card #1596).
- **Süreç "Talebi Gerçekleştiren Birim Yöneticisinin Onay Tarihi" adımı (cards #1333/#1337/#1345/#1357):**
  birim içi taleplerde hiç görünmez. Vatandaş ve birim dışı taleplerde hedef birim GERÇEKTEN
  onaylandığında (Approved + gerçek decidedAtUtc + görev atanmış) görünür ve onaylayan HEDEF
  birim yöneticisinin adını gösterir. Yönetici tarafından oluşturulan birim dışı aktif taleplerde
  hedef onay öncesinde gri `Onay Bekleyen` adımı durur; hedef yönetici onaylayınca yeşile döner.
  Yönetici birim dışı talebinde hedef onay gerçekleştiyse sıra `Hedef Onay Tarihi` → `Durum / Yapılmakta`
  olmalıdır; bekleyen durumda `Durum / Yapılmakta` daha erken kalabilir.
  `CreateJobCommand` otomatik hedef onayında ApprovedBy/DecidedAt YAZMAZ; gerçek damga
  `CitizenJobTargetApproval.TryRecordTargetApprovalAsync` ile ilk görev atamasında hedef yöneticisi
  adına kesin olarak vurulur (eski yaratıcı veya sahibi-birim-yöneticisi damgalı satırları da düzeltir).
  Eski kayıtların Timeline/yazdırma görünümünde hedef ve sahip onaycı aynıysa gerçek hedef onaycı,
  hedef birimin ilk görevindeki `assigningManagerDisplayName` üzerinden çözülür (card #1595).
- **Timeline `Durum / Yapılmakta` step'i:** yönetici-birim-içi istisnasına ek olarak standart
  kullanıcının Active (onaylanmış) non-citizen taleplerinde de gösterilir (card #1334); standart
  kullanıcı Taleplerim chip metni `Onaylanmış/Yapılmakta Taleplerim`dir.
  Durum değeri `Yapılmakta` veya `Yapılmakta (Geciken)` ise yanına ` / Görevi Yapan` personel
  adı eklenir (card #2772; Görevlerim ve talep detay Süreç).
- **Terminal Süreç `Yapılmakta` katmanı (#2771/#2773/#2774):** Tamamlanmış/İptal/Reddedilmiş (ve
  iptalden geri alınmamış) talep ve görev Süreç’lerinde Tamamlanma veya İptal Tarihinden hemen
  önce `Yapılmakta` durur; yanında ` / Görevi Yapan` (parantez değil, #2780). Altında önceki zaman
  ile terminal zaman `date • time - date • time` (bullet + ` - `). Kapanışta son tarih geçmişse
  etiket `Yapılmakta (Geciken)` olur (#2776). Ayrı `inProgressPeriod` adımıdır;
  `statusContent` bu değeri ezmez. Görev tarafı: Görevlerim + İlgili Görev Detayları.
  Terminal Süreç’te `Son Tarih` Tamamlanma/İptal’den **sonra** gelir (#2785/#2786); aktifte Durum’dan sonra.
- **Süreç tarih/saat punto (#2775/#2779):** tarih-saat ve Son Tarih `0.75rem` (`datetime-value`);
  Durum etiketi aynı. Son Tarih `date • time` (`TimelineDateTimeValue` / ProcessStepDateValue, #2777);
  `dueDateContent` varken tarih bir kez yazılır (#2781).
- **Görevlerim İlgili Talep Adres Tarifi (#2778 / #3327 reopen):** Görevlerim/Birimdeki/Personelimin popup’ta
  `Adres Bilgileri` eşit 3 kolon sola yaslı (`repeat(3, 1fr)`); Mahalle/Cadde/No satır 1,
  Adres Tarifi/Konum Linki satır 2; satır 2 üst boşluk `#2651` korunur.
- **Timeline son aktif pulse:** süreçte turuncu güncel adım varsa o yanıp söner; yoksa son aktif
  yeşil/kırmızı nokta turuncu pulse'ın yeşil/kırmızı eşdeğeriyle yanıp söner (card #1339/#1343).
- **Birime Gelen / Birimden Giden detay Süreç kolonu (card #1527):** flat alan listesi değil;
  Taleplerim ile aynı `JobProcessTimeline` + `buildJobProcessSteps` kullanılır;
  Son Tarih Değiştir / Ek süre talebini gör aksiyonları timeline `dueDate` adımında kalır.
  Standart kullanıcının birim dışı talebi sahibi-birim yöneticisince onaylandıysa hem Birimden
  Giden hem Birime Gelen timeline'ında `Talebin Birim Yöneticisinin Onay Tarihi`, `Durum`
  katmanından önce gösterilir (cards #1603/#1604). Active birim içi/dışı taleplerde turuncu
  `Durum` adımı gösterilir (card #1535). Onay bekleyen (`PendingOwnerApproval` /
  `PendingExternalApproval`) taleplerde Talep Tarihi ile Son Tarih arasına mavi
  `Durum / Onay Bekleyen` katmanı eklenir (`pending` state, card #1535 reopen) — **istisna:**
  `ownerApprovalBeforeStatus` açıkken ve sahip-onay adımı görünürken `PendingOwnerApproval`
  için Durum katmanı eklenmez (sahip-onay satırıyla mükerrer; card #1629). **İstisna (cards
  #1652/#1653/#1655):** birim dışı talepte (yönetici veya standart kullanıcı) sahip onayı
  tamamlanmış ve hedef birim yöneticisi onayı beklenirken tüm detay popup Süreç'lerinde Durum
  katmanı hiç eklenmez — hedef `Onay Bekleyen` adımı yeterlidir. Birime Gelen'de
  `Active` + henüz görev yok kayıtları da aynı mavi Durum katmanını alır
  (`unassignedActiveAsPending`, card #1535).
  `MyRequestDetailMainCard` (Taleplerim / İlgili Talep) sahip onayı gösterirken
  `ownerApprovalBeforeStatus: true` kullanır — yönetici-oluşturmuş taleplerde sahip onay
  adımı `Durum`dan önce gelir (card #1636).
  Sahip-birim onayı tamamlanmış fakat hedef-birim onayı bekleyen birim dışı talepte, standart
  kullanıcı Taleplerim ve Birimden Giden timeline'ı turuncu `Durum`dan hemen sonra mavi
  `Talebi Gerçekleştiren Birim Yöneticisinin Onay Tarihi / Onay Bekleyen` adımını gösterir;
  hedef onaylanınca bu sentetik bekleyen adım gösterilmez (cards #1603 reopen/#1606).
  **Güncelleme (cards #1641/#1642/#1645):** Birime Gelen / Birimden Giden'de otomatik hedef damgası
  + sentetik `Onay Bekleyen` birlikte gösterilmez (mükerrer yok). Sentetik / gerçek
  `Talebin|Talebi Gerçekleştiren Birim Yöneticisinin Onay Tarihi` değeri `Onay Bekleyen` ise
  başlık+değer+gösterge mavi (`pending`) — süresi geçmiş taleplerde mavi uygulanmaz (card #1645).
- **Süreç Durum katmanı rengi (cards #1643/#1644/#1645/#1651/#1659):** `Durum / Onay Bekleyen` ve
  `Durum / Yapılmakta` mavi (`pending` / `text-sky-500`) — card #1651/#1659, #1645'in Yapılmakta-
  turuncu kuralını geri alır. Görevlerim / Birimdeki / Personelimin Görevleri görev Süreç
  timeline'ı da aynı kuralı kullanır (card #1659). `Durum / Geciken` (birleşik etiket dahil) turuncu
  (`current`) — card #1644.
  **Güncelleme (card #1646/#1647/#1650 reopen):** birim içi/dışı süresi geçmiş aktif Durum metni
  yalnız `Yapılmakta` veya yalnız `Geciken` olmaz; `Yapılmakta (Geciken)`
  birleşik etiketi kullanılır. Vatandaş talebi grid + popup Durum overdue da diğer
  grid'lerle aynı: `Yapılmakta` + alt satır `(Geciken)` (`GridStatusLabel`, #2574).
  Süreç Durum aynı iki satır (sol hizalı). Backend/WhatsApp metni yalnız `Geciken`
  kalır.
  Vatandaş talebinde `İşleme Alındı` metni korunur (Onay Bekleyen'e
  çevrilmez); grid Durum hücresinde kanal ikonu önde gelir (card #1650).
  (Talepler/Taleplerim/Görevler/Görevlerim Süreç kolonu + Birimdeki Görevler İlgili Talep
  Süreç kolonu + ilgili grid durum etiketleri).
- **Üst düzey (Reporter) görev vurgusu (card #1648):** Birimdeki Görevler (ve Görevlerim ailesi)
  gridinde Reporter-kaynaklı talepten gelen görevlerde `Başlık` + `Görevi Yapan` turuncu
  (`#f97316`); detay popup'ta aynı alanlar da turuncudur.
- **Görev Bilgileri İptal/Tamamlama Notu renkleri (card #1638):** `İptal Notu` etiket+değer
  kırmızı (`text-red-600`), `Tamamlama Notu` etiket+değer yeşil (`text-emerald-600`).
- **Görsel ek ikonu (cards #1637/#1637 reopen):** JPG/PNG eklerde `SimpleImageAttachmentIcon`
  (sade çerçeve + dağ çizgisi; Lucide `Image`/`FileImage` değil); ikon boyut sınıfları
  (`size-3` / `size-3.5`) değişmez.
- **Düzenleme placeholder fontları (cards #1615/#1639):** Son Tarih DateTimePicker placeholder
  + seçili değer `0.6875rem`; adres Mahalle/Cadde/Açık Adres placeholder'ları aynı ölçüde.
- **Görev Detayları altındaki Süreç kolonu (card #1527 reopen):** `MyRequestTaskDetailsSection`
  içinde de flat liste değil; görev düzeyinde `JobProcessTimeline` (Görev Tarihi → Durum/Son Tarih
  veya terminal tarih) kullanılır — Taleplerim / Birime Gelen / Birimden Giden ortak. Görev
  Tamamlama/İptal Notu (ya da aktif görev Açıklaması) Süreç kartının önünde yer alır.
- **Görevlerim ailesi ilgili talep öncelik/proje satırları (card #1658):** Görevlerim, Birimdeki
  Görevler ve Personelimin Görevleri popup'larında `Öncelik` ile `Proje mi` ayrı satırlardır;
  `Proje mi`, `Öncelik`in hemen altındadır (birleşik `Öncelik / Proje mi` kullanılmaz).
- **Dashboard pie lejant scroll (card #1704 / #6a930a33):** `PieChart` lejantında satır sayısı
  `> 5` ise `overflow-y-auto`. Mobilde kutucukta ilk bakışta en fazla 5 satır
  (`max-height` 5 satır hesabı); 6. satır kaydırılır.
- **Dashboard status pie chart dönem filtresi (card #1662):** pie chart sorguları üst kartlarla
  aynı şekilde yalnız `CreatedAtUtc` dönem aralığını uygular; dönem dışı açık/gecikmiş kayıtları
  OR ile eklemez.
- **Dashboard üst kart ↔ pie bekleyen dilimi (#2350):** `GetDashboardQuery` sayıları pie chart
  `pending` dilimiyle aynı kuralları kullanır — son tarihi geçmiş kayıtlar bekleyen sayısına
  dahil edilmez; talep bekleyen dilimi Draft/PendingOnay/Revision (yönetici dış onay dilimi
  yalnız PendingOwner/PendingExternal). **EF çeviri:** bu kurallar LINQ içinde satır içi
  ifade olarak yazılmalı; `CountAsync` içinde statik yardımcı metot çağrısı kullanılmaz (#2350 reopen 500).
- **Yönetici pie chart sırası (#r507):** `Personelimin Görevleri` → `Personelimin Görevi Çözme Süresi (Gün)`
  (sonra Görevlerim / giden-gelen). `Birimdeki Görevler` ve `Talep Önceliği` pie'ları kaldırıldı (#2521).
- **Görev Bilgileri üst metası ve alan sırası:** Görevlerim/Birimdeki Görevler/Personelimin Görevleri
  detayında bağlı talebin `Öncelik` etiketi/değeri `job-detail-card-title--spread` ile Görev Bilgileri
  başlığının sağ border'ına yaslanır; renk `getPriorityColorClass` ile grid Talep No altı Öncelik
  ile aynıdır (#2002): Normal sarı, Yüksek turuncu, Çok Yüksek/Kritik kırmızı.
  Talep Bilgileri / Görev Bilgileri başlık altı border çizgisi, yanındaki başlık+meta / Süreç
  başlık border'ıyla aynı yatay hizada kalır (`min-height` on section headings; card #1660).
  İlgili Görev Detayları'nda Görev Bilgileri ↔ Süreç border'ı tek satır başlık
  yüksekliğinde hizalıdır; görev no + tip rozeti absolute sağ üstte border'ı
  aşağı itmez (card #1664 reopen). Kart başlık metni (Süreç vb.) ikon kutusuyla
  aynı düşey hizadadır (`job-detail-card-title__label`; card #1665 reopen).
  Detay kolon başlık altı border'ları metne biraz daha yakındır (`padding-bottom: 0.3rem`,
  grid `min-height: 3rem`; card #1665) — kolonlar arası hiza korunur.
  Süreç timeline listesi başlığın altında `0.9rem` üst boşlukla başlar (card #1672 reopen).
  Detay popup bold kart/bölüm başlıkları `0.875rem` (card #1686 reopen — biraz büyüt,
  çok değil). Talep/Görev Bilgileri etiket `0.75rem`, değer `0.8125rem` (card #1688);
  yönetici notu / ek boş durum metinleri `0.75rem` (#1687).
  Boş ek metni `Talep için ek bulunmamaktadır.`;   yükleme etiketi `Dosya / Görsel Ekle (isteğe bağlı)`
  (card #1690 / #3997). Birimden Giden detayda ek yükleme yok — salt okunur + boş metin (card #1689).
  Taleplerim **Yapılmakta Olan Taleplerim** detay popup’ta **Düzenle** yok
  (`MyRequestDetailModal` `onEdit`/`showEditDisabled` kapalı, #4001 r2).
  Yapılmakta scope chip mavi (`scope-chip--in-progress`); Geciken turuncu
  (`scope-chip--overdue`) — cards #1693/#1695. Birime Gelen'de Onaylanmış → Yapılmakta →
  Geciken sırası; Onaylanmış grid `approvedAtUtc` desc (cards #1694/#1695).
  Tümü chip’inden sonra `|` + Birim İçi / Birim Dışı / Birim İçi/Birim Dışı (varsayılan sonuncusu,
  Taleplerim `filters.requestFlow` chip’leri, #3111) — yalnız `isModuleUsable('internal')` iken (#3355).
  Birime Gelen breadcrumb `?status=` ile sekme adını takip eder (card #1696).
  Standart kullanıcı Taleplerim `Onaylanmış/Yapılmakta Taleplerim` chip'i mavidir
  (`scope-chip--in-progress`, card #1698) — sarı `approved` chip'i yönetici Onaylanmış'ta kalır.
  Birime Gelen Onaylanmış: `approvedAtUtc != null` ve tamamlanmış/iptal/yapılmakta değil
  (#2826); hedef onay bekleyen (Talebi Gerçekleştiren Onay Bekleyen) + sahip onaylı
  İşleme Alındı VT Onay Bekleyen'de (#2823). Onay Bekleyen: sahip onay
  bekler + personel ataması bekler + sahip onaysız VT İşleme Alındı; `PendingExternalApproval`
  yalnız Onaylanmış'ta. Onaylanmış grid **Son Tarih** sütunu yok, **Durum** + **Onay Tarihi**
  Birime Gelen Onaylanmış grid **Son Tarih** sütunu yok, **Durum** + **Onay Tarihi**
  (#2825). Birime Gelen **Geciken** grid: **Durum** Son Tarih'ten önce (#2829). Onay bekleyen +
  son tarih geçmiş: Durum `Onay Bekleyen` + alt satır `(Geciken)` (#2831/#2898, Geciken filtresinde
  de); detay popup tek satır `Onay Bekleyen Geciken` (#2832). Süreç'te sahip/hedef onay tarihi
  `Onay Bekleyen` ve Gecikti mi Evet ise metin ve nokta kırmızı; satır/başlık zemini kırmızı
  değil (#2897 reopen). Birime Gelen
  sayfa içi Onay Bekleyen scope chip'inde rozet yok — sayı yalnız sol menüde (#2830). Birimden
  Giden **Geciken** grid: **Oluşturan** yok; Gittiği Yer sonrası **Durum** (#2828). Birimden Giden
  Geciken'de `Yapılmakta (Geciken)` alt satır `(Geciken)` gösterilir ve punto biraz küçülür (#3989).
  Birimden Giden Onaylanmış da tamamlanmış/iptal/yapılmakta hariç (#2826).
  Birimden Giden chip `approved` metni **Birim Dışı Onay Bekleyen Talepler** (#3988).
  Birimden Giden chip sırası: Bekleyen, Birim Dışı Onay Bekleyen, Yapılmakta Olan, Geciken (#6ad47430).
  Birime Gelen Onaylanan: `İşleme Alındı` (hedef yönetici onayı yok) satır yok (#3986).
  Birime Gelen Yapılmakta / Geciken / Tümü İşlemler'de yalnız Detaylar (#3990).
  Birime Gelen Onaylanan header paging gibi boydan boya (`width:100%`; boş durum `colSpan` =
  gerçek sütun sayısı 8 — fazla sütun başlıkta hayalet alan açar, wrapper yaması YOK, #3991 r4). Birime Gelen Tamamlanan `Görevi Yapan` değeri biraz büyük (#3992); Yapılmakta
  `Görevi Yapan` değeri de normal ikincil grid metninden az büyük (`0.84rem`, #4019).
  Birime Gelen yeni talep sesi yalnız nav rozeti hook'undan (sayfada ayrıca id-hook YOK, #4021). Grid Durum `Onay Bekleyen` hapı = `.scope-chip--pending.active` grisi (#4020). Taleplerim detay düzenleme: `myRequestsEditStyle` (turkuaz Düzenle, VT adres düzeni, ince Dosya ekle, #4022).
  Yönetici Notu çok yazarlı (#4024): `jobmanagernotes` (job+yazar tekil); `POST /jobs/{id}/manager-note` çağıranın KENDİ notunu ekler/değiştirir/siler (boş=sil). `Job.ManagerNote` yalnız birleşik salt-okunur metindir, düzenleme kaynağı DEĞİL. Sayfa Yetkileri: rol kısıtı `PAGE_ROLE_RESTRICTIONS` (rolePageAccess.ts) — yeni sayfa kısıtı oraya, UI'da `isRolePageConfigurable`; Ekrana Yansıt ayrıca `canUserAccessPage` (Bilgi İşlem birimi). Yönetici anasayfa pie sırası `MANAGER_DASHBOARD_CHART_ORDER` (#4032).
  Detay popup'larında pasif (disabled) aksiyon butonu GÖSTERİLMEZ (#4034); grid satırlarındaki pasif butonlar kalır (#729). Birim dışı (`ExternalUnit`) talepte hedef birim yöneticisi onayladıysa sahip/oluşturan taraf iptal edemez — hem FE hem `CancelJobCommand` (#4033); hedef birim Birime Gelen'den iptal edebilir.
  Birim dışı talep en fazla 1 kez yönlendirilir; ilk yönlendirme talep sahibine ise sahip birim 1 kez daha yönlendirir (#4038, sayım `JobTargetForwarded` audit `Details`'inden — format `From=.. To=..` bozulmamalı). FAB yığınında boş sarmalayıcı div gizlidir (`:empty`) — yeni FAB eklerken boş render sarmalayıcıya boşluk bırakma (#4005 r3).
  Yönlendirme gösterimi (#4039/#4042/#4043): `Talep Yönlenme Sebebi` yalnız sebep metni; `forwardCount>=2` ise satır yok. Talep Yapılan Birim: forwardCount=1 → yönlendiren birim, ≥2 → güncel hedef (`formatJobDestinationsWithAssignees`). Bildirimde `Talep No:` öneki yok (#4041). Onayla ve Personel Ata: liste varsa seçimsiz Onayla pasif (#4040).
  e-Devlet Faaliyet Planı: tip adı ≤100, açıklama ≤400 (FE+`EDevletCommands/EDevletPlanCommands` validator; DB text/4000 yeterli); Mahalle/Cadde dropdown'ları CBS tabanlı, No yok (`hideStreetNo`); tip adı ve açıklama sentence-case (`toSentenceCaseTr`) (#4050-#4055). Liste grid başlığı `edevlet-plans-table` ortak başlık CSS listelerinde olmalı (#4049). Görev detayı: yeniden Tamamlanan/İptal olan görevde ikinci Durum Değişikliği satırı (#4045).
  e-Devlet Faaliyet Planı: Mahalle zorunlu değil, seçilirse Cadde zorunlu (FE+validator, #4056); liste kolon sırası No, Tip, Tarih, Açıklama, Mahalle, Cadde (#4057). İncelemeye Gönder: aynı birime bekleyen inceleme varsa onaysız bilgi popup'ı (#4059). Bildirimli FAB'larda `fab-notify-ripple` (#4060).
  e-Devlet liste: banner kicker = seçili chip metni; kolon sırası No, Tip, Açıklama, Tarih, Mahalle, Cadde (#4057/#4065); Faaliyet Tipi Sil onaylı popup (#4066); mobil kuralları `edevlet-*` sınıflarında globals.css sonunda. FAB halkası `fab-notify-ripple` (+`--internal`), süre 2.3s (#4060/#4061).
  Birimler gridinde ilk sütun Sıra; `.departments-table` genişlikleri nth-child ile (Sıra 3.5 | Ad 20 | Müdür 12 | Sorumlular 14 | İşlemler 16.5rem) — sütun eklerken kaydır (#4037). e-Devlet tip satırı: `edevlet-type-actions` (masaüstü `md:contents` + 6.25rem eşit, mobil eşit üç) (#4073/#4067).
  Düğme içi simgeler flex'te ezilir: ikonlu butonlarda simgeye `shrink-0` ver (e-Devlet tip butonları, #3979/#4067). Görsel ölçü kartlarını doğrularken derlenmiş `dist` CSS'iyle statik deney sayfasında `getBoundingClientRect` ölç (zoom 0.9 hesaba katılır).
  Aynı adla kayıt engeli (FE, `utils/duplicateNameDialog.ts`): e-Devlet faaliyet tipi, Talep etiketi, Kişisel şablon — başlık çizgili bilgi popup'ı, TR küçük harf duyarsız; backend benzersizlik kuralı YOK (#3971/#3978). Ekleme başarı toast'ı `emitPageToast` (#3976/#3977). e-Devlet Planları Listesi'nde `Detaylar` her satırda (iptal dahil) aktif; popup `EDevletActivityPlanDetailModal` (Talepler detay kabuğu, #6ac0cd78). e-Devlet plan düzenlemeleri `edevletdailyactivityplanedits` tablosunda tutulur; yalnız değişiklik varsa satır eklenir, popup Düzenleyen/Düzenleme Tarihi (>1 düzenleme → Düzenleyenler butonu) buradan gelir; plan durumu etiketleri Aktif/Pasif (grid pill: Aktif yeşil, Pasif kırmızı); grid'de Adres Bilgisi tek sütun (#6ac21381/#6ac2187b). Tarih+saat gösteriminde bullet `ui/date-time-text.tsx` ile (DateCell dahil); mobilde plan popup boyutu Taleplerim detayla aynı; Adres Bilgisi boşsa tek `—` (#6ac24605/#6ac24eb9/#6ac24d2d). Plan popup'ta Düzenleyen her zaman `Düzenleyenler` butonu (işlem+değişiklik listesi, #6ac2138158); Birim Talep Haritası sayfası yok (#6ac27946); Anasayfa-Birimler Reporter: Taleplerim pie'ı yok, Mahallelerdeki Tüm Talepler + e-Devlet Günlük Faaliyet Planları pie'ı var (#6ac278bb/#6ac2799b/#6ac0ccf8); Ekrana Yansıt'ta bildirim sesi yok (#6ac2796f); vatandaş durum mesajında talep başlığı Title Case (#6ac27c9b). Gradyan başlıklı grid içeren popup'larda gövdeye `overflow-y-auto` verme: `.detail-modal-shell > .overflow-y-auto` transform alır ve `thead th` gradyanı sütun sütun bölünür; pie popup'ları gövde `overflow-hidden` + `dashboard-drilldown-table-wrap`/`-hscroll` kullanır (#6ac2a924). Popup kart sırası: Faaliyet Bilgileri / Açıklama / Adres Bilgileri; Aktif durum yeşil; üç başlık aynı `--spread` yapısı (çizgiler hizalı), düzenlemede dropdown `2.3rem` (#6ac212f9/#6ac21373/#6ac21383). Grid İşlemler'de yalnız Detaylar var (Düzenle/İptal Et popup'ta; geçmiş tarihli planda popup Düzenle gizli, #6ac2121c/#6ac21252); Faaliyet Bilgileri ilk satır Oluşturan (#6ac20f3b). Popup'ta Düzenle (koyu turkuaz) Tip/Durum/Mahalle/Cadde/Açıklama'yı yerinde değiştirir; plan durumu `Status` ile güncellenir, iptal plan yalnız Aktif'e döndürülürken düzenlenebilir; Açık Adres ve Faaliyet No satırı yok (no başlığın sağında) (#6ac20d67). Etiket/şablon adı ilk harf büyük + aynı adlı etiketler tek kayıt (migration `NormalizeRequestTagAndTemplateNames`, #6ac20baf/#6ac20c40). Etiket adı / şablon mesaj metni ilk harf TR büyük kaydedilir (#4075); e-Devlet tip butonlarında ikonlar `size-4 shrink-0` (Düzenle dahil, #3979/#4067).
  Birime Gelen banner alt yazı: `Birim içi/dışı gelen talepleri durumlarına göre takip edin.` (#3996).
  Birimden Giden: yalnız **tüm** Target=Owner ise satır yok; en az bir dış Target varsa giden’de kalır (#3995/#3999).
  Taleplerim Birim Dışı Onay Bekleyen satırı Giden `approved` chip’te de görünür (#3999).
  Birime Gelen Onaylanmış grid İşlemler'de `Onayla` yok (#1703). Birim içi onaylanmış
  (Active/Waiting/Assigned/InProgress/PendingCloseApproval) satırda **İptal Et pasif**
  (#3276; Geciken/Yapılmakta/Tümü/Onaylanmış). Birim dışı gelen, sahip onayından sonra
  veya otomatik hedefe düşünce hedef birim müdürü `CancelJob` ile iptal eder — yetki
  `ManagesDepartmentAsync` (Role=Manager + birincil birim / müdür / vekil), yalnız
  `ManagerUserId` değil (#3277). İptal Talepler gridinde `Görevi Yapan` yok (#2900). Onaylanmış grid'de `Görevi Yapan` / `Görev Sahibi` sütunu yok
  (#6a6ca0bc). Onay Bekleyen varsayılan sıra: dış birim `ownerApprovedAtUtc` desc,
  birim içi `createdAtUtc` desc (#6a6c9edc).
  Görevlerim/Birimdeki Görevler `Geciken` chip turuncu `scope-chip--overdue`
  (card #1701; mavi `in-progress` değil). Overdue rozeti bildirim zili rozeti gibi köşede
  (`right/top: -0.35rem` / `top: -0.45rem` hafif yukarı — #2551 reopen), `z-index: 30`;
  `.scope-chips` z-index 3 — banner üstüne taşan rozet banner'ı ezer (#2555).
  `incoming-requests-page` daha sıkı `page-stack` gap + çip `margin-top: 0.2rem` (#2555 reopen).
  VTY / Standart / Müdür / Personel sol menüde Anasayfa sonrası kalın ayırıcı,
  Mesaj Onayı altındakiyle aynı (`separatorAfter`, #3993).
  Desktop sidebar marka metni (`shell.subtitle`) logo altında `gap-3.5` + hafif `pt`
  ile bir kademe aşağı hizalanır (card #1699); boyut `text-sm` kalır (#1692).
  **Birim yöneticisi menüsü (#2553):** `SidebarNav` `compactLabels` — uzun çok satırlı başlıklar
  küçük punto + satır kırılımı; `/citizen-message-approval` diğer çok satırlı öğelerle aynı
  `text-sm` (#2553 reopen); emphasized nested linkler negatif margin genişletmesi yapmaz;
  scroll alanı `overflow-x-hidden`.
  Header: **Personel Dahili No ara…** solda (tüm kullanıcılara görünür — card #1779),
  **Sistemde ara…** sağda; her ikisi de en az 3 karakterde arar. Personel araması yalnız
  `DisplayName` eşleşir (card #1780); Türkçe karakter / i-ı katlamalı arama (card #1791);
  textbox’a yalnız harf+boşluk (card #1776 reopen);
  X ile temizleyince “Personel” paneli kapanır (card #1781); sonuç `Ad - Dahili` /
  `Birim - Ünvan` (dahili boşsa `Ad - Dahili No Yok` — #r503/#r504); “Personel” başlığı büyük ve yeşil,
  birim/ünvan metni bir kademe büyük (card #1778). Sistemde ara yalnız sol menüde yetkili sayfa
  scope’larını çeker
  ve sonuç grup başlığı menü adıyla aynıdır (`Taleplerim` / `Görevlerim` /
  `Birime Gelen Talepler` … — `nav.jobs` kullanılmaz; cards #1782/#1783);
  eşleşme yalnız talep no / VT no / görev no / bağlı talep no / talep-görev başlığı / vatandaş adı / telefon
  (birim, atanan, kullanıcı, birim listesi yok — #3171/#6a9275b5); `Phone` etiketi `Çağrı`,
  sosyal satırda `@` yok, kanal ikonu kanal adının solunda (#3168/#3169).
  Kanal etiketinden sonra ` • ` + talep durumu yalnız
  `İşleme Alındı` / `Onay Bekleyen` / `Yapılmakta` / `Tamamlandı` / `İptal`
  (`İşe dönüştürüldü` yok — #6a9268a9).
  Operator ve SystemAdmin dışında vatandaş talebinde kanal ikonu başlığın solunda
  (kanal yoksa `Phone`/`Çağrı` yedek — #6a92739b);
  Görevlerim / Birimdeki Görevler alt satırı yalnız görev durumu (#3170).
  Header Personel/Sistemde ara placeholder `text-xs` + `placeholder:font-light` (#6a926f4e / #6a92f91b).
  talep/görev sonucuna tıklanınca `jobId`/`taskId` ile ilgili sayfada
  detay popup açılır (card #1766).
  Kurum İçi Mesajlar personel aramasında (≥3 karakter) satır başlığı da `Ad - Dahili` /
  `Ad - Dahili No Yok` (#r504).
  Banner `page-kicker` title case (`capitalize`). Anasayfa metrik etiketleri title case
  (`capitalize`, ALL CAPS değil — #6a92852e yeniden).
  Yönetici/personel metrik başlıkları `whitespace-nowrap` — «Geciken Taleplerim» kırılmaz (#6a92acaa).
  Vatandaş Talepleri sayfası yetkisiyle `getJobs(all, Citizen)` listesi de aranır; ad/telefon/VT no
  eşleşmesi `jobId` ile `/social?jobId=` açılır (#3897). Sosyal mesaj satırı aynı `jobId` için
  tekrarlanmaz. Vatandaş işi sonuçlarında (Operatör ve diğer yetkiler, Birime Gelen dahil) başlık
  vatandaş adı, sağda VT no, alt satır telefon (#3897 r4). Vatandaş Talepleri sonuç başlığının
  **sağında** `VT-2026-155` (#3897 r3; başlığa önek yok).
  Vatandaş işi durum satırının **sağında** talep başlığı (`job.title`) yeşil
  (`--color-primary`) (#3901).
  Ad/telefon **contains** (telefon `+90` / `0554` / `554`; rakam eşiği 2 — #3898).
  Sistemde ara sosyal satır durumu bağlı Job’dan gelir (`getJobs(all, Citizen)`);
  Completed → `Tamamlandı` (#6a9268a9). Operator/SystemAdmin dışında kanal ikonu başlık solunda;
  kanal eşlemesi `getSocialMessages` ile (#6a92aaca).
  Sistemde ara kanal • durum bullet `0.62em` (#6a92dd81).
  Sistemde ara kanal ikonu vatandaş kaynağını `isCitizenRequestJob` (requestType **veya**
  sourceType) ile bulur — `requestType === 'Citizen'` şartı yetmez, WhatsApp talebi
  `ExternalUnit` da olabilir. Sosyal liste yetkiden dolayı boş gelirse kanal `sourceType`’tan
  türetilir (`SocialMessage`→WhatsApp, `EDevlet`→EDevlet, diğer→Phone); ikon **null olmamalı**.
  İkon başlık `span`’ının içinde (ayrı kolonda `self-center` iki satırın ortasına kaçıyordu).
  Desktop pie yuvarlak 110px; iç sayı 18.5px/700, «toplam» 13.5px/500 (#6a92b566).
  Mobil pie 96px; iç sayı 19.5px / «toplam» 12.5px (#6a92f964).
  Mobil pie lejant gap 0.45rem; max-height 5 satır hesabı — 6. görünmez (#6a930a33).
  Mobil lejant sayısı ile dikey scroll arası `padding-right: 0.65rem` (#3269).
  Anasayfa yönetici 6’lı metrik satırı `gap-x-8` (eskiden `gap-x-3` — oklar buradaydı).
  Anasayfa pie ızgara `gap-y-6 gap-x-16` (#6a92852e).
  Anasayfa/Vatandaş Paneli/Birimler/harita `PieLegendSearch` min-height 1.8rem (header ara değil) (#6a92692b).
  Mobil header Çıkış `height` 1.95rem, `padding-inline` 0.7rem (#6ab42290); ikon-metin `gap` 0.2rem (#6a920226). Yükseklik değişmez.
  Mobil `/whatsapp` Birim seçiniz: `0.95rem` + `min-height`/`padding-block: 0`
  (`.field-select` `min-height` height’i eziyordu).
  Sistemde ara `jobId`/`taskId` ile detay açılır; thead `background-attachment: fixed` (#r447;
  #6a928f47 geri alındı).
  Bildirim modal başlangıç placeholder `Başlama tarihi`; tarih font-weight 400 (#6a92b641).
  Mobilde “Canlı özet” / “Canlı harita” / `.live-summary-kicker` gizli; kicker boşluğu banner
  yüksekliğinden düşer (#6a91fea5/#6a91feaa).
  Banner Ara… tarih sütunlarında eşleşmez (#6a92a69b).
  Birime Gelen / Birimden Giden banner `page-kicker` seçili scope chip metnidir;
  `page-title` bölüm adı kalır (card #1700; Taleplerim ile aynı).
- **Ayarlar banner `page-kicker` seçili tab metnidir** (`Kurum`, `Görünüm`, …);
  `page-title` `Ayarlar` kalır (card #1708). Ayarlar’da `Vatandaş Akışı` tab’ı yok (card #1707).
- **Giriş ve çıkış Sistem Log'dadır** (`ApplicationUser` / `Login` / `Logout`) ve aynı kayıt syslog'a gider (#6ad48709).
  Çıkış, bearer varsayılan şemada `User` boş kaldığı için oturum çerezini ayrıca doğrular.
- **Üst düzey yönetici, hedef birim henüz onaylamamış birim dışı talebinde Düzenle görür** (Taleplerim bekleyen, #6ad48cb7). Tamamlanan ve yapılmakta olan taleplerde Düzenle yok.
- **WhatsApp'tan vatandaş talebi oluşturma konuşması** giden durum ifadelerini WhatsApp sayfasıyla aynı renkte boyar (#6ad4888c).
- **Log sayfası üç sekme:** Sistem Log (`Department`/`ApplicationUser`/`TenantSetting`/diğer),
  Talep Log (`Job`), Görev Log (`WorkTask`/`Task`); banner `page-kicker` seçili sekme (card #1710).
  Sekmeler `tab-bar`/`tab-button` kullanır; `scope-chip` ile aktif görünüm bozulmaz (card #1712).
- **Log grid standart:** `FilterableTh` + kolon filtre/sort + `TablePagination`; **Varlık sütunu yok**
  (card #1713 reopen). Talep/Görev Log İşlem etiketleri bildirim `ActionTitle` ifadeleriyle aynı
  (`Görev atandı`, `Görev İptal Edildi`, `Rutin görev oluşturuldu` — ham action kodu yok).
  Detay sütunu bildirim `FormatNote` ile aynı sadeleştirme: teknik `Status=/Targets=/CreatedTasks=`
  ham dump yok; varsa yalnızca lokalize durum (card #1713 Detay).
  Tarih hücresi `DateTimeText`: saat önünde küçük dairesel bullet (#4164). Sistem, talep, görev, SMS ve e-posta log gridleri aynı.
  Arama kutusu sekme çubuğunun altında, Sistem Log sekmesinin hizasında; tarih aralığı banner’da kalır.
  Kutunun görünümü Kullanıcılar aramasıyla aynı: `citizen-directory-search-input field-input`, solda
  arama ikonu, genişlik `%25` / `10–20rem` (#4301).
  Arama tüm sekmelerde gridde görünen metni (tarih dahil) `toLocaleLowerCase('tr')` ile tarar (#4301).
  Vatandaşa Giden SMS ve Mail Log Tarih kolonu `min-w-[9.5rem]` ve tek satır (#4164 r2).
  Log grid Tarih verisi `.audit-log-date` ile biraz küçük (`0.8rem`, #4164 r3).
- **Nav/UI “Birimler”:** `nav.departments` ve departments.* metinleri “Birimler/Birim”dir;
  “Departman(lar)” kullanılmaz (card #1487). Sol menü yönetim bloğu sırası: Ayarlar → Log →
  Kullanıcılar → Birimler (#3939; Birimler ile Log yer değiştirdi). Sayfa Yetkileri yönetim satırları
  aynı sıra: Ayarlar → Log → Kullanıcılar → Birimler (#3947).
  “Departmanlar” geri gelmez (card #1723).
- **Yeni birim formu LDAP birim çekebilir:** LDAP açıksa Manual|LDAP segmented; LDAP listesinde
  yalnız birim adları. Oluşturma formunda Tür/Müdür/Sorumlular yok — varsayılan tür `Birim`
  (card #1714/#1720). LDAP oluşturmada `SourceType=Ldap`. “Anlık LDAP Birim Senkronize Et”
  yalnız listeyi yeniler / doldurur (`GET /users/directory-departments` — **yalnız
  `physicalDeliveryOfficeName` attribute**; OU ve `department` attribute'u artık dahil
  değil — card #1838; kullanıcı displayName limitine takılmaz) — kayıt **Oluştur** ile eklenir;
  senkron otomatik `createDepartment` çağırmaz (cards #1717/#1730). “Tüm LDAP Birimlerini Ekle”
  ConfirmDialog (`Ekle`) ile eksik birimleri toplu oluşturur (card #1336). Dizin kullanıcı
  araması `department` / `physicalDeliveryOfficeName` alanlarını da tarar. LDAP birim
  düzenleme formu
  müdahale edilemez; Tür yalnız `Birim`/`Administration` (card #1719). Düzenle Tür
  default `Birim`, mevcut `Administration` korunur (card #1720). Yönetim seçilince müdür
  etiketi `Yönetici`.
- **SMS sağlayıcı dropdown (#6a6ef1a7/#6a6efa2c):** listede `Custom` yok; varsayılan seçim
  boş → placeholder `SMS sağlayıcısı seçiniz` (`SmsProvider.Unspecified`, NetGSM'e düşmez).
  `Teknormart` enum / `Teknomart` etiket listede (#3340); REST `POST /sms/create` + Basic Auth (#Teknomart).
  Paket `title` alanı her API çağrısında benzersiz olmalı (ms + alıcı son 4 hane + rastgele
  suffix); eski saniye-bazlı başlık aynı saniyede farklı taleplerde de `ERR_SMS_PKG_DUPLICATION`
  veriyordu.
  Entegrasyonu olmayan sağlayıcı uyarısı: "…Destek talebinde bulununuz."
  Kayıtlı `Custom`/`JettMesaj` hâlâ seçenek olarak görünür.
- **SMS şifre alanı (#6a6efd02/#6a6f06f8):** kayıtlı parola varken input değeri `********`
  (maske API'ye gitmez; null = mevcut şifre korunur). `Kayıtlı şifreyi sil` checkbox yok.
- **Asistel gonderimTarihi (#6a6efc64):** boş string 108 hatası verir; anlık gönderimde
  Europe/Istanbul `ddMMyyyyHHmmss` gönderilir.
- **Asistel başarı yanıtı (#6a60a552/#6a6f16da):** `100` ve `100:transactionId` başarıdır;
  kullanıcı metni `SMS başarıyla gönderildi.` (eski: sunucuya yüklendi).
- **Çağrı terminal SMS notu (#6a6f0814/#6a6f0928/#6a6f234d):** Operatör Sms Onayı gönderiminde
  `{GönderilenBirim}` değerinden önce `\n\n`; ardından `\n\n{not}` ("Not" etiketi yok).
- **Terminal not ilk harf (#6a6f233d):** talep iptal / görev tamamlama / görev iptal notu
  `TurkishText.EnsureLeadingCapital` (TR kültürü); SMS/WA gönderiminde de uygulanır.
- **WA non-terminal birim boş satırı (#6a6f2518):** İşleme Alındı/Yapılmakta WA mesajında
  birim adından önce `\n\n` (çağrı SMS ile aynı helper).
- **WA terminal not (#6a6f24e7):** tamamlandı/iptal mesajından sonra `\n\n` + not metni;
  ayrıca `{GönderilenBirim}` öncesi `\n\n` (release yolu).
- **Talep Oluştur alan başlıkları (#3998):** `.request-form--readable .job-field-label` 0.8rem.
- **Talep Oluştur ilk harf (#6a6f496e):** Birim İçi/Dışı/Çağrı formlarında başlık, vatandaş
- **Birim Dışı dosya dropzone (#6a6f2982):** `min-h` 4rem→3.25rem, dikey padding azaltıldı.
  adı ve açıklama blur/submit'te yalnız ilk harf TR büyük (`ensureLeadingCapitalTr` /
  `ensureLeadingCapitalRichText`) — title-case değil.
- **Pie yazdır VT No (#6a6f46e6):** Vatandaş Talep No kullanan pie yazdırlarında
  `stackRequestNoHeader` → "Vatandaş" / "Talep No" iki satır.
- **Reporter birim VT pie (#6a6cdec6):** Anasayfa-Vatandaş'ta "Birimlerde İşleme Alınan /
  Yapılmakta / Tamamlanan Talepler"; yalnız VT; dilim popup mahalle pie standardında.
- **Talep Oluştur doğrulama (#6a6ef103):** kırmızı `.error` kutusu `error--create-request`
  ile `1rem` punto (global `.error` 0.88rem kalır).
- **Kurum sekmesi 2×2 (#6a6cdcad / #2366):** Kurum Bilgisi | Kurum Konumu / (citizen lisans açıkken) SMS API |
  Hafta Sonu SLA — SMS kutucuğu `isCitizenModuleUsable` ile gizlenir.
  (`xl:grid-cols-2`, `items-stretch` + `h-full`; dış/`grid` `gap-6` eşit düşey boşluk;
  Kaydet `mt-auto`). Readonly KURUM ADI/SLA özet satırı yok (#6a6cdd37).
  Syslog | Mail Bildirimi (#3909/#3906) | Veritabanı Yedeği / Kurum İçi Mesajlar | reCAPTCHA (#2952).
  Syslog iletimi ayardaki aktarımı kullanır: `TCP` ise TCP (2 sn, satır sonu), aksi UDP (#4200).
  Tanımlıysa denetim satırı kayıt biter bitmez gider; istek iptali bekleyen iletimi düşürmez.
  Kurum İçi Mesajlar kutusu yalnız `isModuleUsable('internal')` iken görünür (#3914).
  SMTP sunucu Default/Specify yok — düz textbox, placeholder `Mail sunucu ip'si giriniz...`.
  Etiketler: Kullanıcı Adı, Parola, Gönderen adresi. Gönderen adresinden sonra
  `SMTP sunucusunu test et` + `Test e-postası gönder`. Test butonu alıcı e-posta popup'ı açar
  (başlık altı çizgi, `Şu e-postaya gönder`, Gönder/İptal — #3915).
  `POST .../mail-notification-settings/test` `recipientEmail` alır. SMTP test MailKit
  STARTTLS + kurum içi sertifika; `Failure sending mail.` yerine iç/Türkçe hata (#3915 r2).
  Test popup Gönder'de hemen kapanır (SMTP sonucu beklenmez, #3915 r3).
  Yönlendirme sekmesinin sağına **Mail Bildirimi** sekmesi: SMTP aktifken konu/içerik
  `{TalepNo}` şablonları. İlk kutu **Birime Gelen Taleplerin Mail Gönderimi** başlığı yanında
  Aktif/Pasif (varsayılan pasif, #3926/#3942); açıkken gelen talep maili müdür/sorumlu/VTY’ye gider.
  Sağında **Görevlerin Mail Gönderimi** (Aktif/Pasif varsayılan pasif; konu/içerik geciken görev kutusu
  ile aynı, #3943): başlık altında helper (#3941) «Birime gelen taleplerin görevinin oluştuğu,
  görev sahibine gidecek mail konusu ve içeriği.»; müdür/sorumlu/VTY başkasına atayınca görev sahibine,
  gelen talep kutusundan bağımsız.
  Görevi başkasına
  atayınca görev sahibine (SMTP + görev kutusu açıkken). Hariç tutulan kullanıcılar, geciken talep ve
  geciken görev kutularında da Kaydet var (#3927). Hariç tutulan kullanıcı listesi satır
  yüksekliği/punto biraz küçük (#3921 reopen). 2×2 hiza: Birime Gelen Taleplerin Mail Gönderimi |
  Görevlerin Mail Gönderimi / Geciken talep | Geciken görev; **Mail Gönderimi Hariç Tutulan Kullanıcılar**
  en altta (`xl:grid-cols-2`, #3928/#3942/#3944).   Hariç tutulanlar kutusu içerik yüksekliğinde kalır; toggle açıkken dropdown yardımcı
  metnin hemen alt satırında hizalanır, dropdown altında biraz daha boşluk (`min-h-16`) bırakılır;
  kapalıyken helper sonrası boşluk (`min-h-20`) kalır (#3945).
  Mail içeriği `{TalepNo} no'lu {TalepBaşlığı}` textarea (`min-h-28`, satır sonu korunur);
  konu tek satır `{TalepNo}` kalır (#3929/#3933). Görevlerin / Geciken görevlerin kutularında jeton
  `{GörevNo}` / `{GörevBaşlığı}` (#3946); gönderimde `{GörevNo}` = `G-{yıl}-{numara}`,
  `{GörevBaşlığı}` = `WorkTask.Title`; `{TalepNo}` / `{TalepBaşlığı}` talep no + `Job.Title`
  kalır. Görev numarası yoksa `G-{yıl}-Onay Bekleyen`. Eski `{TalepNo}` şablonları da çalışır.
  Giden mail her SMTP denemesinde `mailoutboundlogs` satırı yazar (başarı/hata, #3930).
  Gelen/atama maili, mesai dışı SMS ve WA talep-oluştur vatandaş bildirimi HTTP yanıtını
  bekletmez — SMTP/SMS/Graph arka planda gider (#3948). Geciken tarama ve terminal
  serbest bırakma senkron kalır.
  Alıcının `Email` alanı boşsa SMTP denenmez; log `Success=false` + `Alıcının e-posta adresi yok.`
  (#3934 — VT-2026-161: hedef müdür telefona SMS gitti, e-posta boş olduğu için mail yoktu).
  Log `scope=mail-log`: Sıra, Talep No, Tarih, Personel Adı (alt satırda beyaz **e-Posta** başlığı
  `0.7rem` + e-posta değeri `0.88rem`; ayrı Mail Adresi kolonu yok, #3938), Mail İçeriği, **İşlem**, Detay
  (Tür yok; İşlem Başarılı/Başarısız pill, #3937). `GET /api/v1/admin/mail-outbound-logs`.
  Geciken talep/görev maili yalnız imleçten (`OverdueMailCursorUtc` / `OverdueTaskMailCursorUtc`)
  **sonra** son tarihi geçenlere gider; açılışta zaten gecikmiş geçmiş talepler gönderilmez (#3936).
  İmleç ilk açık kaydetmede veya ilk poll'da `now` damgalanır; kapatınca sıfırlanır.
  Geciken görev maili ayrı kutu (varsayılan pasif); yalnız müdür/sorumlu/VTY başkasına atadıysa
  görev sahibine gider, tek gönderim `WorkTask.OverdueMailSentAtUtc`. Talep ve görev gecikme
  anahtarları bağımsızdır (#3924/#3925).
- **Kurum Konumu ilçe (#r512/#r514/#r521/#6a75b1ae):** Ayarlar’da İlçe (İzmir) seçilir; mahalle listesi
  önizlemesi Ayarlar’da gösterilmez (#r521). Kaydet sonrası `ccc_municipality_district` localStorage
  + `TenantSettings.Theme = ccc-district:<id>` ile talep formu mahalle dropdown’ları aynı ilçeyi
  kullanır; sonraki girişlerde Settings dropdown seçili gelir. Eski ad/büyük-küçük harf/boşluklu
  localStorage değerleri canonical ilçe ID’sine normalize edilir; boş/geçersiz seçim mevcut
  değerin üzerine yazılamaz (card #2271 follow-up). Kurum Bilgisi Kaydet Theme’deki ilçe kodunu silmez.
  **CBS Adres Ara kademesi (#2652/#2654/#2655/#2658/#2659/#2681):** Mahalle / Cadde-Sokak / No İzmir CBS
  `BinaBilgiControl.aspx` proxy’sinden gelir (`GET /api/v1/izmir-cbs/*`); ilk çekimde
  `izmircbscatalogcache` tablosuna yazılır, sonraki seçimler DB’den gelir (#2681). Mahalle seçilmeden
  cadde, cadde seçilmeden kapı no enable olmaz. Ayarlar’da 2×2: İlçe|Mahalle / Cadde|No
  (#2654 geri al + alt satır). Kurum Konumu tüm CBS dropdown menüleri (İlçe dahil)
  `settings-municipality-location-menu` — satır `0.68rem`, `min-height 1.45rem`, sıkı padding (#3317).
  Talep oluştur (iç/dış/vatandaş), vatandaş modal, rutin ve WA taslak adresinde Cadde/No
  textbox yok; CBS dropdown (`CbsStreetNoDropdowns`, #2655). Talep formunda mahalle satırı
  Öncelik/Son Tarih satırı kadar genişler; Cadde dar, No `8.25rem` sabit (cadde seçilince
  değişmez, #2659/#2669). Cadde placeholder her yerde `Cadde seçiniz` (#2721).
  Cadde/No menü punto WA’da mahalle menüsü ile aynı (`whatsapp-neighborhood-menu-scroll`, #2716).
  WA Mahalle/Cadde/No arama ve liste punto aynı (0.875rem); liste küçültülmez (#2729).
  WA **Vatandaş Talebi Oluştur** popup açık Mahalle/Cadde/No menü punto Gideceği Birim ile aynı `0.75rem` (#2730). Kapalı kutu form `.field-select` (0.82rem) kalır; seçili Mahalle ve Cadde tetikleyici `0.78rem` (#3555). No `6.15rem` / Konum Linki biraz dar; No açık menü sağa genişler (#3554). WA profil **Vatandaş Bilgileri** açık menü punto `0.75rem` (#2640); Cadde `1.0125fr` / No `5.68rem`; Cadde açık menü = Mahalle tetikleyici genişliği; No açık menü sola genişler (#3545).
  Popup Konum Koordinatı Mahalle’nin **alt satırında** (Cadde/No ile aynı satırda değil) (#2741).
  Popup yüksekliği taban detay shell’den çok az daha fazladır (`detail-modal-shell--citizen-create`, #2742).
  Masaüstünde popup genişliği `.detail-modal-shell` ölçüsündedir; `w-full` yalnız mobil (#3427).
  WA Vatandaş Bilgileri ve Vatandaş Talebi Oluştur popup Cadde seçili metni oka kadar
  daha fazla yer kaplar; erken ellipsis yok (#2724).
  WA Vatandaş Bilgileri Cadde/No placeholder **Seçiniz** (#2724). Seçili Cadde/No metni kutuyu
  genişletmez; taşınca ellipsis + hover tooltip (#2724 reopen).
  No `No seçiniz`; listede **Yok** (#2714); CBS’den gelen **Kapı Numarası Yok** satırı yok (#2723).
  Talep oluşturda No’nun sağında isteğe bağlı Konum Linki (#2713/#2915), placeholder `Link giriniz...` (#2722); taşan metin ellipsis + **500ms** hover tooltip (#2725/#2763). Değer punto `13px`, placeholder `14px` (#2765/#2766); WA VT popup’ta koordinat kutusu/placeholder hafif küçültüldü (#2833). Native `title` yok.
  Konum Koordinatı anlamsız/hatalıysa talep yine oluşur; marker yok; `coordinatesInvalid` ile bloke edilmez (#2753). Pin için Google Maps linki (`@lat,lng` / `q=` / `!3d!4d`, `google.com.tr`, kısa `maps.app.goo.gl` sunucuda açılır) parse edilip lat/lng kaydedilir (#2764/#2767); düz `lat, lng` marker yazmaz. Oluşturunca harita pin sorgusu invalidate + mount’ta taze çekilir (#2752).
  Vatandaş Çağrı **Talebin Adres Bilgisi**, Rutin Görev Oluştur ve WA **Vatandaş Talebi Oluştur** popup’ta Konum Koordinatı başlığı Mahalle dropdown’unun **alt satırında** hizalanır; Adres Tarifi / Dosya ekle bir alt satırdadır (#2726/#2727/#2741).
  Birim/Vatandaş talep haritasında Mahalle+Cadde+No (No ≠ Yok) doluysa pin CBS’den gelir; Konum Koordinatı kullanılmaz (#2720). Orijinal Maps linki (`LocationMapsUrl`) varsa marker **önce** Google Maps linkinden (`!3d!4d` kamera `@` değil, kısa link sunucuda açılır) konur; CBS veya kayıtlı Job lat/lng ezmez (#2770/#2782/#2783).
  No=Yok ve koordinat yoksa (veya link Google Maps değilse) marker yok, **Haritada Olmayanları Listele**’de durur (#2718/#2764). `LocationMapsUrl` varken No=Yok tek başına pin’i düşürmez (#2782).
  No=Yok + Google Maps koordinat, veya mahalle/cadde boş + koordinat: pin koordinata konur (#2719/#2764). CBS cadde noktası No=Yok iken kullanılmaz.
  Mahalle+cadde boş + Google Maps linki: **oluştururken** girilen link olduğu gibi saklanır (`LocationMapsUrl`); detay Konum `maps?q=` ile yeniden yazılmaz (#2770). `/maps/place/` metni Google `address=` ile aranır; pin linkteki `!3d!4d`/`@` konumudur, CBS cadde noktası kullanılmaz (#2719). Ayarlar CBS etiketlerinde Mahalle / Cadde / No yanında `(Veri Kontrolü)`
  (#2654/#2681). Mahalle kataloğu hâlâ
  statik `izmir-locations` + ilçe Theme’dir. Mahalle ve Cadde/Sokak dropdown etiketleri
  `toTitleCaseTr` (#2658).
- **Tek seferlik adres doldurma (#2662/#2663):** API açılışında (migration sonrası) CBS Tire
  havuzundan rastgele mahalle/cadde/no; Vatandaş Bilgi Listesi’ndeki tüm profiller + son
  30 gün talepler üzerine yazılır. `AuditLogs.Action = OneOffRandomAddresses-2662-2663`
  varsa tekrar çalışmaz.
- **Birimler/Kullanıcılar grid:** FilterableTh + sort + TablePagination; kolon genişlikleri
  `users-table`/`departments-table` ile orantılı (card #1724). Kullanıcılar Rol StatusPill ortalı;
  İşlemler’de kalem+Düzenle / çöp+Sil ve satır ortalı (cards #1722/#1725/#1732). Banner `+Yeni…`
  açıkken İptal destructive kırmızı; form altındaki ekstra İptal yok (card #1721). Yeni kullanıcı
  **Aktif** Rol kolonunun altında (Ek roller satırını itmez) (card #1718). LDAP kullanıcı
  seçimi birimi otomatik oluşturmaz; kullanıcı/birim **Oluştur** ile eklenir; anlık senkron yalnız
  dizin listesini yeniler (card #1729). Günlük LDAP sync yeni aktif kullanıcıları ekler (#4432). “Tüm LDAP Kullanıcılarını Ekle” önce yalnız aktif
  LDAP kullanıcılarını çeker (disable olanlar gelmez — cards #1754/#1757); dizin senkronu
  ACCOUNTDISABLE (bit 2) hesapları pozitif LDAP aramasıyla bulur ve bağlı `UserSource.Ldap`
  kullanıcıyı `IsActive=false` yapıp oturum kimliklerini temizler — listede yok diye pasifleştirmez,
  kendiliğinden yeniden aktifleştirmez (#4302); ConfirmDialog’da
  birimi sistemde olmayanlar atlanır, kalanlar **Ekle** ile Staff olarak eklenir; sAMAccountName
  ile zaten bağlı olanlar yeniden eklenmez; başarıda **Yeni çekilen kullanıcılar (N)** listelenir
  (`GET /users/directory-users`, cards #1748/#1750/#1758/#1759). Aynı LDAP e-postası birden fazla
  hesapta olabilir — `alreadyLinked` e-postaya bakmaz; LDAP create e-posta uniqueness uygulamaz
  (card #1785). PDO (`physicalDeliveryOfficeName`) dolu
  kullanıcılar eklenebilir (sistemde yoksa `ldapDepartmentName`); PDO boş olanlar “birimi eksik”
  ve listede **OU:**; eksikler OU’ya, eklenecekler birime göre alfabetik (cards #1763/#1764/#1765/#1761).
  Toplu Ekle: LDAP DN base-lookup + username fallback; geçersiz mail/uzun phone engellemez;
  tek kullanıcı hatası tüm batch’i düşürmez; string ValidationException mesajı FE’ye `detail`
  olarak iner (card #1784). Toplu Ekle her zaman `roleCode: Staff` gönderir; LDAP create’te
  ünvan Müdür iken birim kontenjanı doluysa BE Personel’e düşer — batch generic validation
  hatasıyla kesilmez (card #1824).
  `ResolveDepartment` yalnız `physicalDeliveryOfficeName` döner — `department` attribute
  fallback'i kaldırıldı (card #1838); PDO boş kullanıcı "birimi eksik" sayılır, `department`
  attribute'u dolu olması yeterli değildir.
  "Tüm LDAP Birimlerini Sil" kırmızı link (Ekle butonundan sonra) + ConfirmDialog
  (`POST /departments/ldap/delete-unused`, cards #1853/#1855); `DeleteUnusedLdapDepartmentsCommand`
  yalnız `SourceType=Ldap`, hiç kullanıcısı ve hiç işi/görevi olmayan birimleri siler —
  `DeleteDepartmentCommand` güvenlik kontrolleriyle aynı taşınabilirlik kurallarını uygular
  (routing rule / job department referansları önce temizlenir). Kırmızı `deleteAllLdapHint`
  LDAP oluşturma modunda "LDAP Birim Çek" yardım metninin altında görünür.
  Popup kapanış **Çıkış**
  (kırmızı); eksik birim uyarısı: LDAP birim verisi gerekir / tümü eklendiyse başarı metni
  (cards #1759/#1760).   Çekim sonrası buton sağında **Birimi LDAP’ta olmayan kullanıcılar**
  dropdown’u (card #1752). LDAP oluşturma formu açılınca dizin listesi çekilir (anlık senkron
  şart değil); dropdown her zaman görünür. Genişlik `12–16rem`. Placeholder **span** `0.68rem`
  (admin-surface `.field-select span` 0.95rem’i ezer, #3307). Açık liste satırı `min-height` 1.85rem (#3313).
  **Ldap Günlük Sync** Aktif anahtar + saat (`Europe/Istanbul`); saat değişince kaydedilir,
  ayrı Kaydet yok (#3308). API `LdapDailySyncHostedService` profil senkronuna ek olarak LDAP’ta
  yeni görünen aktif kullanıcıları ekler (#4432): PDO dolu, sAMAccountName/DN bağlı olmayanlar;
  PDO boş atlanır; sistemde yoksa birim `ldapDepartmentName` ile oluşur; rol Staff, ünvan Müdür
  ve kontenjan boşsa Manager. Yeni birimde `MarkAsManagerAsync` henüz kaydedilmemiş `Departments.Local`
  kaydına `ManagerUserId` yazar. Senkron hata verirse gün işaretlenmez; sonraki dakikada yeniden dener.
  Anlık senkron yalnız bağlı kayıtları günceller. Ayar `LdapSettingsJson` içinde, Ayarlar LDAP kaydı günlük sync’i silmez (#3298). LDAP formunda Dizin Hesabı alanı yok; **İptal Et** yalnız LDAP
  kullanıcısı seçiliyken Oluştur altında görünür (cards #1755/#1756). Anlık senkron `listDirectoryUsers`
  ile çalışır (arama zorunlu değil); ConfirmDialog `"LDAP Kullanıcı Senkronize Edildi"` + bağlı
  kullanıcıların username/ad/ünvan/dahili/cep/e-posta güncellemesi (`POST /users/sync/ad` — card #1787/#2902);
  ayrıca LDAP birim adı sistemde eşleşiyorsa `DepartmentId` güncellenir; description/`Title`
  içinde "Müdür" geçiyorsa (birim müdür kontenjanı uygunsa) rol `Manager` yapılır
  (cards #1787 reopen/#1789). "Tüm LDAP Kullanıcılarını Sil" kırmızı link + ConfirmDialog;
  yalnız talep/görev oluşturmamış LDAP kullanıcılarını siler (`POST /users/ldap/delete-unused`,
  card #1790). Kırmızı `deleteAllLdapHint` `sourceLdapHint`'ten hemen sonra gelir (çek
  butonlarının altında değil). sistemde olmayanlar ayrıca listelenir; yoksa `"Yeni kullanıcı bulunamadı"`; senkron sonrası birimi
  LDAP’ta olmayanlar dropdown’u güncellenir (cards #1754/#1768). LDAP arama placeholder’ı
  **en az 3 karakter** (card #1754). Eklenecek kullanıcılar satırında `birim:` etiketi yok —
  `Ad — BirimAdı` (card #1767).   Yerel kullanıcıda **Parola Onayla** alanı; uyuşmazsa kırmızı
  uyarı ve Oluştur engeli (card #1762). Yeni yerel kullanıcı E-posta / Parola / Parola Onayla
  tarayıcı autofill almaz; placeholder görünür kalır (`autocomplete=off` / `new-password`, #3987).
  Parola / Parola Onayla textbox’larında login ile aynı
  göz ikonu (göster/gizle) vardır (card #1772). Oturum: 1 saat hareketsizlik → uyarı popup (60 sn geri
  sayım, Tekrar sorma yok); uzatılmazsa logout (card #1769 / #r490). Uyku/sekme sonrası duvar
  saati ile kontrol edilir — `setTimeout` donmuş olsa bile uyanınca logout (#2003 / #r528). Sistemde
  talep/görev oluşturmuş kullanıcı
  silinemez — `"Sistemi kullanmış olan personel silinemez"` (card #1753). `+Yeni Kullanıcı` açıkken grid görünür kalır
  (`desktop-page-fill` form açıkken kapanır — card #1731). Kullanıcılar LDAP formunda
  “LDAP Kullanıcı Çek” solda, “Anlık LDAP Kullanıcı Senkronize Et” sağda (card #1735);
  Birimler’de “LDAP Birim Çek” solda, senkron sağda (card #1737).   LDAP dizin e-postası
  yalnız `mail` attribute’tur — boşsa değer `"-"` olur, UPN ile doldurulmaz
  (card #1734/#3954). Yeni kullanıcı E-posta placeholder’ı `ornek@belediye.bel.tr` (card #1740).
  Ek görev birimleri placeholder “Ek birim seçiniz...”; multi-select’te
  arama satırı var; Birim+Ek birimler+Rol+Ek roller+Aktif+Oluştur tek satırda;
  Rol kolonu dar; Rol+Ek roller menü satır metni kompakt; Oluştur geniş ama alçak
  (card #1739). Yeni kullanıcı üst satırı: Kullanıcı Adı / Ad Soyad / Dahili No /
  Cep Telefonu No / Ünvan / E-posta (`lg:grid-cols-6`); create API `title`+`phone`+`mobilePhone`
  alır; Cep zorunlu değil (card #2902). LDAP seçiminde dizin title/phone/mobile prefills
  (card #1771/#2902). LDAP oluşturmada arama sonucu tıklanınca alt alanlar pasif (disabled);
  yalnız Ek görev birimleri + Ek roller düzenlenir; Oluştur ek birim veya ek rol seçilince
  aktif olur (#3428). LDAP Title=`description`,   Phone=`telephoneNumber`, MobilePhone=`mobile`/`mobileTelephoneNumber`/`otherMobile`
  (card #1773/#2902/#2908). Kullanıcılar grid Cep Telefonu No sütununda alt satırda e-Posta
  gösterir (#3916). Başlık `e-Posta` satırı beyaz (#3916 r2). LDAP satırında e-posta
  salt okunur; Manual satırında düzenlenir.
  Yeni / Düzenle / grid Cep Telefonu No gösterimi `5XX XXX XX XX` (`formatTrNationalGrouped`, #3606).
  LDAP senkronunda birim değişince eski birim adı (sistemdeki önceki ad) gösterilir; `—` değil (#2909).
  Personel Dahili No sonuç paneli `left-0` ile sağa açılır (card #1786).
  Talep oluştur ek listesinde dosya adı `text-sm`, uzantı küçük gri (card #1788).
  Birimi Düzenle dropdown’ları `<label>` ile sarılmaz — dış tıklayınca kapanır (card #1729).
  Birimler grid’inde Tür sütunu yok; Tür yalnız düzenleme formunda ve özet “Tür Dağılımı”nda (card #1741).
- **Birim/Kullanıcı özet ve arama (#2277-#2281):** Birimler liste ve LDAP araması en az 3
  karakterden sonra çalışır; Türkçe arama `toLocaleLowerCase('tr')` kullanır. Tür Dağılımı’nda
  NFC-normalize adında `Müdür` geçenler Müdürlük, kalanların tamamı Birim sayılır ve sıfır
  bucket da görünür. Kullanıcı özetinde Aktif yanında Yerel ve LDAP sayıları ayrı gösterilir;
  liste placeholder’ı `İsim, kullanıcı adı ara...` kalır.
- **Rol Sayfa Yetkileri:** standart header + TablePagination default 25; thead diğer yönetim
  grid’leri gibi `background-attachment: fixed` ile sürekli banner gradient’i (#r447); **Sayfa** th ortalı,
  satır adları solda (card #1726). Matris satır sırasında `Birimden Giden` hemen
  `Birime Gelen` sonrası (#6a6ca355). Rol kolon sırasında `Vatandaş Talep Yöneticisi`
  hemen `Birim Yöneticisi/Sorumluları` sonrası (#6a6cb6ea). Tenant JSON yok/geçersizse Ayarlar
  grid’i stale/global localStorage’a değil fresh `DEFAULT_ROLE_PAGE_ACCESS` matrisine düşer;
  geçerli tenant özelleştirmesi korunur (card #2243). Default matris referans grid ile eşleşir:
  SystemAdmin yalnız Ayarlar; E-Devlet rolünde Anasayfa varsayılan Pasif (normalize Anasayfa’yı
  diğer rollere zorla açmaz); CitizenRequestManager Anasayfa + talep/rutin + görev/talep + gelen +
  vatandaş mesaj onayı; Operator/Staff’ta `departmentTasks` açık, `myTasks` varsayılan kapalı;
  Reporter’da `createRequest`/`myRequests` kapalı, `departmentTasks` açık (#2243 reopen).
  `DEFAULT_ALLOWED_PAGES_BY_ROLE` açık allow-list’tir.
  Matris `social` ve `citizenMessageApproval` satır etiketleri menü metninden ayrıdır; başlık +
  küçük parantez ipucu iki satırda gösterilir (#2282/#2284); sol menü `nav.*` etiketleri değişmez.
- **Dosya sunucusu test alanları (#6a6cb6ec):** NAS ve FTP kolonlarında ayrı bağlantı +
  kullanıcı giriş testi (ortak alt blok yok). Başlık `Talep ve Görev Eklerini Barındıracak Sunucu
  Bilgileri` (#2916). Kurum İçi Mesajlar’ın sağında **Veritabanı Yedeği Alınacak Sunucu Bilgileri**
  ayrı NAS yolu (ek sunucusundan bağımsız, #2913). Etiket `IP Adresi / Sunucu`; Paylaşım Adı
  altında Kök Klasör ve NAS Bağlantı Testi (ek sunucusundaki NAS bloğuyla aynı). Kaydet, SMB/CIFS
  paylaşımında `{kök}/veritabani_yedek` klasörünü açar ve gzip `pg_dump` dosyasını içine yazar
  (#6ab3ae37 / #6ab3b441). **Zamanlı Yedek** anahtarı açılınca popup: başlama saati + günler.
  Kayıt yedek dökmez; seçilen günde saatten sonra günde bir kez aynı klasöre yazar. Popup başlığının
  altında ince çizgi var (`border-b`, #6ab661d0 — #6ab639df ile kaldırılmış, sonra yeniden istendi);
  özel saat listesi yok (#6ab639df). Başlama saati metin kutusudur: rakamlar
  soldan sağa birikir (`1` `3` `2` `1` → `13:21`). İki nokta durur; boş hane `_` olur (`1_:__`).
  iPhone'da imleç her tuşta kodla taşınmaz (WebKit klavyeyi kapatır); masaüstünde imleç son rakamın sağındadır.
  Anahtar açıkken sağında **Gün ve Saatleri değiştir** aynı popup'ı açar. Saat geçtiyse
  bugün atlanır. Alan sırası ek sunucusundaki NAS bloğuyla aynıdır: IP, paylaşım, kök
  klasör, protokol, kullanıcı, parola, sonra NAS bağlantı testi (#6ab3c335). Kayıtlı parola
  maskesi (`********`) silinince geri gelmez; alan boşalır, yeni parola yazılır. Odaktan çıkınca
  boşsa maske döner ve eski parola durur. Kaydet, kutudaki yazılmış parolayı gönderir; maske
  (`********`) veya boş alan eski parolayı korur. Tarayıcı otomatik doldursa da kutudaki değer
  esas alınır. NFS’te klasör yazılmaz; eksik kimlik bilgisi kaydı Türkçe hata döner.
- **NAS kullanıcı testi gerçek bir SMB bağlantısıdır (Round 657 / card #2226):** eskiden yalnız
  kayıtlı `nasUsername` ile girilen adı string karşılaştırıyordu (sahte). Artık `SMBLibrary`
  (Infrastructure/FileStorage/SmbNasConnectivityTester.cs, `INasConnectivityTester` abstraction)
  ile kayıtlı host+paylaşıma test kullanıcı adı/şifresiyle bağlanıp gerçek bir test klasörü
  oluşturup siliyor. Yalnız `SMB/CIFS` desteklenir, `NFS` seçiliyken "henüz desteklenmiyor" döner.
  FTP kullanıcı testi (`testFileStorageFtpUserCredentials`) hâlâ eski sahte string-karşılaştırma —
  kart yalnız NAS'ı istedi, FTP'ye dokunulmadı. **Doğrulanmadı:** gerçek bir NAS'a karşı test
  edilmedi (kullanıcı "doğrulamadan push'la" dedi) — ilk canlı denemede sürpriz çıkabilir.
  Ayrıca `SMB2Client.Connect` bağlantı için CancellationToken/timeout desteklemiyor; NAS
  ulaşılamazsa istek TCP seviyesinde uzun sürebilir (mevcut 4sn'lik `TryConnectAsync` deseninden
  farklı) — gerekirse ayrı bir `CancellationTokenSource.CancelAfter` + soket-seviyesi sarmalayıcı
  eklenmeli.
- **NAS SMB login domain (#2347):** IP host (`192.168.x.x`) FQDN gibi parse edilmez — ilk oktet
  (`192`) domain adayı olmamalı. Domain sırası: açık `DOMAIN\user` / `user@domain` → NetBIOS adı
  → connect adı short-host → `WORKGROUP` → `.` → `""` → (yalnız hostname ise) host short-host.
  IP ile `Connect` NTLM SPN bozabilir; önce NetBIOS (`NameServiceClient`) ve reverse-DNS short
  adıyla `Connect`, sonra IP fallback. Paylaşım alanına tam UNC (`\\host\share`) girilse
  `NasPathNormalizer` kayıt ve testte yalnız share adını çıkarır; paylaşım adı Türkçe karakterler
  ASCII'ye katlanır (`Tire İletisim Merkezi` → `Tire Iletisim Merkezi`). NAS kullanıcı testi formdaki
  host/paylaşım değerlerini de kabul eder (kaydetmeden test). Başarısız `Login` sonrası aynı
  client'ta `Logoff`+yeniden `Login` yapılmaz (STATUS_USER_SESSION_DELETED); her domain denemesi
  fresh `Connect`. SMB oturumu `RunWithInvariantCulture` içindedir: istek kültürü `tr` iken
  NTLMv2 `tim` kullanıcısını `TİM` yapar ve doğru parolada bile `STATUS_LOGON_FAILURE` döner.
  Yedek Kaydet bu sarmalayıcıyı atlamamalı.
- **Talep/görev eki NAS replikasyonu (2026-09-03):** Ayarlar'daki "Talep,Görev Ekleri ve Sosyal
  Medyadan Gelen Medya Eklerini Barındıracak Sunucu Bilgileri" (#3952) NAS (SMB/CIFS) doluysa `UploadAttachmentCommand` yerel
  `uploads/` yazımından sonra paylaşıma kopyalar; NAS yolu `{talepNo}/{orijinalDosyaAdı}`
  (ör. `VT-2026-42/belge.pdf`) — tenant/Job/guid hiyerarşisi yok. Görev ekleri ilgili talebin
  klasörüne gider. Aynı isimde ikinci dosya `(2)` soneki alır. Yol `attachments.nasrelativepath`
  olarak saklanır; silmede legacy yol geri düşüşü kalır. NAS başarısızsa yerel dosya silinir ve
  Türkçe validation hatası döner (DB'ye kayıt yok). Kurum içi mesaj ekleri NAS'a gitmez. NAS
  başarılı yüklemeden sonra yerel staging dosyası silinir; indirme/okuma `IAttachmentContentProvider`
  ile önce NAS (`NasRelativePath`), gerekirse legacy yerel yola düşer (#3383). Ortak SMB oturumu: `SmbNasSessionSupport` + `SmbNasAttachmentStorage`.
- **WhatsApp gelen medya uzak arşiv (#3953):** NAS veya FTP doluysa webhook Meta indirmesini
  `{kanal}/{vatandaşNo}/{dosya}` yoluna arka planda taşır (`IConversationMediaRemoteArchive`);
  başarılı yüklemeden sonra uygulama sunucusundaki `conversation-media` kopyası silinir. Uzak
  hata webhook'u bozmaz ve yerel düşüşü bırakır. NAS/FTP boşsa davranış #6aac5ca5 yerel arşivdir.
  `GetMedia` uzak etkinse NAS/FTP veya yerel evreden okur, Graph'a düşmez. Talep/görev eki NAS yolu (`{talepNo}/{dosya}`) değişmez.
  WhatsApp sosyal medya NAS yolu `WhatsApp/{citizenHandle}/{dosya}`; `CitizenHandle` profil adına dönmüşse
  okuma sırasında `CitizenConversation.CitizenPhone` klasörü de denenir (webhook anında numara ile yazılmış arşiv).
- **NAS kök klasör (testtim, card #3384):** Ayarlar'da opsiyonel `Kök Klasör` (`NasRootFolder`) paylaşım
  altındaki hedef dizini belirler (ör. `testtim` → `\\host\share\testtim\VT-…`). Prod boş;
  testtim ortamında prod NAS kimlik bilgileri + `testtim` kök klasörü kullanılır.
- **Ayarlar/Birimler/Kullanıcılar (`admin-surface-page`):** helper-copy, label, textbox,
  textarea, Oluşturma Modu segmented + LDAP başlıkları kompakt shell’den belirgin büyük
  (cards #1733/#1736/#1738). Ayarlar banner altı tab butonları #1733’ten sonra biraz
  küçültüldü (card #1744: ~2.35rem / 0.84rem). LDAP “Kayıtlı bind şifresini temizle”
  checkbox’ı Bind Şifresi textbox ile aynı satırda/hizada; helper-copy altında değil
  (card #1745).
- **Otomatik Yönlendirme:** Yönlendirme Kuralları ve Yönlendirme Testi UI yok (card #1727).
- **Mobil detay popup başlığı:** title case (ALL CAPS değil); çok kelimede 2. satır; X sağ üst
  (card #1728). **Masaüstü** detay popup başlığı biraz büyük + `text-transform: uppercase`
  (card #1742) — mobil ölçüler bozulmaz.
- **Mobil Talep Bilgileri satırları:** `Talep Yeri / Oluşturan` ve `Talebi Onaylayan` dahil
  etiket üstte, değer alt satırda (yan yana değil); `StackedFieldValue` mobilde sola yaslı
  (card #1743). Masaüstü sağa yaslı yan yana düzen korunur.
- **Talep Bilgileri sıra (#2896):** `Talep Yapılan Birim` `Talebi Onaylayan`'dan önce.
  Talebi Onaylayan değeri yalnız kişi adıdır (birim yok).
  Vatandaş talebi dışında sahip birim yöneticisi onayladıysa etiket iki satırdır:
  `Talep Eden Birim` / `Yönetici Onayı` (#6ad5994a).
  Hedef birim yöneticisi gerçekten onayladıysa hemen altında `Hedef Birim` / `Yönetici Onayı` ve adı görünür (#6ad4f807).
  Otomatik sahip damgası hedef onayı sayılmaz. Vatandaş talebinde etiket `Talebi Onaylayan` kalır.
  Talep plana alındıysa `Talep Yapılan Birim` altında `Plana Alan` ve kişi adı durur (#6ad5a2c8).
  Süreç'te `Plana Alındı` adımı ve saati onaydan sonra da kalır (#6ad5a49b).
  Talep hâlâ planlıyken Süreç'te `Durum` katmanı yoktur; plana alan adı `Plana Alındı` ifadesinin sağında parantez içindedir (#6ad5c0b0/#6ad5a516).
- **Birimler / Kullanıcılar / Ayarlar dropdown’ları** native `<select>` değil ortak
  `SingleSelectDropdown` (card #1709). Kullanıcı düzenleme dept/rol menüsünde arama + kompakt satır (card #1706).
- **Vatandaş Talebi Oluştur modalı WA balonları** `compactBubbles` ile ana `/whatsapp` sayfasından küçük kalır (card #1711).
  Başlık `WhatsApp Mesajları - Vatandaş Talebi Oluştur` `font-medium` (#2634/#2917);
  compact konuşma mesaj metni 11px, gönderen satırı 12px (#2634).
  Modal açıkken gelen WA mesajı aynı konuşma penceresinde anlık görünür (`ccc:whatsapp-message` + 3sn poll, #2707).
- **Yazışmaya Git popup (#2080 / #2289):** `WhatsAppConversationModal` → `compactBubbles` + `compactActions`
  (metin `text-xs`, balon padding küçültülür). Banner: kayıtlı vatandaş adı varsa numaranın **solunda** aynı satırda.
  Banner zemini sayfa `sticky-page-header` ile aynı `linear-gradient(135deg, header-from, header-to)`.
  **Yazdır (#3431 / #3434 / #3436 / #3437 / #3438):** X solunda `Printer` + `Yazdır` metni aynı
  butonda (`enableConversationPrint`). Konuşma `printHtmlDocument` ile yazdırma penceresinde açılır.
  İlk sayfada h1 altında mükerrer vatandaş adı yok (#3436); 2+ gelen mesajda hafif `font-weight:600`
  vatandaş adı+tarih + mesaj bloğu üst boşluğu (#3437). Inline `@page{margin:0}` yok.
- **Mesaj Onayı Detaylar → Talep Durumunu Değiştir (#2083):** buton rengi `Görevi Yönlendir` ile aynı
  (`bg-[#007985]` / `hover:bg-[#006570]`), turuncu değil.
- **Onayla ve Personel Ata self-istek metni (card #1671):**
  `(Görevi kendisi yapmak istiyor)` — sonda nokta yok.
- **Talep Son Tarih Değiştir (cards #1673/#1666):** Birime Gelen hedef birim müdürü,
  sorumlusu (`ResponsibleUserIdsJson`) ve vatandaş talebinde `CitizenRequestManager`
  `UpdateJob` ile Son Tarih kaydedebilir (Owner-only yetki 403 vermez). Birimden Giden sahip
  müdür/sorumlusu detay Süreç'te `Onay Bekleyen` yanında `Değiştir` görür.
- **Talep → görev son tarih senkronu:** `UpdateJob` ile talep `DueDateUtc` değişince terminal
  olmayan (`Completed`/`Cancelled`/`Rejected` hariç) tüm bağlı görevlerin `DueDateUtc` değeri
  taleple aynı olur; her güncellenen görev için `TaskDueDateUpdated` audit yazılır.
- **NAS'ta silinmiş ek (#3398):** İndirme/Ön İzle 404 dönerse talep/görev ayrımına göre popup:
  "Talep eki sistemde bulunamadı…" / "Görev eki sistemde bulunamadı…"; başlık altında ayırıcı çizgi.
- **Görev oluşturma/atama son tarih mirası (card #3384):** Bağlı talebin `DueDateUtc`
  değeri varsa yeni görev veya atama SLA hesaplaması yapmadan talep son tarihini alır;
  talep son tarihi yoksa SLA hesaplanır ve talebe de yazılır.
- **Görev → talep son tarih senkronu (card #3384):** Görev `DueDateUtc` değişince (yönetici
  `UpdateTaskDueDate`, ek süre onayı `ApproveTaskRevision` + `NewDueDateUtc`) bağlı talebin
  `DueDateUtc` aynı değere çekilir (`JobDueDateUpdated` audit); aynı talepteki diğer aktif
  görevler de talep son tarihiyle hizalanır.
- **Geciken etiketi son tarih uzatınca (card #3885):** Açık talep bir kez gecikmişse `HadOverdueDueDate`
  kalır; son tarih ileri alındığında grid/detay `(Geciken)` / `Yapılmakta (Geciken)` silinmez.
  Geciken **filtre** yalnızca anlık `DueDateUtc` overdue ile çalışır (bayrak filtrede kullanılmaz).
- **Son Tarih düzenleyen ipucu (#3886/#3890):** `JobDetailResponse.DueDateChanges` = talebin
  `JobDueDateUpdated` + bağlı görevlerin `TaskDueDateUpdated` audit'leri; **aynı aktör + ≤10 sn**
  içindeki satırlar tek düzenleme sayılır (görev↔talep senkronu aynı SaveChanges'te 2+ audit yazar).
  Tek düzenleme → tıklanınca `(Ad)`, birden fazla → `(Düzenleyenler)`; her ikisi de **Son tarihi düzenleyenler** popup'ını açar (#4431). Popup body portal + `data-escape-overlay="high"`; ESC yalnız popup'ı kapatır. ActorDisplayName boşsa Users'tan çözülür.
  Popup satırında düzenleme zamanının sağında yeşil ok + yeni son tarih (`DueDateUtc`, audit Notes/Details) durur; iki tarih de `0.8rem`.
  Görev detayındaki **İlgili Talep Detayları** kartı görev son tarihi kaydedilince
  `refreshParentJobDetailForJob` ile yenilenir.
- **Sol menü iki satırlı başlık (#3887):** `labelLines` satırları `block whitespace-nowrap`;
  «Vatandaşa Gönderilecek» rozet padding'i yüzünden tekrar kırılıp 3 satıra düşmemeli. Nav grid'leri
  `grid-cols-[minmax(0,1fr)]` — nowrap metin izi min-content'e büyütüp `.sidebar-scroll-area`'da
  yatay scroll çıkarmamalı (2 px taşma bile scrollbar üretir).
- **Bildirim `unread-count` (#3890 yan bulgu):** `NotificationAuditRules.ShouldCountAuditAsUnread`
  SQL'e çevrilemez — AuditLog adayları SQL'de daraltılıp kural bellekte uygulanır; predicate'e
  geri taşınırsa endpoint 500 döner.
- **Talep son tarihi min + onay bekleyen overdue (card #1819):** Manuel Son Tarih seçimi
  (oluşturma + Değiştir) en erken `şimdi + 2 saat`. Hafta sonu SLA durduruluyorsa Cmt/Paz
  oluştururken/seçerken en erken sonraki Pazartesi mesai + varsayılan SLA saat
  (varsayılan 08:30 + 48s, #2706).
  Onay bekleyen (`PendingOwnerApproval` /
  `PendingExternalApproval` / `PendingApproval`) talepler aynı gün içinde saat aşımında
  "Geciken" sayılmaz; takvim günü değişince overdue olur.
- **Talep oluşturma varsayılan son tarih (#6abebcb2):** Son tarih seçilmezse onay gerektiren
  talepler dahil tüm yeni taleplerde oluşturma anına varsayılan SLA süresi eklenir; boş son tarih
  nedeniyle `Onay Bekleyen` metni üretilmez.
- **SLA hafta sonu süresi (#3281, #3382):** `SlaBusinessHours` Türkiye takvimi (`Europe/Istanbul`);
  Cmt/Paz başlangıç aynı yerel saatte sonraki Pazartesi’ye kayar, sonra yalnız hafta içi saat.
  Hafta sonu SLA durdurma açıkken Türkiye resmi tatilleri de sayılmaz (ayrı toggle yok).
  UTC `DayOfWeek` / gece yarısı kesimi yok. Mevcut kayıtlar backfill edilmez.
- **Talep Oluştur Başlangıç / Son Tarih (card #6a6f6301, #6a6f5011 supersede):** Birim Dışı
  formda Başlangıç en erken `şimdi` (geçmiş gün/saat disable). Başlangıç seçiliyse Son Tarih
  en erken `başlangıç + 2 saat`; değilse Son Tarih min `şimdi + 2 saat` (#1819).
- **Talep Oluştur placeholder’ları (card #6a6f49fd / #3234):** Başlık `Talep başlığı giriniz...`;
  Açıklama `Talebinizi detaylı olarak açıklayınız...`; Vatandaş Çağrı Açıklama
  `Vatandaş talebini detaylı olarak açıklayınız...`. WA Vatandaş Talebi başlık placeholder
  punto `0.76rem` (`.citizen-request-title-textarea::placeholder`, #3234 reopen).
  Talep oluştur **Açıklama** rich-text boşalınca (`<br>` / `<p><br>`) DOM temizlenir ki
  `:empty::before` placeholder geri gelsin (#3249).
- **Header Personel Dahili No (card #6a6f51eb):** placeholder/aria `Personel Dahili No bul...`.
- **Mobil detay header eşit butonlar (card #1676):** `DisabledActionButton` span sarmalayıcı
  da 2-kolon gridde `width: 100%` — pasif Yönlendir = İptal boyutu.
- **Mobil login logo paneli (card #1675):** yeşil logo alanı Personel Girişi kartıyla aynı
  genişlikte (negatif margin yok).
- **Mobil kurum içi mesajlar FAB (card #1674):** FAB `size-12`; panel yüksekliği `~78dvh`.
  Masaüstünde WhatsApp + kurum içi FAB görsel boyutu kaydır FAB ile aynı (`2.75rem`, #3261);
  `--whatsapp-fab-size` ≥768px `2.75rem` (harita clearance).
- **Bildirim ISO tarih formatı (card #1667):** `FormatNote` hem `Z` hem `+00:00` (round-trip
  `"O"`) ISO zamanlarını `dd.MM.yyyy HH:mm` (yerel) gösterir — özellikle `TaskDueDateUpdated`
  / `JobDueDateUpdated`.
- **Talep son tarihi bildirimi (card #1677 / #3548):** `UpdateJob` Son Tarih değişince `JobDueDateUpdated`
  yazar; başlık `Talep son tarihi güncellendi`, gövde `T-… — başlık — dd.MM.yyyy HH:mm`.
  `Operator` (Vatandaş Talep Operatörü) bu bildirimi feed ve okunmamış sayıda görmez.
  (`TaskDueDateUpdated` ile aynı kalıp; genel `JobUpdated` / "Title updated" değil).
- **Bildirim okundu → bold kalkar (#6a6ca25f):** okunmuş satırda başlık/aksiyon kelimeleri
  / `Görev`·`Talep` / titleTag hepsi normal/medium ağırlığa döner (önceki #1669 “okunmuş
  bold kalsın” kuralı geçersiz). Renkli durum tonları (yeşil/kırmızı) okunmuşta kalabilir.
- **Detay bölüm başlık çizgisi (cards #1679/#1681):** popup içi `job-detail-section-heading`
  alt çizgisi `--color-primary` tonunda ve transparan
  (`color-mix(... 40%, transparent)`, scrollbar ile aynı); gri slate değil.
- **Detay popup boyutu (card #1682):** `.detail-modal-shell` / `--my-request` bir kademe
  daha küçük (`~63–67vw` / `~73–77dvh` bandı).
- **Detay popup header logo (card #1683 reopen / #1751 / #1885 / #r484 / #2314):** başlık satırı
  ortasında `appearance.popupLogoUrl` (yoksa logo gösterilmez); absolute. Logo, başlık ile sağ
  aksiyonlar arasındaki boşluğun ortasına hizalanır. **Yalnız Birime Gelen + onaysız vatandaş talebi**
  (`preferLeftForBusyActions`, ~128px ekstra sola) — Yazışmaya Git ile çakışmaz; diğer
  sayfa/durumlarda ekstra kaydırma yok. Kaydırma **animasyonsuz** (`transition: none`).
- **Detay popup header şeridi (card #1685):** `my-request-detail-header::after` rengi
  bölüm başlık çizgisiyle aynı (`color-mix(primary 40%, transparent)`).
- **Süreç Onay Bekleyen metni (card #1684 reopen):** onay adımı ve Son Tarih
  `Onay Bekleyen` değerleri aynı boyutta (`0.75rem`,
  `job-process-timeline__pending-approval-text`) — step-value ile hizalı.
- **Detay popup header aksiyonları (card #1680 reopen):** masaüstünde aksiyonlar
  `flex-nowrap`; `DisabledActionButton` span'ında kalıcı `w-full` yok (mobilde CSS
  grid hücresi verir) — İptal/X bozulmaz.
- **Grid "Yeni" rozeti (cards #589/#607/#1668):** yanıp sönen yeşil `Yeni` tarih kolonunun
  altındadır — Taleplerim/Birime Giden → `Talep Tarihi` (`createdAtUtc` bugün);
  Görevlerim/Birimdeki/Personelim → `Görev Tarihi` (`assignedAtUtc` bugün);
  Birime Gelen Onay Bekleyen → `Talep Tarihi`. Terminal (Completed/Cancelled/Rejected)
  satırlarda gösterilmez (#606).
  Alanlarda `Görevi Atayan Yönetici` üstte, `Görevi Yapan` hemen alttadır (cards #1611/#1613).
  Durum Değiştir geçmişi Süreç timeline'ı altında, son işlemin gerçek nedeni hemen altındadır
  (cards #1619 reopen/#1624).
- **Birime Gelen Görev Detayları açıklaması (card #1584):** yalnız Birime Gelen detay popup'ında
  aktif görevin düz `Açıklama` kartı gizlenir; terminal Görev Tamamlama/İptal Notu korunur.
- **Yönetici Taleplerim görev özeti (card #1550):** yalnız Manager/SystemAdmin görünümünde düz
  `Açıklama` kartı gizlenir; terminal tamamlama/iptal notu korunur.
- **Standart kullanıcı Taleplerim popup düzeni (cards #1549/#1602):** Manager/Reporter olmayan
  kullanıcıda `Adres Bilgileri` ve `Talep Ekleri` ana talep kartının altında ayrı kutular olarak
  gösterilir; Talep Ekleri Talep Bilgileri listesinde tekrarlanmaz. Dolu Yönetici Notu,
  Talep Bilgileri listesinde `Proje mi` satırından sonra kalır. Görev Detayları düz `Açıklama`
  kartı gizlenir (terminal tamamlama/iptal notu korunur). Düzenleme modunda ek yükleme/adres alanları için eski
  kutucuklar düzenlenebilir kalır; Yönetici Notu düzenleme kutusu standart kullanıcıya açılmaz ve
  dolu not düzenleme sırasında da Talep Bilgileri'nin son satırında kalır. (Round 251'deki geri alma, müşterinin 12 Tem 21:48 reopen'ıyla
  geçersizdir.)
- **Talep detay düzenleme kontrolleri kompakttır (card #1601/#1691):** detay içi `Düzenle` modunda
  Öncelik ve Mahalle dropdown seçenekleri 12px; başlık textarea'sı masaüstünde
  `min(14.5rem, 100%)` — talep numarası/rozet kolonuna binmez (card #1691 8. tur),
  mobilde 7.5rem; font 0.8125rem; Son Tarih kontrolü tam placeholder için
  en fazla 12rem/12px; `Dosya ekle` son görsel dengelemesinde 1.625rem/10.5px'tir
  (card #1601 fourth reopen). Bu ölçüler genel form/dropdown bileşenlerine yayılmaz.
- **Birime Gelen / Giden Talep Detayları kolon düzeni (card #1534):** Taleplerim ile aynı —
  kolon1 = başlık + talep no/tip + açıklama metni; kolon2 = Talep Bilgileri; kolon3 = Süreç
  timeline. Ayrı `Açıklama` paneli ve Talep Bilgileri içindeki tekrarlayan başlık/no satırları yok.
  Talep no + Birim İçi/Dışı meta bloğu başlık satırında sağ border'a hizalıdır (card #1534 reopen).
  İlk satır 3 kolon yekpare tek dış çerçeve + iç `border-r` ayırıcıdır; ayrı kutucuk değil (card #1536).
- **Birime Gelen / Birimden Giden detay alt kart başlıkları:** `Adres Bilgileri`, `Yönetici Notu`,
  `Ekler / Fotoğraflar` Taleplerim ile aynı `MyRequestSectionHeading` + teal ikon
  (`MapPin` / `NotebookPen` / `Paperclip`) ve `job-detail-card-title` tipografisini kullanır;
  düz `h3` border-b başlık kullanılmaz. Adres alanları `AddressDetailFields variant="my-request"`.
  Shell `detail-modal-shell--my-request` taşır.
- **Yönetici Notu limiti (card #1585 / #2809 reopen):** textarea ve komut en fazla 100 karakter;
  başlıkta zorunluluk yıldızı ve `(max 100 karakter)` gösterilmez (#2809). `JobManagerNoteAdded`
  `Talep No: T-…` (yoksa `T-{yıl}-Onay Bekleyen`) içerir; audit `ActorDisplayName` yazılır.
  Birime Gelen vatandaş detayında Yönetici Notu kartı kurum içi ile aynı yerde ve aynı düzenleme
  mantığındadır (#4179). Not gövdesinin yalnız ilk harfi büyük yazılır (#4178). Yazar satırındaki
  tarih biraz daha küçük ve yeşildir (#4177).
- **Terminal işlem notları:** Görevi Tamamla `Tamamlama Notu` ve Görevi İptal Et
  `İptal Nedeni` en fazla **500** karakter (frontend `maxLength` + backend FluentValidation).
  Talebi İptal Et `İptal Nedeni` ve Görev Durum Değişikliği nedeni **100** karakter sınırında kalır
  (cards #1620/#1621/#1622/#1623).
- **Görev detayında terminal not konumu:** Görevlerim/Birimdeki Görevler/Personelimin Görevleri ile
  Taleplerim/Birime Gelen/Birimden Giden popup'larında terminal görev notu `Görev Bilgileri` içinde
  `Görevi Yapan` sonrasında gösterilir; tamamlanmışta `Tamamlama Notu`, iptal/reddedilmişte `İptal Notu`
  etiketi kullanılır. Talep detayındaki ayrı terminal not kartı tekrar edilmez; normal Açıklama kartı
  yalnız ilgili yüzey açıklamayı zaten gösteriyorsa kalır (card #1628 reopen).
- **Görev durum dropdown'u ortak tasarımdır:** Görev Durum Değişikliği popup'ı native `select`
  kullanmaz; portal tabanlı `SingleSelectDropdown` ile diğer form dropdown'larıyla aynı görünür
  ve bu popup'ta seçili değer/placeholder ile menü seçenekleri 12px kalır (card #1612 reopen).
- **Vatandaş kanalı Birime Gelen detayda (#1532/#3489):** Taleplerim/Birimden Giden'de `Talep Bilgileri`
  başlık satırının sağında kanal ikonu + ad (`getChannelLabelColor`). **Birime Gelen** inline detayda
  ikon VT numarasının solunda; `Talep Kanalı` satırı `Vatandaş Adı / Telefon No` altında.
  Tüm VT detay popup'larında (Birime Gelen dışı dahil) aynı satır `buildMyRequestDetailFields` / JobsPage Talep Bilgileri'nde (#3489).
  Talep Kanalı değer + ikon biraz küçük (`0.78rem` / `size-3`).
- **Talep detay öncelik başlığı (card #1599/#2109):** Taleplerim, Birime Gelen ve Birimden Giden
  detaylarında `Öncelik` Talep Bilgileri satır listesinden çıkar; başlığın sağ sınırında etiketi
  üstte, değeri altta görünür. Etiket title-case (`Öncelik`) ve 12px (`text-xs font-bold`) kalır; değer
  11px (`text-[11px] font-semibold`) olur ve `Normal` değeri yeşildir. Görevlerim / Birimdeki Görevler /
  Personelimin Görevleri detayında Görev Bilgileri başlığı aynı puntoyu kullanır (#2109).
  Görevlerim / Birimdeki / Personelimin popup Görev Bilgileri'nde kanal ikonu + ad Öncelik'in
  hemen solundadır (Talep Bilgileri ile aynı, #3551). Başlıktaki kanal ikon+ad `0.74rem` /
  `size-3.5` (#3551). Grid/VT-no kanal ikonları değişmez. Vatandaş kanal
  ikonu/adı varsa bu bloğun solunda kalır
  (card #1599 reopen). Detay içi `Düzenle` modunda değer aynı başlık konumunda kompakt dropdown'a
  dönüşür; `Talep Yapılan Birim` satırının altında ikinci bir Öncelik alanı oluşmaz
  (cards #1587 reopen/#1600).
- **Vatandaş Talepleri detay alt kartları (card #1587):** salt-okunur vatandaş detayında
  `Proje mi` ve `Talep Ekleri` Talep Bilgileri satırlarında görünmez; `Adres Bilgileri` ile
  `Talep Ekleri` kendi başlıklı kutuları olarak ana kartın altında gösterilir.
- **Görev İptal Notu (card #1530):** job detay `TaskSummaryResponse.RevisionReason` iptal/red
  görevlerde dolu gelir; UI önce `task.revisionReason`, yoksa `detail.cancelReason` gösterir —
  "İptal notu girilmemiş" yalnızca ikisi de boşsa yazılır.
- **Görevi Birim İçi Yönlendir personel seçimi (card #1607):** native `<select>` değildir;
  ortak portal tabanlı `SingleSelectDropdown` kullanır. Trigger `Personel seçiniz` metni 12px,
  açılan seçenekler 12px/2rem satır yüksekliğindedir ve uzun listede standart arama/scroll davranışı korunur.
- **Açıklama alanı başlıkları:** talep/rutin/vatandaş/e-Devlet açıklama giriş başlıklarında
  `(max 400 karakter) *` ibaresi görünür; RichTextEditor zaten 400 düz-metin karakter sınırını uygular.
- **Açıklama RichText toolbar (#r511):** italik (İ/T) yok — yalnız kalın, altı çizili, madde/numaralı
  liste. Yapıştırılan `<em>`/`<i>` ve `font-style:italic` sanitize sırasında düşürülür; Ctrl/Cmd+I engellenir.
- **Talep oluşturma Açıklama editörü yüksekliği (card #1533):** içerik aşağı uzayınca kutu
  büyümez; `min-height` = `max-height` + `overflow-y: auto` ile dikey scroll açılır
  (`RichTextEditor` ve e-Devlet dönüşüm textarea'sı).
- **Grid başlık casing/padding:** TÜM gridview header'ları (`data-table`, `table-container`,
  `wallboard-table`) `text-transform: uppercase` kullanır (card #1342 — #1318'i tersine çevirdi);
  masaüstü thead punto `0.74rem` (#3316; pie/drilldown aynı). Detaylar popup başlığı `0.80rem` (#3318).
  `FilterableTh` iç sıra: başlık → sıralama ikonu → filtre (`MoreVertical`); sıralama label içinde
  **Talep No / Vatandaş Talep No / Bağlı Olduğu Talep No** (`jobNumber`): yıl sonrası `-` sayısı
  niceliğine göre (591 > 12); ilk tıklama büyükten küçüğe (#2646). `VT-2026-Onay Bekleyen` string
  karşılaştırmasına düşer.
  değil (#6a759062). Label/ikon aralığı dengeli kalır.
- **Grid Öncelik alt satır metni:** `(Öncelik:…)` değil `Öncelik:…` — parantez yok (#6a75913e).
- **Grid Öncelik alt satır görünürlüğü (#2509):** Talep/Görev No altındaki öncelik satırı yalnız
  `High` / `VeryHigh` / `Critical` için gösterilir; `Normal`/`Low` gizlenir — `shouldShowGridPrioritySubline`.
- **Birime Gelen / Birimden Giden / Mesaj Onayı aksiyon ikonları:** Detaylar=`FileText`
  (popup `Talep Detayları` title heading ile aynı — #6a758f80 reopen), Onayla=`Check`, İptal Et=`XCircle`;
  butonlar `inline-flex items-center gap-1.5` (#6a758f80 / #6a758fb1).
- **Grid Öncelik alt satır punto (#2684):** `.table-number-cell__priority` `0.78rem`
  (Talep No `0.9rem` altında; #2684 küçültme sonrası hafif artış).
- **Grid Öncelik alt satır boşluğu:** `.table-number-cell__priority` `margin-top: 0.35rem` (#2684);
  wallboard `0.2rem` (#6a75913e reopen).
- **WA / kurum içi pending ek balonu:** Dosya ekle önizlemesinde balon içinde `Beklemede · HH:mm`
  (#6a75994d / #6a759a3e reopen — bullet + saat, giden mesaj satırıyla aynı). **WA Konuşmaları
  sayfası (`WhatsAppConversationsPage`) kendi pending UI’sini kullanır** — ConversationPanel
  düzeltmesi yetmez (#6a75994d reopen). Kurum içi iletilmiş satırda Okundu/İletildi satırı
  `mt-1.5` (#6a759a81). Görsel dışı ek/konum ikon rengi çerçevede `text-emerald-700` (#6a75958d).
- **Header Personel Dahili No bul:** input ikonu `User` (büyüteç değil — #6a759807).
- **Görevlerim / Birimdeki Görevler chip sırası:** Bekleyen'in sağında Geciken gelir.
  `Yapılmakta Olan Görevlerim` / `Yapılmakta Olan Görevler` chip'i geri alındı (#6ab28cfa / #6ab28d84).
  Geciken Görevlerim / Geciken Görevler gridinde Durum sütunu İşlemler'in hemen solundadır (#6ab28e14).
- **Görevlerim grid:** `Görev Tipi / Görevi Yapan` sütunu yok (#6a75a628); tip rozeti
  `Görev Tarihi` altında (#6a75969e). Personelimin’de tip sütunu yok (#6a75af48).
- **Birimdeki Görevler grid:** `Görev Tipi / Görevi Yapan` sütunu var (#6a75a6ae geri getir).
  `Son Tarih` yalnız `Geciken` görünümünde (#6a75ad62); diğer birim görünümlerinde yok
  (#6a75a7b9 / #6a75a725 / #6a75a790). Bağlı Olduğu Talep No dar (~10rem), başlık geniş (#6a75a6ae width).
- **Taleplerim / Birime Gelen / Birimden Giden `Tümü`:** Durum sütunu Son Tarih’ten önce
  (#6a75a5fd / #6a75a5a3).
- **Birimden Giden:** Bekleyen + Onaylanmış + Yapılmakta’ta Son Tarih yok (#6abebb9a/#6a75a457);
  Yapılmakta’da Görevi Yapan / Görev Sahibi yok (#6abeba74); Tamamlanmış + İptal’de de
  Görevi Yapan / Görev Sahibi yok (#6a75a4ff).
- **Kurum içi FAB sohbet zemin:** liste paneli ile aynı `bg-[color:var(--color-background)]`
  (bej `#ece5dd` geri alındı — #6a75a09a).
- **Yönetici anasayfa kutucuk sırası (#6a75b318 / #2808 / #2811):** üst satır Birimdeki
  Görevler → Bekleyen Görevlerim → Geciken Görevlerim; alt satır Vatandaş Talepleri → Bekleyen
  Taleplerim → Geciken Taleplerim (Kurum İçi modülü açıkken). Birime Gelen / Birimden Giden
  kutuları kaldırıldı (#2808).
- **VT operatör/CRM anasayfa kutucuk grid (#2807 reopen):** Operator veya CitizenRequestManager
  (veya Staff+Operator ek rol) dört kutucukta yönetici alt satırıyla aynı flex düzeni — tek satır
  yan yana (`lg:max-w-[calc((100%-9rem)/4)]`), 2×2 değil. Sıra: Bekleyen Görevlerim → Geciken
  Görevlerim → Bekleyen Taleplerim → Geciken Taleplerim.
- **Personel/Operatör anasayfa kutucuk sırası (#6a75bf14):** Bekleyen Görevlerim → Bekleyen Taleplerim.
- **Bekleyen Görevlerim kart sayısı (#6a75c274 / #2804 reopen):** pie `dashboard.chart.pending`
  dilimi (geciken hariç); tıklanınca `/my-tasks?view=pending`. `myPendingTaskCount` yalnızca
  nav rozeti / eski uyumluluk için geciken dahil kalır; kart sayısı `myPendingTaskNavBadgeCount`
  veya pie ile aynı.
- **Operatör birim anasayfa banner (#6a75bed6):** `pageTitle` / breadcrumb `birimler` = `Anasayfa`
  (Anasayfa - Birimler değil).
- **Görev Tarihi filtre harf (#6a75c435 / #6a75c4e8):** Görevlerim + Personelimin `createdAtUtc`
  FilterableTh `allowLetters`; filtre değeri tarih + tip rozeti metnini kapsar.
- **Personelimin Görev Tarihi altı tip (#6a75c4e8):** `showTaskTypeUnderDate` staff’ta da.
- **Birimdeki kolon genişlik (#6a75c5d5):** Sıra + Talep No dar; Görev Tipi geniş (~10.5rem).
- **WA Açık Adres hint (#6a75b7a4 reopen / #3589):** `(max 400 karakter)` `text-[10px]` normal-case.
- **Kurum Konumu ilçe kalıcılığı (#6a75b1ae):** Kaydet → `TenantSettings.Theme = ccc-district:<id>`
  + localStorage; sonraki girişlerde Settings dropdown seçili gelir. Kurum Bilgisi Kaydet Theme’i silmez.
- **WA Mahalle:** başlık tıklanabilir değil (div, label değil — #6a75b6c1); dropdown seçenekleri
  küçültülmüş (#6a75b6ed). Açık Adres `(max 400 karakter)` küçük + normal-case (#6a75b7a4/#3589).
- **WA pending ek dosya adı:** `text-[11px]` / `text-xs` (#6a75b73a).
- **Vatandaş Talebi Açıklama hint:** `field-hint` (#6a75b7b0). Rutin Dosya/Görsel başlık
  biraz küçük (#6a75be0b).
- **Anasayfa kutucuk sayıları (#2520):** ikon solda; sayı başlık metninin hemen sağında (hafif
  sağa, `font-bold`/`text-xl`); başlık+sublabel bir satır yukarı hizalı.
  Dönem altı metrik başlığı `whitespace-nowrap` olmaz; kutu dışına taşmaz (#3994).
  Personel Anasayfa dört kutu `min-w 13.5rem` / `max-w-6xl` — kutular daha geniş (#3994 r2).
- **Reporter vatandaş anasayfa (#2519):** pie grid son kutusu `Bildirimler` — son 3 bildirim (sıra no),
  mesaj `line-clamp-1` + `title` tooltip; başlık satırında `Tüm bildirimleri gör`. Tüm anasayfalarda
  pie bölümü sonunda (#2519 reopen). Bildirim modalı (`max-w-xl`) sayfalama barı
  `max-height` ile ikinci satırı kesmez; sayfa numarası ve oklar sola dayalıdır.
- **Sol menü rozetleri (#2523):** `myPendingTaskNavBadgeCount` son tarihi geçmiş görevleri saymaz;
  job rozetleri `DueDateUtc >= now` ile zaten filtreli. Birimdeki Görevler rozeti `deptPendingTaskCount`
  (Bekleyen grid, geciken hariç) (#6ad5a49b).
- **Kurum içi mesaj ünvan (#2518):** `TenantSetting.InternalMessagesSettingsJson`;
  `showUserTitleInMessages` varsayılan `false`; Ayarlar > reCAPTCHA altında checkbox; FAB liste ve
  sohbet başlığında ünvan yalnız açıkken.
- **Görevlerim düzenle Öncelik dropdown (#2503 reopen):** `max-width: 12rem`.
- **Görevlerim düzenle başlık textarea (#2522 reopen):** dikey ortalı görünüm (`padding` + `min-height: 2rem`).

## 5. Dashboard / Wallboard

- **Dashboard modül redirect'leri hook sonrası (CI):** `DashboardPage` içinde citizen/departments
  `Navigate` early-return'leri tüm `useState`/`useQuery`/`useEffect` sonrasında olmalı;
  hook öncesi return `react-hooks/rules-of-hooks` ile lint fail eder.
- **Banner buton sayımları client-side hesaplanır; dashboard'da bu aggregation YOK.**
- **Yönetici `Vatandaş Talepleri` kartı:** `activeSocialMessageCount` — İşleme Alındı VT
  sayısı (`CitizenVtDashboardClassification`, geciken dahil — #2812); alt etiket **Onay Bekleyen**
  (#2791 reopen). Tıklama → `/incoming-requests?citizen=1&status=processing-received`.
  Bu grid İşleme Alındı satırlarıyla birlikte açık planlı (personel atanmamış) VT satırlarını da
  gösterir; Durum sütunu `İşleme Alındı` / `Plana Alındı` ayrımını verir (#4295). Personeli olan
  plan kaydı plana alınmış sayılmaz. Grid `processing-received` iptal/terminal VT satırlarını
  içermez — `toExternalRow` terminal job durumunu `PendingExternalApproval` ile ezmez (#2812 reopen).
- **Yönetici `Bekleyen Taleplerim` kartı:** sayı = `myRequests` pie `externalPendingApproval`
  dilimi (`PendingExternalApproval` veya `Active` + `taskCount===0`, geciken hariç — Taleplerim
  `external-pending` grid ile aynı); tıklama → `/my-requests?view=external-pending` (#2800).
- **Personel `Bekleyen Taleplerim` kartı:** sayı = `myRequests` pie `pending` dilimi (geciken
  dahil değil); tıklama → `/my-requests?view=pending` (#2801).
- **Anasayfa geciken kutucukları (#2802/#2803):** Bekleyen Taleplerim/Görevlerim sonrası
  `Geciken Taleplerim` / `Geciken Görevlerim`; sayı = ilgili pie `overdue` dilimi; tıklama
  → `/my-requests?view=overdue` / `/my-tasks?view=overdue` + aktif dönem `from`/`to` + `fromPie=1`
  (#2817/#2818); pie ile aynı dönem için Geciken grid `createdAtUtc` ile süzülür (`fromPie` + overdue).
  Yönetici kutucuk/pie `myTasks` = `GET /tasks?scope=mine` (yalnızca `AssignedUserId`; birimdeki
  görev kümesiyle sınırlama yok, #2817 reopen); `myRequests` = `GET /jobs?scope=mine` (Routine hariç,
  aktif birim `OwnerDepartmentId`; yalnız ExternalUnit değil, #2818 reopen).
- **Personel/CRM anasayfa 4 kutucuk (#2807 reopen):** Staff + Operator + CRM dörtlü flex sıra
  (Bekleyen Görevlerim → Geciken Görevlerim → Bekleyen Taleplerim → Geciken Taleplerim);
  `useStaffMetricFourCol` Staff rolünü de kapsar.
- **VT İşleme Alındı geciken (#2800/#2819/#2880/#2918/#2988):** detay metni
  `İşleme Alındı (Geciken)`; grid’de `İşleme Alındı` + alt satır `(Geciken)` (Yapılmakta ile aynı yığın).
  Pill turkuaz (`processingReceived`), turuncu Yapılmakta (Geciken) değil.
  `PendingOwnerApproval` vatandaşta İşleme Alındı’dır. Birime Gelen **Tümü** ve **Geciken Talepler**: son tarih `dueDateUtc < now`
  (Son Tarih kırmızı pill ile aynı). Geciken grid’de İşleme Alındı ve Yapılmakta alt satırı
  `(Geciken)` görünür (#2882 reopen). `PendingExternalApproval` takvim-günü eşiği bu alt satırı geciktirmez.
- **Yönetici `Personelimin Görevi Çözme Süresi` grafiği:** yalnız Manager rolünde ve yöneticinin
  kapsamındaki personele atanmış rutin olmayan terminal görevleri kullanır. Süre Görev Tarihi
  (`CreatedAtUtc`) ile tamamlananda `CompletedAtUtc`, iptalde son `TaskCancelled` audit zamanı
  arasındadır; personel başına ortalama gün (1 ondalık) gösterilir (#4294). Saat cinsine geri dönülmez.
- **Vatandaş Paneli / Anasayfa-Birimler dönem altı arama (#3087/#3161/#3124):**
  Ara kutusu Dönem satırının **altında** (Tüm Talepler ile aynı satırda değil); pie başlık
  satırında ayrı arama yok. Dilim etiketi eşleşmesi her iki görünümde geçerlidir.
  Hook’lar `Navigate` erken return’ünden önce kalmalı.
- **Talep Oluştur onay sonrası toast (#3089):** Onay popup’ı kapanınca sağ alt yeşil `Toast`
  (`emitPageToast` → `AppShell`). Yalnız oluşturma; güncelleme toast atmaz.
- **Reporter dashboard pie drilldown popup:** başlık yeşil ve `Info` ikonludur; tablo başlıkları
  portal/zoom farkını dengeleyecek şekilde `.data-table` genel header fontundan sonra override edilir
  ve Taleplerim gridview'ın görsel başlık font/ölçeğiyle, pagination satırı yüksekliğiyle uyumlu kalır.
  Terminal tarih kolonu yalnız `Tamamlanma Tarihi` veya `İptal Tarihi` başlığı
  kullanır; `Tamamlanma / İptal Tarihi` fallback ibaresi geri gelmez.
  Anasayfa-Vatandaş mahalle/birim/VT pie popup’larında **Birim sütunu yok** (#2689).
  Pie drilldown shell `67vw` / `80rem` (#2690). Sütun filtresi varken yanıp sönen **Filtreyi sil**
  Yazdır’ın solundadır (#2683); chip punto/padding biraz küçüktür (#2683 reopen).
  Pie drilldown grid: kayıtlar tablo wrap içinde kayar; `TablePagination` popup gövdesinin
  altında görünür kalır, kayıtlarla birlikte aşağı itilmez (#2881).
  Mobil (≤767px) pie popup paging: `max-height` kalkar; toplam üst satır, sayfa düğmeleri ikinci
  satırda sola yaslı — butonlar yeşil barın dışına taşmaz (#3024). Pie/kanal drilldown tablosu kavisli wrap
  içinde değil, iç `.dashboard-drilldown-table-hscroll` katmanında yatay+dikey kayar (aynı
  kutuda `border-radius` + `overflow:auto` iOS/WebKit yatay pan'i keser); paging modal
  genişliğinde kalır.
  "Banner sayımına bağlı grafik" istekleri yeni backend aggregation gerektirir (#731 bu
  yüzden ertelendi).
- **Dashboard pie chart'ları sıfır veride de görünür kalmalı:** `showZeroSlices` kullanılan
  grafiklerde tüm dilimler 0 olsa bile nötr donut + sıfır lejant gösterilir; kart boş/çökmüş
  görünmez.
- **Personelimin Görevleri pie (R548 / #2034):** birimdeki tüm aktif `Staff` + `CitizenRequestManager`
  (birincil veya ek rol) kullanıcıları (görev sayısı 0 olsa bile) dilim/lejantta kalır; yalnız görev
  atanmış personel listelenmez. Birincil rolü `SystemAdmin` olup en az bir ek rolü olan kullanıcı da
  kendi biriminin müdürünün personel filtresinde ve bu pastada görünür. `Personelimin Görevleri` personel filtresi aynı kümedir.
- **Mahalle pie'ları (R548 / #2035):** `neighborhoodCompleted/InProgress/Processing` Tire
  mahalle kataloğundaki tüm isimleri 0 sayıyla doldurur (`TireNeighborhoodCatalog`, FE
  `izmir-locations.ts` ile senkron); katalogda olmayan geçmiş mahalle adları kaybolmaz.
- **Dashboard pie lejant yüksekliği (card #1597):** ortak `PieChart` lejantı en fazla 5 satır
  yüksekliğinde kalır; daha çok dilimde yalnız sağ lejant dikey scroll olur. Donut ve dashboard grid
  kartı uzun etiket listesi yüzünden aşağı doğru büyümemelidir.
- **Dashboard dönem altı metrik kutucukları (card #2532 reopen):** `DashboardPage` üst grid
  + alt satır `justify-center` (Bekleyen Taleplerim / Bekleyen Görevlerim / Vatandaş Talepleri);
  `max-w-7xl gap-x-12`; kutucuk `min-w-[15.5rem]`. Yönetici 6’lı satır `gap-x-8`
  (`max-w-[90rem]`, #6a92852e).
- **Talep Etiketi pie chart'ı (card #1591/#3058):** başlık `Talep Etiketleri` (`dashboard.charts.requestTags`);
  form alanları `Talep Etiketi` kalır. Yalnız Üst Düzey Yönetici (`Reporter`) ve Vatandaş
  Operatörü (`Operator`) dashboard'larında görünür. Tenant ve seçili tarih aralığındaki talebi
  `SocialMessage.JobId` üzerinden tek kez sayar; etiket kaynağı önce `SocialMessage.Category`, boşsa
  bağlı `CitizenConversation.Label` değeridir. Tanımlı `RequestTag` adları sıfır sayıda da lejantta
  kalır; geçmişte kullanılmış fakat sonradan tanımdan kaldırılmış etiketler kaybolmaz.
  Durum filtre butonları (Yapılmakta Olan / Tamamlanan / Tümü) yok; pie her zaman tüm
  durumları gösterir (#2606). Lejant ve dilimler en çok verisi olan etiket üstte
  (sayı azalan, eşitlikte ada göre; sıfırlar altta). Etiket adı ve sayısı sağ lejantta kalır.
- **Vatandaş Talep Kanalları pie chart'ı**, `SystemAdmin`, `Manager`, `Operator` ve Üst Düzey Yönetici
  (`Reporter`) dashboard'larında görünür; `Reporter`/`SystemAdmin` tenant genelini, `Manager` ise
  aktif/kapsamındaki birime gelen VT taleplerini (`OwnerDepartmentId` veya `JobDepartment.Target`) sayar.
  Kanal kırılımında kanonik bağ `SocialMessage.JobId + CitizenRequestNumber`'dır; `Job.SourceRefId`
  boş/uyumsuz olsa bile VT kanalı kaybolmamalıdır. VT job adaylığı yalnız `RequestType=Citizen`
  ile sınırlanmaz; `SourceType ∈ {SocialMessage,CitizenRequest,EDevlet}` veya linkli VT numaralı
  `SocialMessage.JobId` de grafiğe dahil olur.
  Aynı kanal etiketi (`channel.Phone` vb.) hem linkli SocialMessage hem unlinked legacy
  `SourceType=SocialMessage→Phone` yolundan gelirse tek dilimde birleştirilir — çift "Telefon"
  dilimi olmaz. Unlinked `SocialMessage` + `RequestType≠Citizen` (orphan/test) grafiğe girmez.
- **Dashboard status pie chart query'si görev→talep kaynak tipini navigation property'ye güvenmeden
  üretir:** chart endpoint'i orphan/eksik ilişki veya provider translation yüzünden tüm paneli
  hata banner'ına düşürmemeli (card #1251).
- **`PieChart.resolveSliceLabel`** üç formatı ayırt eder: `GUID|isim` (departman/personel — id kırpılıp
  isim gösterilir), `prefix – dashboard.xxx` (çevrilebilir bileşik), ve düz literal metin (aynen basılır).
  Yeni bir grafik id'siz bir gruplama anahtarına (ör. mahalle adı) göre dilim üretecekse, `Label` alanına
  DOĞRUDAN literal ismi ver — pipe/GUID eklemeye gerek yok.
- **Sol menü dizin sırası (#6a6cfc0c / #2571):** Reporter’de: Anasayfa - Vatandaş → Vatandaş Talep Haritası →
  Vatandaş Bilgi Listesi → Anasayfa - Birimler. Operator’de: Anasayfa → (citizen) Anasayfa - Vatandaş →
  Harita → Bilgi Listesi.   Sistem Admin’de harita/dizin Vatandaş Talepleri grubundan sonra kalır.
- **Sol menü alt bilgi (#3371/#3372):** footer sürüm `package.json` → `__APP_VERSION__` (1.0.0); destek `destek@lumespec.com`.
- **Vatandaş Bilgi Listesi (card #1836, kolon/buton düzeni #1843/#1858):** `/citizen-directory` yalnız
  `Reporter` / `Operator` / `SystemAdmin`; grid `GET /citizen-conversations`. Ana gridde `Talep Kanalı`
  sütunu yok (#2543); kanal yalnız detay popup talep listesinde `Talep Tarihi` sonrası (#2540).
  Telefon hücresi diğer kolonlarla aynı font (`font-semibold text-slate-800`,
  `font-mono`/`text-base` yok — card #1863) + `formatDirectoryPhone` (baştaki `90`/`0`
  gösterilmez — card #1843 reopen). Ana grid başlığı tüm genişlikte `Telefon No`
  (`citizenDirectory.columns.phone`; masaüstü NUMARA reopen’ları viewport CSS’ini geçersiz kıldı — #3273).
  Mobil Telefon No **değeri** `0.70rem` (`.citizen-directory-phone-value`, ≤1023, #3284); başlık punto değişmez.
  Ad boşsa veya ad telefon gibi duruyorsa Vatandaş Adı
  hücresi de `XXX XXX XX XX` yazar (#3106). Arama 3 karakterden sonra başlar (#3103).   Operatör/çağrı ile oluşturulan VT'ler `ConvertSocialMessageToJob`
  sırasında `CitizenConversation` upsert eder; liste sorgusu eksik konuşmaları da backfill eder
  (card #1858). **Ham WhatsApp mesajı VT üretmez** (#3349/#3350): webhook `CitizenRequestNumber`
  yazmaz; dizin yalnız numaralı talep olan konuşmaları listeler; `/social` grid `CitizenRequestNumber`
  veya `JobId` olmayan WA thread'lerini göstermez. VT numarası `CreateSocialMessage` / convert anında
  verilir. **`/whatsapp` yanıt kutusu talebe bağlı değildir:** footer `tickets` (VT numaralı satır)
  yokken de son sohbet `SocialMessageId` ile yazılır; `Bağlı talep yok` yalnız hiç mesaj yokken.
  Talep Oluştur isteğe bağlıdır (sağ panel). Kurum içi birim iletimi yalnız açık talebin birimi varken. WhatsApp Konuşmaları listesi `whatsAppOnly=true` ile yalnız en az bir WhatsApp
  kanal mesajı olan konuşmaları gösterir; çağrı VT numaraları bu listede yoktur (card #1864).
  Detaylar → konuşma ticket listesi (aynı telefon tüm kanallar — BE konuşma birleşimi +
  orphan Phone VT telefon eşlemesi, card #2543/#2546) → salt-okunur
  `MyRequestDetailModal`; listede `jobId` olmayan ama `citizenRequestNumber` taşıyan ticket'lar da
  gösterilir. İşlemler’de **Düzenle**: Vatandaş Adı, Mahalle, Cadde/No ve Adres Tarifi grid üzerinde değişir. Ad kutusunun puntosu `0.9rem`dir.
  Ad kaydı konuşma adını, aynı telefonun diğer konuşmalarını ve bu numaraya bağlı WhatsApp/çağrı
  taleplerinin vatandaş adını günceller; e-Devlet adı değişmez.
  CBS kademeli seçim + mevcut `PUT .../profile` (#2784). Ad/telefon ezilmesin diye kayıtta
  mevcut isim/telefon/etiket gönderilir. Düzenle koyu turkuaz (`teal-700`); sırası Detaylar → Yazışmaya Git → Düzenle (#2787).
  Detaylar `FileText`, Düzenle `PenLine` (Sms Onayı ile aynı, #2795).
  Üst Düzey (`Reporter`) Düzenle görmez (#2789). Düzenlerken İptal kırmızı (`destructive`, #2794). Açık menü punto `0.6875rem`, satır `1.5rem` (#2788); kapalı tetikleyici
  `13px` (#2790). Yazışmaya Git: Üst Düzey’de koyu turkuaz (#2792), diğerlerinde açık sky.
  Yazışmaya Git → birim yöneticisi/personel detayındaki aynı
  `WhatsAppConversationModal` (`latestSocialMessageId` veya konuşma detayından) (card #1884);
  `Phone`/Çağrı satırında `DisabledActionButton` ile pasif (card #1868), açık mavi stil
  (`MessageSquareText` + `!bg-sky-400`). Mobil grid `table-wrap` ile yatay kayar (#r482).
  İç içe detay popup'ta (`MyRequestDetailModal`) İlgili Görev Detayları → Tamamlama Notu
  `citizenApprovalReleasedNote` = yöneticinin **ilk** `CitizenMessageApprovalReleased` notu
  (reopen sonrası yeni döngü). Operatör Sms Onayı gönderimi ikinci Released audit yazmaz;
  geçmişte yazılmış ikinci kayıtlar yok sayılır. WhatsApp'ta operatör bekleyen balonu
  düzenler (`task.Notes` değişmez). SMS'te `Notu Düzenle` `task.Notes`'u ezer — Tamamlama
  yine Released (yoksa TaskCompleted / ilk NoteEdited) kalır; serbest bırakmadan **sonraki**
  `CitizenMessageApprovalCompletionNoteEdited` → `citizenOutboundMessage` → **Vatandaşa Giden
  Mesaj** Tamamlama Notu'nun **alt satırında**. Release öncesi Notu Düzenle / Görevlerim
  Tamamlama Notu düzenlemesi (`CitizenMessageApprovalCompletionNoteEdited`) detayda
  **Tamamlama Notu** (orijinal, yeşil değil) + **Güncellenen Tamamlama Notu** (yeşil) +
  **Tamamlama Notu Güncelleyen** (başlık + değer yeşil, #3905 r2) gösterir.
  Açık detay popup Notu Düzenle kaydından sonra `detailRefreshToken` ile yeniden çekilir;
  kapatıp açmaya gerek yoktur (#3975).
  Görevlerim'de onaysız not Düzenle sonrası **Güncellenen / Güncelleyen satırları yok**;
  Tamamlama Notu değeri güncellenir ve yeşil kalır (#3910). Görevlerim düzenlemesi
  `TaskCompletionNoteEdited` yazar — Mesaj Onayı sayfasında **Güncellenen Tamamlama Notu**
  / **Tamamlama Notu Güncelleyen** yalnız o sayfadaki **Notu Düzenle** (`CitizenMessageApprovalCompletionNoteEdited`)
  sonrası oluşur (#3962). Görevlerim onaysız Tamamlama Notu **Düzenle** popup açmaz;
  not satır içi textarea + Kaydet/Vazgeç olur (#3961). Textarea dar (`13.5rem`) ve sola
  dayalı; **Sil** / **Ekle** `min-w-[2.75rem] px-2.5`. Textarea altında ekstra Düzenle
  yok; Kaydet textarea içeriğini yazar ve Görevlerim **Tamamlama Notu** değeri
  `task.Notes` olur — Released ilk anlık görüntüsü kullanılmaz (#3966 r4). Mesaj Onayı Bekleyen
  detayında da Tamamlama Notu `task.Notes` olur; Güncellenen/Güncelleyen satırı açılmaz (#3966 r5).
  Ek varsa Ön İzle sağında
  kırmızı **Sil** ve **Ekle**; ek yoksa Düzenle **Görev Ekleri** + **Ekle** gösterir,
  dosya seçilmezse başlık kaybolur.
  Mesaj Onayı Bekleyen detayında Görev Eki varsa Ön İzle sağında kırmızı **Sil** + **Ekle**;
  ekleme/silme `CitizenMessageApprovalTaskAttachmentEdited` yazar ve **Görev Eki Düzenleyen**
  satırını doldurur; son durumda ek yoksa Düzenleyen satırı da yoktur (#3960 r2).
  Görevlerim'de not onaylanmamışken (PendingCloseApproval veya vatandaş + Mesajı Onayla yok)
  **Düzenle** yalnız Tamamlama Notu'nu (satır içi) açar; arka plan koyu turkuaz `#007985` / hover `#006570`
  (#3907 r2; turuncu değil). `GetJobById` bu iki alanı rol kapısı olmadan
  doldurur (Operator/Reporter dışında Manager/CRM de görsün). `MyRequestDetailModal` prop
  verilmezse `detail.citizenOutboundMessage` / `citizenApprovalReleasedNote` okunur (kanal pie,
  harita). **Vatandaşa Giden Mesaj** Detaylar popup'ta terminal VT'de başlık her zaman durur
  (`—` boşsa); değer yalnız iletilmiş outbound'tur — release / tamamlama / iptal notuna
  düşülmez (#3552; #3536 başlık kuralı durur). Mesaj Onayı Bekleyen (`to-send`) satırı gizler (#3519). WhatsApp'ta
  `ResolveOutboundDisplayNoteAsync` yalnız `DeliveryStatusUpdatedAtUtc >= release` olan
  Sent/Delivered/Read giden kayıtlarından terminal notu çıkarır; release sonrası Pending veya
  release öncesi otomatik yanıtlar bu alanı doldurmaz (#3356 reopen). Aynı iletim zamanında
  birden fazla giden kayıt varsa `SentAt` ile en yeni önce; ara durum (Yapılmakta vb.) gövdeleri
  atlanır — yalnız `durumu "Tamamlandı"` / `"İptal"` içeren terminal mesajdan not çıkarılır
  (#VT-2026-99; "Saygılarımızla" kuyruğu Vatandaşa Giden Mesaj olmaz). Çağrı/SMS'te
  `ResponseContent` son ara durum (Yapılmakta) mesajıysa aynı kural: outbound boş kalır,
  Tamamlama Notu görev/onay notudur, Vatandaşa Giden Mesaj mavi `Onay Bekleyen` (VT-2026-136). Release sonrası terminal
  WA balonu hâlâ **Pending** ise alan boş kalır; sonraki basın/otomatik yanıtlar veya release
  sonrası not düzenlemeleri bu alanı doldurmaz (#VT-2026-62).
  Tamamlama ile aynıysa yeşil, operatörün özelleştirdiği farklı metin kırmızı (#2557/#3084).
  `Yapılan İş:` / `İptal Nedeni:` / `İptal Notu:` şablon etiketleri bu alandan düşer — yalnız
  not kalır; vatandaş talebinde başlık durur, değer tamamlama/iptal notu (#3270). Birim içi /
  birim dışı (vatandaş olmayan) talepte **Vatandaşa Giden Mesaj** satırı yok (#3278).
  Otomatik mesaj gövdesinde etiket durur. CRLF (`\r\n\r\n`) ayırıcı da extract edilir.
- **FAB boyutları (#r482/#2638):** WhatsApp + Kurum İçi 2.75rem / sm 3rem; scroll 2.5rem / sm 2.75rem.
  Üçü de biraz küçük; sıra WhatsApp → Kurum İçi → scroll.
  Yığın `right-5` + footer'dan biraz aşağı (`-0.35rem`); çerçeveye değmez.
  WhatsApp sayfa kabuğu masaüstünde sağdan daralır (`padding-inline-end: 3rem`, #3491).
- **Reporter/Operator anasayfa ayrımı (cards #1833/#1810/#1859/#2341/#2348):** Üst Düzey Yönetici
  (`Reporter`) sol menüde `Anasayfa - Vatandaş` (`/dashboard`, citizen lisans açıkken) + `Anasayfa - Birimler`
  (`/dashboard/birimler`); genel `Anasayfa` etiketi gösterilmez — birim sayfası varsayılan (#2348). **Vatandaş Talep Operatörü**
  (`Operator`) menüde 1. sırada yalnız `Anasayfa` (`/dashboard/birimler`); altında Vatandaş
  Bilgi Listesi ve (citizen lisans açıkken) `Anasayfa - Vatandaş`. **Operator varsayılan açılış** (`getDefaultLandingPath`) =
  `/dashboard/birimler`. Citizen lisans kapalıyken Anasayfa menüsü `/dashboard/birimler`'e yönlenir (#2362).
  Operator birim anasayfasında standart kullanıcı
  kutucukları (Bekleyen Taleplerim / Bekleyen Görevlerim) gösterilir. **Bekleyen Taleplerim**
  kutucuk değeri = `myRequests` pie `Bekleyen` + `Geciken` dilim toplamı (#2561).
  `/dashboard/birimler` sayfasında banner üstü Geri butonu gösterilmez (card #1889).
  Vatandaş dashboard banner başlığı `Vatandaş Paneli` (`dashboard.citizenPanelTitle`); alt yazı
  `Vatandaştan gelen talepleri durumlarına göre takip edin.` (#2887). Sol menü
  `Anasayfa - Vatandaş` kalır. Anasayfa ve Vatandaş Paneli pie ızgarasında
  `DashboardNotificationsCard` yok (#2886).
  Genel `nav.dashboard` metni `Anasayfa`. Vatandaş sayfasında Bekleyen Taleplerim/Görevlerim kartları yoktur — yalnız dönem filtresi +
  vatandaş pie'ları. Açık birleşik pie başlıkları `Mahallelerde Açık Talepler` /
  `Birimlerde Açık Talepler` (#3055). Vatandaş pie sırası (#3054): mahalle Tamamlanan → Açık → Tüm;
  birim Tamamlanan → Açık → Tüm; Vatandaş Talepleri; Talep Etiketleri; Vatandaş Talep Kanalları.
  İşleme Alınan ve Yapılmakta ayrı pie'ları vatandaş
  anasayfada gösterilmez.   Tüm Talepler pie dilimleri mahalle veya birim entity'sidir, durum adı değil
  (#2965). Birleşik mahalle/birim `Tüm` ve `Açık` pie lejantları sayı azalan sıralıdır
  (eşitlikte ada göre `tr`); kaynak durum pie sırasına bağlı kalınmaz — lejant 5 satır
  scroll ile kısıtlı olduğundan en büyük dilimler üstte görünür. Drilldown gridde Durum her zaman vardır; Mahalle kolonu yalnız birim tüm/açık pie popup'ında.
  İşleme Alınan pie `Classify` ProcessingReceived: açık görev yok (geciken İşleme Alındı dahil);
  Yapılmakta pie Yapılmakta + in-progress overdue (#2605/#2890). Vatandaş Talepleri pie ayrı
  `ClassifyCitizenRequestsPie` kullanır. Drilldown Durum etiketi sahte taskCount=1 kullanmaz —
  `OpenTaskCount` ile İşleme Alındı / Yapılmakta ayrılır.   Harita alanı yok (#6a6cdf95).   Birimler sayfasında Reporter pie sırası (#3056): Tamamlanan /
  Yapılmakta / Onay Bekleyen Talepler → Tamamlanan / Yapılmakta Projeler → Talep Oluşturan Birimler
  → Mahallelerdeki Tüm Talepler → e-Devlet Günlük Faaliyet Planları → Taleplerim (son hücre, #6ac72e14).
  Birimler sayfasında Reporter: Taleplerim +
  dış birim pie'ları. Operator: Görevlerim/Taleplerim. `Birimdeki Görevler` ve `Talep Önceliği`
  pie'ları tüm anasayfalardan kaldırıldı (#2521). Birimler pie + drilldown vatandaş kaynaklı
  job içermez (#2570): `RequestType=Citizen`, `SourceType∈{SocialMessage,CitizenRequest,EDevlet}`
  ve VT numaralı kayıtlar `WhereIsNotCitizenSourced` ile dışlanır — yalnız `RequestType != Citizen`
  yetmez.   Birimler pie başlıkları: Onay Bekleyen Talepler / Tamamlanan Talepler (#2608/#2623).
  Pie drilldown Durum `Onay Bekleyen` sky mavi (`pendingApproval` / `bg-sky-100`, #2625);
  Bekleyen görev nötr kalır.
  Kullanıcıya görünen `Son Tarihi Geçmiş` ifadesi her yerde `Geciken` (#2632/#2633);
  birleşik etiket `Yapılmakta (Geciken)`. Vatandaş Talep Haritası lejant + pin grid overdue
  yalnız `Geciken` (#2977).
  Talep Oluşturan Birimler drilldown: Birim sonrası Gittiği Yer; Bekleyen/Yapılmakta/Tamamlanan
  drilldown: Talep Yeri (sahip birim) Birim’den önce (#2616); bu üç pie’de Birim sütunu
  **Gittiği Yer** yeşil `FramedDepartmentStack` (#3301). Talep Oluşturan Birimler Gittiği Yer
  hücresi de aynı çerçeve (#3315). Gittiği Yer **hücresi** `0.70rem` (#3312);
  başlık diğer pie thead ile aynı (#3302 revert). Pie Detaylar başlığı birim talebinde
  **Birim Talebi** (eski `Talep`, #3314).
  Tamamlanan/Yapılmakta/Onay Bekleyen Talepler + Tamamlanan/Yapılmakta Projeler pie popup’ta
  **Durum sütunu yok** (dilim zaten durum, #3310). Durum overdue = `Yapılmakta (Geciken)` (#2609).
  Yapılmakta/Tamamlanan Projeler pie yalnız Birim İçi (`InternalUnit`, Owner birim) + Üst Düzey
  Yönetici’nin oluşturduğu `IsProject` talepler (#2618); Birim İçi Target JobDepartment aranmaz
  (T-2026-589). Diğer birim-dışı projeler dahil değil.
- **Pie drilldown Birim (#6a62fe79):** dış birim / mahalle / talep etiketi / Vatandaş Talepleri
  popup’ta Birim tek satır `truncate` + overflow tooltip (`max-w-[12rem]`).
- **Vatandaş Talep Haritası (#2572/#2569):** `/citizen-request-map`; `GET /reports/dashboard-citizen-map-pins`;
  Banner: mahalle, cadde/sokak, no içeren açık adres yalnız **talep (Job)** kaydından (#2656/#3370);
  vatandaş profil (CitizenConversation) adresi haritada kullanılmaz. Birim haritası aynı kalıp (#2657).
  Reporter **ve Operator** (403 değil). Pin kümesi `WhereHasCitizenRequestNumber` — `RequestType=Citizen`
  şartı yok (VT numaralı kaynaklar). Dönem filtresi Anasayfa ile aynı; pin clustering
  `@googlemaps/markerclusterer`;   marker tıklanınca doğrudan `MyRequestDetailModal` (`Vatandaş Talebi`),
  InfoWindow yok. Aynı adres/konumda birden fazla talep varsa dizin nested
  `Vatandaş Bilgi Listesi` popup'ı açılır; tek talepte Vatandaş Talebi kalır (#2592).
  Cluster rengi banner `--color-header-from`; ilk tıklama yalnız zoom in (pan + 1 kademe,
  SuperCluster `maxZoom` 14’ü geçmez — ilk dokunuş pinleri açmaz; #3147/#3235),
  `fitBounds` / zoom out yok (#2598). İlk cluster tıklaması +1 kademe; ikinci tıklama zoom 17
  (pin görünür, sokak seviyesine inmez — 3. tıklama/`fitBounds` yok; #2612/#3235). SuperCluster
  `maxZoom` 14, böylece 2. tıklamada küme çözülür.
  Harita araması Dönem satırının altında; lejant satırında yok (#3162).
  Aktif olmayan arama (`<3` harf/rakam) cluster’ı yeniden kurmaz (#3149).
  Aynı CBS cadde/no veya midpoint’te birden fazla talep zoom’da ayrı tıklansın diye
  ilk pin yerinde kalır, diğerleri ~10 m halkaya kayar; tıklanınca adres grubu yine
  `Vatandaş Bilgi Listesi` açılır (#6a92713f). Cluster sayısı iş, zoom’da ayrı konum.
  başlangıç zoom'da tek pin bile sayılı cluster, cluster'dan çıkınca durum rengi (#2569).
  Pinler yüklenince / geocode oldukça kamera **hareket etmez** — ilçe merkezi + zoom 12 (#2591).
  Marker **pin ikonu** (daire değil); cluster küçük, pin 18×27 (#2593/#2597). Çok işarette tıklama
  kutusu kaymasın diye pin ve cluster `optimized: false`; imleç görselin üstündedir (#6ad61f53). Pin **rengi** durum
  rengi (sky-500 / orange-500 / red-500 / green-500; iç daire beyaz); doygunluk artırımı
  geri alındı (#2613). Dış çerçeve / beyaz stroke **yok** (#2597).
  Pinler geocode bitene kadar haritaya konmaz (#2607). `cameraControl` kapalı;
  Lejant satırında `PieLegendSearch` konum sayısı ile Talepleri Listele arasında (aynı satır,
  `flex-1`); vatandaş haritasında ad/telefon/mahalle, birim haritasında birim adı
  (`requestSearch.ts`, `toLocaleLowerCase('tr')`). Arama **3 karakterden** sonra başlar
  (`isSearchQueryActive`, harf/rakam ≥3; #3103). Aynı eşik: Vatandaş Bilgi Listesi banner
  (1–2 karakter sayfa resetlemez), Anasayfa-Vatandaş panel araması, pie lejant `Ara…`.
  1–2 karakter pinleri / dilimleri daraltmaz. Arama pinleri, konum sayısını ve liste
  popup’ını daraltır; geocode tüm pinlerde bir kez çalışır (#3086/#3087/#3088/#2978).
  Google haritada yalnız cadde/sokak/bulvar etiketleri; POI ve transit kapalı; CBS overlay
  veya özel referans marker yok (#2799).
  özel +/- 2rem (tüm çerçeve tıklanır, Google native zoom yok) harita kutusunun sağ alt köşesinde
  (`bottom`/`right` 1.15rem, #2614/#2615/#2621/#2631/#3280); Street View sarı pegman
  beyaz çerçeve 1.7rem / iç logo 26px, +/- yığınının solunda **+/− arasındaki çizgi hizasında** (#2614/#2615/#2621/#2631/#2769).
  Hover’da pegman bir kez geri kayar ve durur; mouse çıkınca eski konumuna döner (#2767).
  Street View açıkken özel +/−/başlangıç ikonları gizlenir; pegman Google native − solunda
  (`translate(-3.15rem, -0.45rem)`, #3238/#3244 reopen). Adres kartı (`gm-iv-address`) `min-height: 4.75rem` —
  "Google Haritalar'da görüntüleyin" kırpılmaz (#3237).
  Harita sayfalarında FAB yığını dikeydir (`flex-col`); WhatsApp ve kurum içi kaydırın
  üst satırlarında (#3280/#3243). Harita kutusu `min(33.5rem, 60vh)` — önceki 36rem/65vh
  biraz kısaltıldı ki köşe FAB’lerin üstünde kalsın (#3280). +/−/reset/SV harita köşesinde
  (`bottom`/`right` 1.15rem); FAB yüksekliği kadar `bottom` eklenmez. Paneller butonların soluna
  `right: calc(100% + 0.7rem)` ile açılır.
  `StreetViewCoverageLayer` + yola tıklayınca panorama (#2614/#2615/#2621/#2631).
  Özel `svv` `ImageMapType` overlay tıklamayı yutar — kullanma (#2631).
  Düşük zoom native koyu mavi kapsama çerçevesi durur; erode/CSS ile inceltme geri alındı (#2622).
  pan/fullscreen yok. Geocode fail pin yok; harita altında “konumlanamadı” yazısı yok (#2604).
  Pin konumu **İzmir CBS** (`cbs.izmir.bel.tr` kapı katmanı / cadde orta hattı); Google
  adres araması yok (#2696). Cadde/sokak
  boşsa veya CBS kaydı yoksa marker yok — mahalle yedeği vatandaş haritasında yok (#2635;
  #2600 geri alındı). Job.Street boşsa bağlı konuşmanın cadde/no’su pin API’de yedeklenir (#2692).
  Mevcut mahalle-seviye pinler de kalkar.
  No yoksa CBS cadde orta hattı + ~30 m boş alana kaydırılır. Yalnız Adres Tarifi / GPS /
  konuşma adresi yetmez (#2594/#2595). Marker **yalnız mahalle + cadde/sokak + no** — açık adres
  (adres tarifi) CBS sorgusuna girmez (#2695). Geocode fail
  ilçe merkezine düşmez. Mahalle adı CBS kataloğuyla eşleşir: tam ad
  önce eşleşir (`İbni Melek OSB` ayrı kalır, İbni Melek mahallesine indirgenmez — #2661).
  Yalnız mahalle/mah soneki atılır. Kayıtlı lat/lng
  (WhatsApp GPS) harita pinini ezmez. Anasayfa haritası yok (#6a6cdf95).
  **İptal** talepler haritada gösterilmez (#2579). Pin/lejant: İşleme Alındı turkuaz `#0d9488`,
  Yapılmakta mavi `#0ea5e9`, Geciken turuncu `#f97316` (#2671). Vatandaş lejant metni
  `Yapılmakta` (Olan yok); Geciken lejantı `whitespace-nowrap` ile yan yana `Yapılmakta Geciken`
  (#2671/#2680). Banner: `Bölgenizdeki vatandaş talepleri…` (ilçe adı yok, #2685).
  Sağ alt zoom’da `+` üstünde hedef ikonu sayfa açılış merkez/zoom’a döner; ikon `20px`, çerçeve `2rem` (#2688).
  Varsayılan zoom bir kademe geniş (#2579).   Hover'da el (grab)
  imleci ve `gestureHandling: greedy` ile tekerlek zoom (#2589). Küçük ekranda (`max-width: 1023px`)
  hover yok: harita baştan `greedy` + `touch-action: none` (pinch/zoom çalışır); WhatsApp ve
  kurum içi FAB gizlenir, zoom kontrolleri kapanmaz (#2694). Sayfa banner/layout
  Anasayfa-Vatandaş `section-card` ile aynı (#2580).
  **Talepleri Listele (#2664/#2665/#2668):** `N konum` metninin yanında; popup yalnızca haritada
  konumlanan pinleri listeler (`--my-request` + `--tickets-grid`, Vatandaş Bilgi Listesi
  Detaylar ile aynı ölçü ve başlık stili `DetailModalTitle` + `my-request-detail-header__title`;
  başlık metni **Harita Konumu Olan Vatandaş Talepleri** (`citizenRequestMap.locatedListTitle`, #3609).
  Yanında **Haritada Olmayanları Listele** aynı popup; başlık **Harita Konumu Olmayan Talepler** (#2737/#2745).
  Birim haritası konumlanan liste başlığı **Konum Bilgisi Olan Birim Talepleri** (#2745).
  Mobilde bu buton Talepleri Listele’nin sağında aynı satırdadır; etiketler nowrap, mobil butonlar biraz daha yüksek; genişlik içerik kadar (`w-fit`); Talepleri Listele biraz daha dar padding (`px-1.5` vs `px-2`, #2738).
  Liste popup başlığı title case’dir (ALL CAPS yok, `map-list-modal-title`) (#2740).
  Sütun filtresi varken yanıp sönen **Filtreyi sil** kapatma (X) solundadır (#2717).
  Dönemdeki pinlenemeyen talepler (cadde yok / geocode fail). Konum ikonu yok, Detaylar durur (#2693). Pin API cadde
  şartı yok — cadde/konuşma yedegi geocode için FE’de; harita yine cadde zorunlu (#2635).
  Vatandaş kolonları Anasayfa Tüm Talepler VT grid’i; **Gittiği Yer yok** (#2682).
  Vatandaş harita liste **Vatandaş Adı** `0.78rem`, **Telefon No** `0.74rem`; VT No `0.86rem`, kanal ikonu `size-4` (#3303/#3331).
  Harita liste + pie Talep Tarihi `0.74rem`; Talep/VT No `0.86rem` (#3321/#3323/#3331).
  Birim haritası liste Gittiği Yer = `FramedDepartmentStack` yeşil çerçeve; masaüstü punto
  `0.68rem` (#3286).
  (Talebi Yönlendiren/owner değil). Durum `processingReceived` = İşleme Alındı
  (#2668, Onay Bekleyen değil).   Vatandaş listesinde Durum pill: İşleme Alındı turkuaz
  (`bg-teal-600`), gecikmiş İşleme Alındı da turuncu değil — alt satır `(Geciken)` (#2819);
  İşleme Alındı / Yapılmakta pill boyutu grid'de hafif büyük (`grid-status-label--flow-status`, #2822).
  Pie, harita liste ve harita pin popup Durum İşleme Alındı/Yapılmakta
  masaüstü `0.74rem` (`.detail-modal-shell--chart-drilldown` / `.citizen-map-requests-table` / `.citizen-directory-tickets-table--map-pin`);
  `(Geciken)` `.grid-status-overdue-sub` değişmez (#3287/#3285/#3291).
  Sayfa grid `0.82rem` durur.
  Yapılmakta Görevlerim ile aynı açık mavi (`bg-sky-100` / `getStatusPillClass`,
  #2699), Geciken turuncu (`bg-orange-500`). Pin rengi Yapılmakta `#0ea5e9` kalır (#2671).
  yeşil Konum ikonu (yuvarlak çerçeve + hover, #2673/#2674); damla pin küçük yeşil (#2700).
  Konum ile Detaylar
  arası boşluk artırılır (#2677). Liste grid’leri FilterableTh sıralama/filtre kullanır
  (Sıra/İşlemler hariç, #2678).   Konum tıklanınca
  marker bounce harita/marker tıklanıncaya kadar sürer (#2676).   Liste Detaylar Yazdır
  `printJobDetail` / `printHtmlDocument` popup (Talep Detayları tablosu, Açıklama, Adres,
  Yönetici Notu, Ekler, Görev) — mevcut sayfanın Chrome yazdır önizlemesi değil (#2692).
  Harita listesi Detaylar’da lat/lng **Konum** bloğu yok (#2762).
  Liste/harita Detaylar popup başlığı **Talep Detayları** (#2768).
  pill Taleplerim ile aynı (`getStatusPillClass`, geciken turuncu+beyaz #2665). Birim kolonları
  #2665). Birim kolonları Birim Talep Bilgi Listesi.
- **Birim Talep Haritası (#2610/#2611/#2667):** `/department-request-map`;
  `GET /reports/dashboard-department-map-pins`. Yalnız `internal` lisans.
  Sol menü Anasayfa - Birimler’in altında; Sayfa Yetkileri’nde Vatandaş Talep Haritası’nın
  bir alt satırında. Pinler vatandaş-olmayan (`RequestType != Citizen`, sosyal/e-Devlet/rutin yok)
  ve Birimdeki Görevler kapsamındaki atanmış görevlerin talepleri — kullanıcının birimi.
  Üst Düzey Yönetici (`Reporter`) ve SystemAdmin tüm birimlerin atanmış taleplerini görür (#2641).
  Lejant: Yapılmakta (mavi) / Geciken `Yapılmakta Geciken` tek satır nowrap (turuncu) / Tamamlanan;
  Onay Bekleyen yok (#2665/#2679/#2680). Reset ikonu + zoom vatandaş haritası ile ortak (#2688).
  Harita başlığı Reporter/SystemAdmin’de
  `Kurum İçi Birim Talepleri` + banner “Tüm birimlere atanmış…” (#2680); diğer roller
  `Birimdeki Görevler` + “Biriminize atanmış…” (#2679).
  Marker cluster popup başlığı `Birim Talep Bilgi Listesi`; kolonlar Talep No / Talep Tarihi /
  Talep Yeri / Gittiği Yer (hedef birim) / Başlık; Talep Kanalı yok (#2667).
  Geocode kuyruğunda 4 sn timeout pin düşürmez (#2640). Yönetici kendisine atanmış talep
  (AssignedUserId) adresi varsa haritada görünür; cadde CBS’de yoksa mahalle yedeği
  birim haritasında kullanılır. Mahalle+Cadde+No (No ≠ Yok) doluysa Konum Koordinatı / lat-lng pin’e girmez (#2720).
  No=Yok + koordinat yok → marker yok (#2718). No=Yok veya adres boş + koordinat → pin koordinatta;
  adres boşsa CBS mahalle/cadde doldurulur, No=Yok (#2719). Reporter tüm atanmış
  görevleri (birim veya kişi) görür. Açık adres marker için kullanılmaz (#2695). Vatandaş haritası
  cadde zorunlu kalır (#2635). Pin noktası CBS (`GET /izmir-cbs/point`).
  Pin API + geocode paralel (en fazla 4 eşzamanlı, aynı adres tek istek); dönem değişince
  önceki pinler yerinde kalır, cache 60 sn (#2643).
- **Anasayfa-Vatandaş Tüm Talepler (#2644/#2647):** dönem satırında Özel’den sonra `Tüm Talepler`;
  popup operatör VT grid (`SocialMessagesPage` embedded). Boyut Taleplerim Detaylar
  (`detail-modal-shell--my-request`). Anasayfa Tüm Talepler popup’ı Taleplerim detaydan çok az
  daha geniş (`detail-modal-shell--all-requests`, #2644/#2648). Kanal chip’leri ve Tüm Talep Durumları
  dropdown yok; Talep Etiketi sütunu yok; thead drilldown standardı (`0.78rem`).
  Ara / başlangıç / bitiş tarihi yok. Tüm VT kayıtları listelenir.
  **Gittiği Yer sütunu yok** (Operator #2686, Reporter #2687). Reporter `GetSocialMessages`
  tam kutu (Operator ile aynı). Embedded yükleme etiket/birim listesini atlar; işler
  `requestType=Citizen` ile çekilir (#2686/#2687). Yükleme sürerken grid içinde
  `Sayfa yükleniyor...` (`common.pageLoading`, #2686/#2687). Popup kolon başlıkları **Talep Tarihi** / **Telefon No**; paging sticky altta (#2649).
  Popup genişliği Taleplerim detaydan daha geniş (`70vw` / `84rem`, #2644). Küçük ekranda
  başlıklar sığmazsa yatay kaydırma (`overflow-x`, #2648). Boş grid metni
  `Henüz vatandaş talebi bulunmuyor.` (`social.emptyCitizenRequests`, #2644 / #3345).
  Vatandaş Talepleri ana grid aynı metin; `social.empty` ("Henüz mesaj bulunmuyor") kullanılmaz.
- **Vatandaş Bilgi Listesi boş grid (#3341):** `Talebi olan vatandaş bilgisi bulunamadı.`
  (`citizenDirectory.empty`).
- **Anasayfa-Birimler Tüm Talepler (#2645/#2648):** Özel’den sonra aynı buton; popup başlığı
  `Birimlerin Tüm Talepleri`. Boyut Taleplerim Detaylar (`detail-modal-shell--my-request`).
  Vatandaş-olmayan atanmış kurum içi talepler (Sıra, Talep No,
  Talep Tarihi, Talep Yeri, Gittiği Yer, Başlık, Durum, İşlemler). Gittiği Yer = hedef birim;
  birim içi talepte sahip birim adı. Durum = Taleplerim `StatusPill` + `GridStatusLabel`.
- **Mobil demo takibi:** Durum yalnız demo gateway üzerinden aynı tenant ve MobileApp kaydına ait tam requestId + messageId çiftiyle okunur. Sonuç notu ancak bağlı iş ve görev tamamlandığında gösterilir, iş yeniden açıldığında gizlenir.
- **Mobil demo yönlendirmesi:** Demo markası ve Demo ortam etiketi birlikte etkinse geçerli Lumespec mobil kaydı yönlendirme sırasında aynı VT numarasıyla tek bir SocialMessage kaynaklı ExternalUnit işine bağlanır. Personel ataması müdürün onayından geçer.
- **Mobil demo formu:** Yalnız `MobileApp` kanalındaki dört satırlı `LM-` referanslı bildirim başlık, açıklama ve olay adresine ayrılır. Gönderen, vatandaş adı olarak kalır. Diğer kanallar ve mevcut iş düzenleme akışı korunur.
- **Vatandaş Talepleri kanal chip'leri:** Tümü / WhatsApp / Çağrı / e-Devlet / Mobil Uygulama
  (`SocialChannel.MobileApp`). e-Devlet ve Mobil Uygulama'da Yeni/işsiz talep sayısı kırmızı badge;
  chip tıklanınca badge localStorage ile temizlenir (card #1871/#1872). Mobil Uygulama satırında
  birim yoksa Gittiği Yer birim dropdown (`routeSocialMessage`); Talep Etiketi sütunu `RequestTagPicker`
  (card #1877/#1878).
- **Talep Oluştur ikonu:** Vatandaş Talep Operatörü (ek rol dahil), kurum içi lisans açık olsa da
  yalnız vatandaş lisansındaki telefon ikonunu görür. Diğer roller kurum içi açıkken pano ikonunu görür.
- **Banner chip yazıları:** Taleplerim'den «Taleplerim» kalkar, Tümü kalır. Gelen/Giden'den «Talepler» kalkar.
  Görevlerim'den «Görevlerim» kalkar, Tümü kalır. Birimdeki Görevler'den «Görevler» kalkar;
  Birim İçi/Dışı Tüm Görevler → Birim İçi/Dışı. Ayarlar taslak sekmesi `Meta/Taslak Mesajlar`.
- **Ayarlar Sosyal Medya Entegrasyonu:** sekme tek satır. Banner altı sekmeler biraz daha
  alçak; iki satırlı sekmelerin yazısı biraz daha küçük, tek satır punto aynı.
  Web Formu + Mobil Uygulama statik kartlar (card #1873/#1874).
- **Vatandaş Bilgi Listesi:** Talep listesi popup Taleplerim header'ı (logo ortada + Yazdır +
  kırmızı yuvarlak X), sticky thead (sürekli gradient — `th` transparan), paging; nested detay
  başlığı `Vatandaş Talep Bilgisi`. Popup grid tipografisi Taleplerim ile aynı (`thead` 0.78rem /
  `td` 0.9rem, thead biraz yüksek); alt başlık (ad·telefon) `text-xs` + biraz aşağı (card #1889).
  Ana grid: `Vatandaş Adı`; Talep Kanalı Numara'dan sonra ve ortalanmış (card #1880–#1883 reopen).
  Cadde / Sokak sonrası **No** sütunu (`streetNo`); açık adres başlığı **Adres Tarifi** (#2587).
  Nested İşlemler→Detaylar popup Taleplerim shell’den biraz küçük
  (`detail-modal-shell--citizen-directory-nested`, card #r454).   Nested talep listesi Durum
  `getCitizenRequestStatusLabel` + `ticket.dueDateUtc` + `openTaskCount` (sahte `taskCount: 1` yok —
  açık görev yoksa `İşleme Alındı`, detay popup ile aynı, #2628; overdue = `Yapılmakta` /
  `(Geciken)`, #2574).
  Harita aynı-adres popup'ında Birim yerine stacked Vatandaş Adı / Telefon No
  (`replaceUnitWithCitizenContact`). Dizin Detaylar popup’ında Birim yok; stacked Ad/Telefon
  kolonu da yok (#2750) — yalnız harita `replaceUnitWithCitizenContact`. Başlıklarda sıralama+filtre;
  dizin yazdırmada kanal sütunu, stacked Ad/Telefon yok. Dizin **Filtreyi sil** Yazdır’ın solunda
  (aynı grup, #2708). Filtre sonucu boşsa grid kalır, tbody `Henüz gösterilecek veri yok.` (#2653);
  paging pie drilldown gibi tablo hemen altında (sticky footer değil); boş-durum çerçevesi pie ile aynı alçak padding.
  Kapalı ve açık `SingleSelectDropdown` hover tooltip yok (Talep Oluştur Görevi Yapan/Öncelik/Mahalle/Cadde dahil, #2754).
  **Adresi Gör** popup: başlık altı çizgi; 2×2 `Mahalle | Cadde / Sokak` ve `No | Adres Tarifi`
  (Konum Koordinatı yok). Peek `--directions` `padding-top` yok — No ile aynı yatay hiza (#3299).
  Başlık altı değerler **sola hizalı**, ortalı değil (#3311). Yalnız peek; detay kartı dokunulmaz.
  Mobilde 2 kolon durur, başlık aralıkları popup’ı kaplayıp ortalanır (`space-evenly`, #3300).
  X Talebi Yönlendir ile aynı.
  Detay **Adres Bilgileri**: satır1 Mahalle+Cadde+No; satır2 Adres Tarifi Mahalle altında, Konum Koordinatı Cadde altında; koordinat varsa **Konumu Gör** (#2756; #2758 No hizası geri alındı). Adres Tarifi / Konum başlıklarının üstünde ekstra boşluk (#2666). Taleplerim / Birimden Giden üç kutu Adres başlıkları vatandaş (`--attachments-only`) ile aynı sola hiza, transform yok (#4002).
  Görevlerim İlgili Talep Adres Bilgileri 3+2 eşit kolon sola yaslı (#3327 reopen); Mahalle/Cadde/No üstünde boşluk (#2568); satır 2 üstte boşluk (#2651). WA Vatandaş Bilgileri Cadde menüsü tetikleyici genişliğinde, No tetikleyici genişliğinde, aşağı açılır (#2640/#3545). WA Talebi Oluştur Açıklama toolbar K/A + liste ikonları yalnız o popup’ta hafif büyük (`!important`, #2757 reopen). Giden WA birim·ad yeşil balonda `text-white/90`. WA Talebi Oluştur Mahalle/Cadde/No/Birim arama kutusu 0.7rem (#2760).
  Vatandaş talep detayında adres doluysa Talep Bilgileri’nde Vatandaş Adı / Telefon No altında
  **Vatandaş Adres Bilgisi** + sağda **Adresi Gör** (küçük portal popup, #2751).
  Harita popup kolon sırası: Sıra → VT No (kanal ikonu `size-3.5` yanında, Talep Kanalı sütunu yok)
  → stacked Vatandaş Adı / Telefon No → Talep Tarihi → Başlık → Durum (#2635/#2636).
  Harita Yazdır h1 ve VT No stacked `Vatandaş` / `Talep No`; Vatandaş Adı / Telefon No
  başlığı ve hücresi de stacked, slash yok (#2636).
  Nested detay **Süreç** overdue tek satır `Yapılmakta (Geciken)` — stacked GridStatusLabel değil (#2574).
  İptal / Tamamlanmış pill içinde alt satırda tarih (`completedAtUtc` / `updatedAtUtc`, #2574 reopen). Anasayfa pie → Detaylar
  aynı nested boyut (#6a6da278). Başlık: Vatandaş sayfası `Vatandaş Talebi`, Birimler
  `Talep` (#6a6da49d/#6a6da519).
- **Grid thead rengi + sticky örtü (card #1888 / #r447):** sticky `th` opak
  (`background-color` + aynı linear-gradient, `background-attachment: fixed`) — scroll’da
  tbody satırları başlığın üstüne binmez; hücreler arası sürekli gradient korunur. `z-index` ≥ 5.
- **Vatandaş Talepleri kolon sırası:** Sıra → Talep No → Vatandaş Adı → **Telefon No** (#3272; eski
  Numara, #3108; hücre stili dizin Numara ile aynı #3107) → Talep Tarihi →
  Gittiği Yer → Talep Etiketi → **Durum** → İşlemler (#2646; eski Süreç başlığı). Varsayılan sıra
  **Durum zamanı desc** (`statusAtUtc`: tamamlanan `completedAtUtc`, iptal `updatedAtUtc`, açık talep
  job `updatedAtUtc`; job yoksa mesaj zamanı, #3894). Durum başlığı tıklanınca aynı anahtar. Durum hücresi
  Taleplerim `StatusPill` + `GridStatusLabel`. **Tüm Talep Durumları** dropdown’da Geciken yok;
  yanında **Gecikti mi?** checkbox (`wasOverdue=1`, detay `wasJobOverdueWhenClosed` ile aynı, #2860);
  ve **Yönetici Onayı Bekleyen mi?** (`managerApprovalPending=1`, terminal mesaj onayı bekleyen
  tamamlanan/iptal talepler — `isJobPendingManagerApproval`, #6aad1118).
  durum dropdown’undan `ml-3` boşluk. Checkbox açıkken Yapılmakta satırında alt satır `(Geciken)`
  gösterilir (`hideInProgressOverdueSubline` kapalı, #2891).
  Dropdown seçildikten sonra genişlik sabit kalır (`scope-chip-status-select`, #2573). Etiket dropdown hücresinde buton ortalı; açık menü
  satırları sola yaslı (card #1878 reopen — ortalanmamalı).
- **Vatandaş Talepleri Talep Etiketi (card #1878/#r461/#r462/#r463/#6a6d8fe8):** grid hücresinde
  `RequestTagPicker` + `emptyLabel=Etiketler` (diğer formlarda `Etiket seçiniz` kalabilir);
  seçilince buton metni seçilen etikettir, kapalı halde `text-xs`/`h-8`. Açık menü
  satırları `text-left`. Seçiliyken buton içinde chevron sonrası kırmızı `X` → temizlenir.
  Sayfa/link/geri veya popup X → Etiketler default (create `location.key` reset; WA forceNew
  önceki label yüklenmez). Grid sayfa/page-size değişince kolon filtreleri sıfırlanır.
- **WA chat footer (#r463/#r465 / #3366):** Şablon + Şablon ekle + Dosya ekle tek satır; Birim/Kurum İçi İlet yok.
- **Kurum İçi İlet buton metni (#2380 / #3366):** WA konuşma composer'ında artık gösterilmez; metin anahtarı `whatsapp.sendInternalMessage` korunur (Kurum İçi Mesajlar FAB).
- **WA footer düzeni (#2381 / #3359 / #3365):** Mesaj yazın textarea `min-h-[4.25rem]` / `rows={3}`. Gri başlık telefon alt satırı `text-[11px]` (#3381); yalnız numara başlıkta `text-[13px] font-bold` (#3363).
- **WA konuşmada ara (#3378/#3379/#3380):** büyüteç araması min 3 karakter; `deliveryStatus=Pending` giden mesajlar `Beklemede` rozeti metniyle contains eşleşir.
- **Dashboard metrik kutuları (#3367/#3368):** Müdür ≤4 kart `max-w-4xl lg:grid-cols-4` ortalı; standart kullanıcı 4'lü satır `min-w-[7.75rem]` yarı genişlik.
- **Users/Birimler grid yüksekliği (#3369 / #3374):** oluşturma sonrası `loadData({ silent: true })`; ilk yükleme dışında tam sayfa spinner yok; `admin-surface-page` form `max-height` scroll; grid iç scroll yok — sayfa boyutu kadar satır görünür.
- **Açık Adres zorunluluk etiketi (#r463 / #3589):** mahalle sonrası `(max 400 karakter)`; Adres Tarifi’de `*` yok.
- **WA Talep Oluştur popup (#r464):** konuşma + form `lg:grid-cols-2` (yarım / yarım).
- **Dizin yazdır (#r462–#r465):** h1 `Vatandaş Bilgi Listesi`; Başlık ~30% + ortalı;
  Durum ~15%; nested Detaylar Yazdır = `printJobDetail`.
- **Vatandaş Detaylar Yazdır (#r465):** `printJobDetail` Talep No = `formatJobDisplayNumber` (VT-…);
  vatandaşta `Proje mi` satırı yok.
- **Vatandaş Talep Bilgisi popup (#r466):** `MyRequestDetailMainCard` vatandaşta `Proje mi` satırını
  gizler (`hideProjectRow`); dizin nested Detaylar dahil.
- **Detay popup Proje mi (#2620):** Hayır ise (ve onay bekleyen proje isteği yoksa) `Proje mi`
  başlığı tüm Detaylar popup’larında gizlenir (`MyRequestInfoFieldsList` dahil); Evet / onay
  bekleyen istek görünür. İlgili Talep Detayları `separatePriorityProjectRows` bu kuralı ezer.
- **Detay popup Proje Sahibi (#2624):** yalnız Birim İçi + proje ise
  `Talep Yapılan Birim / Görevi Yapan` başlığı `Proje Sahibi` olur.
  Aksi halde birleşik başlıkta slash yok: **Talep Yapılan Birim** üstte, **Görevi Yapan** alt satır;
  değerler de birim üstte kişi altta hizalı; Görevi Yapan etiketine az üst boşluk (#2650).
  **Talep Yeri** / **Oluşturan** aynı stacked düzen.
- **Detay popup Talebi Yönlendiren (#2627):** yalnız vatandaş talebinde
  `Talep Yeri / Oluşturan` başlığı `Talebi Yönlendiren` olur.
- **Vatandaş Talepleri paging (#r467):** sayfa numarası tıklanınca kolon filtreleri temizlenir ama
  sayfa 1'e sıfırlanmaz (filtre-clear → page-reset yarışı yok).
- **JobDetail VT (#r467):** `GetJobById` / `JobDetailResponse` `CitizenRequestNumber` taşır; yazdır VT-…
- **Yazdır not satırları (#r467):** iptal/tamamlamada `İptal Notu` / `Tamamlama Notu` Durum'dan
  sonra ayrı satır; boş Son Tarih = `Onay Bekleyen` (Belirsiz değil).
- **Yazdır boş bölümler (#2701):** `printJobDetail` Yönetici Notu / Talep Ekleri / İlgili Görev
  Detayları yalnız doluysa; görev eki yalnız görevde dosya varsa. `İlgili Görev Detayları` sayaç yok;
  `Görev 1` alt başlığı yok (#2701).
- **Yazdır Talep Etiketi (#2189):** detayda etiket varsa `printJobDetail` `Talep Detayları`'nda
  Durum sonrası `Talep Etiketi` satırı (`options.requestLabel` = sosyal `category`).
- **Yazdır Talep Kanalı (#2524/#2558):** vatandaş talebi yazdırmada `Vatandaş Adı / Telefon No`
  satırının hemen altında `Talep Kanalı` (`options.sourceChannel` → `getSocialChannelLabel`).
- **Dizin ticket sıra (#r467):** VT yılı+numara azalan (en yüksek üstte).
- **WA Birim panel (#r467–#r478/#2704):** Konuşmalar trigger ~10rem / menü ~184px; create-modal
  menü ~148px; clearable X; placeholder `Birim seçiniz...`.
  Mobil `.whatsapp-dept-select` `0.95rem` (`min-height` + `padding-block: 0`; yalnız `height` yetmez).
- **WA Tümü / Talep Sayısı (#r473):** yalnız İşleme Alınan + Yapılmakta + Tamamlandı toplamı
  (iptal dahil değil).
- **Grid truncate tooltip (#r474–#r479/#r517/#r522/#r524/#r529/#r530/#r531/#r533/#r534/#r535):** AppShell `useDataTableOverflowTooltips` —
  `.data-table` taşan hücrelerde + `.dropdown-menu-item` ellipsis satırlarında kompakt emerald
  portal tooltip; dropdown’da flex ölçüm fallback + native `title` yedek. Tooltip `z-index` 10050;
  yatayda ortalı + ~16px sağa (#2001); metin antrasit `#36454f`, tek satır `nowrap` (#2004);
  arka plan açık yeşil (`#f0fdf4`→`#dcfce7`), border `#6ee7b7`, font ~0.68rem, `border-radius: 999px` (#r534/#2004);
  **500 ms hover gecikmesi** sonrası açılır (#r536 / #1992) — 1 sn veya anında açmaya geri alma.
- **Grid personel adı boyutu (#2005/#r531):** Gittiği Yer / çerçeve altı personel `text-sm`
  (iç birim `text-sm` ile aynı; `text-xs` farkı kaldırıldı — `FramedDepartmentStack` secondary dahil).
- **Görev Tipi Görevi Yapan (#2006/#r531):** personel adı `text-sm font-semibold` (önce ~0.8125rem).
- **WA Konuşmaları footer (#r468):** Şablon/Dosya + Birim + Kurum İçi tek satır; Birim/Kurum
  İçi `ml-auto` sağa (create-modal ConversationPanel ile aynı).
- **Talep Etiketi edit senkron (card #1896/#r449):** detay kaydı sonrası sosyal grid
  `onMessageUpdated` ile category seçili kalır.
- **WA 24s hata metni (#r470):** re-engagement → `Vatandaş son 24 saat içinde mesaj göndermediği
  için yalnızca Meta onaylı şablon mesaj gönderilebilir.` Personel serbest metin `Failed`
  re-engagement balonu Beklemede/Mesajı Gönder göstermez. Otomatik durum şablonu
  (`talebinizin durumu`) Failed olsa da Beklemede + Düzenle / Onaylayan Personel / Mesajı Gönder
  gösterir (#3912).
- **WA gönderim hedefi:** son gelen mesajın Meta kimliği (`wamid` başı). Telefonla yazdıysa o `wa_id`,
  kullanıcı adıyla yazdıysa BSUID (`recipient`). Talep formuna yazılan telefon `CitizenPhone` ve SMS
  alıcısı olarak kalır; WhatsApp hedefinin üzerine yazılmaz. Pencere açıkken bu kimliğe giden
  `Failed` re-engagement durum şablonu `Mesajı Gönder` ile yeniden iletilir.
- **Otomatik WA 24s (#3912):** talep oluşturma / non-terminal durum (İşleme Alındı, Yapılmakta)
  serbest metin, son inbound ≥24s ise WhatsApp'a gitmez. Failed balon yazılmaz; `Pending` kuyruk
  (Düzenle / Onaylayan Personel / Mesajı Gönder). Plana Alındı aynı kuyrukta Beklemede kalır;
  Düzenle yoktur, düğmeler Plana Alan Personel ve Mesajı Gönder (#6ad700cb). Terminal Pending gizleme yalnız Tamamlandı/İptal.
- **WA Şablon menü (#r471):** Konuşmalar sayfasında `menuAlign="start"` (sağa doğru açılır).
- **Vatandaş yazdır (#r471):** Talep No sonrası `Vatandaş Adı / Telefon No` satırı.
- **Görev grid Görevi Yapan (#r471/#r472/#r531):** personel adı `text-sm font-semibold` (#2006).
  oluşturan `text-sm` ile hizalı.
- **Bildirim "(Vatandaş Talebi)" etiketi (#r491/#r492/#6a6bad16):** `titleTag` metin `text-[0.7rem]`
  yeşil (`text-emerald-600`); kanal ikonu `size-2.5`; ikon+metin `inline-flex items-center`.
- **Ek toplam boyutu (#r491):** Entity / form başına tüm eklerin toplamı ≤ 5 MB (tek dosya da dahil); aşımda uyarı, yükleme yok. BE `UploadAttachmentCommand` mevcut ekleri toplar.
- **Adres Bilgileri 3 kolon (card #1876 / #r483 / #r449 / #r495–#r501 / #6a6ba6ad / #2756):** Masaüstü: satır 1 Mahalle + Cadde + No; satır 2 Adres Tarifi Mahalle kolonunun altında, Konum Koordinatı Cadde kolonunun altında. Koordinat varsa **Konumu Gör** (link popup). Dolu adreste Cadde etiket+değer sola yaslı;
  kırılınca da sol — #r500); değer fontu ~0.8rem (#r501); Cadde kolon biraz sola
  (`translateX(-0.7rem)` — #r498); boşsa üç kolon bölüm alt çizgisi altında ortalı (`--empty`,
  #6a6ba6ad). Mobil (≤767): alt alta. Rutin = `my-request`; Görevlerim İlgili Talep =
  `stacked` alt alta (#6a6baec9 reopen — 3 kolon yapılmaz).
- **Rutin Görev Oluştur Açık Adres (#r501/#r502):** textarea `address-open-textarea`; font
  Cadde / Sokak `field-input` ile aynı (~0.98rem, değer + placeholder).
- **Rutin Görev Oluştur Mahalle dropdown (#2602):** `openUp` yok; liste aşağı açılır.
  Mahalle/Cadde/No placeholder punto Birim İçi ile aynı `0.88rem` (#2797).
  Tarih etiketi `Son Tarih` (`tasks.columns.dueDate`, #3115); yanında opsiyonel ipucu.
  Adres Tarifi placeholder (WA Vatandaş Talebi Oluştur hariç) `0.9rem`; WA VT popup `0.82rem` (#2899).
- **Ek dosya adı (#r489/#r490):** Talep/Görev ek adları ~11–12px; renk koyu mavi `blue-700` (ikon+ad).
- **Mobil paging (#r490/#r493):** Sayfa-boyutu seçici ≤767px DOM'dan çıkarılır; sabit `pageSize=10`.
- **Mobil Talep No (#r490):** `.table-number-cell__value` / `__priority` mobilde küçültülür.
- **VT edit mobil hiza (#r490/#r498):** Talep Etiketi kontrolü etiket altında sola; Öncelik sağ üst
  meta, varsayılan `w-28` (Öncelik sola/küçült istekleri #r498'de geri alındı).
- **Atanmış görev adres stacked (#r496/#r497/#6a6baec9 / #2651 / #3327 reopen):** Görevlerim İlgili Talep Adres
  `variant="my-request"` (Mahalle+Cadde+No / Adres Tarifi+Konum); eşit 3 kolon sola yaslı.
- **Mobil dizin talep popup (#r483 / #r485):** başlık altında isim · telefon yan yana (küçük
  bullet); ortada kurum logosu.
- **Mobil Vatandaş Talep Bilgisi genişlik (#r483):** `.detail-modal-shell--my-request`
  ≈ `100vw - 0.5rem`.
- **Birimler grid varsayılan sıralama (card #1856):** birim adı Türkçe alfabetik; kullanıcı sütun
  sort'u seçene kadar.
- **LDAP birim senkron/ekle (card #1857/#1862/#1890):** `Anlık LDAP…` ConfirmDialog ile sonuç
  gösterir (working → success/none); buton metni listeleme sırasında değişmez (flicker yok).
  `Tüm LDAP… Ekle` onay ister; listeleme sırasında buton metni değişmez (#1890); ekleme sırasında
  `addAllLdapWorking`. Sonuç/önizleme `details` içinde kaydırılabilir birim listesi. None:
  `Eklenecek yeni LDAP birimi yok; hepsi sistemde ekli durumdadır.` Sil aynı kalıp.
- **Grid boş em-dash (#1894/#r480):** data-table `—` → `EmptyCell` / `.empty-cell-dash`
  slate-400 gri (transparan değil).
- **Rutin Görev ek dosya boş metni (#r480):** `Henüz dosya seçilmedi.` → CreateRequest ile
  aynı `text-sm text-slate-500`.
- **Sayfa Yetkileri (card #1892/#1893 reopen):** `Vatandaş Bilgi Listesi` Vatandaş Talepleri’nden
  sonra; sıra `Kaydet` → `Varsayılanlara Dön` (sağda, `justify-end`); kayıt/sıfırlama sonucu
  ConfirmDialog (banner değil). `e-Devlet Günlük Faaliyet Planı Oluştur` ve `… Listesi`
  grid sıralamasında `Log` (`audit`) satırından sonra gelir (card #2269).
- **Ayarlar sonuç mesajları (#2275):** Kaydetme/uyarı sonuçları banner altındaki inline şeritte
  tekrarlanmaz; ortak `Toast` popup’ında gösterilir (`document.body` portal — zoom shell dışında).
  Sayfa Yetkileri kayıt/sıfırlama sonucu `ConfirmDialog` popup’ıdır. Bağlantı testi gibi alan-içi
  durum metinleri kendi kartında kalır.
- **Kullanıcılar düzenle Birim/Rol dropdown (card #r448/#r456/#r459):** sütun ~7.5rem / ~9rem;
  Birim paneli Ek roller sağına (~16.5rem); Rol paneli LDAP sonuna (~14rem); satır fontu ~0.6rem.
- **Kullanıcılar yarım aksiyon (#r457):** Yeni Kullanıcı Ekle / Düzenle / Sil birbirinin açık
  yarım durumunu temizler (düzenleme satırı + create form aynı anda kalmaz).
- **Birimler/Kullanıcılar banner İptal (#r458/#r459):** İptal genişliği = Yeni … Ekle
  (görünmez ölçüm grid’i; sabit min-w yok).
- **Birime Gelen Talep Yeri çerçeve (#r520/#r521):** grid `Talep Yeri / Oluşturan` — aktif (kendi)
  birim dışı talep yeri `FramedDepartmentStack` yeşil çerçeve, sütunda ortalı (#r521);
  kendi birim `ReporterDepartmentCell`. Kolon filtresi `createdBy` hem `departmentName` hem
  oluşturan adını arar (#6a6c52d8). Gelen grid `grid-col-location-creator` ~14.5rem (#6a6c72f4).
- **Dropdown truncate tooltip (#r517/#r522):** `useDataTableOverflowTooltips` dropdown
  `.truncate` satırlarında portal tooltip; flex ölçüm fallback + `title` attribute yedek (#1997).
- **Kullanıcılar grid Rol menü font (#r523/#1994):** `.users-edit-dropdown-menu*` ~0.82rem
  (`!important` ile admin-surface ezilir). Create form Rol + Ek Roller (`users-roles-compact-menu`)
  aynı `menuWidth={220}` + satır/buton ~0.82rem (#r527/#1988). Rol sırası Standart → VTY → … → Operatör
  (#3403 / #3429); Operatör menü etiketi `enum.role.OperatorMenu` iki satır + `white-space: pre-line`
  (alt satır Standart ile sol hizalı). Ek roller: Standart → VTY → Reporter → e-Devlet → Operatör →
  Sistem Yöneticisi (`additionalRoleFormOptions`, #3429 reopen, #4299). Birincil rol listeden düşer.
  Kullanıcılar gridinde Durum değerinin altında son başarılı giriş (`LastSuccessfulLoginAtUtc`,
  boşsa “Giriş yok”); login bu alanı ve `Login` audit kaydını yazar, migration geçmiş Login’lerden
  doldurur (#4300). Tarih ve saat aynı satırdaysa aralarında küçük dairesel bullet vardır; saat
  alt satıra düşerse bullet yoktur. Durum hücresinde durum etiketi ve son giriş metni ortalanır (#4300).
  10 başarısız parola denemesinde hesap `Kilitli` olur; Durum altında `Başarısız Giriş:{sayı}` yazar.
  Kilitliyken yeni giriş, trusted-network otomatik giriş ve mobil refresh reddedilir. Başarılı parola
  sayacı sıfırlar; MFA tamamlanmasa da ardışık hata kesilir. Yönetici kullanıcıyı kaydedince kilit
  ve sayaç kalkar. Kilit veya pasif hesap mevcut bearer/cookie isteğini 401 ile keser. Kimlik
  eşlemesinde `%` `_` `\` düz karakterdir; joker kullanıcı adı başka hesabı kilitlemez (#4435).
  Taleplerim/Giden 30 sn yenilemesi `trustedNetwork` çözülmeden başlamaz; `serverPaged` effect
  bağımlılığında durur, aksi halde ilk tur tam listeyi basar (#4367).
  Grid Ek Roller/Ek birimler footer Çıkış/Seç ~0.85rem (#r526/#1994).
- **Rol etiketi e-Devlet (#2000):** `enum.role.EDevletActivityPlan` → `e-Devlet Günlük Faaliyet`
  (eski “… Planı” kaldırıldı; RoleCode değişmez).
- **Detay Öncelik rengi (#2002/#r528):** İlgili Talep Detayları / Talep Bilgileri Öncelik değeri
  `getPriorityColorClass` — grid ile aynı (Normal sarı, Yüksek turuncu, Çok Yüksek kırmızı).
  Personelimin Görevleri `separatePriorityProjectRows` satırında da aynı sınıf (önce renk yoktu).
- **Ayarlar Kurum Bilgisi (#r522 / #6a6cbd61 / #6a6cd81e / #6a6cdd37):** başlık `text-xl`;
  Aktif/Alan Adı/Dağıtım/Tema yok; readonly KURUM ADI/SLA özet satırı yok (yalnız form).
  Mesai saatleri açılış/kapanış satırı masaüstünde `120px` gün + iki sütun; ≤1023px gün sütunu dar,
  saat kutuları `max-width: 6.5rem` — kart kenarından taşmaz (#6ab94626).
- **Ayarlar Lisans sekmesi:** lumespec-license'tan (Ed25519 imzalı) gerçek modül durumu gösterilir.
  SystemAdmin kapalı ağda Lumespec'ten aldığı JWT'yi modül başına kaydedebilir (`PUT /me/license-modules/{module}`).
  Çözümleme sırası: uzaktan servis (online) → kayıtlı token yalnızca servise **ulaşılamazsa**
  (kapalı ağ) → **fail-closed**. Uzaktan HTTP reddi (askıya alma) varken eski kayıtlı JWT
  kullanılmaz (#citizen-license-suspend).
  `TenantSetting.LicenseModulesJson` kalıcı depo; online başarılı fetch otomatik persist eder.
  Uzaktan sorgu sıklığı: `Licensing:CacheMinutes` (prod **60**) + bellek önbelleği (okuma+TTL);
  FE `LicenseModuleSync` refetch ~saat başı. Manuel token kaydı cache'i temizler.
  `frontend/src/lib/licenseModules.ts` + backend `LicenseModuleStatusService`; sayfa/menü gizleme
  `PAGE_LICENSE_MODULE` haritası üzerinden `canAnyRoleAccessPage`'e entegre (bkz. rolePageAccess.ts).
  **Kurum İçi kapalıyken (#2369/#2376/#2377/#2378):** `outgoingRequests` menü/arama/dashboard'dan gizlenir
  (`PAGE_LICENSE_MODULE` → `internal`); `createRequest` yalnızca Operator + citizen lisans açıkken;
  Anasayfa `Bekleyen Taleplerim` kutucuğu ve `myRequests` pie gizlenir.
  Operator Talep Oluştur seçim ekranında yalnız Vatandaş Çağrı Talebi (`?kind=citizen` otomatik); Birim İçi/Dışı
  kartları gizlenir. Reporter menüden `Anasayfa - Birimler` kaldırılır; `/dashboard/birimler` doğrudan erişim
  citizen anasayfaya veya Vatandaş Bilgi Listesi'ne yönlendirilir; Reporter varsayılan açılış citizen açıksa
  `/dashboard`, değilse `/citizen-directory`.
  Backend `testDisabled` API'si kalır; Ayarlar > Lisans UI'da geçici pasife al butonu yok (#2365).
  Testtim bundle öneki `com.lumespec.ccc.testtim` (`CCC_LICENSE_BUNDLE_ID_PREFIX`); prod `com.lumespec.ccc`.
  Aynı Lumespec satırını paylaşmazlar — testte Kurum İçi açmak prod'u etkilemez.
  Demo (`demo.lumespec.com`) öneki `com.lumespec.ccc.demo`. Prod Kurum İçi satırı `SUSPENDED`; demo için onu ACTIVE yapma.
- **Sayfa Yetkileri modül filtresi (#2360 / #3337):** `visiblePageAccessItems` `isPageLicenseUsable`
  ile filtrelenir; e-Devlet satırları ve `EDevletActivityPlan` kolonu citizen **veya** internal
  lisans açıkken görünür. Citizen kapalıyken Vatandaş Bilgi Listesi, Vatandaş Talepleri, Sms
  Onayı, Mesaj Onayı satırları görünmez. `useMemo` lisans durumuna bağlı olmalı — boş `[]` ile
  cache'lenmez.
- **WA / kurum içi mesaj zamanı (#2340/#2339):** balon altı yalnız HH:mm; gün ayraçlarında yıl
  her zaman (`formatConversationMessageTime`, `formatConversationDayDivider`).
- **WhatsApp konuşma zemin (#2300 reopen):** mesaj scroll alanı bej `#ece5dd` (`--wa-chat-bg`) +
  hafif nokta deseni (`whatsapp-chat-bg`); uygulama gri zeminine (`color-background`) çekilmez.
- **Kurum içi FAB sohbet zemin:** aktif sohbet scroll alanı liste paneli ile aynı
  `bg-[color:var(--color-background)]` (#6a75a09a — bej `#ece5dd` geri alındı).
- **Kurum içi mesaj dosya eki (#2370/#2395 reopen):** FAB sohbetinde `Dosya ekle` (Paperclip + filtreli accept);
  gönderen ve alıcı indirebilir; upload sonrası alıcı SignalR ile sohbeti yeniler.
  `POST /attachments/internal-messages/{messageId}`; mesaj yanıtında `attachment` alanı.
- **Kurum içi mesaj listesi önizleme boşluğu (#2374):** konuşma satırında ünvan (`title`) altındaki
  son mesaj önizlemesi `mt-2` ile ayrılır (sıkışık `mt-0.5` kullanılmaz).
- **WA Vatandaş Talebi modal Dosya ekle (#2375 reopen):** `ConversationPanel` `enableWhatsAppFileAttachment`
  ile dosya WhatsApp konuşmasına gider (`replySocialMessageAttachment`); talep eklerine değil. Gelen medya
  balon aksiyonu `onAddMediaAsAttachment` talep eklerine kalır.
- **Kurum İçi İlet buton metni (#2380 / #3366):** WA konuşma composer'ında artık gösterilmez.
- **WA footer düzeni (#2381 / #3359 / #3365):** `/whatsapp` Mesaj yazın textarea `min-h-[4.25rem]` / `rows={3}`; gri başlık telefon alt satırı `text-[11px]` (#3381), yalnız numara başlıkta `text-[13px] font-bold` (#3363).
- **WA konuşmada ara (#3378/#3379/#3380):** büyüteç araması min 3 karakter; Pending giden mesajlar `Beklemede` rozeti metniyle contains eşleşir.
- **WA modal ek önizleme (#2385):** kompakt dosya balonu; PDF/mime alt satırı yok (yalnız dosya adı + görsel önizleme).
- **Kurum içi dosya uzantısı (#2386):** `internalMessageFileExtension` yalnız `.ext` döner (`lowercaseFileExtension` değil).
- **Kurum içi mesaj textarea (#2382):** çok satırlı `textarea`, `max-h-28` + dikey scroll.
- **Kurum içi Dosya ekle (#2383):** kompakt buton; 5 MB; seçilen dosya sohbet alanında önizleme (WA gibi).
- **Görünüm Kaydet/Varsayılana Dön (#2367 reopen):** üst boşluk `mt-12`.
- **Dosya ekle accept filtresi (#2373 / #2848 / #2870 / #3362):** Talep/görev/WA/kurum içi `accept`
  yalnız uzantı listesi (jpg/jpeg/png/pdf/doc/docx/xls/xlsx/ppt/pptx/mp4); MIME `accept`'e
  eklenmez — Windows özel dosyalar filtresi bozulmasın (#3362 reopen). `.mov`/`.webm` yok (#2870).
  Logo yükleme (Ayarlar Görünüm) ayrı kalır.

- **Login görünüm açıklaması (#2345 / #2361 / #2363 / #2364 / #2344):** `TenantAppearance.loginPageDescription` (appearance JSON);
  boşsa i18n `login.subtitle` kullanılır. Ayarlar > Görünüm: Login Page Logosu Tema Ön ayarı altında (sol
  sütun); Login Page Açıklama Ana Renk altında tam sütun genişliği. Başlıklar ayrı satır, logo Ekle butonu ile
  açıklama textbox'ı aynı yatay hizada (#2344). Tema/Ana Renk/logo başlıkları `<label>` değil düz metin —
  tıklanınca input tetiklenmez (#2364).
- **Sayfa Yetkileri artık `departmentTasks`/`citizenDirectory`'i zorla açıp kapatmıyor (card #2242):**
  önceki kod bu iki sayfayı role göre unconditional force ediyordu (admin checkbox'ı hiç işe yaramıyordu);
  `normalizeRolePageAccessMatrix`'e yeni bir zorlama eklerken kayıtlı admin tercihini ezmediğinden emin ol.
- **Sadece SystemAdmin rolüne sahip personelde Anasayfa gizli, varsayılan açılış sayfası Ayarlar'dır
  (card #2249):** `rolePageAccess.ts`'te `matrix.SystemAdmin.dashboard` zorunlu `false`; E-Devlet
  rolünde Anasayfa varsayılan allow-list’ten Pasif kalır (#2243 reopen — diğer rollere Anasayfa
  zorla açılmaz). `App.tsx`'teki tüm fallback `Navigate` hedefleri `getDefaultLandingPath(user)`
  kullanır, sabit `"/dashboard"` YAZMA — yoksa SystemAdmin `PageAccessGate`'te kendine yönlendirilip
  sonsuz döngüye girer. Yalnız E-Devlet rolü `/edevlet/activity-plan` açılışına gider.
- **Dosya sunucusu (NAS/FTP) parola alanları artık SMS API ile aynı maske deseni kullanır (card #2229):**
  kayıtlıysa `********` gösterir, "Kayıtlı şifreyi sil" checkbox'ı yok — `frontend/src/lib/` yerine
  doğrudan SettingsPage.tsx içinde SMS_PASSWORD_MASK reuse edilir (bkz. `fileStorageSettings` state).
- **Ayarlar Görünüm sekmesi tek "Ana Renk" seçtirir (Round 654 / card #2233):** diğer 9 renk alanı
  formdan kaldırıldı, `deriveAppearanceFromPrimary` (lib/theme.ts, HSL kaydırma) ile otomatik türetilir.
  Önizlemedeki hex-kodlu küçük kutucuk ızgarası da kaldırıldı. Yeni bir renk alanı eklersen bu türetme
  fonksiyonunu güncellemeyi unutma — elle giriş formuna geri dönme.
- **Varsayılan tema adı `"varsayılan-tema"` (card #2250):** `DEFAULT_TENANT_APPEARANCE.themePreset`
  (frontend `lib/theme.ts`) ve backend `TenantAppearanceService.DefaultAppearance` birlikte değişmeli —
  ikisi ayrı sabitte tutuluyor, biri unutulursa yeni tenant'ın backend default'u eskisiyle uyuşmaz. Ana
  renk zaten `#0A8F3E` (R10 G143 B62) — bu değeri değiştirme.
- **Kurum logosu artık dosya yükleme (Round 655 / card #2234):** Logo URL/Giriş Arka Plan textbox'ları
  kaldırıldı; `POST /api/v1/admin/tenants/{id}/appearance/logo?kind=institution|login|popup` göreli
  `/uploads/{tenant}/branding/{logo|login-logo|popup-logo}.*` döner. `MunicipalitySeal` kurum logosunu
  (`logoUrl`) tek noktadan `resolveAttachmentUrl` ile mutlak URL'e çevirir — yeni bir logo/kurum görseli
  tüketen bileşen eklersen `resolveAttachmentUrl` KULLAN, ham `src` verme. nginx'e `/uploads/` proxy
  location'ı bu round'da eklendi (`frontend/nginx.conf`) — önceden yalnız `/api/`, `/hubs/`, `/connect/`,
  `/health` proxy'liydi, aynı-origin dağıtımda `/uploads/...` SPA fallback'ine düşüp index.html dönerdi
  (var olan ek-önizleme özellikleri için de gizli bir bug'dı).
- **Üç logo türü (#2318 / #2322 / #2325 / #2326):** `logoUrl` (sidebar/menü), `loginLogoUrl` (login),
  `popupLogoUrl` (detay popup header). Ayarlar > Görünüm'de **Menü Logosu** | Pop up yan yana; Login Page
  alt satırda. Popup: **Pop up Logosu Ekle** + kırmızı **Pop up Logosu Sil** (onaylı). **Varsayılana Dön**
  menü+login'i lumespec default'a ve popup'ı temizler; önceki logo geri yükleme butonları yok. Alt satır:
  sağa yaslı `[Varsayılana Dön][Kaydet]` (ikisi de onaylı).
- **Menü logosu etiketi (#2321 / #2327):** Görünüm'de **Menü Logosu** / **Menü Logosu Ekle**; dosya seçiminde
  **Menü logosu seçildi**; teknik alan `logoUrl`.
- **Kurum/Menü/Login/Pop up logosu staging (#2312 / #2318 / #2359):** üç logo türünde dosya
  seçimi yalnızca form önizlemesini günceller (blob URL); upload + DB **Kaydet** sonrası.
  Görünüm sekmesinden ayrılınca veya başka Ayarlar sekmesine geçilince pending seçimler atılır;
  `ThemeContext` / sidebar **Kaydet** sonrası güncellenir.
- **Login logosu fallback (#2315 / #2326):** `loginLogoUrl` boşsa `/tire-belediyesi-logo.png`; kayıtlı
  `/default-institution-logo.png` lumespec wordmark (tire'e map edilmez).
- **Anasayfa breadcrumb'ı kök rotalarda ikinci "Anasayfa" segmentini göstermez (card #2248):**
  `AppShell.tsx`'teki `isDashboardRoot` (`/dashboard` veya `/dashboard/birimler`) `currentBreadcrumbSegment`'i
  `undefined` yapar — "Ana Sayfa" (home butonu) zaten aynı yeri temsil ediyor, ikinci pill gereksiz tekrardı.
- **Vatandaş Bilgi Listesi (#6a6cbef5/#6a6cbf0e/#6a6ce8f0/#6a6cf14b):** popup Birim truncate;
  Talep Tarihi `DateCell` = Son Tarih `DueDatePill` (0.84rem/600, svg 0.875rem); ana grid
  Adı/Numara = Gelen Talep Yeri tipografisi; popup kolon başlığı `Vatandaş Talep No`;
  Talep No `0.95rem` (#6a6cfd34), Öncelik alt satır `0.64rem`.
- **Durum overdue 2 satır (#6a6cf4d4):** `GridStatusLabel` — `Yapılmakta` / `(Geciken)`
  `whitespace-nowrap`; tüm grid StatusPill’lerde kullanılır (dizin popup dahil).
- **Vatandaş Talepleri pie (#6a6cf439/#6a6cf4d4):** drilldown Priority alt satır; kolon başlığı
  `Vatandaş Talep No`; Öncelik `0.7rem`; Durum sütunu `min-width: 11rem`.
- **Anasayfa - Vatandaş pie popup (#6a6cff28/#6a6d9411/#6a6d8a66/#6a6d8c50):** kolon
  `Vatandaş Talep No` → hemen sonra Vatandaş Adı/`TELEFON NO` → Talep Tarihi; Birim = hedef birim;
  boş satır kompakt `TableEmptyStateRows`.
- **Vatandaş Talep Kanalları (#6a6d0132/#6a6d0181/#6a6d8db3/#6a6eeb56):** lejant `Çağrı`;
  Reporter/SystemAdmin dilim → popup drilldown; **Operator dilim → popup yok**,
  `/social?channel=` grid (WhatsApp/Phone). Telefon No, Vatandaş Adı alt satırında; başlıklar
  `Talep Tarihi` + `Birim` (VT sayfasındaki Gittiği Yer / Vatandaş Talep Tarihi değil).
- **Pie yazdır (#6a6d8e2f/#6a6d92e8/#6a6da028/#6a6f46e6):** terminal kolon `Sonuç Tarihi` (Tamamlanma değil);
  VT No başlığı `stackRequestNoHeader` ile Vatandaş/Talep No iki satır (birim VT pie dahil);
  mahallede talep no başlığı `Vatandaş` / `Talep No` iki satır; vatandaş kolonunda Ad üstte /
  `Telefon No` (title-case) alt satır.
- **Çağrı detay Düzenle telefon (#6a6d903e):** 10 hane değilse Kaydet → uyarı modal içinde
  (`editError`); kayıt sonrası VT grid `citizenPhone`/`citizenName` `onMessageUpdated` ile
  anında senkron.
- **Boş Adres Bilgileri (#6a6dab1b/#2185):** yan yana üç kolon boşken sola yaslı (ortalı değil);
  Mahalle + Açık Adres `padding-inline-start: 0.7rem` ile biraz sağa; Cadde `translateX(-0.45rem)`
  ile çok az sola. Yan kutuda yalnız Talep Ekleri iken (`--attachments-only`) beş alan eşit 3 kolon
  sola yaslı; boş-adres padding/translate/ortalama hilesi yok (#3327 reopen). Yanında 2 kutucuk daha (`--three-cards`) iken dört adres başlığı **ve** `-` değeri
  `translateX(0.45rem)` sağa (aynı düşey eksen); **No** başlık+değer `2.4rem` (#2576).
  boş Adres Tarifi Mahalle ile aynı `0.7rem` sol kenar (#2576).
  boş Açık Adres `0.6rem` (#2187).
- **Dropdown ellipsis tooltip (#2188):** `useDataTableOverflowTooltips` dropdown satırında
  birden fazla `.truncate` varsa hover edilen / kesilmiş satırı gösterir (Şablon mesajlar adı+içerik).
- **Pie drilldown Başlık/Durum (#6a6d9daf/#2180):** Başlık `cell-title` 2 satır + overflow tooltip;
  Durum sütunu ~12rem (2 satır StatusPill sığsın) — Vatandaş + Birimler pie popup’ları.
- **Pie yazdır Durum (#6a6db2e2):** Durum hücresi ortalı (`status-cell` + eşit padding); Sonuç Tarihi
  kolonunda ekstra sağ padding/min-width yok (Durum sağa kaymasın).
- **Pie yazdır tarih (#6a6da028):** Talep Tarihi / Sonuç Tarihi yalnızca gün (saat yok).
- **Talep Etiketi pie (#6a6c9fed/#6a6cfd82/#6a6cffd1):** Birim yok; Vatandaş Adı/Telefon VT No sonrası;
  Öncelik alt satır.
- **Adres boş (#1876/#r449):** boşken etiket `fit-content` ortalı; alt çizgi kısa.
- **Dizin yazdır (#r449/#r450/#r460):** Başlık kolonu `width:auto` + rem sabit diğer kolonlar
  (`table-layout:fixed` içinde % karışımı yok); wrap açık; eski popup (`document.write`);
  `window.open(origin)` — about:blank / sol üst info ikonu yok (#r460).
- **Yazdır popup origin (#r460):** `printHtmlDocument` boş URL yerine site origin ile açılır.
- **Kullanıcılar Birim/Rol menü font (#r456/#r460/#r516/#r518/#r519/#r521/#r522/#r523):** geçmiş
  ölçüler ~0.52–0.92rem; create Rol/Ek Roller güncel #r527 (220px / ~0.82rem).
- **Talep açıklaması detay (#r460):** Taleplerim/detay `RichTextContent` ~13px.
- **Oturum idle (#2003/#r528/#2603/#3424):** 9 saat hareketsizlik → “Oturumu Uzat” yok, direkt logout
  (uyku/arka plan duvar saati dahil). Aktif kullanıcıda oturum süresi her aktivitede 9 saat kayar
  (sınırsız çalışma); süre dolmak üzereyken popup gösterilir; Uzat `session/me` ile cookie kaydırır.
- **WA Etiket ekle (#r460):** kompakt `RequestTagAddButton` `h-8` / `text-xs`.
- **Dizin Detaylar popup başlık (#r460):** `Vatandaş Bilgi Listesi` (`nav.citizenDirectory`).
- **WA chat footer Birim/Kurum İçi (#r460):** şablon satırında `ml-auto` sağa yaslı (bir satır yukarı).
- **Sayfa Yetkileri (#1893/#r449/#r451/#r453/#r455/#r459):** not metni “Anasayfa…”; aynı satırda Varsayılanlara Dön ← Kaydet;
  Kaydet Kurum İçi Mesajlar FAB solunda (`--fab-inline-clearance - 8.5rem`); Kaydet `min-w-[13rem]` (Round 718).
- **Birimler Yönetici Ata (#r453):** Sorumlu/Müdür açılır panel genişliği trigger ile aynı
  (`users-edit-dropdown-menu` max-width yok); Yeni Birim Ekle açınca yarım kalan satır
  aksiyonları (Yönetici Ata/Sil/Düzenle) temizlenir.
- **Oluşturma Modu varsayılan LDAP (#r449/#r452):** Kullanıcı/Birim yeni form; seçili LDAP
  etiketi yanıp sönen yeşil (`create-mode-ldap-pulse` / `ccc-blink`).
- **Ek görev birimler dropdown metin (#r452):** `users-dept-compact-menu` satır fontu ~0.78rem.
- **Dahili/Ünvan (#r449):** Dahili yalnız rakam; Ünvan rakamsız.
- **Yönetici Ata (#r449):** boşken “Müdür seçiniz...”; buton `sm`.
- **Kullanıcı Rol: Sorumlu (card #1897/#1898/#r513):** dropdown’da `Sorumlu`; kayıtta `roleCode=Manager`
  (yeni RoleCode yok) + `skipManagerQuota=true` → birim `ResponsibleUserIds`’e eklenir;
  `skipManagerQuota=false` (Müdür) → birim `ManagerUserId` atanır ve Responsible listesinden çıkarılır;
  müdür kontenjanı yalnız `ManagerUserId` / Sorumlu-olmayan Manager sayar; birden fazla Sorumlu OK;
  düzenlemede UI rolü Responsible listesinden `Sorumlu` geri map edilir; sayfa yetkileri Manager ile aynı.
- **Yönetici Ata ↔ Kullanıcı Rol senkronu (#r513):** Birimler’de Müdür/Sorumlular kaydı ilgili
  kullanıcıları `RoleCode=Manager` yapar (Users’da Müdür / Sorumlu görünür); listeden çıkanlar
  başka birimde lider değilse Personel’e düşer.
- **Yönetici Ata inline (card #1854 reopen):** Müdür/Sorumlular sütunlarında dropdown
  (`Müdür seçiniz...` / `Sorumlu seçiniz...`); Kaydet/İptal; aksiyon butonları büyütülür.
- **Adres boş etiket ortası (card #1876 reopen):** Adres Bilgileri tamamen boşsa üç alt etiket
  kolon içinde ortalanır (`.address-detail-my-request__grid--empty`).
- **Vatandaş dizin Son Tarih + yazdır (card #r446):** ticket DTO `dueDateUtc`; Durum sonrası
  Son Tarih; yazdırma tek pencere (`printHtmlDocument` — HTML `onload` print yok), kolonlar ortalı,
  Talep No/Tarih/Birim geniş.
- **Talep Etiketi düzenleme (card #1896 reopen):** Operator/CRM edit modunda `RequestTagPicker`;
  kayıt `updateSocialMessage` category.
- **Oluşturma Modu sırası (card #r446):** Birimler/Kullanıcılar’da LDAP → Manuel.
- **Buton metinleri (card #r446):** `Yeni Birim Ekle` / `Yeni Kullanıcı Ekle`.
- **Birimler Müdür sütunu (card #1854):** `managerUserId` boşsa birimdeki aktif Manager rolündeki
  kullanıcının adı gösterilir.
- **Vatandaş dizin talep popup (card #1889/#1895):** Durum StatusPill + öncelik Talep No altında;
  Birim↔Durum kolon sırası; yazdırmada Talep Detayları tablosu.
- **Talep Etiketi detay (card #1896/#2698):** Operator / CitizenRequestManager için Talep Bilgileri
  sonunda `citizenSourceMessage.category`; boşsa satır yok (`—` yok). Düzenle’de picker durur.
- **Grid kişi metni (card #1891):** birim altındaki kişi satırı `text-sm font-semibold`.
- **Vatandaş dashboard pie'ları yalnız VT (Vatandaş Talebi) sayar (card #1845):** `citizenJobs`,
  `BuildRequestTagChartAsync` (Talep Etiketi) ve üç mahalle grafiği (`Tamamlanan`/`Yapılmakta`/
  `İşleme Alınan`) bir Job'ı yalnız bağlı `SocialMessage.CitizenRequestNumber != null` ise sayar
  (`CitizenVtJobFilter.WhereHasCitizenRequestNumber`: SocialMessage VT no **veya** `SourceType=EDevlet`); `RequestType=Citizen` tek başına yeterli
  değildir — manuel/rutin oluşturulan Citizen job'lar VT numarası taşımayabilir ve grafiğe girmemelidir.
  Aynı filtre `GetDashboardChartDrilldownQuery` (mahalle + vatandaş satırları) için de
  geçerlidir — birbirinden sapmamalıdır. (Not: `Vatandaş Talep Kanalları` pie'ı bu kuralın
  DIŞINDA kalır — kendi `RequestType∈{...}` genişletilmiş adaylık mantığını korur,
  VT-only filtreye çevrilmedi.)
- **Birim/departman odaklı dashboard pie'ları VT'yi dışlar (card #1849/#2570):** `Birimler`
  sayfasındaki `Taleplerim` (`myRequests`) ve tenant geneli birim pie'ları
  (`BuildExternalUnitDepartmentChartsAsync`: oluşturan/bekleyen/yapılmakta/tamamlayan/projeler)
  vatandaş kaynaklı job'ları `WhereIsNotCitizenSourced` ile hariç tutar — `RequestType=Citizen`,
  WA/çağrı/e-Devlet `SourceType` ve `CitizenRequestNumber` dolu kayıtlar. Drilldown
  (`GetDashboardChartDrilldownQuery` owner/target birim satırları) aynı filtreyi kullanır.
  Vatandaş Talebi kartları VT'yi `#1845` ile ayrı gösterdiğinden Birimler pie'larında tekrar
  görünmemelidir.
- **Taleplerim pie = `scope=mine` listesi:** Operator/CRM pie'da Routine + SocialMessage /
  CitizenRequest / EDevlet yok; aktif birim `OwnerDepartmentId` ile sınırlı — aksi halde pie
  (özellikle Geciken) Taleplerim gridinden büyük çıkar.
- **Reporter/Operator grafik dilimleri detay popup'ı açar (card #1343/#1338, Operator erişimi
  #1852):** Üst Düzey Yönetici panosunda
  Taleplerim HARİÇ birim-dışı + mahalle grafikleri diliminde tıklama `DashboardChartDrilldownModal`'ı açar
  (`externalRequestCreators/Pending/InProgress/Fulfillers`, `externalProjectsInProgress/Completed`,
  mahalle + birim VT durum pie'ları — #2565/#2566); popup Taleplerim detay modalıyla
  aynı `.detail-modal-shell` ölçüsünü kullanır, küçük grid text'i + ortak `TablePagination` kullanır. Son Tarih'ten
  önce terminal tarih kolonu gelir: tamamlandı diliminde `Tamamlanma Tarihi`, iptal/iade diliminde
  `İptal Tarihi`; terminal olmayan satırlara terminal tarih değeri basılmaz. Son Tarih boşsa bu popup'ta
  `Belirsiz` değil `Onay Bekleyen` yazılır; Durum sütunu rozet/pill değil düz metindir, ama
  `Completed` yeşil, iptal/iade kırmızı, `Active`/`InProgress` turuncu text rengiyle gösterilir. Dilim anahtarı backend'e HAM label (GUID|isim veya i18n key) olarak gider;
  sınıflandırma `BuildCitizenRequestsChart` ile birebir aynı tutulmalıdır. Mahalle completed/in-progress
  grafikleri ve drilldown satırları rutin görevleri dışlar; vatandaş talepleri için VT numarası taşır.
  Gridin son sütununda `İşlemler > Detaylar` butonu bulunur; aksiyon hücresi Taleplerim gridindeki
  `actions-cell/request-actions` + `Button size="sm" variant="secondary"` tasarımıyla kalır ve ilgili talebi
  salt-okunur `MyRequestDetailModal` ile popup olarak açar. Yönlendirme yapan eski davranış yalnız Taleplerim grafiğinde kalır.
- **Reporter `Birimlerde Bekleyen Talepler` pie chart'ı**, dış birim hedef linklerini
  `PendingOwnerApproval` ve `PendingExternalApproval` statülerinde hedef birim adına göre sayar; drilldown
  aynı statü kapsamını kullanır.
- **Dashboard legend tıklanabilirliği:** rotası olmayan pie legend/dilimleri tıklanabilir görünmez;
  standart kullanıcı `Birimdeki Görevler` grafiğinde `Birimdeki Görevler` legend'i read-only kalır.
- **Dashboard Vatandaş Talep Kanalları:** VT numaralı ama SocialMessage satırına bağlanmamış
  `SourceType=SocialMessage` kayıtları `Sosyal Medya Mesajı` değil `Telefon/Çağrı` diliminde görünür.
- **Standart kullanıcı dashboard görev dilimi:** `Birimdeki Görevler` grafiği başlığı erişim yoksa
  tıklanmaz kalabilir ama `Benim Görevlerim` dilimi yine `/my-tasks?view=all` rotasına gitmelidir.
- **Wallboard layout:** fixed-height flex (`100dvh`, `overflow:hidden`), hero+stats
  `shrink-0`, table-shell `flex:1 min-h:0`, pagination pinned, scroll tablo içinde; tablo
  başlıkları scroll sırasında sticky kalır ve eski sürekli header gradient rengi korunur. Footer
  viewport'un en alt kenarına tam satır/full-bleed oturur; sayfa padding'i footer'ı yukarıda veya dar bırakmaz.
- **Gridview üstü satırlar grid yüksekliğiyle ezilmez:** `.desktop-page-shell > :not(.desktop-page-fill)`
  desktop'ta `flex-shrink: 0`. `.scope-chips` `overflow-x: auto` olduğu için scroll kapsayıcısıdır ve
  `min-height: auto` = 0'a çözülür; kural olmadan tablo içeriği taştığında (sayfa başına kayıt
  büyütmek ya da Birimdeki Görevler gibi iki satırlı hücreler) taşan flex alanı çip satırından
  çalınıyor, çipler eziliyor ve gridview başlığı yukarı doğru büyüyordu. Taşmayı yalnız
  `.desktop-page-fill` paneli emmelidir (grid kendi içinde scroll eder).
- **AppFooter Lumespec markası:** Tüm footer yüzeyleri (`AppShell`, login, wallboard) ortak
  `AppFooter` kullanır; marka `/lumespec-logo.png` wordmark'ıdır (eski 4-kare SVG + uppercase
  metin yok). Logo `h-7 sm:h-8`, satır `py-0`, alt şerit `3px`; `--fab-footer-clearance: 2rem`
  birlikte korunur (#2348 reopen / #1960).
- **Birime Gelen pie Yapılmakta Olan (#r542):** `INCOMING_SLICE_STATUS.inProgress` →
  `status=in-progress` (mavi chip); `approved` değil.
- **Dashboard dönem TZ (#r542):** `getPeriodRange` yerel `YYYY-MM-DDTHH:mm` üretir; API çağrıları
  `toApiDateParam` ile ISO'ya çevrilir — chip'te `31.12. 21:00` / −3 saat kayması olmaz.
- **Sidebar outgoing aktif (#r542):** `/outgoing-requests` pathname eşleşince query yok sayılır
  (`?view=pending` menüyü boyar); `/dashboard` istisnası korunur.
- **Öncelik Normal rengi (#r542):** `getPriorityColorClass('Normal')` = `text-emerald-600`
  (grid + detay ortak; sarı değil).
- **Drilldown popup header (#r542/#r545/#r546/#2068):** ortada kurum logosu; slice başlığın alt satırında; Talep
  Etiketi + mahalle + Vatandaş Talepleri + Kanallar + Talep Oluşturan / Bekleyen / Yapılmakta /
  Tamamlanan Talepler + Yapılmakta/Tamamlanan Projeler pie'larında Yazdır
  (Taleplerim `detail-print-action` ghost, #2626) + X hover bildirimler
  gibi (`hover:bg-red-50 hover:text-red-600`); mahalle/etiket/birim-dışı pie Durum=`StatusPill`+`GridStatusLabel`;
  sütun `Birim` (mahalle/etiket); **Son Tarih yok** (mahalle/etiket); Tamamlanmış/İptal tarihi Durum pill
  **alt satırında** (Giden grid ile aynı — ayrı `Tamamlanma Tarihi` sütunu yok); yazdırmada `Tamamlanma Tarihi` sütunu kalır.
- **Overflow tooltip (#r545/#2065/#2072/#2078):** hücre ortası; max-width ~18rem; 2. satır `text-align: center`.
- **Mesaj Onayı Durum tarihi (#2067):** Completed→`completedAtUtc`, Cancelled→`updatedAtUtc` Durum pill altında.
- **Vatandaş grid Durum tarihi (#3896):** `getCitizenGridStatusDateUtc` — Tamamlandı/İptal aynı;
  İşleme Alındı `updatedAtUtc` (yoksa `createdAtUtc`); **Yapılmakta** = Hedef Birim Yöneticisi
  Onay Tarihi (`Target.decidedAtUtc`) (#3902/#3904 r2). Birime Gelen kendi `toExternalRow`
  mapper'ında `targetApprovedAtUtc` taşımalı — `incomingRequestGrid.ts` yetmez. Yoksa `updatedAtUtc`. Aktif tarih `text-inherit` —
  koyu turkuaz İşleme Alındı / turuncu Geciken pill'de **beyaz**, açık mavi Yapılmakta'da pill yazı rengi
  (#3896 r2; `text-slate-600` koyu pill'de okunmuyordu).
- **Görev grid Yapılmakta tarihi (#3904):** Görevlerim / Birimdeki Görevler / Personelimin Görevleri
  Durum `Yapılmakta` (`Assigned`/`InProgress`) alt satırı bağlı talebin `JobTargetApprovedAtUtc`.
- **Görev detay Son Tarih düzenleyenleri (#3890 r3):** Görevlerim/Birimdeki Görevler detay Süreç
  `Son Tarih` başlığı yanında Talep Detayları ile aynı `DueDateEditorsHint` (`(Ad)` / `(Düzenleyenler)`);
  kaynak `TaskDetailResponse.DueDateChanges` = `JobDueDateChangeResolver` (bu görev TaskDueDateUpdated +
  bağlı talep JobDueDateUpdated, aynı aktör ≤10 sn tek satır). Talep detayı da aynı resolver'ı kullanır.
- **Mesaj Onayı banner (#2064/#3541):** “Mesaj gönderimi onayladığında, kurumunuz operatörüne
  vatandaşımıza…” (`Mesajı` değil; `operatörüne` sonrası virgül yok);
  “…talebin **durumu** ve notu…” (Tamamlanma/İptal ifadesi yok).
- **Mesaj Onayı Notu Düzenle modal (#2073/#2079/#2081/#2084/#2091):** genişlik `max-w-md`; yükseklik `py-5` +
  textarea `rows={4}`; aksiyon butonları `size="sm"`. Not limiti **400 karakter** FE+BE (#3432/#3466).
- **Mesajı Onayla ConfirmDialog genişliği:** `wide: true` → `max-w-md px-6 py-5` (Notu Düzenle ile aynı
  kutu boyutu; dar `max-w-sm p-6` kullanılmaz).
- **Mesajı Onayla confirm metni:** `Mesajı onayladığınızda, …` (`göndermeyi onayladığınızda` değil).
- **Talep detay Açıklama punto:** JobsPage / Taleplerim (`MyRequestDetailMainCard`) / Görevlerim ilgili talep
  özeti `text-sm leading-5` (eski `text-xs` / `text-[13px]` değil).
- **Detay Öncelik başlık punto:** Görev Bilgileri / Talep Bilgileri başlığındaki Öncelik = etiket
  `text-xs font-bold`, değer `text-[11px] font-semibold` (Birime Gelen Talep Bilgileri ile aynı — #2109).
- **Recovered timeline Durum Yapılmakta:** mavi `pending` (Geciken değilse); overdue → turuncu
  `current` (görev reopen / Mesaj Onayı reopen sonrası Tamamlanma→Yapılmakta).
- **Süreç Durum Değişikliği Yapılmakta:** `getStatusChangeTextClass` → `text-sky-500` (mavi).
- **Görevi Tamamla / İptal Et yardım satırı:** Tamamla popup'ta Görev No yeşil (`text-emerald-600`);
  İptal Et popup'ta açıklama `G-{yıl}-{no}` ile başlar ve Görev No kırmızıdır (`text-red-600`).
  İptal Et popup'ta Tamamla ile aynı **Dosya ekle** (geçici upload, Vazgeç'te silinir — #6a6b6c07).
  Talebi İptal Et / Görevi Tamamla not popup'ları aynı `form-card` köşe + ortak başlık
  (`1.125rem` bold/700) + help `0.875rem`; textarea `0.9375rem`; etiket `İptal Nedeni` (colon yok) (#6a75d625 / #6a75d5eb).
- **Sms Onayı (#2112/#6a6b6824/#6a6b6c8e/#6a6ee0ee/#6a5e1e23):** `/sms-delivery-approval` — Vatandaş Talepleri altında
  WhatsApp'ın hemen altında; nav etiketi `Sms Onayı`; WhatsApp ile aynı `emphasized` hiza/punto +
  Lucide `MessageSquareText` (reopen #6a6b6c8e — renkli svg yok). `pageKey smsDeliveryApproval`
  (Operator varsayılan açık; Staff/Reporter/Manager kapalı; BE SMS modunda Manager erişemez).
  Nav rozeti phone `to-send` sayısı. Banner altı chip'ler Mesaj Onayı ile aynı; liste
  `channel=phone`. Mesaj Onayı listesi `channel=whatsapp` **ve Phone** (iki aşamalı: yönetici
  önce Phone terminal mesajını serbest bırakır — SMS gitmez; release sonrası Operatör Sms
  Onayı to-send'te SMS gönderir). `to-send` filtresi `RespondedAtUtc == null` DEĞİL:
  İşleme Alındı/Yapılmakta SMS'i `RespondedAtUtc`'yi erken set eder; terminal bekleyen =
  `ReleasedAt != null && (RespondedAtUtc == null || RespondedAtUtc < ReleasedAt)` (#6a5e1e23).
  Detaylar popup Talep Etiketi satırı seçilmemişse gizlenir (`—` yok, #3304).
- **Çağrı non-terminal SMS birim boş satırı (#6a6f19af):** İşleme Alındı/Yapılmakta SMS'inde
  `{GönderilenBirim}` değerinden önce 1 boş satır (`EnsureBlankLineBeforeTargetDepartments`) —
  terminal SMS ile aynı.
- **Çağrı formu ↔ WA profil (#6a6f1d32 / #2513):** Aynı telefon aynı `CitizenConversation`'da
  durur; kanallar ayrı VT'dir. Ülke kodlu ve ülke kodsuz iki satır varsa talep, ülke kodlu
  satıra bağlanır; ülke kodsuz satırın telefonu ülke koduna çekilmez (unique 23505 talebi düşürür).
  `Job.CitizenName` talep bazlı kalır. Convert/UpdateJob çağrı
  kaydı dolu WA adını **ezmez**, boşsa doldurur. Profil PUT kısmi (`null` = dokunma). WA sağ
  panel Vatandaş Bilgileri talep oluşturma, çağrı formu etiketi veya dizin kaydıyla silinmez;
  convert formu ve çağrı formu kayıtlı profil adresini güncellemez. Profil boş PUT
  kayıtlı alanı silmez (`allowClear` yalnız WA/dizin Kaydet). WA **Vatandaş Bilgileri** Kaydet, `profileDraftRef`
  ile blur/deferred input commit sonrası güncel draft okur; başarıda toast gösterir (#3391).
- **Taslak Mesajlar liste ikonu (#6a6f1ab6):** şablon listesinde yeşil=aktif / kırmızı=pasif
  yuvarlak nokta (`tpl.isActive`).
- **Mesaj Onayı İşlemler (#2050/#2082/#2086/#2088/#2105/#2106/#2108):** `toSend` = Detaylar / Notu Düzenle /
  Mesajı Onayla (`nowrap`); `sent` ve `all` = yalnız Detaylar. Detay popup: `toSend`'de Notu Düzenle +
  Mesajı Onayla; `sent`/`all`'da bu butonlar yok (Yazdır da gizli).
  Vatandaş Adı/Telefon ~11rem, İşlemler geniş (~22rem); buton yüksekliği `2.125rem` (#2105);
  Telefon No başlığı `font-bold` (#2106); Notu Düzenle=`PenLine`, Mesajı Onayla=`Check`.
- **Mesaj/SMS onay tarihi sütunu (#2512/#2514):** `sent` ve `all` görünümlerinde Talep Durumu Notu
  sonrası — Mesaj Onayı: `MessageApprovedAtUtc` = `CitizenTerminalMessageReleasedAtUtc`;
  Sms Onayı: `MessageApprovedAtUtc` = terminal SMS `RespondedAtUtc` (release sonrası).
- **Mesaj Onayı Detaylar (#2088/#2089/#2106):** `toSend` header'da Notu Düzenle + Mesajı Onayla; **Talep Durumunu
  Değiştir yok** (süreç kaldırıldı). Yazdır gizlenir.
- **Breadcrumb (#2085):** `/citizen-message-approval` → "Vatandaşa Gönderilecek Mesaj Onayı" (slug değil).
- **WA Düzenlendi/Beklemede (#2084):** title case (uppercase CSS yok).
- **WA terminal Not (#2093):** buton/popup metni `Not`; iptal=kırmızı, tamamlanma=turkuaz.
- **WA Onaylayan Yönetici (#2092/#2110):** serbest bırakma audit'inden ad; turkuaz buton; etiket
  `Onaylayan Yönetici` (eski: Mesajı Onaylayan Yönetici); hover 250ms tooltip.
- **Pie drilldown (#2087):** thead dikdörtgen (`border-radius: 0`); gövde ~0.82rem; Yazdır biraz büyük.
  `actions-cell` min-width ~18.5rem.
- **Pie drilldown grid tipografi (#2080/#3288/#3289/#3294/#3296):** Taleplerim ile aynı — `thead` 0.78rem + letter-spacing 0.06em + biraz yüksek; `td` 0.9rem (dizin popup #1889 kalıbı). Pie `thead` `font-weight: 600`; harita liste 700 kalır. Pie Başlık (`.cell-title`) ve Talep Tarihi (`.date-cell`) `font-weight: 500` (sayfa grid semibold / date 600 durur). `Birimlerde Açık Talepler` / `Birimlerdeki Tüm Talepler` Mahalle sütunu yok. Sayfa dolmazsa son satırın altında `border-bottom` (#3296).
- **Birimden Giden işlem gap (#2071):** `.my-requests-table .request-actions` gap `0.7rem`.
- **Birim pie drilldown (#2070):** sütun `Birim`; Talep No `T-{yıl}-Onay Bekleyen` (+ Öncelik alt satır); Durum=StatusPill.
- **Toast (#2074/#2075 reopen):** iptal başarı mesajı `error` (kırmızı); auto-hide **≤5 sn**;
  `onClose` ref ile sabitlenir (parent re-render timer’ı sıfırlamaz).
- **Mesaj Onayı / grid Başlık (#2076/#2077):** `cell-title` max-width ~11.5rem; overflow tooltip metin anchor'ı altında.
- **Vatandaş Talepleri pie (#r546/#6a6ceed0/#2888/#2889):** VT sayısı `WhereHasCitizenRequestNumber`;
  dilim tıklanınca `DashboardChartDrilldownModal` (Reporter/Operator/SystemAdmin);
  BE `BuildCitizenRowsAsync`. Pie `ClassifyCitizenRequestsPie`: Geciken = açık + `due < now`
  (İşleme Alındı geciken dahil); İşleme Alındı dilimi gecikenleri içermez — drilldown ile aynı.
- **Pie / sütun Filtreyi sil (#r546/#2096/#6a75c994):** `fromPie=1` **veya** aktif sütun başlığı
  filtresi varken scope-chip satırında (aynı konum) kırmızı yanıp sönen `Filtreyi sil`; tıklanınca
  sütun filtreleri + pie query temizlenir. Başka sayfaya geçince (`pathname`) sütun filtreleri
  sıfırlanır; chip/buton geçişlerinde de temizlenir.
- **Dashboard Bekleyen Görevlerim alt metin (#6a75c91c reopen):** `(Birim İçi/Birim Dışı)` — "Bekleyen ve Geciken" eklenmez (geri alındı).
- **WA kişi kartı (#6a75a9c2/#6a75cccc/#6a75ccfa/#6a75cd3f):** webhook `contacts` → `[kişi kartı]\nAd\ntelefon` (bullet/tire/ayraç yok; isim ile numara ayrı satır); balonda User ikonu (emerald çerçeve); konum MapPin/Haritada aç kişi kartında çıkmaz (thread lat/lng sızmaz). FE eski `Ad ·/ - telefon` kayıtlarını da satır kırarak gösterir. Marker'sız eski kayıt heuristik: yalnızca ad+telefon yapısı (`·`, ` - `, satır kır) **ve** 10–13 haneli gerçekçi TR telefon; uzun rakam zinciri / anlamsız metin kişi kartı sayılmaz. İsim/numara metni `text-xs font-semibold` (sm değil; medium→semibold hafif bump — #6a75cccc).
- **WA tepki mesajı (#3336):** webhook `type: reaction` → `emoji` metni (boşsa `[tepki]`). Medyasız `type: unsupported` (albüm kapsayıcısı) konuşmada gösterilmez / kaydedilmez; eski `[unsupported]` satırları FE filtresiyle gizlenir. `type: system` vatandaş metni değildir; gövde varsa o yazılır, gövdesiz `[system]` kaydedilmez ve eski balon gizlenir.
- **WA Vatandaş Bilgileri Cadde menüsü (#3351):** `CbsStreetNoDropdowns` `streetMenuWidthExtraPx={96}` + `matchTriggerWidth`.
- **Birimdeki Bekleyen Son Tarih (#6a75e88c):** `hideDueDateColumn` false for department `pending` (overdue ile birlikte).
- **Görev Tarihi Yeni+Tip (#6a75e10f):** Yeni rozeti ile Görev Tipi aynı satırda yan yana (`showTaskTypeUnderDate`).
- **Dizin telefon (#6a75e40c):** `formatDirectoryPhone` → `xxx xxx xx xx`.
- **WA Talep Eki turkuaz (#6a75e2f0):** `SocialConversationMediaBubble` add-as-attachment `bg-teal-500`.
- **SMS alıcı (#6a75eea2):** `WhatsAppRecipientResolver` Job.CitizenPhone fallback.
- **SMS LiveSend (#6a75eea2):** Round 643 sonrası `IsEnabled` ⇒ gerçek gönderim (`EffectiveLiveSendEnabled`); Operatör release SMS fail → ValidationException.
- **SMS ortam kilidi (testtim):** `CCC_SMS_LIVE_SEND_ENABLED=false` iken `SmsGateway` sağlayıcıya
  çıkmaz (simülasyon). Testtim varsayılanı `deploy-test.sh` ile **açık** (`true`, 2026-09-16).
  WhatsApp bu bayraktan bağımsız. Prod'da varsayılan açık.
- **SMS hitap (#3213/#3214 ile güncellendi):** hitap **`SmsGateway`'de DEĞİL**, yalnız vatandaş
  durum bildiriminde (`CitizenJobStatusNotifier`) eklenir: hitap satırı + boş satır + asıl metin
  (`CitizenOutboundGreeting.Ensure`, zaten hitaplıysa tekrar eklenmez). Yöneticiye giden mesai dışı
  SMS ve test SMS'i hitapsızdır. Onay/UI şablon metni değişmez.
- **Geciken talep SMS (#6aa4faf6 / #6a9bff9a / #6aa6f5c7):** Ayarlar → Otomatik Yönlendirme'de yönetici
  (`overdueManagerSms`) ve personel (`overdueStaffSms`) kutuları yan yana; yönetici iki textarea +
  `{VatandaşTalepNo} no'lu {VatandaşTalepBaşlığı}`; personel aynı düzen + `{GörevNo} no'lu {GörevBaşlığı}`
  (#3951; kayıt tek string). Açık VT `dueDateUtc < now`
  olduğunda `OverdueJobSmsPollingHostedService` (1 dk): yönetici → müdür/sorumlu/VTY (`OverdueManager`,
  talep bazlı tek gönderim); personel → açık görevli Staff atanan (`OverdueStaff`, alıcı bazlı tek gönderim).
  Hitap yok; token'lar mesai dışı ile aynı. Mesai saati kontrolü **yok**. İmleç (`OverdueSmsCursorUtc`)
  artık mevcut gecikenleri atlamaz — başarılı `SmsOutboundLog` yoksa hemen gider (VT-2026-157; son tarih
  güncellemesi `NotifyJobOverdueIfNeededAsync`).
- **WA İleten Operatör / Düzenlendi bold (#6aaccdd):** balon alt satırında `conversation-entry-meta-badge`
  + `font-bold` — İleten Operatör (turkuaz) ve Düzenlendi (turuncu) aynı kalınlık.
- **WhatsApp hitap:** serbest metin / yanıt / medya caption aynı hitap (`WhatsAppClient` + konuşma kaydı).
  Meta `type: template` gövdesine eklenmez. İç mesaj vatandaşa gitmez, hitap yok.
- **WA etiket revert (#6a75d1bf reopen):** Talep Etiketi readonly textbox geri; başlık min-height 2.5rem.
- **WA modal etiket menü (#2504):** `RequestTagPicker` menü metni `text-xs` (compactMenuText yok).
- **Görevlerim detay Öncelik düzenle (#2503 reopen):** trigger `min-width: 7rem` / `max-width: 14rem`;
  açılır panel trigger genişliğinde (`menuWidth` yok); menü öğeleri `max-width: 14rem`.
- **WA otomatik zamanlı yanıt (#2545):** şablon auto-reply `Sent` mesajlarında `Onaylayan Yönetici`
  chip gösterilmez; yalnız `Pending` terminal ve `Failed` re-engagement. Zaman ayarlı otomatik
  yanıt balonunun altında mavi `rounded-full` `Otomatik Mesaj` etiketi (`isAutomaticMessage`;
  Onaylayan Yönetici chip boyutu/çerçevesi). Aynı vatandaştan art arda inbound (görsel+metin)
  gelince webhook batch başına **tek** auto-reply zamanlanır; `WhatsAppTemplateAutoReplyService`
  tenant+telefon kilidi + günlük duplicate guard ile ikinci gönderimi engeller (#3361).
- **WA balon saat satırı (#2544):** `İletildi` / `Düzenlendi` ve saat `items-center` + `leading-none`.
- **WA medya Önizle (#6a75cc3f):** gelen görsel/video/ses Önizle butonu yeşil (`variant=success`) + Eye ikonu.
- **Dashboard pie lejant Ara... (R549/R550/R552):** mahalle, birim-dışı ve **Talep Etiketi**
  pie'larında Ara... **başlık satırının sağına**. Personelimin Görevleri / Çözme Süresi pie'larında Ara... yok. X ikonu kırmızı; metin
  ~0.9rem; arama state parent'ta — boş eşleşmede input unmount olmaz (backspace odak kaybı yok).
- **Personelimin Görevi Çözme Süresi sırası (R549 / #2038):** 0 olmayan en küçük ortalama günden
  artan sıra; 0'lar sonda. Değer `TotalDays`, 1 ondalık (#4294).
- **Drilldown yazdır Tamamlanma Tarihi (#r547):** `col-completed` ~18% / min 9.5rem — başlık
  hücre border'ından taşmaz.
- **Vatandaşa Giden Cevaplar hitap alanı durum bazlıdır (#2985):** Ayarlar → Otomatik Yönlendirme'deki
  dört kartın ilk textbox'ı **ayrı** alanlardır (`greetings.processingReceived` / `inProgress` /
  `completed` / `cancelled`); tek `greeting` alanını paylaşmazlar — paylaşırlarsa birine yazınca
  dördü birlikte değişir. Boş bırakılan durum hitabı tenant geneli `greeting`'e, o da boşsa
  `CitizenOutboundGreeting.Line`'a düşer (eski kayıtlar bu sayede dört kutuda eski hitapla açılır).
  Gönderimde hitap `CitizenAutoReplyTemplateModel.GreetingFor(statusLabel)` ile çözülür; durum
  etiketleri `CitizenJobStatusLabelHelper.GetDisplayStatus` çıktısıyla aynı olmalı.
- **`SmsGateway` saf taşıyıcıdır — hitap EKLEMEZ (#3213/#3214):** ağ geçidi eskiden her SMS'e
  `CitizenOutboundGreeting.Ensure(text)` uyguluyordu; bu yüzden (a) mesai dışı **yönetici** SMS'i
  "Değerli vatandaşımız," ile başlıyordu, (b) vatandaş SMS'inde tenant'ın **çok satırlı** durum
  hitabı tek satırlık varsayılana düşüyordu. Hitap artık yalnız `CitizenJobStatusNotifier`
  içinde `GreetingFor(statusLabel)` ile kurulur; gönderilen metin `ResponseContent`'e de aynı
  şekilde (hitap dahil) yazılır. `AfterHoursJobSmsNotifier` ve `SendTestSmsCommand` hitapsız gider.
  ⚠️ Tekrar-gönderim kilidi metin eşitliğine dayanır ve **hem `outboundContent` hem hitapsız
  `content`** ile karşılaştırılmalıdır: eski kayıtlarda satırda hitapsız metin duruyor, yalnız yeni
  metne bakılırsa operatör "Sms Onayı"na ikinci kez bastığında vatandaşa ücretli ikinci SMS gider.
  ⚠️ Aynı kırılganlık WhatsApp tarafında **açık**: `SendWhatsAppAsync` kaydı hitapla yazar, duplicate
  kontrolü hitapsız `content` ile karşılaştırır → otomatik WA durum mesajı tekrarlanabilir (bedelsiz,
  bu kart kapsamında değiştirilmedi).
  ⚠️ `Ensure` gövde `CitizenOutboundGreeting.Line` (varsayılan hitap) ile başlıyorsa hitap
  **eklemez** — bu de-dup koruması bilerek korundu: kaldırılırsa şablon gövdesine hitap yazan
  tenant'ta vatandaşa çift hitaplı SMS gider. Bedeli: gövdeye varsayılan hitap yazılmışsa ayarlardaki
  özel hitap o durum için yok sayılır (gövdedeki hitap gider).
  ⚠️ `WhatsAppClient` **saf taşıyıcıdır** — hitap EKLEMEZ (#3233). Operatörün yazdığı manuel
  WA metni (`ReplyToSocialMessage`, pending edit/send, caption) olduğu gibi gider.
  Otomatik durum mesajı hitabı yalnız `CitizenJobStatusNotifier` / şablon auto-reply içinde
  `Ensure` ile kurulur.
- **Giden SMS outbound log (`smsoutboundlogs`):** Her `SmsGateway` denemesi (başarılı/başarısız,
  vatandaş durum / mesai dışı yönetici-personel / test) `SmsOutboundLog` tablosuna yazılır;
  telefon maskelenir (`905551234****`), gövde önizlemesi en fazla 500 karakter. Simülasyon
  (`LiveSendEnabled=false`) ve ayar kapalıyken gateway'e hiç gelmeyen denemeler loglanmaz.
  Sorgu: `GET /api/v1/admin/sms-outbound-logs?fromUtc=&toUtc=&kind=` (PlatformAdmin);
  yanıtta `totalMatching`, `successCount`, `failureCount` ve en yeni 5000 kayıt döner.
  Log sayfası (`/audit`): `scope=citizen-sms` → `kind=CitizenStatus`; `scope=internal-sms` →
  `AfterHoursManager` + `AfterHoursStaff` (card #3666). SMS grid: ayrı **Tür** + **Mesaj İçeriği**
  sütunları; Detay yalnız sağlayıcı/teknik bilgi (#3670). **Telefon No** başlığı (#3672);
  Mesaj İçeriği `line-clamp-3` + `leading-[1.25]` + overflow tooltip (#3670 reopen).
  Grid Telefon No **maskelenmez** — API `recipientPhone` (tam numara) döner; eski kayıtlarda
  `recipientPhoneMasked` yedek (#3673). Kurum İçi Giden SMS gridinde **Sıra, Talep No, Personel Adı
  (alt satırda beyaz Telefon No başlığı `0.7rem` + numara `0.88rem`; ayrı Telefon No kolonu yok, #3940), Tarih**
  (#3932). Vatandaşa Giden SMS ayrı Telefon No kolonunu korur. **Geciken** / **Mesai dışı** (`OverdueManager`/`OverdueStaff`,
  `AfterHoursManager`/`AfterHoursStaff`) aynı gridde görünür (#3899/#3931); Tür etiketinde
  yönetici/personel ayrımı yok.
- **İade Edilen Talepler grid (#3688/#3689):** banner'da Vatandaş Talepleri ile aynı arama +
  başlangıç/bitiş tarihi; gridde **Talep Etiketi** sütunu yok.
  Tarih kolonu, tarih filtresi, arama ve varsayılan sıralama `returnedToOperatorAtUtc`
  (**İade Tarihi**, #4151); talep geliş tarihi bu kolonda yok. Kolon `min-w-[11.5rem]` (#4151 r2).
  Yönlendirilen/Tümü'nde `AtUtc` temizlendiği için tarih `lastReturnedToOperatorAtUtc`
  (son `CitizenRequestReturnedToOperator` audit zamanı) ile dolar; `AtUtc == null` kapsam anlamı korunur.
- **Operatöre iade edilen VT (#3675–#3678):** Birime Gelen detayda yalnız **İşleme Alındı**
  (görevsiz `Active`) durumda turuncu **Operatöre İade Et** — Talep Detayları başlığı ile
  aynı satırda sağa yaslı; hedef birim `Pending` veya `Approved` olabilir (#3675 reopen).
  Modal İade Sebebi max 400 karakter.
  `POST /jobs/{id}/return-to-operator` — hedef birim onaylı `JobDepartment` kaldırılır, job
  `ReturnedToOperatorAtUtc` set edilir; birim gelen listelerinden düşer. Operatör listesi
  `GET /jobs?scope=returned-to-operator` + `/returned-citizen-requests` (Operator varsayılan yetki;
  Vatandaş Talepleri grubunun alt hizasında, alt menü değil). İade geçmişi (`ReturnedToOperatorReason`,
  `ReturnedToOperatorFromDepartmentId`, `ReturnedToOperatorByUserId`) korunur; yalnızca
  `ReturnedToOperatorAtUtc` temizlenerek operatör listesinden çıkarılır (`ForwardJobTarget`,
  `ForwardReturnedCitizenRequest`). `POST /jobs/{id}/forward-returned` — iade edilmiş VT için yeni
  `JobDepartment` (Target, Pending); yetki: Operator / SystemAdmin / VTY.
- **İade Edilen Talepler nav (#3690):** sol menüde tek satır; operatörde kırmızı rozet =
  `GET /jobs?scope=returned-to-operator` kayıt sayısı (Sms Onayı ile aynı desen).
- **İade Edilen Talepler grid (#3696):** sosyal mesaj `citizenHandle` null/boş olabilir; ad
  çözümlemesinde `.replace` öncesi guard — aksi halde sayfa ErrorBoundary'ye düşer.
- **İade detay popup (#3695/#3698/#3754):** `detailContext=returned` + `mode=myRequests` iken başlık
  `Taleplerim` değil `İade Edilen Talep`; `detailOnly` gömülü detayda 30 sn jobs poll yok.
  Operatör Düzenle başlık/açıklamayı kaydeder — `UpdateJob` VT kilidi (`canOperatorEditCitizenRequest`)
  iade edilmiş kayıtta başlık/açıklamayı geri almaz (`ReturnedToOperatorAtUtc`).
- **İade detay yönlendirilmemiş (#3687):** hedef `JobDepartment` yoksa **Talep Yapılan Birim**
  + **Talep İade Sebebi** (Talebi İade Eden Birim satırı yerine).
- **İade grid Geldiği Yer (#3726):** `returnedFromDepartmentName` (operatöre iade eden birim);
  yönlendirme sonrası güncel Target birimi gösterilmez.
- **İade Bekleyen liste (#3727):** detaydan `forward-returned` sonrası `returned-citizen-requests`
  sorgusu invalidate edilir; satır Bekleyen'den düşer.
- **İade iptal (#3956 / #3965):** `returned-to-operator` (Bekleyen + sol menü rozeti) `Cancelled`/`Rejected`
  kayıtları içermez. Tümü `returned-cancelled` (`ReturnedToOperatorAtUtc` veya reason + iptal)
  ile iptalleri gösterir. Detaydan iptal popup'ı kapatır ve Bekleyen'i yeniler. İptal
  detayında Talebi Yönlendir, Düzenle, Vatandaşa Giden Mesaj ve Vatandaşa Giden Mesajı
  Düzenleyen yoktur. Operatör / VTY / SystemAdmin, oluşturan olmasa da iade edilmiş
  vatandaş talebini iptal edebilir; `detailOnly` iptal hatası modalda görünür.
- **İade Yönlendirilen (#3969/#3972):** `returned-forwarded-by-operator` reason + `AtUtc == null`
  + herhangi bir Target (Pending şartı yok) + iptal/red hariç. Hedef yönetici onayladıktan
  sonra satır Yönlendirilen ve Tümü'nde kalır. Yönlendirilen gridinde sıra: Geldiği Yer,
  İade Sebebi, **Yönlendirilen Birim** (Durum Tamamlanan `StatusPill` + `completed` tone, #3974 r2), **Yönlendirme Notu**.
  Tümü'nde yönlendirme sütunları yok (#3970 r3). Hedef yönetici onayladıysa iade detay
  popup'ta **İptal** yok (#3968).
- **İade / Sms Onayı / Vatandaş Talepleri banner kicker (#3973):** `.page-kicker` seçili
  scope/kanal chip metnidir (`Bekleyen`, `Mesaj Onayı Bekleyen`, `WhatsApp`, …).
- **WA mesaj sarma (#3728):** konuşma balonu `max-w-full overflow-hidden break-words`; pane
  `overflow-x-hidden`.
- **WA http(s) link (#3957):** konuşma balonu metnindeki `http://`/`https://` adresleri
  tıklanır; `target=_blank` + `rel=noopener noreferrer`. javascript/data şeması yok.
- **Grid Kaydet toast (#3729):** Kullanıcılar/Birimler inline düzenleme `emitPageToast`.
- **Kurum içi SMS telefon (#3732):** log grid Telefon No = personel `MobilePhone` (AfterHours).
- **İptal Mesaj Onayı (#3731):** görevsiz iptalde `ReleaseTerminalMessagesAsync` Pending kuyruğa
  alır; `ReleasedAtUtc` yalnızca yönetici onayında set edilir.
- **WA terminal gizleme (#3736):** yönetici onayı öncesi Tamamlandı/İptal Pending balonları
  WA timeline'da görünmez; onay sonrası `hasPendingMessageApproval` + operatör gönderimi.
  Yönetici onayı ikinci Pending terminal balonu oluşturmaz — iptal yolunda kuyruğa alınmış
  terminal Pending varsa `ReleaseTerminalMessagesAsync` yalnızca `ReleasedAtUtc` set eder (#3736 reopen).
- **WA Beklemede Mesajı Gönder (#3739 / #6aad1654):** `/whatsapp` ve `ConversationPanel` Pending balonunda
  24s penceresi kapalıysa `Mesajı Gönder` onay dialogu açılmaz; yalnızca **Meta şablon mesajı gerekli**
  uyarısı gösterilir (Kapat). Pencere açıkken onay akışı devam eder. Pencere kapalıyken serbest
  metin WhatsApp'a gitmez. `Failed` re-engagement balonunda Mesajı Gönder yoktur.
  Gönderim tamamlanmazsa API `204` döndürmez — `ValidationProblemDetails` ile Türkçe hata (FE toast/dialog).
  WhatsApp ham JSON hata yanıtı `DeliveryError` (max 500) alanına yazılmadan önce formatlanır/kısaltılır (#3740).
- **WA konuşma avatarı (#6aad2479):** `/whatsapp` sol liste ve detay başlık initials dairesi
  `bg-emerald-200 text-emerald-800` (önceki `emerald-100` yerine hafif koyu ton).
- **WA terminal çift gönderim (#3737/#3738):** `SendPendingConversationEntryCommand` terminal Pending
  için atomik claim kullanır; gerçek API gönderimi sonrası yalnızca **aynı talep** içindeki kardeş
  Pending kayıtları Sent işaretlenir — konuşmadaki eski Sent ile API atlanmaz (#3738). Kuyruk oluşturma
  mükerrer kontrolü de talep bazlıdır (`ReleaseTerminalMessagesAsync`). `TryClaimPendingSendAsync`
  `ExecuteUpdate` filtresinde `StartsWith` yalnızca EF SQL'e çevrilebilir overload ile kullanılır
  (`StringComparison` overload 500 üretir).
- **WA Beklemede kalır (#3691):** 24s penceresi kapalıyken serbest metin WhatsApp'a gitmez;
  satır `Pending`/`Beklemede` kalır ve API aynı 24s cümlesini döner. Şablon mesajlar gider.
  WhatsApp'ın sonradan `Failed` + re-engagement yazdığı personel serbest metin balonu
  Beklemede sayılmaz. Otomatik durum şablonu Failed olsa da Beklemede + aksiyon butonları
  gösterilir (#3912).
- **WA Yanıt Bekleyen (#3674):** Konuşma listesinde son mesaj yönü `ConversationEntryTimelineTime
  .ResolveSortKey` ile belirlenir; son outbound operatör mesajıysa **Yanıt Bekleyen** olmaz.
- **Görevsiz iptal outbound Onay Bekleyen (#3664 reopen):** pending değerde başlık ve metin
  kırmızı değil — açık mavi `text-sky-500`.
- **Phone terminal outbound önizleme (#3664/#3665):** `citizenOutboundMessage` yalnız
  `CitizenTerminalMessageReleasedAtUtc` sonrası ve `RespondedAtUtc >= ReleasedAt` terminal SMS'te
  dolar; İşleme Alındı/Yapılmakta ara SMS `Saygılarımızla` vb. outbound alanına düşmez.
- **Sms Onayı grid gönderen (#3669):** terminal SMS sonrası `Mesaj Onayı Yapan` = operatör adı
  (`CitizenTerminalSmsSent` audit); iptal taleplerde kırmızı StatusPill + kırmızı tarih.
- **Cep telefonu girişi ilk hane 5 (#3205/#3210/#3211):** Kullanıcılar (yeni kayıt + gridview
  Düzenle), Vatandaş Çağrı Talebi ve talep detay düzenleme alanları `sanitizeMobilePhoneInput(next,
  previous)` kullanır: rakam dışı karakter yazılmaz, ilk hane 5 değilse **tuş vuruşu yazılmaz**
  (önceki değer korunur), alanı tamamen boşaltmaya izin verilir, `0…` / `90…` / `0090…` yapıştırması
  önek atılarak kabul edilir, uzunluk 10. Placeholder her yerde `5XXXXXXXXX`.
  Submit tarafındaki `startsWith('5')` kontrolleri kaldırılmadı (yapıştırma/otofil güvenliği).
  ⚠️ Bu alanlarda **`maxLength` KULLANILMAZ**: tarayıcı yapıştırmayı `onChange`'den önce kırpıyor,
  `0532…` → `0532123456` olup önek temizliği 9 haneli numara üretiyordu (SMS asla gitmez).
  Uzunluk tavanı yalnız `sanitizeMobilePhoneInput` içinde. Kullanıcılar formunda hane sayısı
  doğrulaması yok — 9 hane elle yazılıp kaydedilebilir (bilinen açık).
- **Mobil (≤767px) ölçüler:** grid satırı dikey padding `0.34rem` (#3207), Çıkış butonu `1.95rem`
  (#3135), pie kart başlığı `0.94rem` + lejant `0.72rem` — lejant `max-height` formülü 5 satır
  görünecek şekilde puntoyla birlikte güncellenmeli (#3206).
  Gridview'da Gittiği/Geldiği yer **alt satırı** (`.grid-stack-secondary`) mobil `0.52rem` (#3226/#3241),
  masaüstü `0.74rem` (#3263, Oluşturan). Yeşil birim çerçevesi (`.framed-department-pill`) mobil `0.50rem` —
  ikincil satır değil çerçeve metni küçülür. Renkli arka planlı grid verisi (Durum/Görev Tipi
  `.status-pill` `0.58rem`, birim çerçevesi `0.60rem`, son tarih pill `0.74rem`) mobil büyütülür (#3257);
  mobil başlık (`.cell-title`) `0.70rem` (#3262), numara (`__value`) `0.58rem` (#3252). Vatandaş
  Talepleri + harita Talepleri Listele Talep No `0.52rem`; **Telefon No hücresi**
  (`.citizen-grid-phone-value`) `0.72rem` (#3252); harita liste `text-slate-500 tabular-nums`
  + `formatCitizenPhoneDisplay` `xxx xxx xx xx` (Talepleri Listele ve Harita Konumu Olmayan, #3282).
  Sms Onayı stacked telefondan yalnız numara
  (`.citizen-message-approval-phone-value`) mobil `0.70rem` (#3273), masaüstü `0.72rem` (#3283). `StatusPill`
  kökünde `status-pill` sınıfı olmalı. Durum alt satır `(Geciken)` (`.grid-status-overdue-sub`)
  mobil `0.50rem` (#3226).
  Tarih (`.date-cell`) mobil `0.66rem` (#3227). Mobil Durum hücresinde saat yok
  (`.grid-status-datetime` gizli, #3224); İşlemler butonları biraz küçük (`0.62rem` / `1.5rem`).
  Mobil sayfa + pie popup `thead` `0.68rem`.
  Masaüstü `YENİ` `0.68rem` (≥768px); mobil `YENİ` `0.66rem` ve taşmaz — 0.64rem satırda kayboluyordu (#3251).
- **Anasayfa metrik kutucuğu (#3208/#3216/#3223):** ikon kutusu `size-8`, ikon `size-3.5`, sol padding
  `pl-2.5`, ikon-metin boşluğu `gap-2`. Alt satır `(Birim İçi/Dışı)` — eski `(Birim İçi/Birim Dışı)`
  değil; alt satır punto masaüstü `0.70rem` (başlık `0.72rem`), mobil `0.58rem`
  (`.dashboard-metric-sublabel` — Bekleyen / Onay Bekleyen dahil, #3258).
- **Ayarlar Kaydet butonları metin/görünüm değiştirmez (#3209):** `Vatandaşa Giden Cevaplar` ve
  mesai dışı SMS (yönetici + personel) Kaydet butonları basılınca "Kaydediliyor..." yazmaz,
  `disabled` olmaz. Çift tıklama fonksiyon başındaki `citizenAutoReplySaving` guard ile engellenir.
- **Mobil (≤767px) grid paging barı:** hedef sınıf **`table-pagination-bar`** — DOM'da
  `table-pagination` **yok** (eski küçültme denemesi bu yüzden etkisizdi). Bar `max-height` ile
  sınırlı olduğundan `flex-wrap: wrap` ikinci satırı taşırır → mobilde `flex-wrap: nowrap`,
  `max-height: none`, punto `0.6rem`, buton/sayfa kutuları `1.3rem`, ok ikonları `0.62rem`.
  Toplam/aralık metni kısılabilir, oklar ve sayfa numaraları `flex-shrink: 0` ile ezilmez.
  `!important` zorunlu: Tailwind `utilities` katmanı (`gap-1`, `size-3.5`) `components`'ı ezer.
- **Mobil (≤1023px) İlgili Görev Detayları `Talep Yeri / Oluşturan`:** etiket iki satır
  (`Talep Yeri` üstte, `Oluşturan` altta — slash yok, #2650 kalıbı) ve her değer satırı kendi
  etiketiyle aynı hizada, sağa yaslı. Satır `job-detail-field-row--task-location` ile 2 kolonlu
  ızgaraya alınır; `stacked-field-label` / `stacked-field-value` `display: contents` ile aynı
  ızgaraya açılır (font/renk miras yoluyla korunur). Masaüstünde tek satırlık metin korunur
  (`hidden lg:inline` / `lg:hidden`). Vatandaş talebinde `Talebi Yönlendiren` satırı
  mobilde (`≤1023px`) gizlenir, masaüstünde durur (#3253).
- **Mobil (≤1023px) Adres Bilgileri hizası:** `Mahalle` / `Cadde / Sokak` / `No` / `Adres Tarifi` /
  `Konum Linki` başlıkları **tek sol düşey eksende** alt alta; dolu değer sola yaslı tam genişlik.
  Masaüstü ortalama/`translateX` kuralları `!important` + özgül seçicilerle yazıldığı için mobil
  ezme unlayered + aynı özgüllükte olmalı — `--task` / `--three-cards` / `--attachments-only`
  Cadde/No `translateX` sıfırlanır; 3 kolon `1fr` olur (#3274). `--peek` (Adresi Gör) 2×2
  `Mahalle|Cadde` / `No|Adres Tarifi`; Adres Tarifi `padding-top` yok (No ile aynı hiza, #3299);
  mobil aralık popup’ı kaplar (#3300).
- **Login masaüstü hero alt bar (#3219):** "Yetkili personel hesabınızla devam edin." yeşil panelin
  altında; `lg:pb-8` / `2xl:pb-10` (eski `py-16`/`py-20` alt padding). Mobil form açıklaması
  değişmez.
- **Birime Gelen Adres No (#3217/#3218):** yalnız `my-request-detail-bottom--incoming`.
  #3217 masaüstü boş `-` sola hizası **geri alındı**. Mobilde **3 kutu** düzeninde No
  `padding-inline-start: 1.65rem` + `margin-inline-start: 0.35rem` (#3218). **2 kutu**
  (`--incoming` + `--attachments-only`) mobilde eşit `repeat(3, 1fr)` + simetrik `column-gap`
  — No padding hack yok (#3327 reopen). Taleplerim `--attachments-only` masaüstünde eşit 3 kolon.
- **Yazışmaya Git terminal gizleme (#3236):** talep `Completed` / `Cancelled` ise buton yalnız
  `SystemAdmin`, `Operator`, `Manager` (müdür + Sorumlu) ve `CitizenRequestManager` (ek rol dahil)
  için görünür; `Staff` (Standart) ve diğer roller görmez.
- **Görevi Tamamla / İptal vatandaş uyarısı (#3460/#3468/#3469):** yalnız vatandaş talebi
  görevinde (Görevlerim/Birimdeki Görevler) ve Birime Gelen Talebi İptal Et popup'ında
  Tamamlama Notu / İptal Nedeni etiketinin hemen üstünde yönetici onayı bilgi satırı görünür
  (üst boşluk yok).
- **Birime Gelen iptal → Mesaj Onayı (#3470/#3668):** görev oluşmadan vatandaş talebi `CancelJob`
  ile iptal edilince `CitizenTerminalMessageReleasedAtUtc` sıfırlanır; ardından **WhatsApp** ve
  **görevsiz Çağrı (Phone)** kanalında `ReleaseTerminalMessagesAsync` hemen çağrılır — İptal Edildi
  şablonu + `{İptal Notu}` kuyruğa; `{GönderilenBirim}` iptal eden operatör birimi (`actor.UserId`,
  #3654/#3668). Görevli Phone iptali yalnız Mesaj Onayı `to-send` listesinde kalır.
  **WhatsApp** bağlı VT iptalinde de aynı release yolu (#3652).
  Detay popup `Vatandaşa Giden Mesaj` alanı yine audit release + iletilmiş kanal kaydından dolar (#3504);
  `ReleasedAtUtc` null olsa da gösterim engellenmez.
- **Vatandaş Talepleri iptal (#3646/#3652/#3654):** grid/detay `İptal Et` yalnız `isCitizenProcessingReceivedState`
  (İşleme Alındı); popup İptal Nedeni 400 karakter + mesaj onayı bilgi satırı. WA iptalinde
  `İptal Edildi` şablonu `{İptal Notu}` (`job.CancelReason`) ile beklemede balon oluşur; `{GönderilenBirim}`
  operatör birimi (`ReleaseTerminalMessagesAsync` + `routingDepartmentUserId`). Chip
  `Onaylayan Personel` = `JobCancelled` audit actor. Detayda `Vatandaşa Giden Mesajı Düzenleyen`
  = `ResolveOutboundEditorDisplayNameAsync` (#3655/#3656).
  Tamamlandı/İptal ve mesaj düzenlenmeden iletildiyse aynı satırın yerine `Vatandaşa Giden Mesajı İleten`
  gelir (`CitizenOutboundRelayerDisplayName`: WA `RelayedByDisplayName` veya `CitizenTerminalSmsSent`).
- **Whatsapp Mesaj Logları:** sol menüde İade Edilen Talepler altında. Yanıt Verildi ve
  Mesaj Onayı/Cevabı Verildi tıklanınca audit yazılır. Mesajı İleten, iletilmiş WhatsApp giden kaydının
  `RelayedByDisplayName` değeridir. Sütunlar: Sıra, Vatandaş Adı / Telefon No (başlıkta alt alta),
  Durum, İşlemi Yapan, İşlem Tarihi.   Durum çerçevesi dolu renk, yazı beyaz, çerçeve biraz yüksek (`py-1.5`): Mesajı İleten yeşil,
  Yanıt Verildi mavi, Mesaj Onayı/Cevabı Verildi turuncu (`bg-orange-500`, Yapılmakta Geciken ile aynı).
  Mesajı İleten tıklanınca Yazışmaya Git popup'ı açılır; o giden kayıt «İletilen Mesaj» olarak işaretlenir.
  Mesaj İncelemeye Gönderen seçilince buton kırmızı. Gittiği Yer ve İnceleyen Personel yalnız bu
  filtrede, İşlemi Yapan ardından gelir; diğer filtrelerde bu iki başlık yoktur.
  Talep Oluşturan en sondadır (#4182). Aynı tablo tasarımı; sütunlar Sıra, Vatandaş Talep No,
  Vatandaş Adı / Telefon No, Vatandaş Talep Tarihi, Talebi Oluşturan, İşlemler. İşlemler `Detaylar`
  ile vatandaş talep detayını açar. Tümü listesine karışmaz. VT no biraz büyük (`0.8125rem`) ve
  solunda Vatandaş Talepleri ile aynı kanal ikonu vardır. Talebi Oluşturan diğer log satırlarıyla aynı yazı rengindedir (#4182).
  Talebi Oluşturan ardından Gittiği Yer gelir; veri hedefin birim adıdır (`JobDepartment` Target, #4183).
  İşlem Tarihi takvim ikonlu, saniyesiz; ad, durum ve yapan sütunları biraz dar, tarih sütunu daha geniş
  (masaüstü `table-layout: fixed` + yüzde). ≤1023px'de sabit yüzde yok: sütunlar içeriğe açılır, tablo
  `.table-wrap` içinde yatay kayar — başlıklar üst üste binmez (#6ab94034).
  Seçili filtre bannerın ilk satırında. Başlık diğer gridlerle aynı yeşil. Bannerın sağ altında diğer sayfalardakiyle aynı hizada `Ara...`, `Başlangıç tarihi` ve `Bitiş tarihi` (`ScopeChipDateRange`) bileşenleri bulunur (#4292).
  Filtre butonları bannerın altında. Talep Oluşturan öncesinde `|` ayracı vardır (#4185).
  Telefon no, ad satırından biraz küçüktür (`0.93em`, #4188).
  Seçili buton: Yanıt Verildi Yapan mavi, Mesaj Onayı/Cevabı
  Verildi Yapan turuncu, Mesajı İleten yeşil.
  Sayfa varsayılanı Operatör; Vatandaş lisansı açıkken görünür.
- **Log grid:** Her kapsamın ilk sütunu Sıra. Talep Log sonra Talep No + Başlık; Görev Log Görev No + Başlık.
  Vatandaşa Giden SMS: Sıra, Talep No, Vatandaş Adı (`Job.CitizenName`, personel adı değil).
- **Vatandaş Talepleri mobil (`max-width: 1023px`):** Yönetici Onayı Bekleyen etiketi sola, tam satır.
  Mobil Uygulama çipi üst satırdaki e-Devlet/Çağrı ile aynı boy. Tüm Talep Durumları kendi hücresini doldurur.
  Gecikti mi? ve Yönetici Onayı Bekleyen mi? satırının üstünde biraz boşluk.
- **Liste Gecikti mi? (#3908):** Birime Gelen / Görevlerim / Birimdeki / Personelimin chip satırında
  son durum chip'inden sonra `Gecikti mi?` checkbox; açık ve gecikmiş satırları mevcut görünüme süzer.
- **Dashboard Gecikti mi? (#3467/#3465/#3866):** Vatandaş Paneli, Anasayfa-Birimler ve müdür/sorumlu
  tam Anasayfa (`full`) dönem satırında Tüm Talepler yanında checkbox. Telefonda (`max-width: 767px`)
  checkbox Tüm Talepler ile aynı satırda, hemen sağında (#6ad5ea97). Durum pie'larında dilim
  yalnız `dashboard.chart.overdue`. Mahalle, birim, etiket ve kanal pie'ları aynı Geciken kümesinden
  (`ClassifyCitizenRequestsPie`) sayılır; açık geciken talep Tamamlanan pie'da durmaz. Tıklanınca
  açılan liste ve Tüm Talepler popup'ları aynı filtreyi uygular.
- **Anasayfa kutu kartları mobil (#6ad5ef10):** `max-width: 767px` arama altındaki metrik kutuları
  satırda 2. Pasta grafikler tek sütun kalır. Standart ve vatandaş yöneticisinde Özel, Yıllık'ın
  hemen sağında ve dönem satırı tek satırdır (#6ad60187). Büyütme isteği geri alındı.
- **İş akışı not limiti (#3466/#3516):** tamamlama/iptal/durum değişikliği notu, talep yönlendirme notu,
  vatandaş mesaj onay notu ve **Talebi İptal Et** (`CancelJob`) nedeni FE+BE **400 karakter**.
- **GetJobById outbound (#3513/#3515/#3512/#3518/#3521/#3527):** WA/Çağrı VT bağlantısında `citizenOutboundMessage`
  terminal job statüsü olmadan çözülür (Active + tamamlanmış görev detay popup). VT mesajı `JobId` veya
  `SourceRefId` ile bulunur; `citizenRequest` null olsa bile `SourceRefId` WA/Phone mesajında outbound aranır (#3527).
  Aynı VT numarasındaki tüm WA/Phone konuşmalarında outbound aranır (#3521).
  WA gövdesinde tek `\n` ayracı ve `DeliveryStatusUpdatedAtUtc` null iken `SentAt` yedeği desteklenir.
  Bekleyen giden mesaj operatör gönderiminde başarılı iletimde `SentAt` gerçek gönderim zamanına
  güncellenir; baloncuk saati bu değeri gösterir (#3627). Konuşma sıralaması ve balon saati
  iletilmiş giden mesajlarda `SentAt` (yeni kayıtlar) veya eski kayıtlarda `DeliveryStatusUpdatedAtUtc`
  ile hizalanır; kuyruk anı ile gönderim saati farklıysa balon üzerinde hover ile
  «Oluşturulma: HH:mm» gösterilir.
- **Vatandaşa Giden Mesaj görünürlük (#3520/#3536/#3562/#3565/#3650):** Sıradan Detaylar (Birime Gelen /
  Taleplerim / Görevlerim) **Talep Bilgileri**'nde Tamamlama/İptal Notu Onaylayan ve
  Vatandaşa Giden Mesaj yoktur; İptal Notu durur (#3562). Outbound yalnız Mesaj Onayı
  detayında `showRequestInfoCitizenOutbound` ile Talep Bilgileri'ne (görevsiz iptalde İptal
  Notu altına) eklenir (#3565). **Vatandaş Talepleri** grid detayında iptal sonrası Talep
  Bilgileri'nde outbound da gösterilir (`detailContextOverride=social`, kırmızı başlık +
  sağa yaslı değer, #3650). Görev Bilgileri'nde terminal görevde outbound Bekleyen dahil
  durur (#3563); iptal görevde outbound etiketi yeşil değil kırmızıdır (#3650). `to-send` yalnız onaylayan satırlarını gizler (#3519). İletilmiş terminal WA:
  `SentAt` release öncesi olsa bile `DeliveryStatusUpdatedAtUtc` (veya `SentAt` yedeği) release
  sonrasıysa outbound çözülür (#3520/VT-2026-42). `GetJobById`/`GetTaskById` `JobCitizenRequestHelper`
  ile ExternalUnit kaynaklı VT'yi de çözer.
- **Birime Gelen İptal popup (#3516):** İptal nedeni textbox `maxLength=400` (BE `CancelJob` ile uyumlu).
- **Görev Süreç Gecikti mi (#3522):** Birime Gelen detay → İlgili Görev Detayları Süreç başlığında Evet/Hayır.
- **Outbound yeşil (#3523/#3556):** Vatandaşa Giden Mesaj iletilmiş ve Tamamlama Notu ile aynıysa
  etiket+değer yeşil. İletim yoksa etiket yeşil değil; değer açık mavi `Onay Bekleyen` (`—` değil).
  Outbound `Onay Bekleyen` iken **Vatandaşa Giden Mesajı Düzenleyen** satırı gösterilmez (#3667).
- **Onaylayan yedeği (#3515/#3491):** `CitizenTerminalMessageReleasedAtUtc` dolu, döngü audit yoksa son release actor.
  `GetJobById` onaylayan + released not VT bağlantısı/WA-Phone/ReleasedAtUtc şartına bağlı değil; outbound terminal görev/job veya kanal bağlantısında çözülür (#3491/#3527).
- **Personelimin Görevleri onaylayan (#3515 reopen):** `TasksPage` Görev Bilgileri terminal satırları
  `MyRequestTaskDetailsSection` ile aynı (`releasedNote`, outbound strip, Görevi Yapan sonrası sıra).
  `GetTaskById` VT onaylayan + released notu taşır; parent job yüklenmese de gösterilir.
  `GetJobById` onaylayan/outbound `CitizenTerminalMessageReleasedAtUtc` varken WA/Phone dışı VT'de de çözülür.
- **İptal outbound operatör düzenleme (#3524):** operatör `Not:` / `İptal Notu:` sonrası metni değiştirdiyse
  yalnız o parça (ör. `Not:eskiiii` → `eskiiii`). `Not:` tamamen silindiyse iletilen gövdenin **tamamı**
  (son `\n\n` kuyruğu veya İptal Notu yedeği değil). İşleme Alındı otomatik yanıtı bu alana düşmez.
- **Mesajı Onayla confirm (#3525):** onay metni `text-justify` (iki yana yaslı).
- **Vatandaş cevap şablonu taslak (#3221/#3220/#3222):** Kaydetmeden sekme/sayfa değişince
  `citizenAutoReplyTemplates` son kaydedilene döner. `{GönderilenBirim}` ek textarea Enter ile
  satır sonu alır (`extract` trailing `\\n` yutmaz; not token öncesi `\\n\\n` veya tek boşluk ayrılır, #3250).
  `{Tamamlama Notu}` / `{İptal Notu}` chip kalır, not-sonrası textarea yoktur.
- **WA zaman ayarlı şablon tekrar (#3500):** `TimedReplyEnabled` şablonlarda otomatik cevap
  yinelenme kontrolü takvim günü değil aktif başlama–bitiş **periyodu** ile yapılır
  (`WhatsAppAutoReplyDuplicateGuard.GetDuplicateCheckWindow`); gece yarısını aşan aralıklar
  desteklenir, bir sonraki periyotta yeniden bir kez gönderilebilir.
- **Talep Bilgileri mesaj onaylayan (#3511 / #3562):** sıradan Detaylar Talep Bilgileri'nde
  `Tamamlama/İptal Notu Onaylayan` yoktur. Onaylayan Görev Bilgileri'nde kalır (to-send hariç, #3519).
- **Birime Gelen Talep Bilgileri onaylayan (#3515/#3539/#3492/#3562):** sıradan Detaylar
  Talep Bilgileri'nde `Tamamlama/İptal Notu Onaylayan` ve Vatandaşa Giden Mesaj yok;
  `Talebi İptal Eden` / `Talebi Onaylayan` da yok. Tamamlama/İptal Notu değeri satır kayınca
  `text-align: justify` (#3475).
- **Görev popup Gecikti mi? (#3509 reopen):** `TasksPage` görev detay Süreç başlığında
  `Gecikti mi?` sağa hizalı; İlgili Talep Detayları `MyRequestDetailMainCard` ile aynı.
- **Birime Gelen inline detay (#3506/#3509/#3510/#3562):** `JobsPage` request-details popup'ı
  `MyRequestDetailMainCard` ile aynı Talep Bilgileri kurallarını kullanır (onaylayan/outbound yok);
  `Gecikti mi?` Süreç başlığında; görev bölümüne `citizenMessageApproverDisplayName` geçirilir.
- **Görev İptal Notu Onaylayan (#3488/#3506/#3508):** detay popup Görev Bilgileri'nde iptal/tamamlama
  görevlerde `İptal/Tamamlama Notu` üstünde onaylayan satırı (`citizenMessageApproverDisplayName`,
  Mesaj Onayı release audit actor; `ActorDisplayName` boşsa `ActorUserId` → kullanıcı adı).
  `GetJobById` onaylayan/release notunu WA/Çağrı VT bağlantısı varken terminal job şartı olmadan
  çözer (Mesaj Onayı reopen → Active).   Müdür/sorumlu + VT yöneticisi + **Operator** satırı veri yokken de görür (`—`);
  diğer roller yalnız veri varsa görür.
- **Görev detay outbound (#3512):** Birime Gelen / paylaşılan görev bölümünde müdür/sorumlu + VT
  yöneticisi terminal görevde `İptal/Tamamlama Notu` altında `Vatandaşa Giden Mesaj` satırını görür
  (`outboundPlain` yokken açık mavi `Onay Bekleyen` — #3556; iletim öncesi fallback not yok — #3356/#3552).
- **Birimdeki Görevler detay (#3513):** `TasksPage` görev popup Görev Bilgileri'nde vatandaş talebinde
  terminal görevde onaylayan + outbound satırları `MyRequestTaskDetailsSection` ile aynı kurallar.
- **Görev popup Talep Bilgileri (#3529 geri alındı):** İlgili Talep Detayları → Talep Bilgileri'nde
  `Talebi Onaylayan` yok (Görevlerim/Birimdeki/Personelimin). `#3528 reopen:` Talep
  Bilgileri'nde `Talebi İptal Eden` satırı yok (iptal eden Süreç başlığında kalır).
- **Mesaj Onayı Giden/Tümü grid (#3530):** `sent`/`all` scope'ta `Durum` yerine `Mesaj Onayı Yapan`
  + alt başlık `Onay Tarihi`; hücrede isim üstte (`0.8rem`), tarih altta yeşil StatusPill
  (`0.68rem`, punto değişmez). Ayrı `Mesaj Onay Tarihi` sütunu yok; onay yoksa açık mavi
  `Onay Bekleyen` (`text-sky-500 text-[0.875rem]`, #3564).
- **Operatör sekme rozeti (#3531):** Vatandaş Talep Operatörü sekme başlığı ve faviconu, sol menüdeki
  WhatsApp yanıt rozetiyle aynı sayıyı gösterir. O rozet yoksa başlıkta `(N)` yoktur. Konuşma yanıt
  beklemez olunca her ikisi de silinir.
- **SMS Onayı Giden/Tümü sıralama (#3535):** varsayılan `MessageApprovedAtUtc` / SMS Onay Tarihi
  en yeni üstte; onaysız satırlar altta.
- **Görevsiz iptal VT onaylayan (#3505/#3562):** sıradan Talep Bilgileri'nde onaylayan yok;
  yalnız `İptal Notu`. Mesaj Onayı detayında outbound İptal Notu altında (#3565).
- **İptal görevsiz talep not renkleri (#3490):** görev oluşmamış iptal talebinde `İptal Notu`
  siyah; `Vatandaşa Giden Mesaj` yalnız iptal notundan farklıysa kırmızı, aynıysa siyah.
- **İptal görevsiz iptal eden (#3496):** Süreç `İptal Tarihi` başlığının sağında parantez içinde
  iptal eden (`statusActorDisplayName`) kırmızı (`displayMetaOnLabel`).
- **Süreç tamamlanma/iptal tarihi görevi yapan (#3499):** görev varken `Tamamlanma Tarihi` /
  `İptal Tarihi` değerinin yanında parantez içinde görev atanan(lar) — tamamlanma yeşil,
  iptal kırmızı (`displayMeta` + `displayMetaTone`). Görevsiz iptal VT'de iptal eden adı
  başlık satırında kalır (#3496, `displayMetaOnLabel`).
- **Mobil detay popup (#3230/#3228/#3229/#3231/#3242):** Talep/Görev Bilgileri etiket+değer aynı satır
  (değer sağa, punto `0.78rem`). Vatandaş Adı / Telefon No slash'ı mobilde yok, etiketler alt alta.
  Banner 1. satır (`.page-kicker`) `0.65rem`, 2. satır (`.page-title`) `0.82rem` — kicker title'dan
  büyük olmaz (#3231). `Talebi Yönlendiren` oluşturan satırı (`.stacked-field-value__secondary`)
  mobil `0.66rem` (#3242). Mobil Telefon No değeri: satır `job-detail-field-row--citizen-contact`
  + değer span `citizen-contact-phone-value` (task-location grid + `display: contents`), yalnız
  telefon `0.75rem`; etiketler durur (#3327 retry).
- **Harita cluster (#3235):** SuperCluster `maxZoom` / ilk tıklama tavanı `14`; 2. tıklama zoom `17`.
- **Boş adres `-` her görünümde başlığın SOL kenarında (#3143):** `-` ortalanmaz (önceki tur
  ortalamıştı). Kural `:has(.address-empty-dash)` ile mobil + masaüstünde birlikte uygulanır.
  Ortalı kolonlarda (`--coordinates` genel) `-`'nin başlığın
  soluna yaslanabilmesi için kutu `width: fit-content` + `justify-self: center` yapılır: grup kolon
  içinde ortalı kalır, değer başlık genişliği içinde sola yaslanır. Zaten sola yaslı kutular
  (`--task` #3327, `--empty` üç kolon #6a6dab1b, `--attachments-only` #3327) ile
  `--peek` (#2755) ve `--three-cards` `No` (#2759 sağa yaslı) **daraltılmaz** — konumları kayardı.
- **Boş Adres Bilgileri tire (#r547/#6a6ba6ad):** `-` değeri üst etiketin genişliğinde ortalanır;
  üç boş kolon da Adres Bilgileri alt çizgisi altında ortalı
  (`width: fit-content` item + `text-align: center` value).
- **Dashboard scroll (#r545):** pie/kart öncesi `main#main-content` (desktop; shell
  `md:overflow-visible`) scrollTop sessionStorage; dönüşte içerik oturana kadar tekrarlı restore.
- **Birime Gelen kanal (#r545):** VT satırında sosyal kanal yoksa unlinked `SocialMessage` → `Phone`
  (chart ile aynı); `?? WhatsApp` varsayımı yok. `citizen=1` tüm VT; `channel=` alias eşleşmeli.
- **Operator Taleplerim dilimi (#r545):** Staff gibi `Onaylanmış/Yapılmakta`.
- **Wallboard oturum (#4194):** `/display` her yenilemede cookie oturumunu kaydırır
  (`restoreSessionFromCookie`) ve `touchSessionActivity` ile diğer sekmedeki 9 saat
  hareketsizlik sayacını sıfırlar; otomatik yenileme oturumu düşürmez.
- **Wallboard görev kaynağı:** "Ekrana Yansıt" listesinde rutin görevler gösterilmez; yalnız
  açık durumdaki numaralı rutin olmayan görevler listelenir. Vatandaş kanal ikonu Talep No'nun
  solundadır; Oluşturan satırında ikon yoktur (#4184). Vatandaş satırı için özel renk veya sıra numarası şeridi kullanılmaz.
- **Wallboard Talep No (#3984):** `Sıra` sağında, `Görev No` solunda; VT/T formatı job numarasıdır.
- **Wallboard Görev No alt öncelik (#2122):** Normal öncelik gösterilmez; yalnız Yüksek / Çok Yüksek /
  Kritik (`shouldShowGridPrioritySubline` ile grid ile aynı kural).
- **Wallboard Reporter vurgusu:** Üst Düzey Yönetici talebi satırında talep yeri altında oluşturan adı
  ayrı satırda kalır; "Üst Düzey Yönetici" oluşturan metni ve Görev Sahibi metni turuncu kalır.
  Başlık fontu normal ağırlıkta kalır, Görev Sahibi normal satırda Görevin Talep Yeri verisiyle aynı
  tondadır; reporter turuncusu `wallboard-task-owner` genel rengini ezmelidir. Başlık font size'ı
  tablo yoğunluğuna göre düşük kalır.
- **Wallboard Geciken stat accent'i:** Yalnız `Geciken` kutusunun alt border/accent
  çizgisi `Kapat` butonunun `var(--color-destructive)` kırmızısıyla aynı kalır.
- **Wallboard Birim Dışı stat accent'i:** `Birim Dışı` kutusunun alt border/accent çizgisi turuncu
  kalır ama çok koyu kahverengiye dönmez; `Geciken` kırmızı kuralından bağımsızdır.
- **Grid durum/son tarih uyarı renkleri (cards #1387/#1649/#1650):** `Yapılmakta` status chip'i
  mavi (`bg-sky-100 text-sky-700`); `Yapılmakta (Geciken)` iki satır (alt satır
  ortalı `(Geciken)`) ve **solid** turuncu chip (`bg-orange-500 text-white`, açık
  `orange-100` değil — card #1649 reopen); `İşleme Alındı` koyu turkuaz + beyaz yazı
  (`bg-teal-600 text-white`, card #1650) + vatandaş kanal ikonu (VT no ile aynı
  `ChannelIcon`). Bugün dolan `Son Tarih` pill'i sarı arka plan, sarı takvim ikonu ve sarı
  çerçeve/yazı dilinde kalır.
- **Banner arama input ağırlığı:** Banner/search input metni kompakt alanda iri okunur ama 700-bold
  görünmez; `scope-chip-search-input` yazı ağırlığı yarı-kalın seviyede kalır.
- **"Ekrana Yansıt" görseli = `/header-ataturk.png`** (kurum arması/cresti değil).
  Mobil sol menüde Ekrana Yansıt satırı ve ona ait ayırıcı çizgiler gizlenir (`max-lg` + `a[href="/display"]`, #6a920522/#4207).
  Müdür menüsünde `Personelimin Görevleri` altında önce ince, sonra kalın bir ayırıcı durur. Satırlar arasındaki ince çizgiler durur.

## 5b. Bildirimler (Notifications)

- **Bildirim feed'i `GetNotificationsQuery`'de AuditLog'lardan TÜRETİLİR** (workflow olayları
  için kalıcı `Notification` satırı yok; gerçek push bildirimleri ayrı). Yeni bildirim
  davranışı eklemek = audit→`NotificationResponse` projeksiyonunu değiştirmek. Başlık
  `ActionTitle(audit.Action)`'tan; mesaj `messageParts`'tan gelir.
- **`RoutineTaskCreated` bildirimde yok (#6a6bba0d):** feed ve okunmamış sayaç
  `Action != RoutineTaskCreated` ile elenir.
- **`Bildirim güncellendi` feed'de yok (#6a6bbc18):** `CitizenMessage*` audit aksiyonları ve
  `ActionTitle` fallback başlığı (`Bildirim güncellendi`) feed + okunmamış sayıdan çıkarılır.
  Okunmamış rozet `NotificationAuditRules.ShouldCountAuditAsUnread` ile feed ile aynı kuralları
  kullanır; görev yan etkisi job audit'leri sayılmaz (#2564).
- **Çok birimli müdür bildirim kapsamı (#6a6bafb7):** `NotificationAudience` yönetici birim
  genişlemesi `X-Active-Department-Id` ile daralır; feed + okunmamış rozet yalnız seçili
  birimin talep/görevlerine aittir. Kişisel atama/oluşturma bildirimleri birimden bağımsız kalır.
  FE birim değişince `notifications` query invalidate.
- **Dış birim hedef müdür — sahip onayı öncesi bildirim yok (#6a6c67cb):** hedef/koordinasyon
  birimi `PendingOwnerApproval` taleplerini feed'e almaz; sahip onayından sonra görünür
  (Birime Gelen `isIncomingExternalForActiveDept` ile aynı kural).
- **Dış birim sahip onayı bildirimi (#6a6c73f2 / #6a6c80bf):** `JobOwnerApproved` + `ExternalUnit`
  başlık müdürde `Birim Dışı Gelen Talep`, diğer rollerde `Birim Dışı Oluşturulan Talep Onaylandı` (#4009); açıklamada sahip birim adı.
- **Tek aktif oturum (#6a6c805e):** yeni login hemen yeni `ccc_sid` yazar ve önceki
  oturumu düşürür. Uyarı popup'ı (otomatik kapanmaz, X/Tamam) yeni giriş yapanada değil,
  eski oturumdaki kullanıcıya. Cookie düşse bile ekran açık kalır; paralel 401'ler
  `session-expired` ile login'e atmaz (`sessionSupersededPending`). X/Tamam → login.
- **Login CAPTCHA (#2272):** Google reCAPTCHA v2 (checkbox); yalnız `Recaptcha:SiteKey` +
  `Recaptcha:SecretKey` yapılandırıldığında ve istemci IP'si tenant `trustedNetworkCidrs`
  dışında kaldığında login formunda gösterilir + `/connect/token`, `session/login`,
  `interactive/start` (kimlik bilgisi gönderildiğinde) sunucuda `siteverify` ile doğrulanır.
  Trusted ağ / exchange ticket (`auth-ticket:`) isteklerinde CAPTCHA zorunlu değildir.
- **Tarayıcı sekmesi ikonu:** Prod (`*.tire.bel.tr`, `testtim` hariç) Tire `favicon.png`; demo/Lumespec
  host (`*.lumespec.com`, `testtim.tire.bel.tr`) `lumespec-icon.png` (logo metni olmadan yalnız katman
  ikonu). İsteğe bağlı build override: `VITE_FAVICON_URL`.
- **Birim içi JobCreated bildirim başlığı (#6a6ca1d4):** InternalUnit →
  `Birim İçi Talep oluşturuldu`; ExternalUnit → `Birim Dışı Talep oluşturuldu` (#4006).
  Bildirim listesi başlıklarının sonunda nokta vardır (#4007).
- **Bildirim modal tarih = Ara (#6a6c6a6d / #6a75d499 / #6a75d499 reopen):** başlangıç/bitiş = Ara
  genişlik (`8.5rem`); tarih metin/ikon küçültülür (`~0.7rem` / `0.65rem`); Ara placeholder
  `0.72rem`. Seçili tarih truncate olursa DateTimePicker `title` ile tam değer gösterilir.
- **Gelen Talep Yeri çerçevesi (#6a6c72f4):** kolon genişliği artırılmaz; birim yeşil çerçevesi
  (`FramedDepartmentStack` max-width) biraz genişler.
- **Ek süre/revizyon onaycısı bildirim kapsamı:** `TaskRevision` approval onaycısı, görevin atanmış/owner
  kullanıcısı olmasa bile audit-feed ve okunmamış rozet kapsamına dahildir; kalıcı `Notification` yazılmaz.
- **Ek süre talebi bildirim Detay popup'ı (card #1394):** yöneticiye giden `TaskExtraTimeRequested`
  (başlık `Ek süre talebi`) Detay ile **Birimdeki Görevler** popup'ını açar (`/department-tasks?taskId=…`,
  `TasksPage mode=departmentTasks`). Audit-feed actionUrl da `/my-tasks` değil `/department-tasks`
  üretir; FE başlık eşleşmesi eski yanlış URL'leri de department scope'a zorlar. Görevlerim popup'ı
  kullanılmaz — onay/red "Ek süre talebini gör" bu yüzeyde görünür.
- **Bildirim zili okunmamış rozeti (#2793):** `notification-bell-badge` köşede
  (`right/top: -0.35rem / -0.45rem`), `z-index: 30`, kırmızı halka (`border` beyaz değil —
  `scope-chip-overdue-badge` ile aynı); header ve zil butonu `overflow-visible` (üst kapsayıcı
  `overflow-x-hidden` rozeti kesmemeli). Rozet sayısı `unread-count` API + liste okunmamışların
  üst sınırı; query key aktif birimle hizalı.
- **Bildirim dropdown okundu aksiyonu:** "Tümünü Okundu yap" butonu küçük bildirim dropdown'unda
  kapatma X'inin solundadır, yeşil metinlidir, çerçeveli buton gibi görünür.
  Dropdown’da `Tümünü sil` yoktur (#3114). Modal toolbar’da `Tümünü sil` solda,
  `Tümünü okundu yap` sağda (`h-7 text-[0.65rem] font-medium`, #3109). Silme onayı başlığı
  `Bildirimleri Sil` `titleCompact` (`text-base`) + ayırıcı çizgi, Evet yeşil (`variant: success`); metin
  `Tüm bildirimleri silmek istediğinize emin misiniz?` Evet/Hayır. Onay sonrası
  `NotificationReadCursor.DismissedThroughUtc` ilerletir; sonraki
  olaylar feed’de kalır. Audit log silinmez.
- **Bildirim başlığı vurguları:** okunmamış satırda `güncellendi`, `oluşturuldu`, `atandı`,
  `yönlendirildi`, `Yönetici notu atandı`, `Ek süre talebi` ve onay/red/tamamlandı/iptal
  kelimeleri `font-medium` (+ renk); okununca `font-normal` (#6a6ca25f / #3113). Detay butonu
  `font-semibold` (bold değil).
- **Bildirim alt mesaj metni:** başlığın altındaki mesaj alanında onay/red/tamamlandı kelimeleri
  kırmızı/yeşil renge boyanmaz ve bold yapılmaz; normal ağırlıkta nötr slate metin olarak kalır.
- **Bildirim detay popup ek süre marker'ı:** bildirimden açılan görev/talep detay popup'ı, grid detaylarıyla
  aynı ek süre marker'ını gösterir; görev detayı `TaskDetailResponse` ek süre alanlarını taşır, talep detayı
  içindeki görevlerden marker türetir.
- **Detay Son Tarih ek süre marker'ı:** yönetici/görev/talep detaylarında görev `Son Tarih` değeri,
  bekleyen/onaylanan/reddedilen ek süre marker'ını tarihin yanında aynı ortak bileşenle gösterir.
- **Aktörün kendi olayları feed'den çıkarılır** (`a.ActorUserId == userId` → skip, card #1063);
  görev-durum değişikliğinin talebe yansıyan yan-etki audit'i de gizlenir
  (`IsJobStatusSideEffectOfTaskChange`, #1068). Yeni audit eklerken bu filtreleri kır(ma).
- **`titleTag`** (NotificationResponse): job bildiriminde veya görev-durumu bildiriminde bağlı
  talebi Reporter oluşturmuşsa başlık yanında turuncu birim adı; Operator vatandaş talebiyse
  birim adı yerine statik turuncu `Vatandaş Talebi` yazılır ve mesajda operatör adı + VT no +
  talep başlığı kullanılır. Lookup GUID üzerinden yapılır, `Guid.ToString()` DB filtresine dayanmaz
  (cards #1072/#1078/#1087).
- **`titleTagChannel`** (NotificationResponse, card #1846): `titleTag` = `Vatandaş Talebi` olan
  bildirimlerde bağlı `SocialMessage.Channel` de döner; `NotificationBell.tsx` bunu `titleTag`'in
  hemen önünde `ChannelIcon` olarak basar. Birim adı gösteren (Reporter) `titleTag` satırlarında
  `titleTagChannel` `null` kalır — kanal ikonu yalnız Vatandaş Talebi etiketiyle birlikte görünür.

- **Yeni Kullanıcı / Yeni Birim oluşturunca form kapanmaz (card #2258):** `UsersPage.handleCreateUser`
  ve `DepartmentsPage.handleCreate` başarı sonrası artık `closeCreateForm()`/`setShowForm(false)`
  ÇAĞIRMIYOR — yalnız `resetForm()`/`resetCreateForm()` (alanları temizler, `create=1` URL param'ı
  kalır, form açık kalır). Yeni bir "oluştur" akışı eklersen aynı deseni izle.
- **Sistem Yönetimi (`DepartmentType: "Administration"`) hiçbir birim listesinde görünmez (card
  #2256):** filtre `GetDepartmentsQuery`'de (`WHERE DepartmentType != "Administration"`) — frontend'in
  TÜM birim dropdown'ları/listeleri `api.getDepartments()` üzerinden bu query'ye çıkıyor, tek
  noktadan gizleniyor. `GetMyDepartments` (department-switcher, kullanıcının kendi bağlamı) bu
  filtreye dahil DEĞİL — kasıtlı, farklı semantik. Yeni bir tenant kurulumunda (`ApplyInstallSeedData`
  + `BootstrapTenantCommand`) da sadece admin + Sistem Yönetimi oluşur; origin/Tire'de bu artık
  demo reposuyla aynı desen (bkz. `RemoveSampleSeedData` migration'ı — **yalnız yeni/boş DB'lerde
  güvenli, yenitim gibi gerçek veri içeren bir DB'ye deploy etmeden önce o departman/kullanıcı
  ID'lerinin hâlâ gerçek veriye bağlı olup olmadığını kontrol et**, aksi halde testtim'de yaşanan FK
  çakışmasının çok daha yıkıcı bir versiyonu prod'da tetiklenebilir).
- **Kullanıcı rozetindeki birim adı ARTIK kısaltılmıyor (card #2260 → #2264 reopen):** #2260'da
  eklenen `truncateDepartmentBadgeLabel` ("Müd..." kısaltması) #2264'te kaldırıldı — kullanıcı
  kısaltma yerine alanın genişletilmesini istedi. `AppShell.tsx`'teki rozet butonu artık
  `max-w-[26rem]` + `whitespace-nowrap` (CSS `truncate` yok) ile tam birim adını gösterir. Yeniden
  bir kısaltma ihtiyacı çıkarsa önce genişlik artırımını dene, "Müd..." desenine dönme.
- **Anasayfa metrik kartlarında başlık/alt-başlık ayrımı `sublabel` alanıyla yapılır** (card #2259):
  `MetricCard.sublabel` alt satırda `normal-case tracking-normal` ile basılır — yeni bir metrik
  kartı eklerken uzun bileşik ifadeleri (`"X Y Z"`) `label`+`sublabel` olarak böl, tek satıra sıkıştırma.
  `sublabel`sız kartlarda da label bloğu `min-h-[2.75rem]` ile sublabel'lı komşularla aynı
  yükseklikte kalır; değer ikinci grid satırında, ikon `row-span-2 self-center` ile ortalanır.
- **Ayarlar > Görünüm "Varsayılana Dön" artık gerçekten fabrika ayarına döner ve anında kaydeder**
  (card #2261, eskiden "Yüklü Değerlere Dön" = son kaydedilen değerlere dönerdi): `SettingsPage`
  `resetAppearanceToDefault()` — `DEFAULT_TENANT_APPEARANCE` değerlerini (logo dahil) backend'e kaydeder,
  `setAppearance(refreshed)` ile sidebar/giriş ekranı da anında güncellenir (aynı desen #2251).
  Varsayılan logo `frontend/public/default-institution-logo.png` (Lumespec wordmark) — hem FE
  `DEFAULT_TENANT_APPEARANCE.logoUrl` hem BE `TenantAppearanceService.DefaultAppearance` aynı yolu
  kullanır; ikisi birlikte değişmeli. **Var olan/özelleştirilmiş tenant'ları etkilemez** —
  `resolveTenantAppearance`'da `...appearance` spread'i `logoUrl: null` bile olsa default'u ezer,
  bu default yalnız (a) hiç `TenantSetting` satırı olmayan yepyeni tenant'larda ve (b) "Varsayılana
  Dön"e elle basılınca devreye girer.
- **Görünüm Önizleme logosu (#2276/#2328):** Yalnız Ayarlar > Görünüm önizlemesinde logo çerçeveli
  `MunicipalitySeal` ile gösterilir (`h-20 w-36` çerçeve; logo görseli `imageClassName` ~80%);
  sidebar/login ölçüleri etkilenmez.
- **Vatandaş Çağrı Talebi vatandaş adı (#2331):** `CreateRequestPage` vatandaş adı alanı blur/submit'te
  `normalizeTitleCaseField` (kelime başı büyük harf, TR locale); başlık/açıklama ilk-harf kuralı ayrı kalır.
  WA **Vatandaş Talebi Oluştur** popup vatandaş adı alanı da aynı blur/submit title case kuralını kullanır (#3392).
- **Vatandaş Bilgi Listesi detay popup VT/Öncelik (#2287):** talep no biraz küçük, öncelik biraz büyük
  (`citizen-directory-tickets-table` scoped CSS). Talep Kanalı değer + ikon `0.76rem` / `0.80rem`,
  metin `font-weight: 500` — kural **unlayered**. Talep Tarihi `0.76rem` (#3328).
  Harita pin popup (`--map-pin`) İşleme Alındı/Yapılmakta `0.74rem`;
  `(Geciken)` durur; dizin Detaylar Durum unlayered `0.70rem !important` (#3291/#3608).
  Dizin Detaylar + harita Talepleri Listele / pin popup scroll pie gibi tablo `hscroll` içinde;
  popup kenar scrollbar yok (`--tickets-grid`, #3297).
- **Vatandaş Bilgi Listesi Talep Kanalı (#2285):** `Talep Kanalı` sütunu `FilterableTh` ile
  filtrelenebilir ve sıralanabilir; etiket `sourceChannelLabel` üzerinden Türkçe kanal adıyla eşleşir.
- **Birimler liste araması (#2283):** Birim ara kutusu yalnız birim adı, müdür ve sorumlu
  adlarında arar; gridde görünmeyen `departmentType` (`Müdürlük` vb.) haystack'e dahil edilmez.
- **Yeni Kullanıcı/Yeni Birim formunda Oluşturma Modu üstü LDAP ipucu** (card #2263):
  `!ldapEnabled` iken açıklama paragrafının altına ek bir `helper-copy` satırı
  (`departments.ldapNotConfiguredHint` / `users.ldapNotConfiguredHint`) eklenir; LDAP
  ayarlandığında kaybolur — statik `newFormDescription` metnine ASLA gömme, koşullu kalsın.
- **Log UserCreated detayı (#2290/#2301):** `ApplicationUser` oluşturma logları Detay'da `Kullanıcı:` +
  `Rol:` etiketli satırlar gösterir; ham `role=Manager` İngilizce metni kullanıcıya basılmaz.
- **Log UserDeleted detayı (#2302):** silinen kullanıcı artık DB'de olmadığından audit `Details`
  alanında `username`/`role` saklanır; `GetAuditLogsQuery` geçmiş kayıtları parse ederek Detay'da gösterir.
- **Kullanıcılar/Birimler grid dropdown (#2296 / #3332):** satır içi düzenleme dropdown'ları
  body portal; grid scroll üstteyse aşağı, altta yukarı (`shouldOpenDropdownUp`). `forceDown` yok.
- **Birim düzenle müdür dropdown (#3334):** seçili kullanıcıya tekrar tıklanınca seçim kalkar
  (`deselectOnReselect`).
- **Yerel kullanıcı oluştur toast (#3339):** başarıda `emitPageToast` (sağ alt yeşil).
- **LDAP birim adı tekil (#3333):** `CreateUser` / `CreateDepartment` Türkçe `EqualsIgnoreCase`;
  aynı addan ikinci birim oluşmaz. Kullanıcı birim dropdown'u `uniqueDepartmentsByName`.
- **Başkanlık gizli Administration (#3335):** `GetDepartments` hâlâ Administration gizler.
  Görünür kopya yoksa Create/LDAP gizli eşleşmeyi (`Sistem Yönetimi` hariç) yükseltir.
- **Kurum İçi Mesajlar FAB lisansı (#3342):** yalnız `isModuleUsable('internal')` iken render.
  Vatandaş lisansı yetmez; WhatsApp FAB hâlâ Operator.
- **Kurum içi yazıyor göstergesi (#2307 / #2353 / Round 717):** aktif sohbette karşı taraf yazarken SignalR
  `ReceiveInternalMessageTyping` ile header'da birim satırının altında `Yazıyor` + animasyonlu
  üç nokta gösterilir; `POST /internal-messages/typing` yalnız alıcıya iletilir. Gönderen yazmaya
  devam ederken ~1.8 sn heartbeat ile yenilenir; alıcı/gönderen idle TTL ~3 sn (#2500 reopen),
  gösterge biraz küçük (#2512); dalga dikey hareketi orijinal `-0.22rem` yerine
  `-0.055rem` (container `0.5rem`, `align-items: center` — #2512 reopen).
  `activeChatRef` + unmount'ta
  `isTyping:false`; yazma durduğunda (draft dolu olsa bile) ~2 sn sonra heartbeat durur ve
  `isTyping:false` gönderilir (#2500). `POST` SignalR bağlantısına bekletilmez (`ensureSignalRConnected` paralel).
  Cookie-only SPA oturumunda hub JWT
  `POST /auth/session/signalr-access-token` ile üretilir; hub grupları `user-{guid}` küçük harf
  normalize (`SignalRGroupNames`); bağlantı sonrası `RegisterPresence`. SignalR kaçarsa açık
  sohbette `GET /internal-messages/typing/{otherUserId}` 1 sn poll yedekler.
- **Kurum içi görsel lightbox (Round 717):** FAB sohbetinde görsel tıklanınca
  `SocialConversationMediaPreview` (büyüteç, dosya adı, İndir) — WA ile aynı.
- **Kurum içi panel yüksekliği (Round 719):** `h-[min(80dvh,50rem)]` / `sm:h-[min(74dvh,46rem)]`
  (banner Canlı Özet üst hizası; Round 718 aşırı kısaltma geri alındı).
- **WA pending görsel lightbox (Round 718):** `WhatsAppOutboundAttachmentChip` görselde
  `cursor-zoom-in` + dahili `SocialConversationMediaPreview` (sayfa + modal).
- **Inbound görsel genişlik (Round 719):** balon içinde `w-full max-w-full object-contain`
  (balon max-width değişmez; dik foto sağ boşluk kapanır).
- **WA gelen doküman adı (Round 719):** yalnız `/whatsapp` — çerçeve `w-full`, isim `truncate`.
- **WA/modal textbox lag (Round 717 / #2418):** `DeferredComposerInput` / `DeferredComposerTextarea`
  local state + `startTransition` parent update; blur'da senkron flush. WA liste/konuşma arama, profil
  alanları, ek caption, modal ad/telefon kapsamda. `RichTextEditor` rAF + `startTransition`.
- **WA ek lazy load (#2486):** `SocialConversationMediaBubble` görünür alana girdikten sonra medya indirir;
  görünür değilken dosya adı placeholder.
- **Parantez max ipucu (#2506):** Talep Oluştur ve WA `CitizenRequestModal` formlarında `(max …)` küçük harf;
  `job-field-label` uppercase ipucu metnini bozmaz (`normal-case` + CSS). Diğer sayfalarda `(Max …)` kalabilir.
- **Talep Oluştur native doğrulama (#2353 reopen):** formlarda `noValidate` — tarayıcı hover tooltip'i
  çıkmaz; zorunluluk uygulama onayı/RichText ile kalır.
- **Birime Gelen İşlemler yüksekliği (#2484):** actions hücresi `request-actions` sınıfını kullanır;
  butonlar `min-height: 2.2rem`.
- **WhatsApp konuşma listesi arama (#1960 reopen):** telefon/ad/talep no araması en az 3 karakter
  sonra filtreler (InternalMessagesFab ile aynı eşik).
- **Birimler düzenle popup (#2294):** `Tür` alanı UI'da yok; mevcut `departmentType` kayıtta korunur.
- **WA beklemedeki mesaj Düzenle (#2299 reopen):** düzenleme modunda balon yüksekliği `minHeight` ile
  kilitlenir; alt aksiyon satırı sabit `min-h` ile konuşma alanı kaymaz.
- **Kurum İçi FAB zemin (#2300 / #6a75a09a):** panel kökü, konuşma listesi ve aktif sohbet scroll
  alanı standart `color-background` (bej `#ece5dd` sohbet zemini geri alındı).
- **Yerel birim oluşturma (#2303/#2310):** başarı `ConfirmDialog` popup'ıdır; başlık altında ayraç
  çizgisi (`titleDivider`) ve `Tamam` butonu yeşil (`variant: success`).
- **Lumespec Destek popup (#3404/#3405):** `SupportRequestDialog` başlık altı `border-b`; genişlik
  `max-w-[26rem]`; Konu/Mesaj alanları ~0.875rem. Konu ve Açıklama başlıklarının sonunda kırmızı
  `*`; altındaki karakter uyarıları yoktur (#4147). Gönder, konu 4 ve açıklama 10 karakterden kısa olunca kapalı kalır.
- **Lumespec Destek çözüm onayı (#4137):** Çözümü Onayla başarılı olunca popup kapanır ve liste
  `Çözümlendi` sekmesine geçer; grid o sekmede görünür.
- **Lumespec Destek detay (#4117/#4116):** Destek Bilgileri başlığının sağında etiket yok;
  üstte Destek No, altında biraz daha küçük öncelik metni, sağa yaslı. Talep Durumu değeri `text-xs`.
- **Lumespec Destek numarası (#4196):** grid, detay ve destek popup'ı `centralTicketNo`
  gösterir; `TIRE-2026-000034` ekranda `Tire-2026-34` olur (önek ilk harf büyük, sıra
  başındaki sıfırlar yok). Eşleşmeyen biçim olduğu gibi kalır.
- **Lumespec `waiting_customer` (#4195):** etiket "Sizden çözüm onayı bekleniyor"; pill turuncu
  zemin, beyaz yazı. Diğer bekleyen durumlar açık mavi kalır.
- **Ayarlar Destek Talepleri sekmesi (#4197):** sekme düğmesi yok; `?tab=support` Kurum'a düşer.
- **Lumespec Destek grid Talep Durumu (#4154):** `StatusPill` (Çözüm Bekleyen açık mavi `sky-100`,
  çözümlenen success, senkron hatası danger). Grid tarih başlığı **Talep Tarihi**.
  Hücre verisi Vatandaş Talepleri ile aynı: numara `table-number-cell`, tarihler `DateCell`,
  konu/açıklama `font-semibold`.
  Çözümlendi ve Tümü kapsamlarında İşlemler solunda **Çözümlenme Tarihi** (`ResolvedAtUtc`,
  onay anı; bekleyende `-`). Detayda yalnız Çözümlendi satırının altında (#6ac3dd76).
- **Lumespec Destek oluştur (#6ac3be8a / #6ac3d0fd):** Dosya Ekle ve İptal çerçevesi tek çizgi
  (`border-slate-300 ring-0`). Dosya adları butonun sağında; 3. ekte düşey scroll.
  İade grid Vatandaş Adı kolonu `12.5rem` (#4151 r3).
  Detay kart başlık çizgisi `.lumespec-support-detail-main` içinde biraz yukarıda (`min-height: 2.35rem`).
  Gönder, öncelik, talep eden, birim ve ek dosyaları `destek.lumespec.com` bileti açıklamasına ve gövdeye yazar (#4165).
  Lumespec durum ve yazışması liste yenilenince (`15 sn`) detay Yazışma alanına gelir; `resolved` Çözümlendi olur.
  Detay Ekler satırı tek kolon: dosya adı kalan genişliği kullanır, Önizle kartın sağ kenarındadır (#4162).
- **Kullanıcılar arama (#2309):** liste araması en az 3 karakter sonra filtreler (Birimler ile aynı).
- **Ayarlar önizleme (#2305 reopen):** logo dış oval çerçeve yüksekliği `h-22 w-36` (logo ~%88).
- **Kullanıcı düzenle Ek birimler (#2308 reopen):** birincil birim hücresi gri; ek birimler dropdown
  tetikleyicisi beyaz zemin + `min-h-8`; panel `max-h-88`. Ek roller tetikleyicisi `min-h-7`; panel
  `max-h-72`.
- **Birimler Yönetici Ata dropdown (#2311):** Müdür/Sorumlu panel öğe metni `0.8125rem`.
- **Birimler Yönetici Ata Kaydet/İptal (#2295 reopen):** `1.85rem` yükseklik, `0.6875rem` punto.
- **Users/Birimler liste araması (#1531 / #3337 reopen):** Form aç/kapa grid'i `loading` ile
  unmount etmez; `desktop-page-fill` / `desktop-panel-scroll` form açıkken de durur. Kullanıcılar
  `setSearchParams(..., { preventScrollReset: true })`. Arama metni form açılınca silinmez.
- **Log birim audit metni (#2302 reopen):** `Department` entity logları Detay'da `Birim: {ad}` gösterir;
  güncellemede `Birim: eski → yeni`; ham `Department '…'` İngilizce metni kullanıcıya basılmaz.
  `GetAuditLogsQuery` silinen birim adını `Details`'ten parse eder.
- **Birim sil onay (#2294 reopen):** Sil/İptal eşit genişlikte (`min-width: 4.75rem`).
- **Users düzenle Kaydet/İptal (#2295):** hafif büyük (`2.12rem`).
- **Talep Bilgileri outbound/onaylayan (#3562/#3565):** sıradan Detaylar Talep Bilgileri'nde
  `Tamamlama Notu Onaylayan`, `İptal Notu Onaylayan` ve `Vatandaşa Giden Mesaj` yok; `İptal Notu`
  durur. Mesaj Onayı (`showRequestInfoCitizenOutbound`) görevsiz iptalde İptal Notu altında
  outbound gösterir.
- **Mesaj Onayı Görev Bilgileri outbound (#3563):** Bekleyen + Tümü detayında Tamamlama/İptal
  Notu altında `Vatandaşa Giden Mesaj`; iletim yoksa açık mavi `Onay Bekleyen`.
- **WhatsApp OG görseli (#3566):** `frontend/index.html` `og:image` / `twitter:image` giriş
  logosu `/tire-belediyesi-logo.png` (mühür `favicon.png` değil); crawler JS çalıştırmaz.
- **Telefon görüntüsü (#3567/#3573):** grid + detay + WA profil/Talep Oluştur kilitli numara
  `+ülke kodu` + ulusal gruplama (`formatDirectoryPhone`; TR `+90 5XX XXX XX XX` veya sabit
  `+90 232 293 15 72`). WA profil
  etiketi `Telefon No` (#3568). Yabancı numaralar çağrı formu + düzenlenebilir Talep Oluştur
  modalında ülke kodu + ITU hane doğrulamasıyla kaydedilir; WA kilitli numara tam uluslararası
  hane ile doğrulanır (TR-only 10/5 kısıtı yok). TR 10 hane `2/3/4` (sabit) veya `5` (cep);
  `232…` Sierra Leone değil Türkiye alan kodu (#3903).
- **Çağrı formu ülke kodu (#3569–#3572/#3575–#3581):** `(Başında 0 olmadan ekleyin)` yok; solda
  tüm ülkeler. Liste: bayrak görseli (`flagcdn`) solunda, ad + `+kod`; sıra Türkiye, Almanya,
  sonra alfabetik. Kapalı tetikleyicide bayrak + `+kod` (#3578); tetikleyici biraz geniş,
  numara kutusu biraz dar. Ülke değişince numara **silinir** (#3580). TR 10 hane/5 ve
  gösterim `XXX XXX XX XX` (#3581); diğer ülkeler ITU ulusal hane (`getPhoneNsnLength`, #3575/#3579).
  Placeholder TR `5XX XXX XX XX`, diğer ülkeler boş.
  Çağrı Telefon No yazılan metin ve ülke kodu tetikleyici `0.875rem` (#3607).
  Açık ülke listesi paneli `256px` (eski 320’nin %80’i, #3578); açık listedeki bayrak
  `16×12` ve metin `0.78rem` (tetikleyici bayrak/punto aynı kalır).
  Çağrı Mahalle/Cadde/No açık menü punto `0.75rem`, satır `min-height: 1.42rem`,
  satır içi metin biraz aşağı (`padding-top: 0.26rem`, #3585).
- **Talep Oluştur ikonu (#3584):** yalnız Vatandaş İş Takip lisansı (kurum içi kapalıyken)
  sol menüde `Phone` (çağrı) **açık mavi** (`text-sky-400`) ve biraz küçük (`size-4`);
  kurum içi lisans açıksa `ClipboardPlus` + `size-4.5` durur.
- **Vatandaş Talepleri Düzenle (#3588/#3594/#3597/#3605):** `detailContext=social` (sayfayı
  açabilen her rol). Düzenle arka plan `#007985` / hover `#006570`. Düzenlemede yalnız
  Adres Bilgileri, Talep Ekleri, Öncelik, Talep Etiketi değişir; başlık / açıklama / son
  tarih / vatandaş ad-telefon kilitli. **İşleme Alındı** (`Active` + görev yok) ve **İade Edilen
  Talepler** (`ReturnedToOperatorAtUtc`) bu kilitten muaftır — başlık/açıklama kaydedilir (#6ab120c).
  BE `UpdateJob` kiliti yalnız `Operator` (Taleplerim
  başlık düzeni diğer rollerde durur).   Talep Etiketi Düzenle modunda görünür (#3597); dropdown sağa; açık menü = tetikleyici
  genişliği (ekstra px yok). VT grid Talep Etiketi menüsü de tetikleyici genişliği (#3611).
  Düzenle kaydı `operatorSocialEdit` ile tüm VT rolleri (#3597 reopen). Adres Tarifi + Konum
  Linki yan yana; Adres Tarifi + Konum Linki etiketleri `min-h-[2.25rem] items-end` (#3612);
  `(max 400 karakter)` başlığın hemen sağında; Adres Tarifi placeholder `0.40rem` (#3594/#3622);
  Konum Linki placeholder `0.70rem`. No kolon `6.75rem`.
  Adres Tarifi `min-h-[5.5rem]` / ≥4 satır. Taleplerim / Görevlerim yeşil Düzenle ve 3 kolon
  adres düzeni durur.
- **WA Talep oluştur No menü (#3583):** `streetNoMenuWidthExtraPx={36}` (önceki +72).
- **Detay popup Telefon No (#3574):** `.citizen-contact-phone-value` `0.72rem` (tüm Detaylar).

## 6. Tenant / Auth

- **Tenant çözümleme önceliği:** `X-Tenant-Id` header > `CustomDomain` (Host) > `SingleTenant`
  (tek aktif) > `ManualSelection`.
- **OpenIddict stateless password flow; mobil refresh token süresiz (çıkış, şifre değişimi veya yeni mobil giriş bitirir); access token 9 saat ve refresh ile yenilenir; session cookie sliding 540 dk.**
- **`RoleCode` → Türkçe etiket (kartlar bu adları kullanır):** `Reporter` = "Üst Düzey Yönetici",
  `Operator` = "Vatandaş Talep Operatörü", `CitizenRequestManager` = "Vatandaş Talep Yöneticisi",
  `Manager` = "Müdür". CRM scoped rol — detay [`authorization-matrix.md`](authorization-matrix.md) §1.1.
- **CitizenRequestManager talep oluşturabilir:** birim içi/dışı taleplerde Staff gibi yalnızca kendi
  çalışabildiği sahip birimle açar ve sahip birim onayına düşer (card #1080).
- **Login sonrası tek hedef navigasyon:** interactive giriş tamamlanınca `LoginPage` ayrıca bir
  path'e gitmez; authenticated router `getDefaultLandingPath(session.user)` ile tek hedefi seçer.
  Sonradan `/dashboard`'a gitmek SystemAdmin Ayarlar ekranını iki kez yükletir/flicker üretir (card #2263).
- Detay: [`adaptive-auth-20260322.md`](adaptive-auth-20260322.md), [`authorization-matrix.md`](authorization-matrix.md).

## Round 1399 — Doing düzeltmeleri

- **Durum alt tarihi (#4008):** Onay Bekleyen hariç birim talep/görev gridlerinde tarih gösterilir; Birime Gelen onay alanı `approvedAtUtc`, Taleplerim/Giden `ownerDecidedAtUtc`; aktif tarih pill rengini miras alır.
- **Yönetici notu bildirimi (#4012):** görev atanmış/sahip kullanıcısının bağlı talepleri hem feed hem okunmamış sayacına dahildir; aktör kendi notunu bildirim olarak almaz.
- **Görevlerim yönetici notu (#4010):** dolu not, Görevi Atayan Yönetici altında ayrı satırdır; başlık yanındaki popup bağlantısı yoktur.
- **Not Ekle (#4011):** boşken pasif kalır ancak yeşil rengi solmaz.
- **İlgili Görev Detayları (#4013):** Görev Bilgileri ve Süreç başlıkları aynı `min-height: 3rem` ile çizgi hizasını korur.
- **Taleplerim Tamamlanan (#4014):** detay popup'ta aktif veya pasif Düzenle butonu gösterilmez; Yapılmakta kuralı da korunur.
- **Adres alt çizgileri (#4002):** üç kart düzeninde etiket çizgileri hücre genişliğini kaplar; vatandaş adres alanlarıyla aynı yapı korunur.
- **Dashboard kutuları / FAB (#3994/#4005):** personel dönem kutuları `max-w-5xl`, başlık `0.72rem`; genel FAB yatay aralığı `gap-2`, vatandaş paneli kaydır düğmesi çakışma istisnası korunur.

## e-Devlet SOAP sözleşmesi (2026-11-06)

- **VT sayacı:** `basvuruYap` vatandaş numarasını sosyal mesaj, e-Devlet başvuru ve bilgilendirme isteği tablolarının o yılki en büyüğü + 1 olarak verir. Bilgilendirme satırı hariç tutulmaz; aynı kişi olsa da her kayıt ayrı `VT` alır.

- Başarı ve hata yanıtları `backend/docs/BelediyeStandartV3.wsdl` şemasına uymalı; `sonucKodu` başarısız olsa da zorunlu yanıt alanları atlanmaz (`BelediyeSoapContractTests`).
- Başvuru telefonu standartta `telefonBilgisiType/telefonTuru/ulkeKodu/telefonNo`, ayar listesi `group/key/value` kullanır; eski CCC telefon girdi adları kabul edilse de yanıt adları değiştirilmez. Kayıt `telefonTuru` değerini (CEP, EV, IS, FAKS) saklar; eski düz liste CEP sayılır.
- Boş/geçersiz Base64 eki sessizce atıp başvuru oluşturma; `0002` dön ve kayıt oluşturma. Notu olmayan başvurunun WSDL'de zorunlu not listesi, gerçek oluşturma olayıyla doldurulur; bu olay vatandaş notu olarak kaydedilmez.
- e-Devlet kanalı SOAP (belediye kodu + kullanıcı + şifre) veya OAuth doluysa Ayarlar'da **Aktif** ve sol menüde WhatsApp'ın hemen altında görünür. Sayfa grid'i Birime Gelen Talepler kolon düzenidir; kolon sırası Talep No, Vatandaş Adı, Talep Tarihi. Vatandaş Adı başlığının alt satırı Telefon No'dur ve numara adın altında durur (Sms Onayı ile aynı). Talep no vatandaş `VT` sırasının devamıdır (`ED-` sayacından baştan verilmez) ve bilgilendirilme isteklerini de kapsar; hedef birimin gelen listesinde de aynı `VT` numarası görünür, `Onay Bekleyen` yedek metni yazılmaz. Talep/öneri başlığı `e-Devlet Vatandaş Talebi`, bilgilendirilme başlığı `e-Devlet Vatandaş Bilgilendirilme İsteği` (küçük e). Bekleyen detay başlığı `e-Devlet Vatandaş Talebi` (küçük e). Onayla, tek birim seçilen Onayla ve Birime Ata penceresini açar (`Talebi göndermek istediğiniz birimi seçiniz.`); operatör ve vatandaş talep yöneticisi e-Devlet kaydını kendi birimi dışındaki her birime yönlendirebilir. Bilgilendirmede adı Halk veya Basın içeren birimde yeşil `(Önerilen)` birim adının bir boşluk sağında durur. Grid İşlemler sütununda İptal Et yoktur. Onaylanan gridde Başlık'tan sonra Gittiği Yer vardır ve Son Tarih işin son tarihidir. Başvuru türü `Oneri` detayda `Öneri` yazılır. Onaylanan detayda Müdürlükler, Görevler, Denetim İzi ve Yazışmaya Git yoktur. Detay kabuğu diğer vatandaş talepleriyle aynıdır: logo altı çizgi ve talep ekleri zemini. e-posta satırının etiketi `Vatandaş / e-Posta`, değeri yalnız e-posta adresidir. Adres başlıkları satır genişliğini kullanır; Adres Tarifi her kelimenin ilk harfi büyük yazılır. Talep/öneride iletişim adresi doluysa Adresi Gör yalnız o metni (aynı büyük harf) gösterir, mahalle/cadde/no alanlarını göstermez. Mahalle, cadde ve bina no işin adres alanlarına, hane no adres tarifine, dosya talep ekine yazılır. Bekleyen talep, öneri ve bilgilendirme detayında Süre kutusu yoktur; Süreç zaman çizelgesi vardır ve Onay Bekleyen adımı açık mavidir. Bilgilendirilme detayında Vatandaş Adres Bilgisi satırı yoktur; yerine yeşil `Alınacak Aksiyon` metni (`SMS sistemine vatandaşımızın telefon numarası eklenmelidir.`) gelir ve Başvuru Türü satırı gösterilmez. Vatandaş Talepleri e-Devlet süzgeci onay bekleyen başvurular dahil tüm e-Devlet kayıtlarını listeler ve numarayı `VT-yıl-sıra` olarak gösterir; `Onay Bekleyen` yedek metni yazılmaz. e-Devlet detayında Yazışmaya Git, Düzenle ve İptal Et yoktur; bekleyen popup'ta İptal Et ve Yazdır yoktur. e-Devlet ve e-Devlet Cevap Onayı detayında Yazdır yoktur. Vatandaş Talepleri'nde e-Devlet satırının Talep Etiketi kapalıdır. Vatandaşa Gönderilecek Mesaj Onayı, tamamlanan veya iptal edilen e-Devlet taleplerini de listeler. İade edilen e-Devlet satırında talep numarasının solunda e-Devlet ikonu vardır. Birime gelen e-Devlet satırında Talep Yeri, talebi işe alan operatörün birimidir ve bu birim kullanıcının kendi birimi değilse diğer satırlarla aynı yeşil çerçevededir. Vatandaş Talepleri'nde onaysız e-Devlet satırının Detaylar'ı sayfadan ayrılmadan o başvurunun popup'ını açar. e-Devlet mahalle ve cadde/sokak kelime başı büyük yazılır. Hane no varsa Adres Tarifi `Hane No:{değer}` olur. Vatandaş Talepleri banner'ındaki e-Devlet chip'inde kırmızı sayaç yoktur; sol menü rozeti kalır. e-Devlet entegrasyonu açıksa sol menüde Sms Onayı'nın hemen altında `e-Devlet Cevap Onayı` vardır. Sayfa Yetkileri satırı entegrasyon kapalı olsa da Sms Onayı'nın hemen altındadır ve varsayılan seçili değildir. Sayfa Sms Onayı düzenindedir; yeşil buton `Cevabı Gönder` yazar ve son durum SMS'ini o onayda gönderir. Bilgilendirilme iptali yeni bekleyen talep olur: başlık `e-Devlet Vatandaş Bilgilendirilme İsteği İptali`, açıklama `Bilgilendirilme isteği İptali`, Alınacak Aksiyon kırmızı `SMS sisteminden vatandaşımızın telefon numarası çıkarılmalıdır.`, mahalle satırı yoktur. Normal bilgilendirmede turuncu `Bilgi İstenen Mahalleler` Alınacak Aksiyon'un üstündedir ve her kelimenin ilk harfi büyük yazılır. Bilgilendirilme detayında Adres Bilgileri ve Talep Ekleri kutuları yoktur. e-Devlet Cevap Onayı chip'leri `Onay Bekleyen` ve `Onaylanan` yazar. Bilgi İstenen Mahalleler 10 satırı geçince kayar. Katalogdaki mahallelerin hepsi seçiliyse değer `Tümü` yazar. Anlık LDAP'da yeni birim adı yeşildir; parantez içindeki kullanıcılar yeşil değildir. Onaylanıp birime gelen bilgilendirme detayında Adres Bilgileri, Talep Ekleri ve Yönetici Notu yoktur; Talep Bilgileri'nin son satırı Alınacak Aksiyon'dur. Görev listesinde e-Devlet ikonu ve gerçek `VT` numarası görünür. Görev detayında Alınacak Aksiyon, Görevi Yapan'ın altındadır. Anlık LDAP birim listesinde yeni birimin kullanıcıları parantez içinde yazılır. e-Devlet Cevap Onayı, Vatandaşa Gönderilecek Mesaj Onayı’nda Mesajı Onayla denmeden talebi listelemez. Onaylanan talep Onay Bekleyen’e düşer; Cevabı Gönder onu Onaylanan’a alır. Kuyruk kaydı olmayan eski gönderimler Onaylanan’da kalır. e-Devlet talebi çağrı SMS’i gibi gider: İşleme Alındı, Yapılmakta ve Plana Alındı durumlarında Vatandaşa Giden Cevaplar ve Vatandaşa Giden SMS Gönderimi şablonu telefona gider; Aktif kapalıysa o durum gitmez. Tamamlandı ve İptal SMS'i yalnız Cevabı Gönder ile gider; ilk Mesajı Onayla göndermez. e-Devlet sorgusu TAMAMLANDI ve IPTAL EDILDI durumunu, cevap tarihini ve cevap metnini Cevabı Gönder kaydı yazılana kadar göstermez; o ana kadar durum ISLEMDE kalır. Aynı metin ikinci kez gitmez. Sms Onayı ve e-Devlet Cevap Onayı onay penceresi «Mesajı onayladığınızda, vatandaşımıza iletilmek üzere talebin durumu ve notu gönderilecektir.» yazar. Vatandaşa Gönderilecek Mesaj Onayı penceresi operatör cümlesini korur. Sol menüde e-Devlet Cevap Onayı’nın sağında Onay Bekleyen sayısı yuvarlak rozettir. Sms Onayı detay başlığı `Sms Onayı`, e-Devlet Cevap Onayı detay başlığı `e-Devlet Cevap Onayı`dır ve büyük harfe çevrilmez. e-Devlet vatandaş adı her kelimenin ilk harfi büyük, kalanı küçük yazılır. Cevabı Gönder yazıldıysa Vatandaşa Giden Mesaj gönderilen nottur ve altında Vatandaşa Giden Mesajı İleten vardır. Sms Onayı ve e-Devlet Cevap Onayı Onay Bekleyen detayında Görev Ekleri ve Ekle yoktur. Bilgilendirme detayında (Görevlerim, Birimdeki Görevler, Personelimin Görevleri, Birime Gelen Talepler) Adres Bilgileri kutusu yoktur. İptal olmayan bilgilendirmede Bilgi İstenen Mahalleler, değeri varsa Alınacak Aksiyon'ın hemen üstündedir. Talep ve öneri detayında e-Devlet Ev Telefonu, İş Telefonu veya Faks gönderdiyse bu başlıklar Vatandaş Adı / Telefon No'nun altında görünür; boş tür için başlık açılmaz. SOAP tarihleri Türkiye saatidir (`Europe/Istanbul`, `+03:00`).
- Banner'da Ara + başlangıç + bitiş tarihi olan sayfalarda Ara'nın solunda **Adres Bul** vardır. Mahalle, cadde/sokak ve kapı no karakter sınırı olmadan aranır. Bildirim popup'ı bu alanın dışındadır.
