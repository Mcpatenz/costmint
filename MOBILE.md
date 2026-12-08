# Mobile app (Android)

CostMint ships to mobile as a **Capacitor WebView shell** that loads the
deployed web app URL.
Because it loads the live site, **any change you deploy to the web app shows up
in the installed app automatically** — no APK rebuild needed for web changes.
Rebuild the APK only when the native shell (Capacitor config, plugins, app
icon/name) changes.

> **iOS:** iOS builds produce an `.ipa`, not an APK, and require macOS + Xcode +
> an Apple Developer account ($99/yr) for signing. Android is set up here; iOS
> needs a macOS machine or cloud Mac CI plus Apple signing credentials.

## How the APK is built

A GitHub Actions workflow (`.github/workflows/android-apk.yml`) builds a debug
APK on every push to `main` (and on `v*` tags).

1. Set the repository variable once the web app is deployed:

   **Settings → Secrets and variables → Actions → Variables**

   - `CAPACITOR_SERVER_URL` = your deployed `https://...` URL

   Or via CLI:

   ```bash
   gh variable set CAPACITOR_SERVER_URL --body "https://your-app.vercel.app"
   ```

2. Push to `main` (or run the workflow manually from the **Actions** tab).

3. Download the APK from the workflow run's **Artifacts** section
   (`costmint-debug-apk`).

4. Sideload it on Android (allow "install unknown apps" for your file manager).

Tagging a release also attaches the APK to a GitHub Release:

```bash
git tag v1.0.0
git push origin v1.0.0
```

## Project layout

```
capacitor.config.ts        # remote-URL config (reads CAPACITOR_SERVER_URL)
mobile/www/index.html      # offline fallback shown only if the URL is unreachable
android/                   # native Android project (committed)
.github/workflows/android-apk.yml
```

## Build locally (optional)

Requires JDK 21 and the Android SDK (`ANDROID_HOME` set).

```bash
npm ci
CAPACITOR_SERVER_URL="https://your-app.vercel.app" npx cap sync android
cd android
./gradlew assembleDebug        # Windows: gradlew.bat assembleDebug
```

APK output: `android/app/build/outputs/apk/debug/app-debug.apk`.

Open the project in Android Studio with:

```bash
npm run cap:open
```

## Release signing (Play Store / distribution)

The CI builds a **debug** APK (installable, not for Play Store). For a signed
release:

1. Create a keystore:

   ```bash
   keytool -genkey -v -keystore costmint-release.jks -keyalg RSA \
     -keysize 2048 -validity 10000 -alias costmint
   ```

2. Add a `signingConfigs.release` block in `android/app/build.gradle`, reading
   the keystore path and passwords from environment variables.

3. Add the keystore + passwords as GitHub Actions secrets and change the workflow
   to run `./gradlew assembleRelease`.

Do not commit the `.jks` file or its passwords.
