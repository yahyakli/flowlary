# Flowlary mobile app plan

## Recommendation

Build a separate Expo + React Native app in TypeScript for iOS and Android. Keep the existing Next.js application and its API as the backend. Build native screens around the existing workflows and preserve the ledger as the financial source of truth. Start alongside the web app in `mobile/` and defer a repository-wide workspace migration until shared code warrants it.

## What exists today

The web app uses Next.js 16.2.3 App Router, React 19, TypeScript, Tailwind, shadcn/ui, Zustand and Recharts. MongoDB/Mongoose stores data. The ledger posting services update financial records and monthly snapshots at write time. The dashboard reads snapshots. The app includes salary setup, expenses, income, goals, debts, history, budgets, recurring rules, settings, and an AI copilot. This review covers repository structure and representative handlers, not a running-device test.

## API reuse map

| Mobile feature | Existing routes | Notes |
| --- | --- | --- |
| Overview | `/api/dashboard?month=YYYY-MM`, `/api/dashboard/plan` | Use snapshot totals and plan values from the server. |
| Trends | `/api/dashboard/trend?months=6` | Render the returned monthly series. |
| Salary | `/api/salary` | Read and submit salary setup. |
| Spending | `/api/expenses`, `/api/expenses/[id]`, `/api/income`, `/api/income/[id]` | Use existing posting flows for changes. Expense list currently returns an unpaginated list. |
| Goals and debts | `/api/goals`, `/api/goals/[id]/contribute`, `/api/debts`, `/api/debts/[id]/pay` | Detail routes also exist. Use dedicated contribution and payment actions. |
| Planning | `/api/budgets`, `/api/budgets/status`, `/api/recurring-rules` | Add after core spending works. |
| Copilot | `/api/ai/insights`, `/api/ai/chat` | Chat returns a text stream and has a daily limit. Start with completed responses if streaming support varies by device. |
| Account and files | `/api/auth/register`, `/api/user/profile`, `/api/expenses/attachment`, `/api/files/[id]` | Verify mobile login/session behavior and file handling on devices before committing to the integration. |

The existing web authentication uses Auth.js. Establish a working mobile sign-in, session restoration and sign-out flow against the deployed backend early. The web browser session flow cannot be assumed to work unchanged in a native client. Confirm supported integration options before building the rest of the screens.

## Technology choices

| Choice | Why |
| --- | --- |
| Expo + React Native | One TypeScript codebase for both platforms, native UI controls and a familiar React development model. |
| Expo Router | File-based navigation with tabs and detail screens, familiar to a Next.js team. |
| TanStack Query | Fetching, caching, mutation state and refreshing server data after edits. |
| React Hook Form + Zod | Reuse form concepts and extract portable validation where practical. Keep server validation authoritative. |
| React Native StyleSheet and shared design tokens | Build touch-friendly native components using the web app's colors and typography. Web shadcn/Radix components and Recharts cannot be dropped directly into native screens. |
| React Native SVG or a native-compatible chart library | Render simple balance and spending charts; validate accessibility and performance on both platforms. |
| Expo development builds and EAS Build | Test native behavior and produce installable builds, including cloud iOS builds from Windows. |
| Jest + React Native Testing Library, Maestro | Component tests and device-level flows. Keep existing web tests in place. |

## Proposed navigation

Use bottom tabs for Overview, Activity, Goals and More. Put debts, budgets, history, settings and copilot under More initially. Add a prominent expense action and native forms. Support small screens, screen readers, dynamic text and the existing English, French and Arabic locales, including right-to-left layout.

## Implementation phases

1. **Foundation (2–4 days):** Create the Expo app, navigation shell, theme tokens and API client. Connect to a development backend. Prove sign-in, session restoration and sign-out on both platforms.
2. **Core flow (4–7 days):** Build salary onboarding, overview and expense entry/list. Handle loading, empty, validation, network and expired-session states. Refresh dashboard and activity queries after writes.
3. **Financial features (4–7 days):** Add income, goal contributions, debt payments and history charts. Verify totals against the web app after each mutation.
4. **Extended features (3–6 days):** Add budgets, recurring rules, settings, attachments and copilot. Check language switching and right-to-left screens.
5. **Release preparation (3–5 days):** Run device tests, check accessibility and performance, prepare store assets and privacy disclosures, distribute internal builds and address feedback.

These are rough estimates for one experienced developer, roughly 3–6 weeks including integration uncertainty. Store review and account enrollment can add time.

## What to have ready

- Node.js and npm, Git, the existing repository and a working local Next.js development environment.
- A reachable development or staging backend and test account with sample financial data. A physical phone needs a reachable LAN address or development URL; its localhost refers to the phone.
- Android Studio and an emulator or Android phone. For iOS, use an iPhone for testing or a Mac with Xcode for the simulator. Windows cannot run the iOS simulator locally.
- An Expo account for cloud builds, an Apple Developer account for App Store distribution and a Google Play developer account for Play distribution.
- App name, bundle identifiers, icon, splash artwork, screenshots and privacy policy.

## First local steps

From the repository root, create the separate app with `npx create-expo-app@latest mobile`. Follow the generated project's instructions, then run `npx expo start` from `mobile/`. Use the Expo SDK's compatible package versions via `npx expo install` for native dependencies. Configure the mobile API base URL for the reachable development server. Build the dashboard as the first read-only vertical slice, then add expense posting after the login flow works.

## Data and integration decisions

- Keep MongoDB, Mongoose, ledger services and AI provider calls on the Next.js server. Do not import server modules into the native bundle.
- Share only platform-independent schemas, DTOs and formatting helpers when extracted. Account for JSON date strings and MongoDB IDs. Endpoint response envelopes differ, for example expenses return `{ expenses }` while goals return an array.
- Treat server snapshots as authoritative. Avoid rebuilding financial totals from device transaction lists. After a write, invalidate affected queries and fetch fresh totals.
- Begin online-first. Show a clear connection state and avoid automatic retries of financial writes until duplicate-submission behavior is defined. Consider pagination for large expense histories and offline drafts as later work.
- Test login expiry, duplicate taps, failed writes, time zones and month boundaries, decimal currency display, and parity with the web app. Verify streamed chat on both platforms.

## References

- [Expo Router](https://docs.expo.dev/router/introduction/)
- [Expo monorepos](https://docs.expo.dev/guides/monorepos/)
- [Expo iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [TanStack Query](https://tanstack.com/query/latest/docs/framework/react/overview)
- [Ledger architecture decision](adr/0001-ledger-first-architecture.md)
