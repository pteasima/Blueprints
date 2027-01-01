# Remembered visibility, camera, the Enclosure group and locks

Source: Petr, 2026-11-19 (Cody chat, after the visibility plan):

- "proceed on remembering state locally (doesn't get reflected in URL, as that would be super verbose)"
- "add an "enclosure" group (or whatever you would call it) that includes, walls, windows, doors"
- "I also envision a lock feature where I can e.g. lock the enclosure group from being hidden. Im not sure how the UI would look, suggest something. For now, my usecase would be locking enclosure group and leaving it so forever, but make this generic if you can."

Code: `src/blueprints/viewer/visibilityState.js` (pure, tested in `visibilityState.test.mjs`) and `cameraState.js` (tested in `cameraState.test.mjs`), wired in `main.js`, `ifcHide.js` and `ifcInspector.js`.

## Remembered state

The viewer keeps one `localStorage` entry per model, `blueprints.visibility.<model>`, on that device and browser:

- every Parts leaf's opacity (cables and on-demand layers such as Gridfinity included), the leaves detached from their group slider, and the group sliders' last values;
- the locks;
- the IFC inspector's hides ("Hide", "Hide all others").

It is written a moment after each change and on page hide, and put back when the model loads. Nothing goes into the URL. An explicit `?cables=1` / `?cables=0` / `?gridfinity=0` still wins on load, and `?scene=` still applies its scene on top. A viewer version that changes the shape bumps `v`; an unknown version is ignored. Version 2 (2026-11-20) dropped the room isolate (Petr: "remove "only this room feature", not needed anymore with how fast this is") and starts on-demand layers on; a version-1 entry still loads, minus its on-demand layer opacities (they were 0 only because version 1 started those layers off).

**Reset visibility** (button at the bottom of Parts) clears the entry and restores the defaults: every part on including Gridfinity, cables off, no inspector hides, and only the model's default locks.

## Remembered camera

The viewer also keeps one `localStorage` entry per model, `blueprints.camera.<model>`, on that device and browser (Petr, 2026-11-20: "make it remember last camera position locally. No need for a reset button, as I can use scenes to reset."):

- the camera position and orbit target;
- the mode (orbit or first-person walk) and, in walk mode, the person height;
- for a fitted view, its lens offset and whether it should still refit automatically.

A remembered camera that is exactly one of the earlier fixed-distance presets is replaced by the new fitted preset. Cameras the user moved themselves are restored as saved.

It is written when an orbit or pan ends, a moment after other camera moves, and on page hide, and put back when the model loads. Nothing goes into the URL. An explicit `?scene=` that names a known scene still wins on load and applies that scene's camera; with no such parameter the remembered pose is used, falling back to the default isometric view. Applying a scene or a built-in view (Iso, Front, Side, Top) just moves the camera, and that new pose then becomes the remembered one. Corrupt values, an unknown version, or a pose far outside the model are ignored.

There is no reset button for the camera: pick a scene or a built-in view to go back to a known pose. Reset visibility does not clear the camera entry.

## Fixture edits are not remembered

Unlike visibility and the camera, fixture and cable-route edits in Edit mode are only for this visit (Petr, 2026-11-22: "Lets make it so that website refresh cancels edits. If possible, ask to confirm before leaving or refreshing the page" / "only ask where there are unsaved edits"). They are not written to `localStorage`. A refresh or a new visit shows the model as exported. If there are unsaved edits, the browser asks before leaving or refreshing. On load, any leftover `blueprints.fixtureEdits.*` keys from before this change are removed, so an old edit cannot move a fixture on top of a newer model. Visibility, locks and the camera are unchanged. Export, Share, Copy and Download still write the same JSON patch. See [docs/electrical/EditMode.md](../electrical/EditMode.md).

## Enclosure

`ground_floor`'s first Parts group, formerly "Shell", is now **Enclosure** (cs "Obálka"): masonry (walls), glazing (windows) and doors (`models/ground_floor/` `part_groups`). Its slider toggles all three; each leaf keeps its own slider. Other models keep their "Shell".

Enclosure is **locked by default** (`"locked": true` on the group in `ground_floor.parts.json`), since Petr's use is to lock it and leave it. Reset brings that lock back. Unlock it with its padlock to hide walls.

## Locks

**UI.** Every Parts row (group or leaf) ends in a padlock button, 44 pt square, at the right edge:

- open padlock, faint grey: unlocked; tap to lock;
- closed padlock, accent blue: locked by this row; tap to unlock;
- closed padlock, dimmed blue: locked because its group is locked; inert (unlock the group).

A locked row's slider is dimmed and does not respond. In the IFC inspector, a locked row shows a 🔒 at its right; the row's long-press menu has **Lock** / **Unlock**, so any spatial row, IfcGroup or element can be locked too (stored as `ifc:<GlobalId>`). An inspector lock covers the element, everything contained in or aggregated under it, and the members of a locked IfcGroup.

Why a padlock per row: it is the familiar layer-lock from CAD and design tools (AutoCAD, Figma, Illustrator), it sits where the eye already is (the row being protected), it needs no extra mode or screen, and the three states read at a glance. A separate "locked items" list was considered and rejected: one more place to look for a feature Petr sets once.

**Meaning.** A lock freezes visibility. A locked item keeps the opacity it had when locked, and nothing else changes it: not its group's slider, not a scene, not Iso/Front/Side/Top, not the inspector's Hide or Hide all others. Its own slider is disabled until it is unlocked. Only Reset overrides locks (it puts the defaults back). Locks persist with the rest of the state.

Implementation: a locked Parts leaf is skipped by `setPartOpacity` (unless `force`), `setGroupOpacity`, Sync and the built-in views. `ifcHide.createVisibility` takes `isLocked` and never adds a locked element; `applyInspectorVisibility` also keeps any element with a mesh on a locked leaf drawn, so a lock taken after a hide brings it back.
