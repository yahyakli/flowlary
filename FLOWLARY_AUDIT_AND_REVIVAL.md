# Flowlary: code audit and revival plan

## Scope and repository state

This audit uses `release/v2` as the last complete application tree. The checked-out `master` branch points to commit `66a71e3` (`reset`), which deletes the app, package manifest, documentation, tests, and assets. I restored the `release/v2` files into the working directory and staged them with the remaster fixes. The branch still points to the reset commit until these staged changes are committed.

The review is based on static inspection of that tree and its docs. I did not run the app or tests during the initial audit.

## What the original idea was

Flowlary started as a salary-cycle personal finance planner for people who do not want to connect bank accounts. A user manually enters salary and other income, fixed commitments, daily spending, savings goals, and debts. The app should show what is committed, what remains safe to spend, and what action to take before the next payday. AI was meant to explain patterns and suggest practical next steps using the user's own records.

That is a stronger and more specific idea than “AI budgeting.” The product should be centered on the question: **Given my next payday and obligations, how much can I safely spend today, and what should I do next?**

## What exists in `release/v2`

- Public landing page, credentials sign-in, registration, and dashboard shell.
- Dashboard, expenses, goals, debts, history, and settings pages.
- CRUD APIs for income, expenses, goals, debts, budgets, and recurring rules; spreadsheet import; expense attachments; and recurring processing.
- Ledger posting and correction services, monthly snapshots, a Groq chat endpoint, and cached AI insights.
- Unit/API tests and Playwright finance-flow/accessibility tests.

## Critical findings

### P0 — The current branch is not a runnable product

`master`'s last commit removes every application file. The repository's latest state is effectively an empty shell with only `.gitignore`. A developer who clones the default branch cannot install or launch Flowlary. Restore a complete branch as the revival base before feature work; retain the reset only if it was intentional and backed up elsewhere.

### P1 — Financial meaning is inconsistent across the app

The app advertises support for any currency, but the newer `src/lib/utils/currency.ts` formatter hardcodes USD while account creation and forms default/label amounts as MAD. `src/lib/utils/calculations.ts` also returns MAD regardless of the user's setting. The dashboard uses the hardcoded formatter while other pages import a different formatter from mock-data. This can show one person's amounts with different currencies depending on the page.

The financial summary helper also clamps `remaining` to zero, hiding negative cash flow, while subtracting goal contributions and debt payments as commitments and separately adding a “savings” expense category back. “Savings rate,” “remaining,” and “total expenses” need one documented definition each and consistent treatment of transfers, debt principal/interest, and starting balance.

### P1 — Ledger correction semantics can make history wrong

`src/lib/ledger/corrections.ts` posts a reversal using `new Date()` and only refreshes the original month on edits when the month changes. A deletion does not refresh the original month at all. Since snapshots are grouped by each ledger entry's date, correcting an old transaction can leave the old month unchanged and put the reversal in the current month. Monthly totals and trends can therefore stay wrong after edit/delete. Fix this before treating ledger snapshots as trustworthy.

The snapshot updater scans every ledger entry in the affected month on each write. This is bounded by month rather than all history, which is reasonable for an MVP, but it contradicts docs that imply snapshots are incrementally maintained and may become a write bottleneck as a month grows.

### P1 — AI is mostly infrastructure, not yet a user outcome

There are AI routes and an `AIInsightCard`, but the dashboard page does not load the insights endpoint, and the expense page's “Smart Tip” is static copy. I found no shipped chat surface wired to `/api/ai/chat`. The README/context describe month-end reviews and budget-triggered smart alerts, but those are not implemented as live features in the reviewed UI. The AI routes are not the product yet.

The chat route also has an in-memory per-user limiter, which is not reliable across serverless instances or restarts. It returns raw exception messages to clients. AI should be framed as an optional explanation layer over deterministic, inspectable calculations, with user-controlled context and clear source figures.

### P1 — “Privacy-first” and “works anywhere” claims overreach

Manual entry avoids bank linking, but financial records and uploaded receipts still live in a hosted MongoDB service and attachments go through GridFS. That is a useful privacy choice, not a full privacy guarantee. The landing page should explain what is stored and what is sent to the AI provider.

The registration default is MAD and multiple forms label amounts MAD. Currency formatting is inconsistent and locale settings do not yet amount to full localization. Remove global availability claims until multi-currency behavior is sound.

### P2 — Several pages are collections of features, not a guided workflow

- Dashboard: monthly totals and charts, but no payday countdown, safe-to-spend number, upcoming obligations, or clear next action.
- Expenses: transaction list and charts, but date/search/category controls are limited and labels include a hardcoded “May.”
- Goals: tracks balances and contributions, but lacks prioritization against upcoming bills and emergency needs.
- Debts: payoff progress is present, but the model and UX need a clear distinction between scheduled payment, extra payment, principal, and interest.
- History: derives cycle summaries from client-loaded entity data rather than presenting the same canonical snapshot model as the dashboard, which risks disagreements between pages.
- Settings: includes account/security settings, but trust depends on robust currency and data export/deletion behavior.

### P2 — Landing page trust and focus need work

The page uses generic AI-budgeting language and decorative fake social-proof names (“CURRENCY”, “SALARY.IO”, “PLANNER+”) plus an unsupported “Trusted by zero-debt enthusiasts worldwide” statement. Remove fabricated proof. Explain the actual salary-cycle workflow with a concrete example, screenshots, privacy/data handling, and what the free product does.

## Product critique

The strongest asset is the salary-cycle lens combined with manual entry: it can serve people paid monthly or irregularly, including users whose banks are unsupported or whose financial data they do not want to connect. The weakest choice is trying to compete as a generic all-in-one finance dashboard while also adding AI, imports, receipts, budgets, recurring rules, debts, goals, and broad international claims.

Manual entry creates a retention problem: users need a reason to return and the app needs to make logging low-friction. A dashboard that only reports what someone entered is not enough. Flowlary should help users make one useful decision each day and one useful plan each payday.

## Suggested revived product

**Manual-only rule from the owner:** Flowlary must not create transactions, deduct planned bills, accrue goal savings, or add expected salary automatically. Salary, bills, expenses, debt payments, and goal contributions are plans until the user records the real action. Recurring items may be reminders/templates only.

### Positioning

**A calm payday planner that tells you what is already spoken for and what is safe to spend until your next income.** Manual-first, private by design, no bank connection required. Make the claim precise: “your data stays in your account; AI uses only the figures you choose to share” only if the implementation actually enforces that.

### Core loop

1. Set next payday and expected take-home income.
2. Add recurring obligations and minimum debt payments.
3. Log spending quickly (description, amount, category; optional receipt/import later).
4. See safe-to-spend through payday, with the calculation shown.
5. Get a short weekly check-in: what changed, what is at risk, and one suggested adjustment.
6. At payday, review the previous cycle and set a plan for the next one.

### Features worth prioritizing

1. **Payday plan and safe-to-spend:** calculate income minus obligations due before payday, planned savings, and logged spending. Show the date range and assumptions; never hide a deficit by clamping it to zero.
2. **Obligations calendar:** recurring bills, debt minimums, and due dates on a single timeline with “covered / not covered” status.
3. **Fast logging:** one-tap repeat transactions, sensible defaults, keyboard/mobile-friendly entry, and optional CSV/XLSX import with preview, duplicate detection, and rollback.
4. **Honest weekly review:** deterministic comparisons and thresholds first; AI turns those facts into plain-language explanations and optional suggestions. Every statement should link back to the underlying transactions.
5. **Cycle closeout:** summarize planned vs actual, carry forward the user's chosen buffer, and start the next pay cycle.

Do not prioritize bank sync, investment tracking, social/community features, or a general chat bot yet. First prove that users will keep a payday plan current and find the safe-to-spend answer useful.

## Recommended order of work

1. Restore the last complete source tree from `release/v2` onto the active development branch, then record that recovery clearly in Git.
2. Run install, lint, unit/API tests, end-to-end tests, and production build; fix the red baseline before adding features.
3. Resolve currency and financial definitions. Use integer minor units or another explicit precision strategy; pass the user's currency through every page and calculation.
4. Repair ledger corrections and add regression coverage for delete/edit within one month and across months, plus concurrent postings.
5. Reconcile the product/docs: remove unsupported claims and mark planned features as planned; connect or hide inactive AI surfaces.
6. Build the payday plan/safe-to-spend loop end to end, then test it with a small set of real users who are paid on different schedules.

## Audit verdict

There is a real product idea here, and the repository contains substantial implementation work rather than a throwaway AI demo. It is currently not launchable from the default branch, has financial consistency risks that should be fixed before trusting its numbers, and does not yet deliver the promised AI experience in the UI. Revive the salary-cycle planner, make its money math reliable, and let AI explain a useful plan instead of making AI the headline.
