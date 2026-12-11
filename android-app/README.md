# Jarvis Android (APK)

Jarvis sunucusu Node'da çalışır (Playwright, IMAP, ses…), telefona taşınamaz. APK, sunucuya bağlanan bir kabuktur:
ilk açılışta sunucu adresini sorar (`https://….trycloudflare.com/?token=…`), kaydeder, sonraki açılışlarda doğrudan bağlanır.
Ulaşılamazsa adres ekranı geri gelir. Mikrofon/kamera izinleri uygulama içinde istenir.

## APK üretme

**A) GitHub Actions (SDK kurmadan):** projeyi GitHub'a yükle → Actions → "Android APK" → Run workflow → `jarvis-debug-apk` çıktısını indir.

**B) Yerelde:** JDK 21 + Android SDK (Android Studio) kurulu olsun.
```bash
cd android-app
npm install
npm run build:debug      # çıktı: android/app/build/outputs/apk/debug/app-debug.apk
```
Android Studio ile: `npx cap open android` → Build → Build APK(s).

Debug APK kendi imzasıyla kurulur (bilinmeyen kaynaklara izin ver). Play Store için `build:release` + kendi keystore'un gerekir.
