# Device ids for room 1.11

Nothing has been renamed. The current id is what the model uses today. The proposed id is Cody's pattern, for Petr to accept or change.

## Viewer labels

The inspector and the tree show the yaml **id** first (for example `C10-V`), then the localized IFC **Name**. The IFC `Tag` field is empty in today's export; the id is the findable tag people use in briefs and bindings. In the English locale, Czech Name prefixes such as `Vypínač` are shown as `Wall button` (see [PlanNotes.md](PlanNotes.md) cable codes). Code: `elementLabel` / `localizeElementName` in `src/blueprints/viewer/i18n.js`.

## Current scheme

The id is `C<cable>-<code>`. The cable number is also the property `CableNumber`. A second device of the same code on one cable gets `-1` or `-2`.

| Letter | Meaning |
| --- | --- |
| S | light (Soupis: Světlo) |
| V | one wall button |
| 2V | double button, Jung 532-4U |
| R | mmWave radar |
| M | door or window contact |
| E | ethernet socket |
| W | Wi-Fi access point |
| B | blind motor |

A copy added in the viewer edit mode gets the next free `C<cable>-<code>-<n>` ([EditMode.md](EditMode.md)).

Power sockets (`SOCK-`) have a current id and no cable number: the schedule has no row, and wiring is skipped. Cable 6 is `C6-V` + `C6-2V` (outdoor buttons). The west facade lamp keeps the parked id `LAMP-X-W` because plan mark `5(012)` conflicts with pendant cable 12. Cable 11 stays off the plan for now. The bed `BED-1.11` is 2000×1800 and is not a device id.

## Proposed scheme

`<room>-<type><n>`, counted inside the room. The cable number is only a property, because one cable can feed several devices.

This proposal is not accepted. A rename of a YAML `id` would change that element's IFC `GlobalId`, which Home will use as its join key. See [Home.md](../Home.md). Do not rename without preserving the `GlobalId`.

| Letter | Device |
| --- | --- |
| L | light |
| B | button |
| Z | power socket |
| D | data socket |
| P | presence (mmWave) |
| K | window or door contact |
| R | blind motor |
| AP | access point |

An exterior device is named from the room where its cable comes through the wall, with `X` before the type: `1.11-XL1`, `1.11-XB1`, `1.11-XR1`. A button on the corridor side of the bedroom door is not exterior, so it has no `X`.

## Side by side

| Current | Proposed | Where | Rule |
| --- | --- | --- | --- |
| C12-S | 1.11-L2 | ceiling | ceiling |
| C3-S | 1.11-L4 | bed | bed-edge |
| C14-W | 1.11-AP1 | ceiling | ceiling |
| SOCK-EN | 1.11-Z2 | wall | 750 |
| C4-2V | 1.11-B4 | wall | 821 |
| C5-S | 1.11-L3 | wall | 892 |
| SOCK-ES | 1.11-Z3 | wall | 750 |
| C1-2V | 1.11-B5 | wall | 821 |
| C2-S | 1.11-L5 | wall | 892 |
| C7-S | 1.11-L6 | strip | rail-up |
| C8-S | 1.11-L7 | strip | rail-down |
| C32-V-1 | 1.11-B2 | wall | 1350 |
| C9-R | 1.11-P1 | wall | in box |
| C32-M | 1.11-K1 | frame | frame |
| C32-V-2 | 1.11-B3 | corridor | 1350 |
| C10-V | 1.11-B1 | wall | 1350 |
| SOCK-N | 1.11-Z1 | wall | 300 |
| SOCK-N2 | 1.11-Z4 | wall | 371 |
| C13-E | 1.11-D1 | wall | 442 |
| C9-M | 1.11-K2 | frame | frame |
| C46-B | 1.11-XR1 | exterior | facade |
| C18-B | 1.11-XR2 | exterior | facade |
| C16-B | 1.11-XR3 | exterior | facade |
| LAMP-X-W | 1.11-XL1 | exterior | facade |
| C6-V | 1.11-XB1 | exterior | 1350 |
| C6-2V | 1.11-XB2 | exterior | 1350+71 |
