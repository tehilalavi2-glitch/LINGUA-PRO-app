# LINGUA PRO — Android 9 APK (Oilsky M303 Pro)

This repository contains two clean layers:
1. **Interactive Web Lab (`src/`)**: Full 10-screen offline-first LINGUA PRO application running directly in browser with `localStorage` + `IndexedDB` persistence.
2. **Native Android Studio Project (`android-app/`)**: Kotlin + Jetpack Compose + Room SQLite app with **zero `INTERNET` permission** (safe for kosher offline players such as **Oilsky M303 Pro**), targeting **minSdk 28 (Android 9)**.

## Download the real `.apk` via GitHub Actions

1. Push/sync this repository to GitHub.
2. Open your repository on GitHub → click the **Actions** tab.
3. Select **Build LINGUA PRO Android APK** → click **Run workflow** (or wait for the automatic build after push).
4. When the green check completes, scroll to **Artifacts** and download **`lingua-pro-android9-apk`**.
5. Unzip it to get `app-debug.apk`.
6. Copy `app-debug.apk` to your **Oilsky M303 Pro** over USB or microSD card, open the device's File Manager, tap the APK, and install (no Wi-Fi required after installation).
