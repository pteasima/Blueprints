/**
 * Deterministic coverage for the Switch Lab playground machine
 * (docs/switch-lab-machine.js — Petr 2026-12-28 spec).
 *
 * Run: node switchLabMachine.test.mjs
 */
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_TIMING,
  SCENE_LEVELS,
  createSwitchLabMachine,
  fadeMsFor,
  mergeTiming,
} from "../../../docs/switch-lab-machine.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
assert.ok(root);

assert.equal(fadeMsFor("off", "ambient", DEFAULT_TIMING), DEFAULT_TIMING.fadeUpMs);
assert.equal(fadeMsFor("full", "task", DEFAULT_TIMING), DEFAULT_TIMING.fadeDownMs);
assert.equal(mergeTiming({ fadeUpMs: 99 }).fadeUpMs, 99);
assert.equal(SCENE_LEVELS.full.warm, 100);

function harness(timing = {}) {
  let now = 0;
  const events = [];
  const m = createSwitchLabMachine({
    now: () => now,
    timing,
    onEvent: (e) => events.push(e),
  });
  return {
    m,
    events,
    set(t) {
      now = t;
    },
    /** Fire every timer due at or before `t`, advancing the pinned clock. */
    advance(t) {
      now = t;
      m.tick(t);
    },
    press(side, t) {
      if (t != null) now = t;
      return m.press(side, now);
    },
    release(side, t) {
      if (t != null) now = t;
      return m.release(side, now);
    },
    snap() {
      return m.snapshot();
    },
  };
}

// —— Up ladder: pressdown immediacy ——
{
  const h = harness();
  h.press("up", 0);
  assert.equal(h.snap().scene, "ambient");
  assert.equal(h.snap().roomMode, "manual");
  h.release("up", 50);

  h.press("up", 100);
  assert.equal(h.snap().scene, "task");
  h.release("up", 150);

  // TASK + Up waits for release → AMBIENT
  h.press("up", 200);
  assert.equal(h.snap().scene, "task");
  assert.equal(h.snap().taskUpPending, true);
  h.release("up", 250);
  assert.equal(h.snap().scene, "ambient");
}

// —— TASK + Up hold → FULL; FULL + Up pressdown → TASK ——
{
  const h = harness({ longPressMs: 500 });
  h.press("up", 0); // ambient
  h.release("up", 10);
  h.press("up", 20); // task
  h.release("up", 30);
  h.press("up", 40);
  assert.equal(h.snap().scene, "task");
  h.advance(40 + 500);
  assert.equal(h.snap().scene, "full");
  h.release("up", 600);

  h.press("up", 700);
  assert.equal(h.snap().scene, "task");
  // Holding after FULL→TASK must not bounce back to FULL on the same press.
  h.advance(700 + 500);
  assert.equal(h.snap().scene, "task");
  h.release("up", 1300);
}

// —— Long-press from OFF reaches FULL (via AMBIENT on pressdown) ——
{
  const h = harness({ longPressMs: 400 });
  h.press("up", 0);
  assert.equal(h.snap().scene, "ambient");
  h.advance(400);
  assert.equal(h.snap().scene, "full");
  h.release("up", 450);
}

// —— Long-press from AMBIENT reaches FULL ——
{
  const h = harness({ longPressMs: 400 });
  h.press("up", 0);
  h.release("up", 10);
  h.press("up", 20); // → task on the way… wait, ambient+up → task first
  // Re-read: "Long-press Up from OFF or AMBIENT also reaches FULL"
  // From AMBIENT: pressdown goes to TASK, then hold continues to FULL.
  assert.equal(h.snap().scene, "task");
  h.advance(20 + 400);
  assert.equal(h.snap().scene, "full");
  h.release("up", 500);
}

// —— Fade speeds ——
{
  const h = harness({ fadeUpMs: 150, fadeDownMs: 1400 });
  h.press("up", 0);
  assert.equal(h.snap().fadeDuration, 150);
  h.advance(200);
  h.release("up", 200);
  h.press("down", 300);
  assert.equal(h.snap().scene, "off");
  assert.equal(h.snap().fadeDuration, 1400);
  h.release("down", 350);
}

// —— Short Down → OFF on pressdown ——
{
  const h = harness();
  h.press("up", 0);
  h.release("up", 10);
  assert.equal(h.snap().scene, "ambient");
  h.press("down", 100);
  assert.equal(h.snap().scene, "off");
  h.release("down", 150);
  assert.equal(h.snap().scene, "off");
}

// —— Long-press Down → room reset ——
{
  const h = harness({ longPressMs: 500 });
  h.press("up", 0);
  h.release("up", 10);
  assert.equal(h.snap().roomMode, "manual");
  h.press("down", 100);
  h.advance(100 + 500);
  assert.equal(h.snap().roomMode, "autonomous");
  assert.equal(h.snap().scene, "off");
  assert.ok(h.snap().badgePulse?.id === "room_reset");
  h.release("down", 700);
}

// —— Down → Up combo enters blinds, restores scene, flashes ——
{
  const h = harness({ downUpComboMs: 450, longPressMs: 500 });
  h.press("up", 0);
  h.release("up", 10);
  h.press("up", 20);
  h.release("up", 30);
  assert.equal(h.snap().scene, "task");

  h.press("down", 100);
  assert.equal(h.snap().scene, "off");
  h.release("down", 140);
  h.press("up", 200); // within combo window
  assert.equal(h.snap().mode, "blinds");
  assert.equal(h.snap().scene, "task", "prior scene restored");
  assert.equal(h.snap().flash, true);
  h.release("up", 220);
  assert.equal(h.snap().mode, "blinds");
  // Swallow: must not have started auto_up from the combo Up.
  assert.equal(h.snap().blindMotion, "idle");
}

// —— Blinds: short up auto-opens; short up while moving stops ——
{
  const h = harness({ longPressMs: 500, blindsTravelMs: 1000 });
  // enter blinds
  h.press("down", 0);
  h.release("down", 20);
  h.press("up", 40);
  h.release("up", 60);
  assert.equal(h.snap().mode, "blinds");
  assert.equal(h.snap().blindPos, 50);

  h.press("up", 100);
  h.release("up", 120);
  assert.equal(h.snap().blindMotion, "auto_up");
  h.advance(120 + 200);
  const mid = h.snap().blindPos;
  assert.ok(mid > 50 && mid < 100);

  h.press("up", 400);
  h.release("up", 420);
  assert.equal(h.snap().blindMotion, "idle", "short press stops travel");
}

// —— Blinds: long up jogs while held ——
{
  const h = harness({ longPressMs: 300, blindsTravelMs: 1000 });
  h.press("down", 0);
  h.release("down", 10);
  h.press("up", 20);
  h.release("up", 40);

  h.press("up", 100);
  h.advance(100 + 300);
  assert.equal(h.snap().blindMotion, "jog_up");
  const before = h.snap().blindPos;
  h.advance(100 + 300 + 200);
  assert.ok(h.snap().blindPos > before);
  h.release("up", 700);
  assert.equal(h.snap().blindMotion, "idle");
}

// —— Blinds inactivity timeout exits with flash ——
{
  const h = harness({
    downUpComboMs: 450,
    blindsInactivityMs: 1000,
    longPressMs: 500,
  });
  h.press("down", 0);
  h.release("down", 10);
  h.press("up", 30);
  h.release("up", 50);
  assert.equal(h.snap().mode, "blinds");
  h.advance(50 + 1000);
  assert.equal(h.snap().mode, "light");
  assert.equal(h.snap().flash, true);
}

// —— Blinds Down→Up exits ——
{
  const h = harness({ downUpComboMs: 450, longPressMs: 500 });
  h.press("down", 0);
  h.release("down", 10);
  h.press("up", 30);
  h.release("up", 50);
  assert.equal(h.snap().mode, "blinds");

  h.press("down", 100);
  h.release("down", 120);
  h.press("up", 140);
  assert.equal(h.snap().mode, "light");
  h.release("up", 160);
}

// —— Double / triple Down reserved badges ——
{
  const h = harness({ multiDownWindowMs: 400, longPressMs: 500, downUpComboMs: 200 });
  h.press("down", 0);
  h.release("down", 40);
  h.press("down", 80);
  h.release("down", 120);
  assert.equal(h.snap().badgePulse?.id, "reserved_2x");

  h.press("down", 160);
  h.release("down", 200);
  // Third within window after reset of count on 2× — count restarts at 1 on first
  // after 2× cancelled combo. Need three in one window:
}

{
  const h = harness({ multiDownWindowMs: 800, longPressMs: 900, downUpComboMs: 50 });
  // Three short downs in one window
  h.press("down", 0);
  h.release("down", 20);
  h.press("down", 40);
  h.release("down", 60);
  assert.equal(h.snap().badgePulse?.id, "reserved_2x");
  h.press("down", 80);
  h.release("down", 100);
  assert.equal(h.snap().badgePulse?.id, "reserved_3x");
}

// —— Tunable timing via setTiming ——
{
  const h = harness({ longPressMs: 500 });
  h.m.setTiming({ longPressMs: 200 });
  h.press("up", 0);
  h.advance(200);
  assert.equal(h.snap().scene, "full");
  h.release("up", 250);
  h.m.resetDefaults();
  assert.equal(h.snap().scene, "off");
  assert.equal(h.m.getTiming().longPressMs, DEFAULT_TIMING.longPressMs);
}

// —— MUST-FIX: Down steals Up hold must clear taskUpPending ——
// TASK → hold Up (pending) → Down → release Down → orphaned Up release stays OFF.
{
  const h = harness({ longPressMs: 500, downUpComboMs: 450 });
  h.press("up", 0);
  h.release("up", 10);
  h.press("up", 20);
  h.release("up", 30);
  assert.equal(h.snap().scene, "task");

  h.press("up", 40);
  assert.equal(h.snap().taskUpPending, true);
  h.press("down", 60);
  assert.equal(h.snap().scene, "off");
  assert.equal(h.snap().taskUpPending, false);
  h.release("down", 80);
  h.release("up", 100);
  assert.equal(h.snap().scene, "off", "orphaned Up release must not revive AMBIENT");
  assert.equal(h.snap().mode, "light");
}

// —— MUST-FIX: overlapping Down→Up must not start blinds auto_down ——
// Hold Down, press Up (enter blinds) while Down still held, then release Down.
{
  const h = harness({ downUpComboMs: 450, longPressMs: 500 });
  h.press("up", 0);
  h.release("up", 10);
  assert.equal(h.snap().scene, "ambient");

  h.press("down", 100);
  assert.equal(h.snap().scene, "off");
  // Overlap: Up while Down still held
  h.press("up", 150);
  assert.equal(h.snap().mode, "blinds");
  assert.equal(h.snap().blindMotion, "idle");
  h.release("down", 180);
  assert.equal(
    h.snap().blindMotion,
    "idle",
    "overlapping Down release must not start auto_down",
  );
  h.release("up", 200);
  assert.equal(h.snap().blindMotion, "idle");
  assert.equal(h.snap().mode, "blinds");
}

// —— Orphaned opposite-side releases in general (Up steals Down mid-hold) ——
{
  const h = harness({ longPressMs: 800, downUpComboMs: 50 });
  h.press("up", 0);
  h.release("up", 10);
  assert.equal(h.snap().scene, "ambient");
  // Down starts off; before long-press reset, Up arrives outside combo → light Up
  h.press("down", 100);
  assert.equal(h.snap().scene, "off");
  h.advance(100 + 60); // combo expired
  h.press("up", 200); // steals Down hold → ambient on pressdown from off
  assert.equal(h.snap().scene, "ambient");
  h.release("down", 220); // orphaned Down must not re-off or multi-tap
  assert.equal(h.snap().scene, "ambient");
  h.release("up", 240);
  assert.equal(h.snap().scene, "ambient");
}

// —— Overlapping Down→Up exit from blinds must swallow Down release ——
{
  const h = harness({ downUpComboMs: 450, longPressMs: 500 });
  h.press("down", 0);
  h.release("down", 10);
  h.press("up", 30);
  h.release("up", 50);
  assert.equal(h.snap().mode, "blinds");

  h.press("down", 100);
  h.press("up", 130); // exit while Down still held
  assert.equal(h.snap().mode, "light");
  h.release("down", 150);
  assert.equal(h.snap().mode, "light");
  assert.equal(h.snap().scene, "off"); // prior scene before enter was off path… restored on enter was off's beforeDown
  h.release("up", 170);
}

console.log("switchLabMachine.test.mjs ok");
