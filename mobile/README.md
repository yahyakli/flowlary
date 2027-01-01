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

Copy `.env.example` to `.env.local` and set `EXPO_PUBLIC_API_URL` to the reachable Next.js base URL, for example `http://192.168.1.20:3000` on a development LAN. A physical device cannot reach your computer using its own localhost. Set `EXPO_PUBLIC_CURRENCY` to the desired three-letter currency code and restart Expo after changes.

The app calls the existing financial endpoints when a base URL is set. **Mobile sign-in is not implemented yet.** The existing endpoints require a signed-in session, so live requests can return a sign-in-required message. Complete and verify the mobile account integration before using real financial data. The web app remains the owner of ledger calculations.

The mobile income form uses the first day of the chosen month. Preview mode is intended for UI exploration and does not reproduce all historical ledger behavior. Debt creation, full budget editing, recurring rules, attachments, localization and store release preparation remain outstanding.

## Checks

```powershell
npm run typecheck
npx expo export --platform all
```

The export verifies JavaScript bundling. Test navigation, forms and layout on actual devices before release. The brand assets can be regenerated with `node scripts/create-brand-assets.cjs`.
