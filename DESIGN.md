# Design guide

Every screen in Setups Works Lab is built with [Setups Works UI](https://ui.setups.works/), and with nothing else. This page says how we use it here. For a component's props and examples, the library is the source.

- Rules for agents: https://ui.setups.works/docs/agents.md
- Everything in one file: https://ui.setups.works/llms-full.txt
- One component: `https://ui.setups.works/docs/components/<name>.md`
- One whole screen: `https://ui.setups.works/blocks/<name>.md`

## The look: paper and ink

Near-white paper, charcoal ink and one-pixel hairlines. Surfaces are flat. Colour carries meaning and is never decoration. No gradients, glow, glass or decorative animation.

## Before you build

1. **Look for a block.** If a whole screen is close to what you need, start from it.
2. **Look for a component.** Check `src/components/ui`, then the registry.
3. **Read its page,** then add it:

```bash
npx shadcn@latest add @setupsworks/<name>
```

The short name needs this in `components.json` (TASK-09 adds it):

```json
{ "registries": { "@setupsworks": "https://ui.setups.works/r/{name}.json" } }
```

4. **If nothing fits,** combine existing components in `src/features/<area>`. Do not write a new base component, and do not add another UI library.

## Exceptions

The library has no version of these. Keep them, and style the frame around them with our tokens.

| Keep | For |
|---|---|
| Monaco | Code editor |
| Sandpack | Web preview |
| `react-resizable-panels` | Workspace panes |
| Radix scroll area and slider | Where a native one does not do the job |
| Recharts | Charts that `day-chart` cannot draw, using `chart-1` to `chart-3` |
| Rich text editor | Admin blog and newsletter |
| Markdown renderer | Problem text, lessons and AI replies |
| `react-icons` | Brand logos only |
| Razorpay Checkout | Payment window |

All other icons come from `lucide-react`. Adding to this list needs a reason in the PR.

## Two profiles

| Profile | Use it for | Feels like |
|---|---|---|
| Workspace | Learner and public screens | Calm pages, cards, room to read |
| Operations | `/admin` | Dense tables, filters, keyboard first |

Colour, type and controls are the same in both. Only density and layout change.

## Which block to start from

| Screen | Start from |
|---|---|
| Dashboard | `workspace-home` |
| AI tools, mentor, interview | `assistant` |
| Notes | `note-editor` |
| Problem list, admin lists | `medicine-list` (list with search and edit) |
| Sign-in and register | `sign-in` |
| Onboarding | `welcome-setup` |
| Settings | `settings` |
| Admin overview | `operations-home`, `sales-dashboard` |
| Orders and billing | `sales-report` |

The names and figures inside blocks are made up. Replace all of them with real data.

## Colour

Use token names only. No hex values, and no Tailwind palette such as `bg-gray-100`, `bg-white` or `text-black`.

| Token | Use |
|---|---|
| `bg-paper` | The page |
| `bg-side` | Sidebar, table header |
| `bg-raised` | Cards, menus, dialogs |
| `bg-sunken` | Wells, disabled fields |
| `text-ink`, `text-ink-2`, `text-ink-3` | Main, secondary and label text |
| `text-ink-4` | Placeholders and decoration, never text people must read |
| `border-line`, `border-line-2`, `border-line-3` | Card edge, input edge, focused input |
| `bg-hover`, `bg-press` | Hover and pressed |
| `bg-accent`, `bg-accent-wash` | Links, progress and selection |
| `text-critical`, `text-success`, `text-warning` | Feedback, always with words or an icon |

**In this product:**

- Difficulty is a `Badge` that always shows its word: Easy green, Medium amber, Hard red.
- Verdicts show words and an icon: "Accepted", "Wrong answer", "Time limit exceeded".
- XP, streaks and badges stay quiet: a figure and a label. No confetti or glow.

## Type

- Geist for the interface. Geist Mono for code and figures. Instrument Serif (`font-brand`) for the product name only.
- Never smaller than 11px.
- Figures in columns use `tabular-nums`.

## Shape

- Radii: `rounded-ctl` for controls, `rounded-card` for cards, `rounded-dlg` for dialogs, `rounded-pill` for pills. Not `rounded-md` or `rounded-lg`.
- Cards have a hairline and no shadow. Only menus, popovers and dialogs use `shadow-pop`.

## Behaviour

- One main `<Button>` in a view. The rest are `outline` or `ghost`.
- A button says what it does: "Submit solution", "Save notes", not "OK".
- Use `use-confirm` before anything that cannot be undone, and `toast` for brief news. Never the browser's `alert`, `confirm` or `prompt`.
- Every control has a label, through `<Field label="…">` or `aria-label`.
- Dates use `date-picker`. Money and dates are shown through the library's `lib/format`.
- Every list and page has a loading, an empty and an error state.

## Words

- Sentence case everywhere. No exclamation marks and no emoji.
- Short and plain. An error says what happened and what to do next: "Couldn't run your code. Try again in a minute."

## Before you open a PR

- [ ] `npm run check:design` passes
- [ ] Right in light and in dark
- [ ] Right at 375px, with no sideways scrolling
- [ ] Every control can be reached and used by keyboard, and focus is visible
- [ ] Loading, empty and error states are there
- [ ] One main button in each view
- [ ] Screenshots are in the PR
