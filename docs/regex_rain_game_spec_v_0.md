# Regex Rain — Game Spec (v0.1)

## 1) Vision & Goals

**Pitch:** Matrix‑style falling text game where your **regex** powers fire “lasers” that zap matching substrings in real time.

**Primary goal:** Teach regex progressively via a fun, reactive arcade loop. Players unlock syntax in a curated order; levels require the newest concepts.

**Success criteria:**

- Playable in any modern browser (desktop & mobile) with no install; optional PWA install.
- Smooth at 60 FPS on mid‑tier devices; accessible and readable on small screens.
- Clear pedagogy: players learn, practice, and **apply** each concept within minutes.

---

## 2) Target Platforms & Distribution

- **Platform:** Web (ES2020+), responsive, landscape preferred.
- **Install:** **PWA** (Add to Home Screen); offline‑capable (service worker + cache).
- **Shareability:** Single URL; export/import save via JSON; optional ZIP of a static build for sideloading.
- **Input:** Keyboard first; on‑screen regex keypad for mobile (specials: `()[]{}.^$|?+*\`).

---

## 3) Game Modes

1. **Arcade (core):** Endless waves with adaptive difficulty.
2. **Lesson Runs:** Short, curated stages focused on a single syntax topic.
3. **Practice Lab:** Frozen time; paste custom text; live highlight; no scoring.
4. **Daily Challenge:** Seeded target set + global leaderboard (optional backend).

---

## 4) Core Game Loop

1. **Spawn:** Columns emit **Drops** (strings) with tags (e.g., `#email`, `#digits`, `#json`).
2. **Fall:** Each Drop descends at its own speed; speed variances drive difficulty.
3. **Player Action:** Type/edit regex; press **Enter** (or auto‑run mode) to compile & fire.
4. **Resolve:** Matches in visible region are **destroyed**; lasers animate from cannon to matches.
5. **Score:** Points for matches; streak & combo multipliers; penalties for misfires/invalid regex.
6. **Progress:** Clear quotas to finish a Level; survive to advance waves; unlock syntax.

---

## 5) Mechanics

- **Columns:** 4–10 lanes (responsive to width). Wider screens add lanes (configurable).
- **Drops:** Immutable string + style; may be split after partial destruction.
- **Visibility Window:** Only **visible substring** of a Drop is eligible for matching (clarity). Engine maps viewport y‑range → substring indices for evaluation.
- **Lasers:** Pure VFX; logic resolves instantly, VFX mirrors result.
- **Lives:** Lose one if a Drop reaches bottom with remaining targets; lose on 0.
- **Power‑ups (earned):** Slow time, freeze column, reveal‑hint (shows 1 correct pattern fragment), cleanse (clear non‑targets).
- **Errors:** Invalid regex → brief lockout + on‑editor lint with helpful message.

---

## 6) Learning Progression (Skill Tree → Unlock Order)

**Tier 0:** Literals, escape, dot, classes `[ ]`, ranges, negated classes, shorthands `\d \w \s`, anchors `^ $`, word boundary `\b`.

**Tier 1:** Quantifiers `* + ? {m,n}`, greedy vs lazy, grouping `()`, alternation `|`, precedence.

**Tier 2:** Backrefs `\1`, non‑capturing `(?:)`, named groups `(?<name> )`, flags (`i m s x`), line vs string anchors (`^/$` vs `\A/\Z`).

**Tier 3:** Lookarounds `(?= ) (?! ) (?<= ) (?<! )`, tempered dot `(?!END).*`.

**Tier 4:** Unicode `\p{…}`, grapheme `\X`, normalization considerations.

**Tier 5 (Performance):** ReDoS risks, atomic groups `(?> )`, possessive quantifiers `*+ ++ ?+`, anchoring for speed, pre‑checks.

**Tier 6 (Advanced/Optional):** Conditionals, subroutines/recursion, balancing groups, PCRE verbs.

Each **Level** features Targets that **require** the latest unlock(s); the HUD highlights newly unlocked syntax and offers 2–3 example hints.

---

## 7) Content Design

- **Targets:** Labeled patterns the player must eliminate (e.g., “dates in YYYY‑MM‑DD or MM/DD/YYYY”).
- **Distractors:** Confusers designed to break naive patterns (e.g., `2025-13-40`).
- **Generators:** Weighted grammar per tag. Example (pseudo‑BNF):

```
<date> := <iso> | <us>
<iso> := YYYY '-' MM '-' DD
<us>  := MM '/' DD '/' YYYY
```

- **Difficulty knobs:** spawn rate, fall speed, character density, column count, character set size, pattern ambiguity, proportion of distractors.

---

## 8) Level/Wave Schema (JSON)

```json
{
  "id": "L2Q3",
  "title": "Greed vs. Laziness",
  "unlocks": ["quantifiers", "lazy"],
  "columns": 6,
  "win": { "quota": 40, "timerSec": 120 },
  "lose": { "lives": 3 },
  "flags": "g",
  "powerups": ["slowTime"],
  "waves": [
    {
      "t": 0,
      "spawnPerMin": 90,
      "speedRange": [80, 160],
      "mix": [
        {"tag": "quoted", "weight": 4},
        {"tag": "jsonLike", "weight": 1},
        {"tag": "noise", "weight": 2}
      ],
      "targets": {
        "tag": "quoted",
        "must": "\".*?\"",
        "distractors": ["\"\\\"nested\"\\\"\"", "'single quotes'"]
      }
    }
  ]
}
```

**Notes:**

- `flags` defaults to `g`; levels may lock/force flags to teach concepts.
- `targets.must` expresses the **intended concept**, not the only solution. Validation checks *concept use* (see §12).

---

## 9) Scoring

- **Base:** +10 × (match length in chars) × difficulty factor.
- **Combo:** +n% per consecutive compile with ≥1 valid hit.
- **Accuracy:** −25 for invalid regex; −10 per misfire (0 hits).
- **Streak bonuses:** at 10/25/50 streaks.
- **Stars:** 1–3 stars per Level; thresholds tune progression gating.

---

## 10) UI/UX

- **Widescreen layout:**
  - Left: Score, lives, progress, active flags, mini‑cheat‑sheet.
  - Center: Stage (columns, drops, lasers).
  - Right: Regex editor + compile button, error panel, quick‑insert keypad.
- **Mobile:** Dock editor at bottom; large compile button; haptics on hit.
- **Readability:** Monospace fonts; adjustable font size; high‑contrast theme; motion‑reduction option (fade instead of fall).
- **Onboarding:** Tooltip coach marks for each unlock; pause overlay for short lessons.

---

## 11) Tech Architecture

**Client‑only first** (no mandatory backend):

- **Language:** TypeScript.
- **UI:** React + Tailwind.
- **Renderer:** Canvas 2D (baseline) with optional WebGL for VFX.
- **State:** Lightweight (Zustand or Redux Toolkit) + immer.
- **Workers:** Web Worker for regex execution and generation (keeps UI responsive).
- **Storage:** IndexedDB for saves; LocalStorage for quick prefs.
- **PWA:** Workbox for precaching; offline lessons.

**Module Boundaries:**

- `engine/loop` – fixed timestep; spawn/move/resolve.
- `engine/entities` – Columns, Drops, Lasers (object pool for perf).
- `engine/collision` – string index <-> screen pixel mapping.
- `regex/runtime` – compile/run sandbox (Worker); timeout & budget.
- `content/` – level JSON; generators; seeds.
- `ui/` – HUD, editor, menus.
- `telemetry/` (optional) – event buffer → POST when online.

**Main Loop (pseudo):**

```ts
const STEP = 1000/60;
let acc = 0, last = performance.now();
function frame(now){
  acc += now - last; last = now;
  while(acc >= STEP){
    spawn();
    moveDrops(STEP);
    resolveMatches(latestCompiledRegex); // see Worker flow
    acc -= STEP;
  }
  render();
  requestAnimationFrame(frame);
}
```

**Worker flow:**

- UI thread posts `{pattern, flags, visibleSlices:[{text, colId, startIdx}]}`.
- Worker: compile once; run matches per slice with **time budget** (e.g., 4–8 ms).
- On timeout: return partial + `timedOut:true` → UI shows “pattern too expensive” tip.

---

## 12) Regex Engine Strategy

- **Default:** JavaScript `RegExp` (ES2020). Pros: zero deps; good perf; supports lookbehind in modern browsers.
- **Advanced (toggle per Level):** PCRE2 or Oniguruma via WASM for features like atomic groups/recursion.
- **Safety:**
  - Compile cache keyed by `pattern+flags`.
  - Hard caps: pattern length, backtracking steps, and run time per slice.
  - Pre‑lint for common catastrophic constructions `(.+)+`, `(\w+\W+)+`.
  - Sandbox execution in Worker; abort via `Atomics` + `SharedArrayBuffer` or worker terminate.

**Concept validation:**

- Levels can **require evidence** of concept use (e.g., lookahead symbol present) while still accepting *any* correct solution.

---

## 13) Content Format (Generators)

**Tag config (YAML):**

```yaml
quoted:
  charset: "ASCII"
  distractorRate: 0.25
  rules:
    - '"[A-Za-z\s]{1,20}"'           # simple
    - '"(?:\\"|[^"\n]){0,30}"'    # escaped quotes
noise:
  rules:
    - '[A-Za-z0-9]{5,20}'
```

**Per‑Level overrides:** fall speeds, column count, palette, SFX.

---

## 14) Difficulty & Adaptation

- **Wave budget:** each minute increases spawn rate ± speed variance.
- **Adaptive:** track rolling accuracy and time‑to‑first‑hit; adjust distractor ratio and speeds within bounds.
- **Boss checks:** end‑of‑Tier stages enforcing new syntax (e.g., lookarounds only).

---

## 15) Accessibility

- High‑contrast & dark theme; colorblind‑safe palette; text size slider.
- Reduced motion; screen shake toggle; SFX volume + mute.
- Remappable keys; controller support (optional).
- Localized UI strings; supports Unicode content pools.

---

## 16) Persistence & Privacy

- **Saves:** IndexedDB → progress, settings, stars, custom lessons.
- **Cloud (optional):** Sign‑in with platform of choice for leaderboard sync.
- **Privacy:** No PII required; telemetry is opt‑in and anonymized.

---

## 17) Audio/Visual

- **Visuals:** Matrix‑like rain; per‑hit flash; subtle trail shaders; avoid photosensitivity triggers.
- **Audio:** Laser SFX, spawn chimes, star fanfare; dynamic mix based on density.

---

## 18) Testing

- **Unit:** string‑pixel mapping; generator outputs; regex lint rules; scoring.
- **Property‑based:** generators produce valid/distractor ratios; no impossible waves.
- **Perf:** 1000+ concurrent characters @ 60 FPS on baseline devices.
- **Cross‑browser:** Chromium, Firefox, Safari (desktop & mobile).
- **UX:** accessibility audits; small‑screen readability.

---

## 19) Roadmap (Phases)

**Phase A — MVP:** Arcade + Lesson Runs (Tier 0–1), JS RegExp, Canvas renderer, offline PWA.

**Phase B — Depth:** Lookarounds, named groups, adaptive difficulty, Daily Challenge.

**Phase C — Advanced:** Unicode, performance hardening, WASM engine toggle, community sharing of custom lessons.

---

## 20) Deliverables

- Static web build (PWA) + level/content JSON.
- Design assets: font, color palette, SFX pack.
- Documentation: Level authoring guide, regex concept checklist, QA test plan.

---

## 21) Acceptance Criteria (MVP)

- Loads offline after first visit; 60 FPS on desktop; ≥30 FPS on mid‑range phone.
- Clear at least one Level that **requires** quantifiers and one that **requires** alternation.
- Editor shows syntax errors; matches visibly zapped within 150 ms of compile.
- Progress persists locally; export/import save works.

---

## 22) Open Questions

- Should matches be allowed across **line breaks** within a single Drop? (default: yes, flag‑controlled)
- Do we allow cross‑**Drop** matches (multi‑line across columns)? (default: **no**; introduce special stages later)
- Should we gate advanced engines (PCRE2/Oniguruma) behind a toggle or auto‑enable per Tier?

---

## 23) Appendix — Example Lesson Briefs

- **L0: Anchors:** Clear only tokens at **start** of each line → require `^`.
- **L1: Classes:** Eliminate all hex color codes `#A1B2C3` → `[A-Fa-f0-9]{6}`.
- **L2: Laziness:** Remove quoted phrases shortest first → `".*?"`.
- **L3: Groups | Alternation:** Accept `cat|dog` across noisy text.
- **L4: Backrefs:** Catch doubled words `\b(\w+)\s+\1\b`.
- **L5: Lookahead:** Remove “foo” **only if** followed by digits `foo(?=\d)`.

— End of Spec —

