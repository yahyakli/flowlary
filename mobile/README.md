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

The app starts in **preview mode** by default. Sample data and newly added preview expenses live in memory and reset when the app restarts.

## Connect the API

Copy `.env.example` to `.env.local` and set `EXPO_PUBLIC_API_URL` to the reachable Next.js base URL, for example `http://192.168.1.20:3000` on a development LAN. A physical device cannot reach your computer using its own localhost. Currency labels follow the selected app language: Arabic uses درهم, while English and French use MAD.

The app calls the existing financial endpoints when a base URL is set. **Mobile sign-in is not implemented yet.** The existing endpoints require a signed-in session, so live requests can return a sign-in-required message. Complete and verify the mobile account integration before using real financial data. The web app remains the owner of ledger calculations.

The mobile income form uses the first day of the chosen month. The app includes expense editing and deletion, receipt upload, salary setup, income management, goals and contributions, budgets, debts and payments, recurring rules, monthly history, AI insights and chat, and English, French and Arabic labels. Arabic turns on right-to-left layout and saves the language preference on device.

Mobile sign-in is the release blocker. Existing endpoints authenticate with a browser Auth.js session cookie. The React Native app does not yet have a supported native session flow, so configuring an API URL alone will produce unauthorized responses. Preview mode works without an account. Do not treat preview data as a synced account or use it as a backup.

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

## Checks

```powershell
npm run typecheck
npx expo export --platform all
```

The export verifies JavaScript bundling. Test navigation, forms and layout on actual devices before release. The brand assets can be regenerated with `node scripts/create-brand-assets.cjs`.
