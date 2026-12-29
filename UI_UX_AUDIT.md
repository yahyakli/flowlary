# Flowlary UI/UX audit and visual direction

## Review scope

Reviewed the public landing page, dashboard shell, dashboard overview, expense/goals/debt/history page patterns, and shared navigation/components. The review uses Vercel's Web Interface Guidelines and Anthropic's Frontend Design skill from their public GitHub repositories. Those skills informed this audit and the first implementation pass.

## Product experience findings

### Public landing page

- The headline sells a generic AI budgeting tool instead of Flowlary's distinct job: plan around income dates and manually record what actually happened.
- The page claims broad currency support, AI health scoring, and complete user control that the reviewed implementation does not consistently deliver.
- Fake social proof and invented brand marks weaken trust. Remove them instead of decorating the footer.
- The feature grid makes every feature equally important. Lead with the payday planning loop, then explain manual recording and optional summaries.
- The primary action is clear, but the page does not show how planning stays separate from recorded transactions.

### Signed-in app

- Dashboard overview emphasizes four summary cards and charts, but does not establish the difference between planned and recorded values early enough.
- Dashboard, expenses, debts, goals, and history repeat large dark gradient hero blocks, capsule labels, rounded cards, and colored glow effects. The repetition makes each section feel like a themed template rather than one coherent finance workspace.
- Page headings and action labels vary between “overview,” “workspace,” “management,” and promotional language. Use plain, consistent labels based on user tasks.
- The sidebar has an active page marker, but the desktop shell takes significant horizontal space and the mobile navigation requires careful reachability and focus review.
- Many pages rely on dense card grids and high-weight text. Use spacing and type hierarchy first; reserve strong color for status and the primary action.
- Search, filters, month selection, and export controls need clearer persistent state and accessible focus feedback. Empty states should offer a specific next action.
- Repeated `transition-all`, hover scaling, pulse dots, and entrance animations add motion without communicating a state change. Respect reduced motion and animate only the interaction that changed.
- Currency and dates should use the user's actual preferences consistently; current display paths mix MAD defaults, fixed MAD form labels, and earlier hardcoded formats.

## Visual direction

### Design tokens

- **Paper:** `#F5F4EE` for the main light canvas.
- **Ink:** `#172A25` for primary text and navigation.
- **Evergreen:** `#1F5B49` for the brand and primary action.
- **Lime:** `#C7DE78` for selected status and small highlights.
- **Line:** `#D9DED5` for quiet boundaries.
- **Type:** Manrope for navigation, body copy, forms, and financial figures; Newsreader for page and section headlines. Keep amounts tabular and aligned.
- **Layout:** Left-aligned editorial headlines and task summaries; compact lists for transactions; one strong primary action per view; use cards only when they group a real decision or state.
- **Principles:** Distinguish plan from record. Make the next user action obvious. Keep financial numbers calm and legible. Let color mean status, never decoration.

### First-pass wireframe

```text
Flowlary                                  Sign in  Create account

Plan your money around payday.
See what you expect, record what happened,
and choose what to do next.
[Start a plan]  [See how it works]

                 PLAN                         RECORD
                 Expected pay                 Income received
                 Bills to remember            Payment made
                 Goal target                  Contribution logged
                 Nothing posts automatically

One clear workflow: plan → record → review
```

## First implementation scope

The landing page is the first upgrade target because it establishes the promise and visual language. The first pass removes unsupported claims and fake proof, replaces the generic AI headline with the manual payday-planning job, and introduces the plan-versus-record distinction. The shared type system uses two locally bundled font families so production builds do not rely on Google Fonts network access.

## Next UI passes

1. Apply the design tokens and consistent heading/action language to dashboard, expenses, debts, goals, and history.
2. Improve mobile navigation, form focus/error behavior, reduced-motion support, and empty states.
3. Review the signed-in screens with the owner in an authenticated browser session and adjust using real data density.
4. Audit contrast and keyboard flows at the deployed viewport sizes before release.
