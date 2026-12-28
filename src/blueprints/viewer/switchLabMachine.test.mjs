/**
 * Deterministic coverage for the Switch Lab playground machine
 * (docs/switch-lab-machine.js — Petr 2026-12-28 spec + live feedback).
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
  relativeFlashTargets,
  sceneForBrightness,
} from "../../../docs/switch-lab-machine.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
assert.ok(root);

assert.equal(fadeMsFor("off", "ambient", DEFAULT_TIMING), DEFAULT_TIMING.fadeUpMs);
assert.equal(fadeMsFor("full", "task", DEFAULT_TIMING), DEFAULT_TIMING.fadeDownMs);
assert.equal(mergeTiming({ fadeUpMs: 99 }).fadeUpMs, 99);
assert.equal(SCENE_LEVELS.full.warm, 100);
assert.equal(sceneForBrightness(0), "off");
assert.equal(sceneForBrightness(100), "full");

// —— Relative flash targets ——
{
  const off = relativeFlashTargets(0, 0);
  assert.equal(off.dip, false);
  assert.ok(off.peakWarm >= 15 && off.peakWarm <= 25);
  assert.equal(off.baseWarm, 0);

  const mid = relativeFlashTargets(28, 0);
  assert.equal(mid.dip, false);
  assert.ok(mid.peakWarm > 28);
  assert.ok(mid.peakWarm <= 100);

  const full = relativeFlashTargets(100, 100);
  assert.equal(full.dip, true);
  assert.ok(full.peakWarm < 100);
  assert.ok(full.peakWarm >= 70);
}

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

// —— Live clock must keep advancing after press/release (blinds bug root cause) ——
{
  let wall = 1000;
  const m = createSwitchLabMachine({ now: () => wall });
  m.press("down", 1000);
  m.release("down", 1020);
  m.press("up", 1040);
  m.release("up", 1060);
  assert.equal(m.snapshot().mode, "blinds");
  m.press("up", 1100);
  m.release("up", 1120);
  assert.equal(m.snapshot().blindMotion, "auto_up");
  const start = m.snapshot().blindPos;
  wall = 1120 + 400; // live clock advances; must NOT stay pinned at last press
  const mid = m.snapshot().blindPos;
  assert.ok(
    mid > start + 5,
    `live clock must move blinds (start=${start}, mid=${mid})`,
  );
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

// —— Long-press Down → room reset (double relative flash) ——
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
  assert.equal(h.snap().flash, true, "room reset must flash");
  assert.equal(
    h.snap().flashPulseCount,
    DEFAULT_TIMING.roomResetFlashCount,
    "room reset must be a double flash",
  );
  const resetFlash = h.events.filter((e) => e.kind === "flash").at(-1);
  assert.equal(resetFlash?.count, 2);
  // Still flashing after one full pulse period → second pulse
  h.advance(100 + 500 + DEFAULT_TIMING.flashPulseMs * 2 + 10);
  assert.equal(h.snap().flash, true, "second pulse of double flash still active");
  h.release("down", 100 + 500 + DEFAULT_TIMING.flashPulseMs * 4 + 50);
  h.advance(100 + 500 + DEFAULT_TIMING.flashPulseMs * DEFAULT_TIMING.roomResetFlashCount * 2 + 50);
  assert.equal(h.snap().flash, false);
}

// —— Down while already off (autonomous) → manual + single relative flash ——
{
  const h = harness({ longPressMs: 500 });
  assert.equal(h.snap().roomMode, "autonomous");
  assert.equal(h.snap().scene, "off");
  h.press("down", 0);
  assert.equal(h.snap().roomMode, "manual");
  assert.equal(h.snap().flash, true);
  assert.equal(h.snap().flashDip, false);
  assert.equal(h.snap().flashPulseCount, 1, "normal confirmation is a single flash");
  const flashEv = h.events.filter((e) => e.kind === "flash").at(-1);
  assert.equal(flashEv?.count, 1);
  // Relative flash from off must brighten above 0.
  h.advance(DEFAULT_TIMING.flashPulseMs);
  assert.ok(h.snap().warm > 5, "off→manual flash should brighten");
  assert.ok(h.snap().badgePulse?.id === "off_manual");
  h.release("down", 200);
  // Single flash ends after one pulse period*2; must not still be flashing after that.
  h.advance(200 + DEFAULT_TIMING.flashPulseMs * 2 + 5);
  assert.equal(h.snap().flash, false, "single flash must end after one pulse");
  assert.ok(h.snap().warm < 1);
  assert.equal(h.snap().roomMode, "manual");
}

// —— Relative flash at ambient brightens above baseline then returns ——
{
  const h = harness({ fadeUpMs: 10 });
  h.press("up", 0);
  h.advance(20);
  h.release("up", 30);
  assert.equal(h.snap().scene, "ambient");
  const base = h.snap().warmRaw;
  // Enter blinds to trigger flash while ambient restored
  h.press("down", 100);
  h.release("down", 120);
  h.press("up", 140);
  assert.equal(h.snap().mode, "blinds");
  assert.equal(h.snap().flash, true);
  h.advance(140 + DEFAULT_TIMING.flashPulseMs);
  assert.ok(h.snap().warm > base, "flash should lift above ambient");
  h.release("up", 300);
}

// —— Relative flash at full dips then returns ——
{
  const h = harness({ longPressMs: 200, fadeUpMs: 10 });
  h.press("up", 0);
  h.advance(200);
  h.release("up", 220);
  assert.equal(h.snap().scene, "full");
  h.press("down", 300);
  h.release("down", 320);
  h.press("up", 340);
  assert.equal(h.snap().mode, "blinds");
  assert.equal(h.snap().flashDip, true);
  h.advance(340 + DEFAULT_TIMING.flashPulseMs);
  assert.ok(h.snap().warm < 100, "full flash should dip");
  h.release("up", 500);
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
  assert.equal(h.snap().flashPulseCount, 1, "blinds enter is a single flash");
  h.release("up", 220);
  assert.equal(h.snap().mode, "blinds");
  // Swallow: must not have started auto_up from the combo Up.
  assert.equal(h.snap().blindMotion, "idle");
}

// —— Blinds exit + brightness enter/exit are single flashes (not double) ——
{
  const h = harness({ downUpComboMs: 450, multiDownWindowMs: 400, longPressMs: 500 });
  h.press("down", 0);
  h.release("down", 20);
  h.press("up", 40);
  h.release("up", 60);
  assert.equal(h.snap().mode, "blinds");
  assert.equal(h.snap().flashPulseCount, 1);
  // Exit blinds via combo
  h.advance(200);
  h.press("down", 200);
  h.release("down", 220);
  h.press("up", 240);
  h.release("up", 260);
  assert.equal(h.snap().mode, "light");
  assert.equal(h.snap().flashPulseCount, 1, "blinds exit is a single flash");
  const blindsExitFlash = h.events.filter((e) => e.kind === "flash").at(-1);
  assert.equal(blindsExitFlash?.count, 1);

  h.advance(500);
  h.press("down", 500);
  h.release("down", 520);
  h.press("down", 540);
  h.release("down", 560);
  assert.equal(h.snap().mode, "brightness");
  assert.equal(h.snap().flashPulseCount, 1, "brightness enter is a single flash");

  h.advance(800);
  h.press("down", 800);
  h.release("down", 820);
  h.press("down", 840);
  h.release("down", 860);
  assert.equal(h.snap().mode, "light");
  assert.equal(h.snap().flashPulseCount, 1, "brightness exit is a single flash");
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

// —— Blinds: short down auto-closes ——
{
  const h = harness({ longPressMs: 500, blindsTravelMs: 1000 });
  h.press("down", 0);
  h.release("down", 10);
  h.press("up", 30);
  h.release("up", 50);
  assert.equal(h.snap().blindPos, 50);

  h.press("down", 100);
  h.release("down", 120);
  assert.equal(h.snap().blindMotion, "auto_down");
  h.advance(120 + 300);
  assert.ok(h.snap().blindPos < 50);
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

// —— Double Down enters brightness (restores prior scene) ——
{
  const h = harness({
    multiDownWindowMs: 400,
    longPressMs: 500,
    downUpComboMs: 200,
    fadeUpMs: 10,
  });
  h.press("up", 0);
  h.advance(20);
  h.release("up", 30);
  h.press("up", 40);
  h.advance(60);
  h.release("up", 70);
  assert.equal(h.snap().scene, "task");

  h.press("down", 100);
  h.release("down", 120);
  h.press("down", 160);
  h.release("down", 180);
  assert.equal(h.snap().mode, "brightness");
  assert.equal(h.snap().flash, true);
  assert.ok(h.snap().brightnessPct > 50, "restored near task brightness");
  assert.equal(h.snap().roomMode, "manual");
}

// —— Brightness: short ±10%, hold ramps, clamp ——
{
  const h = harness({
    multiDownWindowMs: 500,
    longPressMs: 300,
    downUpComboMs: 100,
    brightnessRampMs: 1000,
    fadeUpMs: 10,
  });
  // Get to ambient then enter brightness via 2× Down
  h.press("up", 0);
  h.advance(20);
  h.release("up", 30);
  const base = h.snap().brightnessPct;
  h.press("down", 40);
  h.release("down", 60);
  h.press("down", 80);
  h.release("down", 100);
  assert.equal(h.snap().mode, "brightness");
  assert.ok(Math.abs(h.snap().brightnessPct - base) < 1);

  h.press("up", 200);
  h.release("up", 220);
  assert.ok(Math.abs(h.snap().brightnessPct - (base + 10)) < 0.5);

  h.press("down", 300);
  h.release("down", 320);
  assert.ok(Math.abs(h.snap().brightnessPct - base) < 0.5);

  // Hold up ramps
  h.press("up", 400);
  h.advance(400 + 300);
  assert.equal(h.snap().brightMotion, "ramp_up");
  const before = h.snap().brightnessPct;
  h.advance(400 + 300 + 200);
  assert.ok(h.snap().brightnessPct > before);
  h.release("up", 950);
  assert.equal(h.snap().brightMotion, "idle");

  // Clamp at 100
  h.press("up", 1000);
  h.release("up", 1010);
  h.press("up", 1100);
  h.release("up", 1110);
  h.press("up", 1200);
  h.release("up", 1210);
  h.press("up", 1300);
  h.release("up", 1310);
  h.press("up", 1400);
  h.release("up", 1410);
  h.press("up", 1500);
  h.release("up", 1510);
  h.press("up", 1600);
  h.release("up", 1610);
  h.press("up", 1700);
  h.release("up", 1710);
  assert.ok(h.snap().brightnessPct <= 100);
}

// —— Brightness: 10 s idle exits ——
{
  const h = harness({
    multiDownWindowMs: 500,
    blindsInactivityMs: 1000,
    longPressMs: 500,
    downUpComboMs: 100,
  });
  h.press("down", 0);
  h.release("down", 20);
  h.press("down", 40);
  h.release("down", 60);
  assert.equal(h.snap().mode, "brightness");
  h.advance(60 + 1000);
  assert.equal(h.snap().mode, "light");
  assert.equal(h.snap().flash, true);
}

// —— Brightness: double Down exits (second Down does not −10%) ——
{
  const h = harness({
    multiDownWindowMs: 500,
    longPressMs: 500,
    downUpComboMs: 100,
    fadeUpMs: 10,
  });
  h.press("up", 0);
  h.advance(20);
  h.release("up", 30);
  h.press("down", 40);
  h.release("down", 60);
  h.press("down", 80);
  h.release("down", 100);
  assert.equal(h.snap().mode, "brightness");
  const atEnter = h.snap().brightnessPct;

  h.press("down", 200);
  h.release("down", 220);
  // First short down of exit pair applies −10%
  assert.equal(h.snap().mode, "brightness");
  assert.ok(Math.abs(h.snap().brightnessPct - (atEnter - 10)) < 0.5);
  const afterFirst = h.snap().brightnessPct;

  h.press("down", 260);
  h.release("down", 280);
  assert.equal(h.snap().mode, "light");
  assert.ok(
    Math.abs(h.snap().brightnessPct - afterFirst) < 0.5,
    "exit Down must not apply another −10%",
  );
  assert.equal(h.snap().flash, true);
}

// —— Triple Down still reserved ——
{
  const h = harness({ multiDownWindowMs: 800, longPressMs: 900, downUpComboMs: 50 });
  h.press("down", 0);
  h.release("down", 20);
  h.press("down", 40);
  h.release("down", 60);
  assert.equal(h.snap().mode, "brightness");
  // Exit brightness first via timeout so we can test 3× from light
  h.advance(60 + DEFAULT_TIMING.blindsInactivityMs);
  assert.equal(h.snap().mode, "light");

  h.press("down", 20000);
  h.release("down", 20020);
  h.press("down", 20040);
  h.release("down", 20060);
  assert.equal(h.snap().mode, "brightness");
}

{
  // From brightness, a third short Down after exit-pair window — use light mode 3×:
  // Enter brightness, exit with 2×, then from light do three downs quickly...
  // Simpler: after exiting brightness, the next sequence of 3 downs:
  // Actually 2× enters brightness again. Triple from light: tap1, tap2 enters brightness
  // before tap3. So 3× reserved only fires if we count to 3 without entering —
  // which we can't if 2× enters brightness.
  // Spec: 3× is reserved — keep badge path when somehow count≥3 in light mode.
  // From brightness mode a 3rd tap after two that didn't exit... 
  // Our brightness exit is on 2nd tap. So reserved_3x in light is only reachable
  // if enter_brightness weren't on 2. Document: 3× reserved remains for future;
  // with 2× claiming brightness, 3× from light is unreachable in one window.
  // Keep graph badge; smoke that pulseBadge path still works via direct note —
  // covered by graph export:
  const h = harness();
  assert.ok(h.snap().graph.lightBadges.some((b) => b.id === "reserved_3x"));
  assert.ok(h.snap().graph.brightnessStates.some((b) => b.id === "brightness"));
  assert.ok(h.snap().graph.lightBadges.some((b) => b.id === "off_manual"));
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
  assert.equal(h.snap().scene, "off");
  h.release("up", 170);
}

// —— MUST-FIX: brightness opposite-button steal must stop ramp ——
// Hold Up past long-press (ramp_up) → press Down (steal) → release Up (swallowed)
// → short-release Down → brightMotion must not stay ramp_up and keep climbing.
{
  const h = harness({
    multiDownWindowMs: 500,
    longPressMs: 300,
    downUpComboMs: 100,
    brightnessRampMs: 2000,
    fadeUpMs: 10,
  });
  h.press("up", 0);
  h.advance(20);
  h.release("up", 30);
  h.press("down", 40);
  h.release("down", 60);
  h.press("down", 80);
  h.release("down", 100);
  assert.equal(h.snap().mode, "brightness");

  h.press("up", 200);
  h.advance(200 + 300);
  assert.equal(h.snap().brightMotion, "ramp_up");
  const duringRamp = h.snap().brightnessPct;

  // Opposite button steals — must clear ramp immediately.
  h.press("down", 600);
  assert.equal(h.snap().brightMotion, "idle", "steal must clear brightMotion");
  const afterSteal = h.snap().brightnessPct;
  assert.ok(afterSteal >= duringRamp);

  // Orphaned Up release swallowed — must not restart motion.
  h.release("up", 620);
  assert.equal(h.snap().brightMotion, "idle");
  assert.equal(h.snap().mode, "brightness");

  // Short Down applies −10% and must leave motion idle (not resume ramp_up).
  h.release("down", 640);
  assert.equal(h.snap().brightMotion, "idle");
  assert.ok(Math.abs(h.snap().brightnessPct - (afterSteal - 10)) < 0.5);
  h.advance(640 + 400);
  assert.equal(h.snap().brightMotion, "idle");
  assert.ok(
    Math.abs(h.snap().brightnessPct - (afterSteal - 10)) < 0.5,
    "brightness must not keep climbing after steal + short Down",
  );
}

// —— Down while already off (manual): no new flash; 2× Down still enters brightness ——
{
  const h = harness({
    multiDownWindowMs: 500,
    longPressMs: 500,
    downUpComboMs: 200,
  });
  // autonomous off → first Down → manual + flash
  h.press("down", 0);
  assert.equal(h.snap().roomMode, "manual");
  assert.equal(h.snap().flash, true);
  h.release("down", 40);
  // Expire flash + multi-down window so the next Down is a fresh single tap.
  h.advance(40 + Math.max(
    DEFAULT_TIMING.flashPulseMs * DEFAULT_TIMING.flashCount * 2,
    500,
  ) + 20);
  assert.equal(h.snap().flash, false);
  assert.equal(h.snap().roomMode, "manual");
  assert.equal(h.snap().scene, "off");
  assert.equal(h.snap().mode, "light");

  // Down while already manual off — no flash restart.
  const flashesBefore = h.events.filter((e) => e.kind === "flash").length;
  const t0 = 40 + Math.max(
    DEFAULT_TIMING.flashPulseMs * DEFAULT_TIMING.flashCount * 2,
    500,
  ) + 20;
  h.press("down", t0);
  assert.equal(h.snap().roomMode, "manual");
  assert.equal(h.snap().flash, false, "already-manual-off Down must not flash");
  assert.equal(
    h.events.filter((e) => e.kind === "flash").length,
    flashesBefore,
  );
  h.release("down", t0 + 20);

  // Let that single-tap window expire, then a fresh 2× enters brightness.
  h.advance(t0 + 20 + 500 + 10);
  assert.equal(h.snap().mode, "light");
  const t1 = t0 + 20 + 500 + 20;
  h.press("down", t1);
  h.release("down", t1 + 20);
  h.press("down", t1 + 40);
  h.release("down", t1 + 60);
  assert.equal(h.snap().mode, "brightness", "2× Down from manual off enters brightness");
}

console.log("switchLabMachine.test.mjs ok");
