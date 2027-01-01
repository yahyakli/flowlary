# Flowlary Mobile

Expo and React Native app for Android and iOS. Screens include overview, expense entry, income recording and management, salary setup, goals and contributions, budget and debt-payment tools, history, copilot and settings.

## Run locally

Install Node.js 22 or a version supported by the installed Expo SDK. From the repository root run

```powershell
cd mobile
npm ci
npm start
```

Open the project on a compatible Android or iOS device, or use an Android emulator. The iOS simulator requires macOS and Xcode. If your installed Expo Go version does not support this SDK, use an Expo development build.

The app starts in **preview mode** while `EXPO_PUBLIC_API_URL` is empty. Preview entries live in memory and reset when the app restarts.

## Connect the API

Copy `.env.example` to `.env.local` and set `EXPO_PUBLIC_API_URL` to the reachable Next.js base URL. Use your computer's LAN address for a physical Android device; `localhost` refers to the phone itself. Use `http://10.0.2.2:3000` from the Android emulator. For a release build, use the deployed HTTPS URL. Restart Expo after changing the URL.

When the API URL is set, the app opens a sign-in screen and supports the same email/password accounts as the website, account creation, and Google sign-in. Google OAuth runs through the server's existing Auth.js provider configuration (`AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`); do not add those secrets to the mobile app. The app exchanges the web callback for a short-lived, single-use code and stores its signed mobile access token in Android SecureStore. Tokens expire after 30 days; sign in again after expiry. Sign-out deletes the token from the device. The web API remains the owner of ledger calculations.

The mobile income form uses the first day of the chosen month. The app includes expense editing and deletion, receipt upload, salary setup, income management, goals and contributions, budgets, debts and payments, recurring rules, monthly history, AI insights and chat, and English, French and Arabic labels. Arabic turns on right-to-left layout and saves the language preference on device.

The mobile bearer token uses the server's existing `AUTH_SECRET` (or `NEXTAUTH_SECRET`) and is verified by the shared server auth function, so the mobile app and website use the same account records. Preview mode works without an account; do not treat preview data as synced or backed up.

## Android release

Set a permanent Android package identifier in `app.json`, create an Expo EAS project, and add an `eas.json` build profile before producing store builds. Android emulator/device testing and Google Play privacy, signing, screenshots and release setup are not complete. The iOS target is not being prepared as part of this work.

### App updates

Release builds check for a compatible Android update at launch. When a compatible update is downloaded, Flowlary shows an **Update ready** banner. The user taps **Restart** to apply it. This is for JavaScript and asset updates that match the installed native runtime.

Before it can work in a published build, create or link the Expo project and configure its project ID and update URL with the EAS CLI. Then build and publish through matching EAS channels. For example, after project setup:

```powershell
npx eas-cli@latest update:configure
npx eas-cli@latest build --platform android --profile production
npx eas-cli@latest update --channel production --message "Release notes"
```

Changing native Android code, adding native modules, or changing the Expo SDK requires a new Android build distributed through Google Play or an APK install flow. The app cannot silently replace its own Android package. Builds need a unique signing key, and Play Store installs should receive native releases through Play.

For direct APK releases, the Android app also checks `https://flowlary.vercel.app/downloads/latest.json` on launch. If its `versionCode` is greater than the installed build, the app shows a download prompt and opens the APK URL. Android then asks the user to allow installs from the browser and confirm the installation.

For each APK release:

1. Increase `expo.android.versionCode` in `app.json` and update `expo.version` when the user-facing version changes.
2. Build an APK with `eas build --platform android --profile preview` from the `mobile` directory.
3. Replace `public/downloads/flowlary-android.apk` in the website repository with the new APK.
4. Update `public/downloads/latest.json` so `versionCode` matches `app.json` and `versionName` matches `expo.version`. Keep `apkUrl` pointed at the stable APK path.
5. Deploy the website so the new manifest and APK are available together.

Keep Android's `versionCode` increasing on every release. An APK cannot update an installed app if the package name changes or its signing key differs from the key used for the installed build.

## Checks

```powershell
npm run typecheck
npx expo export --platform all
```

The export verifies JavaScript bundling. Test navigation, forms and layout on actual devices before release. The brand assets can be regenerated with `node scripts/create-brand-assets.cjs`.
