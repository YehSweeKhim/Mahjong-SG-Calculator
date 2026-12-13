# Mahjong SG: specification

Mahjong SG works out who pays whom after a hand of **Singapore Mahjong** and explains every way to win. It is a phone-friendly, offline-capable single-page React app (Vite) with no backend or accounts, published to GitHub Pages on every push to `main`.

**Starting a task?** Go to [Where to change things](#where-to-change-things) and follow the [Working agreements](#working-agreements).

**Contents:** [What the app does](#what-the-app-does) · [Getting started](#getting-started) · [Terms](#terms) · [Features](#features) · [Where to change things](#where-to-change-things) · [How the code is organised](#how-the-code-is-organised) · [The rules, as built](#the-rules-as-built) · [Design system](#design-system) · [Guide content and writing](#guide-content-and-writing) · [Tests](#tests) · [Build and deploy](#build-and-deploy) · [Working agreements](#working-agreements) · [Decisions and non-goals](#decisions-and-non-goals)

## What the app does

Settling a hand at a four-player table is slow and argued over: count the tai, apply the table's limit, add the instant payouts for gangs, animals and flowers, then convert to dollars under the table's stakes and house rules. This app does it in a few taps. It opens straight into the calculator (no sign-in, no session to set up) and shows its working by linking every tai line to the Guide. It keeps no running score: each hand stands alone. It supports Singapore rules only, kept in one module so another variant could be added later.

It has three parts:

- **Calculate**: `Build hand` (tap tiles; the app finds the best reading) or `Quick tai` (the table already agreed the tai). Both feed one red payout card.
- **Guide**: `Ways to win` (every way to earn tai, easiest first) and `How to play`.
- **Table settings**: stakes, tai limit and house rules, saved on the device.

## Getting started

Node's version is in `.nvmrc`. TypeScript is held at `~6.0` because typescript-eslint doesn't support 7 yet.

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on port 5173. If one is already running, use it; don't start a second |
| `npm test` | Run the tests once (`npm run test:watch` to watch) |
| `npm run typecheck` | Type check three projects: the app, the tests (which get Node's types), and `vite.config.ts` |
| `npm run lint` | ESLint |
| `npm run format` / `format:check` | Prettier, including Tailwind class sorting |
| `npm run coverage` | Tests plus a coverage floor (set in `vite.config.ts`) |
| `npm run build` | Type check, then build into `dist/` with the offline service worker |

**A change is done when** `typecheck`, `lint`, `format:check` and `test` all pass. If it changes how something looks, also view the affected screens at 320, 375 and 1440 px wide. Each commit runs lint-staged and a type check.

## Terms

Use these names, not "fan", "chow" or "kong".

| Term | Meaning |
| --- | --- |
| **Tai** (台) | The unit of hand value |
| **Max tai** | The table's limit on a hand: 5, 6, 8, 10 or 13 |
| **Chi 吃, Pong 碰, Gang 杠** | Three in a run (only from the player before you); three alike; four alike. A **Concealed Gang** (暗杠) is one you drew yourself. A Gang counts as one set |
| **Bonus tile** | One of 8 flowers or 4 animals. Set aside when drawn; adds tai or triggers an instant payout |
| **Zi Mo 自摸 (self-draw)** | Winning on a tile you drew yourself: +1 tai, and every opponent pays |
| **Shooter** | The player whose discard won the hand. With the *shooter pay* house rule they pay for everyone |
| **Instant payout** | Money paid straight away for a Gang, animal pair or flower set, win or not, and not limited by Max tai. Players call these "bites". **An Yao** 暗咬: held from the first tiles, so it pays double |
| **Seat wind, round wind** | Your seat (East, South, West, North) and the round's wind (East to start). A pong of either scores |
| **Table stakes** | What a tai is worth in money: a preset or custom amounts. **San Liu Ban** (三六半) is the rounded 30¢/60¢ table |
| **House rule** | A switch the table agrees on: shooter pay, Seven Pairs, Men Qing, wind pair in Ping Hu, gang discarder pays, An Yao |
| **Hand payout** | One completed hand's tai breakdown and what each player wins or owes |
| **Ping Hu 平胡** | Four Chis and a pair with no bonus tiles: 4 tai. With a bonus tile it is *Smelly Ping Hu* (臭平胡): 1 tai |

## Features

Paths are under `src/`. The nav bar reaches all three screens; these are the links between them:

```mermaid
flowchart TB
  CAL["Calculate<br/>(Build hand, Quick tai)"]
  WIN["Guide: Ways to win"]
  HOW["Guide: How to play"]
  TS["Table settings"]
  CAL -- "tai line: See rule" --> WIN
  WIN -- "Load in calculator" --> CAL
  HOW -- "Go to Quick tai" --> CAL
  HOW -- "Go to Table settings" --> TS
  TS -- "Examples" --> WIN
```

### Calculate (`features/calculator/`)

Both modes share the payout card. All calculator state is in `useCalculator.ts`, held in `App.tsx`, so visiting the Guide or settings doesn't lose your hand.

**Build hand** (`build-hand/`) stacks four things:
- **Your hand**: a rack of 14 slots (plus one per Gang) that fill as you tap. Chi, Pong and Gang sit on trays in the room of the slots they use, so adding one moves nothing. A finished hand is grouped into its sets and pair. The winning tile gets the red 胡 seal and can be changed with one tap. Every tile has a remove button, and there are `Undo` and `Clear`.
- **Compass**: a luopan dial that sets your seat wind (four medallions; yours is larger and tagged *You*) and the round wind (centre coin). Drag the needle or tap a medallion. It is laid out as at a real table, with East nearest you and play going anticlockwise. On a phone it folds away.
- **Add a Tile**: suits and honours, in modes `Tile`, `Chi`, `Pong`, `Gang` and `Concealed Gang`. A Chi on an 8 or 9 becomes 7-8-9. A tile greys out when all four are used.
- **Flowers & animals**: those that score for your seat get a gold dot. One line of advice below the tiles (`Hint.tsx`, `handAdvice.ts`) reacts to what you're doing and never moves the layout.

**Quick tai** (`quick-tai/`): buttons under the heading "How many tai?" (1 to the table's max) and steppers for instant payouts, which stop at what one hand can have.

**Robbed a Gang 抢杠** (+1 tai) is offered only where it can matter: on a win, or on a 0-tai hand where the +1 would make it one (`robbedGangCounts` in `CalculatorPage`). The tai chip says "tai limit reached" when the limit cuts the total. Seven flowers and a robbed eighth are paid like a win on a discard (the player you took the flower from is the shooter); all eight flowers are paid as a self-draw.

**Payout card** (`payout/`): a red packet showing the By discard / Self-draw switch, a tai chip, *You collect* and how it adds up. Underneath is a receipt: who pays (with share bars), the instant payouts (with an *Add to total* switch) and **How you scored**, whose lines link to the Guide while keeping your hand. Before the hand is complete the card shows tiles to go and anything already earned, and a complete hand that isn't a win shows the reason instead. Quick tai always has a payout. A win stamps the seal, counts the amount up and bursts coins; a hand at the tai limit adds a coin shower. On a phone the receipt folds behind *See who pays*.

### Table settings (`features/table-settings/`)

Six stakes presets plus Custom (two fields: "1 tai, each player" is what a player who didn’t throw the winning tile pays, and "1 tai, shooter or self-draw" is what the shooter pays, or each player on a self-draw, usually double), a tai-limit dropdown, the house-rule switches, and two charts: what you pay the winner at each tai, and what each instant payout pays. Saved on the device. Where the Guide explains a rule that has a switch, an **Examples** button opens it.

### Guide (`features/guide/`)

- **Ways to win**: cards grouped by theme, the most common group and card first, filtered `All | Winning hands | Bonus tai | Paid instantly`. A closed card reads in this order: the tai badge, name and Chinese name; a plain summary; the tiles that show it (a full hand always headed *Example hand*, or tile pictures that caption their own groups; Ping Hu, Full Colour and Half Colour also show the same hand with one thing changed); then any *Important* condition. An open card adds how to get it, *Good to know*, *See also* links and **Load in calculator**, which loads an example that scores only that rule, in its own seat and round, without touching your saved round.
- **How to play**: grouped cards (Before you start, On your turn, Winning, Next hand) with pictures and buttons to the screen a line talks about.
- **Search** matches English, Chinese and tai values; cards that only mention the term are listed separately.
- A *See rule* link in the calculator opens the Guide on that entry.

### App shell (`App.tsx`, `components/layout/`)

- **Navigation** (`AppHeader.tsx`): the top bar with `Calculate | Guide` and the stakes button, which opens Table settings. On a phone the two tabs are a solid bar floating at the bottom of the screen, each with an icon, and the current tab is in the red-packet look. There is no router; `App` holds the current tab.
- **Table pill** (`TablePill.tsx`): the capsule in the top bar with the seat and round coins, the win method ("By discard" or "Self-draw"), and the amount once the payout card scrolls away. Tapping a part scrolls to its control and rings it (`goToControl.ts`). Its ends are fully round on every screen (a softer 16px corner was tried on phones and dropped). The win part never has less than `px-1.5` of padding, even on the narrowest phone, so its label never touches the curved end.
- **Saved settings** (`hooks/useDeviceSettings.ts`, `lib/deviceSettings.ts`): stakes, tai limit, house rules and round wind live in `localStorage` (`mj_sg_settings_v1`). The round wind counts as one game: after 6 hours away, the app starts fresh (East round, East seat, empty hand).
- **Crash and loading screens**: `ErrorBoundary.tsx` shows `CrashScreen.tsx`, a flipped table of tumbling tiles. The loading screen is in `index.html`, styled by `styles/flipped-table.css`.
- **Offline**: a service worker precaches everything, so it works with no signal and installs to a home screen.
- **Motion** (`lib/motion.ts`, `styles/motion.css`): only to answer an action or celebrate a win, and off under `prefers-reduced-motion`.

## Where to change things

| To change... | Edit | Don't forget |
| --- | --- | --- |
| A tai value, or add a scoring pattern | `rules/hand/scoring.ts` (big hands in `specialHands.ts`, readings in `readings.ts`) | Its Guide entry. `guide.test.ts` fails if a scoring rule has no entry or the tai disagrees |
| Who pays what, or an instant payout | `rules/settlement.ts` (flowers and animals in `rules/bonus.ts`) | `InstantPayoutTable.tsx`, `payout/instantCopy.ts`, the Guide's instant cards |
| A stakes preset, tai limit or house-rule default | `rules/tableSettings.ts` | Saved settings must still load (`lib/deviceSettings.ts`) |
| How settings are saved, or when a new game starts | `hooks/useDeviceSettings.ts`, `lib/deviceSettings.ts` | `hooks/useDeviceSettings.test.ts` |
| A new house rule | `HouseRules` in `tableSettings.ts`, where it applies in `evaluateHand.ts` or `settlement.ts`, a row in `TableSettingsPage.tsx` | A test in the matching `rules/*.test.ts` |
| Guide card text, order or example | `rules/guide.ts` (`GUIDE_ENTRIES`; Ways to win order is `WAY_GROUPS`: similar cards side by side, the most common group and card first) | Tests score every example, so a wrong one fails |
| A How to play card | `rules/guide.ts` (category `howToPlay`) and `how-to-play/howToPlayContent.ts` (order and groups) | Pictures in `guide/pictures/` |
| Tiles pictured on a Guide card | `guide/pictures/LabelledTiles.tsx` | |
| The step-by-step picture of *Drawing your tiles* | `guide/pictures/DealPicture.tsx`, wired in `how-to-play/HowToLine.tsx` | The diagram stays put with its arrows under it. The numbered steps (`how-to-play/StepList.tsx`, from `rules/guide.ts`) sit beside it, or under it on a phone, and are the description: the step shown is tinted, so the picture adds no text of its own beyond a colour key and a screen-reader line. Under reduced motion each step shows its final state. |
| The hint under the tiles | `build-hand/handAdvice.ts` | |
| The compass | `build-hand/compass/`, `styles/compass.css` | `styles/compass.test.ts` |
| The payout card's look | `styles/payout-card.css`, `features/calculator/payout/` | |
| A colour, size, corner, shadow or spacing | `styles/palette.css` (value), `styles/theme.css` (class) | [Design system](#design-system); tests enforce it |
| Shared text or panel styling | `lib/typography.ts`, `lib/surfaces.ts` | `lib/tokens.ts` if you add a token name |
| Add a shadcn component | `npx shadcn@latest add <name>`, then restyle it in `components/ui/` | Change its `cn` import to `@/lib/utils`; `npm uninstall cn` if the CLI added that package |
| Tile art or app icons | `scripts/process-tiles.py` (source renders aren't in the repo); `node scripts/make-icons.mjs` | |
| A new screen | `features/<name>/` and a `Tab` in `App.tsx` | Only screens go in `features/`; shared pieces go in `components/` |
| Deploy, offline or security policy | `.github/workflows/`, `vite.config.ts` | |

## How the code is organised

```
src/
  main.tsx          entry point
  App.tsx           the shell: ties the header, saved settings, calculator and current screen together
  features/         the screens: calculator/, guide/, table-settings/
  components/       pieces shared by more than one screen
    ui/             shadcn/ui components, copied in and edited
    layout/         page structure: AppHeader, Panel, PageHeader, TablePill
    Tile.tsx  icons.tsx  WithChinese.tsx  GoButton.tsx  IconBadge.tsx  SlidingThumb.tsx  ErrorBoundary.tsx  CrashScreen.tsx
  rules/            the game itself: plain TypeScript, no React
    index.ts        the only door into this folder
    tiles.ts  bonus.ts  settlement.ts  tableSettings.ts  guide.ts  hand/
  hooks/            hooks used by App (useDeviceSettings, useTilt, useScrolled, ...)
  lib/              helpers: saved settings, animation, money, design roles
  styles/           CSS, plus the tests that guard it
  assets/           imported images (tile faces)
  test/             helpers shared by tests; never tests themselves
```

**How a hand becomes a payout.** Taps go through a reducer (`build-hand/state/`, plain logic, tested without a browser) into `useCalculator`, which holds the calculator's state. It calls the rules and hands the result to the payout card, which only displays it. `rules` knows nothing about React.

```mermaid
flowchart LR
  LS[("Saved settings<br/>localStorage")] <--> App
  App -- settings --> UC["useCalculator"]
  Taps["Tile taps"] --> RED["Hand reducer<br/>build-hand/state"] --> UC
  subgraph rules["rules (plain TypeScript)"]
    EH["evaluateHand"]
    QP["calculateQuickPayout"]
  end
  UC -- "tiles + settings" --> EH
  UC -- "agreed tai + settings" --> QP
  EH --> RES["Payout, or why it isn't a win"]
  QP --> RES
  RES --> CARD["Payout card"]
```

**Where code goes:**
- Import with `@/`, not `../` (lint enforces this). Use `./` only inside your own folder.
- Import rules code from `@/rules`, never from a file inside it.
- `features` may use `components`, `hooks`, `lib` and `rules`; `rules` imports nothing from the app; features don't reach into each other.
- Keep code beside its only user, and move it to a shared folder when a second place needs it. One component per file, named like the file. Don't make a folder for one file.

**Naming** follows the React, Tailwind and shadcn conventions:
- Components are `PascalCase.tsx`, named after what they export. Hooks start with `use`. Other modules are `camelCase.ts`. Folders and shadcn's `ui/` files are `kebab-case`.
- A test is `name.test.ts(x)` beside its file (`src/test/test-utils.ts` keeps the Testing Library name).
- CSS classes are `kebab-case` and say what they are (`receipt-card`, `seat-east`), with no one-letter or slang names. CSS variables spell their prefix out: `--font-size-*`, `--font-family-*`, `--border-radius-*`, `--box-shadow-*`, `--drop-shadow-*`. Tailwind's own names (`--text-*`, `--radius-*`, `--shadow-*`) are reserved for the roles in `theme.css`.
- Say "Chinese", not "zh" (the HTML `lang="zh"` code is the one exception), and "receipt", not "ledger".

**Money** is whole cents everywhere. A stakes step is `{ u, s }`: what a non-shooter pays at 1 tai, and the self-draw or shooter share. Each extra tai doubles both.

## The rules, as built

`rules/` is the code form of these rules and the Guide is the plain-words form. Where a decision departs from a source, it is listed under [Decisions and non-goals](#decisions-and-non-goals).

**Table settings**
- **Stakes** (non-shooter / self-draw, at 1 tai): `10¢/20¢`, `20¢/40¢`, `30¢/60¢` (San Liu Ban, a rounded 3/6 table), **`50¢/$1` (default)**, `$1/$2`, `$2/$4`, or custom whole-cent amounts.
- **Max tai:** 5 (default), 6, 8, 10 or 13. A hand needs at least 1 tai to win.
- **House rule defaults**, taken from a survey of Singapore rule sites: shooter pay off (everyone pays, the shooter paying more), Seven Pairs off, Men Qing on, wind pair in Ping Hu off, gang discarder pays off, An Yao on.

**Hands and tai**
- There are 148 tiles: 108 suited, 28 honours, 8 flowers (red and blue, numbered 1 to 4 for East to North) and 4 animals. A winning hand is 14 tiles plus one per Gang.
- `evaluateHand` tries every legal reading and takes the highest tai. The last tile added is the winning tile.
- Patterns and bonus tiles add up, then the total is capped at Max tai. Big hands keep their own value but are capped like any other.
- **Ping Hu** needs a pair that isn't your seat wind or a dragon, and on a discard win a two-sided wait.
- **Zi Mo** adds 1 tai, and **Men Qing** adds 1 if you took no discard, when it is switched on. Gangs and the dealer add none.
- Composite hands don't double count: Three Lesser Scholars and Four Lesser Blessings are 2 tai each, and a one-colour flower set is 2. Each animal is +1.
- **Seven Pairs** wins only by self-draw (pairs can't be claimed). **Hidden Treasure** needs a self-draw. Pongpong doesn't count alongside terminals. Thirteen Wonders and Eight Flowers pay as a self-draw. Three Great Scholars is an instant win when all three dragons are declared.

**Who pays** (`settlement.ts`; `u` and `s` are explained under Money above):

```mermaid
flowchart TD
  W{"How was it won?"}
  W -- "Self-draw" --> SD["Each opponent pays s"]
  W -- "Discard" --> H{"Shooter pay on?"}
  H -- "No" --> EP["Shooter pays s, the other two pay u each"]
  H -- "Yes" --> SP["Shooter pays 2u + s, the others pay nothing"]
```

**Instant payouts** are paid win or not and ignore Max tai. At `50¢/$1`:

| Event | Each payer pays | Most per hand |
| --- | --- | --- |
| Exposed Gang | $1 from each player (or $3 from the discarder alone, if that rule is on) | 4, shared with concealed Gangs |
| Animal or flower pair of yours: cat + rat, rooster + centipede, or both flowers of your seat's number | $1 from each player | 3, including pairs held from the start |
| Both flowers of another seat's number | $1, from that player only | 3 |
| Concealed Gang | $2 from each player | (shared, above) |
| All four flowers of one colour | $2 from each player | 2 |
| Any pair held in your first tiles (An Yao, if on) | double | (shared, above) |

`INSTANT_KINDS` in `settlement.ts` is the one list that orders these on every screen, most often met first. That order is a judgement of frequency, not a source's ranking.

**Sources.** Cite one when you change a rule. TheSmartLocal's *Mahjong rules Singapore* is the primary source for tai values. The others are singaporemahjong.com, singaporemahjongclub.com, sgmahjong.com, singaporemahjongrules.com, Seedly's probability guide, mahjongsingapore.blogspot.sg and Wikipedia's Singaporean scoring page. By these sources only Seven Pairs and Men Qing are optional.

## Design system

The look is **Lacquer & Jade**: colours and materials from a mahjong table (bone tiles, jade backs, cinnabar, brass, black lacquer), with no emoji. Fonts are Bricolage Grotesque for titles and amounts and Figtree for everything else, plus one font for all Chinese text (`--font-family-chinese`).

The app uses Tailwind v4 (without its Preflight reset; `base.css` is the reset) and shadcn/ui.

Every visual value is defined once, in layers, and **a test fails if code bypasses them**:

| Layer | File | Holds |
| --- | --- | --- |
| Raw values | `styles/palette.css` | colours, font sizes, corners, and shadows built from the colours |
| Classes | `styles/theme.css` | the names Tailwind turns into classes (`bg-card`, `text-body`, `rounded-box`, `shadow-raised`). Tailwind's own colours and sizes are removed |
| Shared styles | `lib/typography.ts`, `lib/surfaces.ts` | what a title, hint, panel, recessed block or red-packet button looks like |
| Token lists | `lib/tokens.ts` | the token names, which `cn()` (in `lib/utils.ts`) needs so it can tell conflicting classes apart. `typography.test.ts` checks them against `theme.css` |

Using it:
- **Font sizes** are the seven steps `caption` 12, `small` 13, `body` 14, `label` 15, `lead` 16, `title` 17 and `heading` 19 px. Display sizes (logo, big amounts) are on an allowed list in `typography.test.ts`.
- **Corners** are `rounded-panel` (24px, 20 on a phone), `-card` 16, `-box` 12 and `-chip` 8, or Tailwind's `-sm` and `-xs` for tiny details.
- **Colours** are never typed in components. Use a role (`bg-card`), an opacity (`bg-foreground/7`) or a named shadow. Only the logo, the compass needle and the stylesheets that draw objects (`compass.css`, `payout-card.css`, `tiles.css`, `table-pill.css`, `motion.css`) have their own shades. `flipped-table.css` keeps literal colours because the loading screen needs it before the app starts.
- **Spacing** is a step of Tailwind's scale (`p-3.5`), not `p-[14px]`. Build panels from `PANEL` and `PANEL_PADDING`, and recessed blocks from `INSET`.
- **Breakpoints:** `phone` under 521px, `tablet` under 721px (the nav moves to the bottom), `desktop` under 960px (columns stack). Use them as `max-tablet:` and so on.
- **Custom CSS** is imported by `styles/app.css` into the `components` layer, so a utility class on an element wins. Only `overrides.css` sits outside every layer.
- **Seat colours** follow the compass: East green, South red, West white, North black.

Traps to know about:
- Un-layered CSS beats every Tailwind utility. Put element resets in `@layer base`.
- Tailwind's `scale` is applied outside `transform`, so a `translate(-50%)` in `transform` grows with it. This once left the chosen compass seat 4px off-centre.
- Without Preflight, a `border-dashed` draws all four sides.

## Guide content and writing

Guide text and example hands are data in `rules/guide.ts`, one `GuideEntry` per card:

| Field | Shown |
| --- | --- |
| `name`, `localTerm`, `badge`, `summary` | On the closed card |
| `mustKnow` | On the closed card, as an *Important* block |
| `howToGet`, `watchOut` | On the open card (`watchOut` appears as *Good to know*, and must add something the summary doesn't; one case per line, shown as bullets when there are several and as a plain sentence when there is one) |
| `related`, `tips` | As *See also* links, each `{ id, why }` with a line saying why to look, and tip boxes |
| `example` | Loaded by **Load in calculator**; tests score it |
| `contrasts` | The example again with one thing changed, each shown under it with what it is worth: Ping Hu with a flower is Smelly Ping Hu (1 tai); Full and Half Colour as all Pongs add Pongpong Hu. Tests score each one |
| `alsoIds`, `alsoCalled` | Keep old rule ids and names working when cards are merged |
| `category`, `houseRule`, `tai` | Filters, the House rule tag, and a check that the tai matches the scoring code |

`guideEntry(id)` returns `undefined` for an unknown id; `requireGuideEntry(id)` throws, for ids written in code.

**Writing style.** Write for a beginner, in plain everyday words. Use sentence case and British spelling, and the Singapore terms with the Chinese beside them where it helps match a tile. Hand names keep Title Case. Say what to do and why it helps. Don't repeat what the closed card already says. Error messages say what happened and how to fix it, and never use a modal. Order cards by how often a player meets them.

**Moving between screens and cards.** A link is followed where the reader is, never by building a page again: a *See also*, *Why?* or *See rule* link updates the Guide in place (`GuidePage` follows `focusRuleId`, and `focusTaps` makes a second tap on the same card count): it switches tab if the card is on the other one, opens the card (what was open stays open), marks it, and glides to the top of a card, or the middle of a short How to play line, with `glideTo` in `lib/motion.ts`. That glide is longer for longer trips, cuts across most of a very long one, and needs scroll anchoring off, which `App.tsx` does on the Guide: a card opening above the reader would otherwise nudge the page and cancel the glide. A change of screen starts at the top (`startAtTop`), and the Guide's *Set your stakes / tai limit / who pays* buttons glide to that one setting in Table settings, which is tinted for a moment (`focus` and `data-setting` on `TableSettingsPage`). Check a change to any of this in the browser, link by link: measure the scroll per frame, and check the target is open, marked and in view.

**Wording rules for guide text, and for every other line the app shows** (hints, notes, switches, Table settings). Leave nothing to guess: say what “it”, “this” and “the third one” mean, say which end, which way and where on screen (“on the red card”, “in Build hand”), and give numbers (“+1 tai”, “19 stacks”). Name the thing instead of writing a bare “it”, “this” or “any” (“Go for this hand when…”, not “Try it when…”; “any flower or animal in your starting tiles”, not “any in your first tiles”). Use one phrase for one idea: *starting tiles* are the 13 each player holds once the deal is done, before any flower or animal is replaced (defined in *Drawing your tiles*, and spelled out in brackets wherever a rule depends on it, as An Yao does), and a set is *laid face up*, never “shown”. A pinyin term (Ping Hu, Smelly Ping Hu, Pongpong Hu, Zi Mo, Men Qing, An Yao, Chi, Pong, Gang) always has its Chinese beside it in running text, and `rules/guide.test.ts` checks that in the Guide; a card's *See also* button carries the card's Chinese too. The flower and animal pair payouts are *bites* (咬到); 吃 is only ever Chi. Words a reader must not miss go between `**` and `**` (`WithChinese` renders them bold, and search ignores the marks): use it for directions (**clockwise**, **anticlockwise**, **left**, **right**) and for words like **only** and **any**, and not for whole sentences. Every *See also* link carries a `why`, a line of 90 characters or fewer, and `rules/guide.test.ts` fails without one. A rule that has a direction, such as how tiles come off the wall, says it in the steps themselves, not only in the summary.

**One word for one thing**, as the app's own screens say it, enforced by `rules/guide.test.ts`: *tai limit* (Table settings), *shooter* (the receipt), *your seat’s wind* and *the round’s wind*, and ordinals under ten in words (fourth, eighth, also on the calculator's switch the Guide quotes). Hand names are Title Case everywhere, Table settings included (Seven Pairs). Chi, Pong and Gang carry their character every time they appear, except on the card about that very term. A card's name never holds Chinese: it goes in `localTerm`, so every card shows its name the same way.

**Chinese text** that sits beside English goes through `<WithChinese>` so the two line up. `chinese-alignment.test.tsx` fails if it doesn't.

## Tests

Vitest with jsdom and React Testing Library. A test sits beside the code it tests (`name.test.ts`). Tests of plain logic (`rules`, `build-hand/state`) start with `// @vitest-environment node`. Shared helpers live in `src/test/` and never contain tests: `test-utils.ts` drives the screens, `memoryStorage.ts` fakes saved settings, `hands.ts` has example hands. Test behaviour, not internals.

Two layers carry most of the weight:
1. **The rules**: tile limits, gang counts, flowers and animals, Ping Hu cases, the highest-tai reading, the 1-tai minimum, each house rule, and exact cent settlement for every preset, tai limit and win method. `guide.test.ts` scores every Guide example and checks every scoring rule has an entry.
2. **The whole app, rendered**: building hands, set modes, undo, switching modes, settings that survive a reload, coming back after a long break, tai lines opening the Guide, Load in calculator, and search.

Six guard tests in `src/styles/` (`colours`, `typography`, `spacing`, `compass`, `chinese-alignment`, `css-classes`) enforce the design rules above; `css-classes` fails if a class the stylesheets define is not used by the code, which is what a rename that missed one side looks like. They read CSS with `readFileSync`, because Vitest blanks CSS imports.

## Build and deploy

- **Dependency security:** `package.json` pins `glob` to 15.0.3 with an npm `overrides` entry, because `workbox-build` (the offline service worker, build time only) asks for a `glob` 11 that has two advisories, and npm's own suggested fix is to downgrade `workbox-build`. After a `vite-plugin-pwa` update that brings a patched `glob`, try removing the override and run `npm audit` and `npm run build` (the precache list must still have the same files). Dependabot opens update pull requests weekly (`.github/dependabot.yml`); GitHub's own *Dependabot alerts* are a repository setting, not a file in the repo.
- **Publishing:** a push to `main` runs `deploy.yml`, which builds with the Pages base path and publishes `dist/`. `checks.yml` runs on every push and pull request: format, lint, build, coverage, and `npm audit` (high or worse). Dependabot proposes updates weekly.
- **Security policy:** GitHub Pages can't send headers, so a plugin in `vite.config.ts` adds a content security policy to the page: own files only, inline styles allowed, no inline scripts. Adding an outside resource means editing it.
- **React Compiler:** the build memoizes components automatically (`babel-plugin-react-compiler`, set up in `vite.config.ts`), so a tap re-renders only what changed. It is off under Vitest, because coverage would count the branches it adds and fail the floors. Two rules follow: a component must not rely on being redrawn to notice something outside its own props (`SlidingThumb` takes `choice` for this), and state only one component uses stays in that component (`Receipt` in `CalculatorPage.tsx` holds whether the receipt is open), not in `useCalculator`. A change to either is checked in the browser at 4× CPU slowdown with the frame timings, not only by the tests.
- **Offline:** the service worker updates itself on the next visit and precaches the bundle, latin fonts and art.
- **Assets:** images the code imports go in `src/assets` (hashed names, so nothing goes stale). `public/` is only for files that must keep their name: `favicon.svg` and `icons/`.
- **Formatting:** Prettier, with its Tailwind plugin, which needs `tailwindPreserveWhitespace` or it joins class names.
- **shadcn:** `components.json` points at `src/styles/theme.css`, and its `tailwind.config` is empty because this is Tailwind v4.

## Working agreements

- **Tests first.** Write the failing test, then the change.
- **Check a rule against its sources and cite one** (see [The rules, as built](#the-rules-as-built)). Don't guess niche rules.
- **Ask before adding** anything listed under [Decisions and non-goals](#decisions-and-non-goals).
- **Say so when you depart from a tool's standard** (Tailwind, shadcn, Vite, React) and why, instead of doing it quietly.
- **Update this file** in the same change whenever behaviour, structure or a decision changes.
- **Git:** commit only when asked, and push only `main`, never `--all`.

## Decisions and non-goals

**Out of scope:** a multi-hand ledger or wind-rotation tracking, other rule variants, a per-tai stakes editor, 0-tai "chicken" hands, three-player mahjong, Joker tiles, camera input, native apps, accounts and sync.

**Found in sources and left out on purpose** (ask before adding): +1 for a last-tile or replacement-tile win, pay-all (*bao*) liability, Heavenly, Earthly, All Green and Nine Gates hands, minimum-tai options of 0 to 3, and the dealer-doubling variant.

**Decided:**
- All four animals count as two pairs, not a third payout.
- Four Lesser Blessings stacks with Half Colour.
- Another seat's flower pair is always paid (some rule sets make it optional).
- San Liu Ban is the rounded 30/60 table, not a whole-dollar one.
- *Good to know* appears in the Guide only where it adds something the card doesn't say.
