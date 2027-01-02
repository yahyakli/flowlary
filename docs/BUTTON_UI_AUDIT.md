# Website button UI audit

Reviewed the shared button and custom controls against Vercel's [Web Interface Guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines). This is a source review. Browser and device checks remain useful for final visual approval.

## Changes made

- Shared buttons use a consistent rounded shape, larger default spacing, explicit transition properties and reduced motion support.
- Global keyboard focus outlines cover native buttons, links and controls with button roles. Touch controls use manipulation behavior.
- Dashboard transaction and goal actions have larger hit areas. Goal actions also appear when keyboard focus enters the group.
- The scroll to top control respects reduced motion and leaves the keyboard tab order while hidden.

## Remaining findings

- `src/components/goals/AddGoalDialog.tsx:177` and `src/components/expenses/AddExpenseDialog.tsx:173` use different colors, scale effects and custom button sizing. Align these triggers with the shared button variants while retaining category colors as accents.
- `src/components/goals/AddGoalDialog.tsx:313` color choices need a visible selected indicator beyond color alone.
- Dialogs and dashboard cards contain custom motion and controls. Review light and dark themes, keyboard focus, Arabic layout and narrow screens when updating each component.
