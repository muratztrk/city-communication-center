# Testtim, demo ve prod ortamları

Üç sunucu da kaynak kodu [city-communication-center](https://github.com/muratztrk/city-communication-center)
reposundan alır. **Her ortam ayrı dağıtılır.** Testtim'e gönderilen bir değişiklik demo ve
prod'a kendiliğinden geçmez. Eski `city-communication-center-demo` reposu ve yereldeki
`demo/main` referansı bu akışta kullanılmaz.

| Ortam | Adres | Sunucu | Dal ve dağıtım |
| --- | --- | --- | --- |
| Test | [testtim](https://testtim.tire.bel.tr) | `tim@192.168.0.37` | `develop` → `./deploy-test.sh` |
| Demo | [demo.lumespec.com](https://demo.lumespec.com) | `ssh ccc-server` · Türkiye VDS (`lumespec-tr`) | `develop` + sunucudaki Lumespec marka dosyaları, ayrı eşitleme |
| Prod | [yenitim](https://yenitim.tire.bel.tr) ve [tim](https://tim.tire.bel.tr) | `tim@192.168.0.36` | `main` → `./deploy.sh`, `master` aynı commit'i izler |

19 Aralık 2026 kontrolünde üç sunucunun temel commit'i `21535e72` idi. Üçünde de API,
frontend ve PostgreSQL sağlıklıydı. Her dağıtımdan önce güncel sürümü sunucuda
`git rev-parse HEAD` ile yeniden kontrol et. Demo aynı commit'te bile farklı bir frontend üretir.

## Ortamı ayırt eden ayarlar

| Ayar | Testtim | Demo | Prod |
| --- | --- | --- | --- |
| Uygulama başlığı | Tire İletişim Merkezi | Lumespec İletişim Merkezi | Tire İletişim Merkezi |
| `CCC_SMS_LIVE_SEND_ENABLED` | **true** | **false** | **true** |
| `CCC_LICENSE_BUNDLE_ID_PREFIX` | `com.lumespec.ccc.testtim` | `com.lumespec.ccc.demo` | `com.lumespec.ccc` |
| `CCC_LUMESPEC_SUPPORT_ENVIRONMENT` | `Test` | `Demo` | `Production` |
| Compose ek dosyası | `docker-compose.prod.yml` | `docker-compose.demo.yml` | `docker-compose.prod.yml` |

Üç API de `ASPNETCORE_ENVIRONMENT=Production` ile çalışır. Hedefi sunucu, alan adı,
lisans öneki ve destek etiketiyle doğrula. Test ve prod aynı adlı PostgreSQL volume'unu
farklı sunucularda kullanır. Demo verisi `ccc-demo-postgres18-data` volume'undadır.
Kod eşitlemesi sırasında ortamlar arasında veri kopyalama. API başlangıcında bekleyen
EF migration'ları otomatik uygulanır.

**Testtim'de gerçek SMS gönderilebilir.** `deploy-test.sh` her dağıtımda sunucunun
`.env` dosyasına `CCC_SMS_LIVE_SEND_ENABLED=true` yazar. Geçici olarak kapatmak için
değeri `false` yapıp o ortamın iki Compose dosyasıyla API konteynerini yeniden oluştur.
Gerçek gönderim için kurumun SMS ayarları da açık olmalıdır. WhatsApp bu bayraktan bağımsızdır.

**Her ortam kendi `citizen` ve `internal` lisanslarını kullanır.** Örneğin demo
Kurum İçi lisansı `com.lumespec.ccc.demo.tirebelediyesi.internal` ürününe aittir.
Demo veya test için prod lisansını değiştirme.

## Günlük geliştirme ve testtim

1. `develop` üzerinde çalış veya kısa ömürlü dalını `develop` ile birleştir. Önce
   `git status --short --branch` ve `git diff` ile mevcut değişiklikleri incele.
   Yerel demo markasını veya ilgisiz dosyaları koru. Aynı dosyada başka değişiklikler
   varsa `git add -p` ile ilgili satırları seç ve `git diff --cached` ile kontrol et.
2. [AGENTS.md](../AGENTS.md) doğrulama kapısını uygula. Backend değiştiyse
   `dotnet build backend/CityCommunicationCenter.sln`, frontend değiştiyse
   `cd frontend && npm run build && npm run lint` başarılı olmalı.
3. Repo kökünden `git push origin develop` çalıştır. VPN üzerinden test sunucusuna
   erişimi doğrula ve `develop` dalında `./deploy-test.sh` çalıştır.
4. Sunucu commit'ini, servis sağlığını ve testtim'de değişen akışı doğrula.
   Demo veya prod için **test edilen commit'i** kaydet.

Test ve prod sunucularında repo yolu `/opt/city-communication-center/city-communication-center`.
Her iki betik de yerel `HEAD`'i Git bundle ile SSH üzerinden taşır, sunucuda
`git merge --ff-only` uygular ve Compose ile yeniden derler. Commit edilmemiş yerel
dosyalar bu pakete girmez. Test sunucusunda ilk kurulum veya checkout onarımı için
VPN açıkken güncel `develop` dalından `./scripts/setup-testtim-checkout.sh` kullan.
İlk dağıtımdan önce test sunucusunun kendi `.env` dosyasını hazırla.

**Betiklerde açık metin sudo parolası bulunuyor.** Parolayı çıktılara veya belgelere
aktarma. Güvenli kimlik bilgisi yönetimine geçiş ve parolanın yenilenmesi gerekiyor.

## Demo eşitlemesi

Demo yalnızca istendiğinde güncellenir. `ssh ccc-server` ile bağlanıp
`/opt/apps/city-communication-center` dizininde çalış. Demo, Caddy'nin `web` ağı
üzerinden yayınlanır. Sunucuya özgü `docker-compose.demo.yml` host portlarını kapatır.

1. **Hedefi doğrula.** Sunucuda `git status --short --branch` ve `git diff` ile
   `develop` dalını, marka değişikliklerini ve izlenmeyen dosyaları incele.
   Testtim'de doğrulanan commit'i ana repodan veya Git bundle ile sunucuya getir.
   `git merge-base --is-ancestor HEAD <hedef-commit>` başarısızsa ilerleme.
2. **Yedekle.** `/opt/backups/ccc-demo/` altında güncel PostgreSQL dump'ını ve
   marka dosyalarının ayrı arşivini oluşturup doğrula. İzlenmeyen `DemoBrandingSeeder.cs`
   ve `docker-compose.demo.yml` dosyalarını da koru. Sunucunun `.env` dosyasını Git'e ekleme.
3. **Markayı koruyarak güncelle.** Mevcut değişiklikleri ve izlenmeyen dosyaları
   `git stash push -u` ile sakla. Yeni stash kaydını doğrula. `git merge --ff-only <hedef-commit>`
   sonrası yalnız bu kaydı geri uygula. Çakışma varsa çözmeden dağıtma. Marka dosyaları
   ve Compose ek dosyası geri gelmeden servisleri başlatma.
4. **Ayarları kontrol et.** `CCC_DEMO_MUNICIPALITY_NAME="Lumespec Belediyesi"`,
   `CCC_APP_TITLE="Lumespec İletişim Merkezi"`, SMS kapalı, lisans öneki
   `com.lumespec.ccc.demo` ve destek etiketi `Demo` olmalı.
5. **Yalnız API ve frontend'i güncelle.** PostgreSQL konteynerini ve volume'unu koru.
   API başlangıcındaki migration'ları ayrıca doğrula.

```bash
docker compose -f docker-compose.yml -f docker-compose.demo.yml up -d --build --no-deps api frontend
docker compose -f docker-compose.yml -f docker-compose.demo.yml ps
```

Demo markası, görünen kurum adını değiştirir ve demo LDAP ayarını kapatır.
`CCC_DEMO_ADMIN_EMAIL` isteğe bağlıdır. Lisans için `MunicipalityName` değeri
`Tire Belediyesi` kalır. Harita ve adres arama Tire'yi kullanır. Sekme ve PWA başlığı
derlemede belirlenir. Test ve prod'da demo değişkenlerini boş bırak.

### Lumespec Mobil demo bağlantısı

Yalnızca demo alan adında `POST /api/mobile-demo/requests` isteğini Caddy,
`lumespec_mobile_demo` servisine iletir. Servis ayrı `lumespec-mobile` reposunun
`gateway/` dizinindedir. Sunucudaki yolu `/opt/apps/lumespec-mobile/gateway`.
Bu servis sadece demo API'sindeki `MobileApp` kanalına yazar ve aynı kanaldan talep durumunu okur. Testtim ve prod'a
bu proxy kuralını taşımayın. Webhook anahtarı mobil uygulamaya girmez.

Mobil servis `web` ve `ccc-demo_default` ağlarını kullanır. Demo Compose projesinin
adını veya ağını değiştirirken bağlantıyı yeniden doğrulayın. Servisi yönetirken
demo ortam dosyasındaki proje adını geçersiz kılmak için `-p lumespec-mobile-demo`
kullanın. Kurulum ve tekrar gönderim ayrıntıları mobil reponun README dosyasındadır.

Demo API’sinde `LumespecSupport:EnvironmentName=Demo` ve dolu
`DemoBranding:MunicipalityName` birlikte gerekir. Operatör müdürlük seçtiğinde API,
mobil servisin doğrulanan dört satırlı bildirimini aynı işlem içinde vatandaş talebine
bağlar. Müdür **Birime Gelen Talepler** ekranından kaydı onaylayıp personeli seçer.
Mobilde **Taleplerim** açılınca cihazdaki teslim kimlikleriyle aynı POST yolundan
durum sorgulanır. Gateway, yalnız demo API’sindeki `/api/v1/social/webhooks/MobileApp/status`
yoluna sunucu anahtarıyla erişir. Kısa LM ve VT numaraları takip yetkisi vermez.
Vatandaş hedef müdürlüğü ve durumu görür. Yalnız iş ve görev tamamlandığında
son tamamlanan görevin sonuç notu görünür. Personel adları, iç notlar ve iade
gerekçesi dönmez. Bu işlem SMS, mesaj onayı veya kapanış akışını değiştirmez.

Önceden yönlendirilmiş ama işe bağlanmamış tek bir demo kaydını onarmak için
yedek aldıktan sonra demo dizininde aşağıdaki komutu çalıştırın. `REQUEST_UUID`
mobil kaydın tam UUID değeridir. Komut iş bağlantısı varsa yeniden iş açmaz.
Değişkeni kalıcı .env dosyasına eklemeyin.

```bash
docker compose -f docker-compose.yml -f docker-compose.demo.yml run --rm --no-deps -T \
  -e RepairRoutedMobileDemo="${REQUEST_UUID:?}" api
```

## Prod geçişi

**Prod gerçek Tire Belediyesi verisi taşır.** Test onayı ve açık prod talebi sonrasında
`main` ve `master` dallarını güncelle. Her iki dala yapılan push'u prod işlemi say.

1. `git fetch origin develop main master` sonrasında `origin/develop` ile test edilen
   commit'in aynı olduğunu doğrula. Bekleyen migration'ları ve yedek durumunu kontrol et.
2. Temiz çalışma dizininde `./scripts/promote-develop-to-main.sh` çalıştır. Betik
   `main` dalını fast-forward ile ilerletir, `main` ve `master` dallarına push eder ve
   `./deploy.sh` komutunu kendisi çağırır. Yerel marka değişikliklerini korumak için
   gerekirse ayrı, temiz bir Git çalışma dizini kullan.
3. `origin/main` ve `origin/develop` zaten aynıysa betik dağıtım yapmadan çıkar.
   Sunucu sürümünü kontrol et. Onaylı dağıtım hâlâ gerekiyorsa `main` üzerinde
   yerel `HEAD` ile onaylı commit'in eşleştiğini doğrulayıp `./deploy.sh` çalıştır.
   Bu betik dal kontrolü yapmaz.

Acil prod düzeltmesinde de onaylı commit'i doğrula ve düzeltmeyi `develop` dalına geri taşı.

## Dağıtım sonrası doğrulama

- Sunucuda dalı ve commit'i doğrula. Test ve prod için
  `docker compose -f docker-compose.yml -f docker-compose.prod.yml ps` çalıştır.
  Demoda yukarıdaki demo komutunu kullan. API, frontend ve PostgreSQL `healthy` olmalı.
- Test/prod sunucusunda `curl -fsS http://127.0.0.1:15000/health` çalıştır. Hedef sitenin
  HTTP 200 döndürdüğünü ve başlığının doğru olduğunu doğrula. Prod'da iki alan adını da
  kontrol et. VPN'de `yenitim` çözümlenmezse doğrudan sunucuyu
  `curl --resolve yenitim.tire.bel.tr:443:192.168.0.36 https://yenitim.tire.bel.tr/`
  ile kontrol et ve DNS sorununu ayrıca bildir.
- Migration varsa hedef veritabanındaki `__EFMigrationsHistory` kaydını kontrol et.
  Betik hata verdiyse çalışan konteynerleri ve servis günlüklerini incele.
  Yalnız Git sürümüne bakarak dağıtımı başarılı sayma.

## Lumespec destek entegrasyonu

API, destek taleplerini [Lumespec Destek](https://destek.lumespec.com) servisine gönderir.
Sunucu `.env` dosyasında ortam tablosundaki destek etiketiyle birlikte şu ayarlar kullanılır.

```dotenv
CCC_LUMESPEC_SUPPORT_ENABLED=true
CCC_LUMESPEC_SUPPORT_BASE_URL=https://destek.lumespec.com
CCC_LUMESPEC_SUPPORT_SERVICE_TOKEN=
```

Servis token'ını yalnız sunucuda tanımla. Boşsa entegrasyon çağrı yapmaz.
Değişiklikten sonra ortamın iki Compose dosyasını kullanarak API konteynerini yeniden oluştur.
