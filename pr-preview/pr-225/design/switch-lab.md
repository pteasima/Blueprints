# Switch Lab (playground)

Interactive Pages playground for the wall-switch grammar before it is locked into Home firmware / the vendored wasm machine.

Live page: [`/switch-lab.html`](../switch-lab.html) on the Pages hub (PR previews under `/pr-preview/pr-<N>/switch-lab.html`).

Source: Petr, 2026-12-28 (chat → Grok Bot / Cody), plus live-testing feedback the same day (blinds motion, relative flashes, brightness mode). This file is the written form of that prompt. The pure JS machine in `docs/switch-lab-machine.js` implements it for playtesting; the 3D viewer still runs Home’s C machine (`vendor/home-core/`, [Home.md](../Home.md)).

## Lighting scenes

| Scene | Intent | Channels (playground defaults) |
| --- | --- | --- |
| `OFF` | Dark | warm 0, cool 0 |
| `AMBIENT` | Weak warm | warm 28, cool 0 |
| `TASK` | Strong working light | warm 72, cool 38 |
| `FULL` | 100% both CCT channels | warm 100, cool 100 |

`open:` exact channel percents for Ambient / Task may change after playtesting.

## Up

- `OFF` + Up **pressdown** → `AMBIENT`.
- `AMBIENT` + Up **pressdown** → `TASK`.
- If Up is held past the long-press threshold from `OFF` or `AMBIENT`, continue to `FULL` (reaching `AMBIENT`/`TASK` first on pressdown is fine).
- `TASK` + Up **pressdown** waits:
  - release before long-press → `AMBIENT`;
  - hold ≥ long-press → `FULL`.
- `FULL` + Up **pressdown** → `TASK` (immediate; no further long-press to wait for).

Where possible, react on pressdown (do not wait for release). The TASK short-Up case is the deliberate exception.

## Fade speeds

- More light (`OFF→AMBIENT`, `AMBIENT→TASK`, `TASK→FULL`): fast fade (default **150 ms**).
- Less light (`FULL→TASK`, `TASK→AMBIENT`, `*→OFF`): slow fade (default **1400 ms**).

## Down

- Short Down → lights **OFF** (slow fade starts on pressdown) and the room is in **manual** override.
- If lights are already `OFF` and the room is still **autonomous**, short Down switches to **lights off (manual)** and plays a **relative flash** so the change is perceptible in the dark.
- If Up arrives within the Down→Up combo window, **cancel** the off fade, restore the prior scene, **relative flash**, and enter **Blinds mode**.
- Long-press Down → **Reset room**: clear manual exceptions / return the room to **autonomous** mode with a **double** relative flash (playground shows Manual override vs Autonomous). Detail of which exceptions clear: `open:` (Petr will explain later).
- **Double Down** within the multi-tap window → enter **Brightness mode** (relative flash; restores the scene the first Down had started to turn off).
- **Triple Down** → still **reserved** (playground pulses a badge only).

## Relative feedback flashes

Every mode / confirmation flash is relative to the **current** light level:

| Current level | Flash |
| --- | --- |
| Off (0%) | Pulse up to a subtle low brightness (~18%), then back to 0% |
| Ambient / Task / mid | Brighten ~+20% above current (clamped at 100%), then return |
| Full (100%) | Brief dip (~−18%), then return to 100% (so feedback stays visible) |

**Pulse count:**

| Event | Pulses |
| --- | --- |
| Autonomous-off → manual-off, blinds enter/exit, brightness enter/exit | **Single** relative flash (1 pulse) |
| Long-press Down → room reset to autonomous | **Double** relative flash (2 pulses) — distinct from normal confirmations |

## Blinds mode

Entered by Down then quickly Up (relative flash). The room preview highlights a clean rectangular window (badge + live %) — no zoomed bubble. Car-window gestures:

| Gesture | Effect |
| --- | --- |
| Short Up | Auto-run fully open, or **stop** if already moving |
| Short Down | Auto-run fully closed, or **stop** if already moving |
| Long Up (hold) | Jog open while held; stop on release |
| Long Down (hold) | Jog closed while held; stop on release |

Exit after **10 s** of inactivity (relative flash) or another Down→Up combo (relative flash). Playground shows a live inactivity bar.

Blind position in the playground is 0% = closed, 100% = open (`guess:` matches the viewer cloth percent in [blinds.md](blinds.md)).

## Brightness mode

Entered by **Double Down** (relative flash). Live brightness % is shown on the mode pill and in the room meta.

| Gesture | Effect |
| --- | --- |
| Short Up | +10% (clamped 0–100) |
| Short Down | −10% (clamped 0–100) |
| Hold Up | Ramp up continuously while held |
| Hold Down | Ramp down continuously while held |

Exit after **10 s** of inactivity (relative flash) or another **Double Down** (relative flash; the second Down of the exit pair does not apply another −10%). CCT mix is preserved from the scene that was restored on enter.

## Defaults (tunable in the page)

| Parameter | Default |
| --- | --- |
| Long-press | 500 ms |
| Down→Up combo | 450 ms |
| Multi-down window | 400 ms |
| Mode inactivity (blinds / brightness) | 10 s |
| Fade up | 150 ms |
| Fade down | 1400 ms |

## Not this page

- Home Live API, tokens, or private bindings — public repo.
- IFC geometry / held PRs for the house model.
- Replacing `vendor/home-core` until the grammar is agreed.
