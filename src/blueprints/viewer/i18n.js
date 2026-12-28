/**
 * Czech / English UI strings for the WebGL viewer.
 * CAD mesh ids stay stable; only display labels go through t().
 */

export const LOCALE_KEY = "blueprints.locale";

/** @typedef {"en" | "cs"} Locale */

const PART_EN = {
  shell: "Shell",
  enclosure: "Enclosure",
  electrical: "Electrical",
  switch: "Switches",
  sensor: "Sensors",
  outlet: "Outlets",
  actuator: "Actuators",
  blind: "Blinds",
  cables: "Cables",
  "panel-schematics": "Panel schematics",
  slopes: "Slopes",
  soffit: "Soffit",
  kitchen_prewall: "Kitchen pre-wall",
  bass_traps: "Bass traps",
  furniture: "Furniture",
  hood_shelf: "Hood shelf",
  hood_shelf_box: "Shelf box",
  hood_shelf_post: "Post, continues to the rafter",
  hood_shelf_rail: "Frame rail 20×20",
  hood_shelf_casing: "Exhaust casing Ø300",
  hood_shelf_hood: "Hood (placeholder)",
  hood_shelf_led: "LED panel 300×1200",
  hood_shelf_planter: "Planter",
  interior: "Interior",
  cabinet: "Cabinets",
  gridfinity: "Gridfinity baseplates",
  worktop: "Worktop",
  hob: "Hob",
  appliance: "Appliances",
  sink: "Sink",
  rug: "Rug",
  light: "Lights",
  door: "Door",
  other: "Other",
  floor: "Floor",
  masonry: "Masonry",
  column: "Column",
  venec: "Ring beam",
  eps: "EPS",
  plaster: "Plaster",
  wall_plate: "Wall plate",
  rafters: "Rafters",
  roofing: "Roofing build-up",
  plenum_wool: "Mineral wool λ 0.039",
  racking_strap: "Racking strap",
  tie_rod: "Tie rod Ø14",
  slope_light: "Slope spotlight",
  pocket_frame: "Pocket-door frame",
  wall_gkf: "GKF plasterboard",
  glazing: "Glazing",
  slope_naturheld_140: "NaturHeld 140",
  slope_gkf: "GKF plasterboard",
  slope_cd: "R-CD 60/27",
  slope_zaves_krokvovy: "Rafter hanger 150",
  slope_nastavec: "Rafter extension 230",
  slope_trmen: "Direct bracket 65",
  slope_foil: "Jutafol N AL 170 Speciál",
  eave_ud: "UD 28/27 on the wall plate",
  vapour_brake_tape: "Vapour brake bond tape",
  eave_acrylic: "Acrylic bead (planned cut)",
  joint_screw: "Screws",
  slope_direct_hanger: "Direct hanger 200",
  slope_nonius: "Nonius 440",
  slope_batten: "Timber batten 60/40",
  false_rafter: "False rafter 100/100",
  subframe_plate: "OSB/3 plate 22 × 400",
  top_joint_plate: "OSB/3 splice plate 100×300",
  seat_bearer: "Seat bearer 80/140",
  side_board: "Side board 60/240",
  soffit_naturheld_140: "NaturHeld 140",
  soffit_mineral_wool: "Mineral wool λ 0.039",
  soffit_ud: "UD channel",
  soffit_gkf: "RF plasterboard 12.5 on the soffit lid",
  soffit_osb: "OSB 18 soffit lid",
  soffit_gkb: "GKB plasterboard (soffit underside)",
  soffit_rail: "Spruce rail 45×70",
  soffit_rib: "Spruce rib 40×60",
  soffit_sill: "Spruce bottom rail 40×60",
  kitchen_prewall_pouzdra: "Kitchen pre-wall (pocket frames)",
  kitchen_prewall_bass: "Kitchen pre-wall (bass trap)",
  soffit_cd: "CD Rigips 60×27",
  soffit_nonius: "Nonius 440",
  soffit_duct: "Spiral duct Ø160",
  bass_mineral_wool: "Mineral wool λ 0.039",
  bass_gkb: "GKB plasterboard",
  bass_cw: "CW stud",
  bass_uw: "UW track",
  bass_strut: "CW strut to wall",
  bass_angle: "Wall angle",
  bass_anchor: "Anchor into the block",
  bass_tape: "Sealing tape",
  bass_acrylic: "Acrylic joint",
  bathroom: "Bathroom 1.20",
  tile: "Tiles",
  grout: "Grout",
  drain: "Floor drain",
  fixture: "Sanitary fixture",
  prewall: "Pre-wall",
  screen: "Shower screen",
  profile: "Sloped edge profile",
  vanity: "Vanity cabinet",
};

const PART_CS = {
  shell: "Obálka",
  enclosure: "Obálka",
  electrical: "Elektro",
  switch: "Vypínače",
  sensor: "Čidla",
  outlet: "Zásuvky",
  actuator: "Aktory",
  blind: "Žaluzie",
  cables: "Kabely",
  "panel-schematics": "Schémata rozvaděčů",
  slopes: "Šikminy",
  soffit: "Podhled",
  kitchen_prewall: "Předstěna kuchyně",
  bass_traps: "Basstrapy",
  furniture: "Nábytek",
  hood_shelf: "Police na digestoř",
  hood_shelf_box: "Police",
  hood_shelf_post: "Jekl 20×20, pokračuje do krokve",
  hood_shelf_rail: "Jekl 20×20",
  hood_shelf_casing: "Kapotáž odtahu Ø300",
  hood_shelf_hood: "Digestoř (zástupný objem)",
  hood_shelf_led: "LED panel 300×1200",
  hood_shelf_planter: "Truhlík",
  interior: "Interiér",
  cabinet: "Skříňky",
  gridfinity: "Gridfinity podložky",
  worktop: "Pracovní deska",
  hob: "Varná deska",
  appliance: "Spotřebiče",
  sink: "Dřez",
  rug: "Koberec",
  light: "Svítidla",
  door: "Dveře",
  other: "Ostatní",
  floor: "Podlaha",
  masonry: "Zdivo",
  column: "Sloup",
  venec: "Věnec",
  eps: "EPS",
  plaster: "Omítka",
  wall_plate: "Pozednice",
  rafters: "Krokve",
  roofing: "Střešní skladba",
  plenum_wool: "Minerální vata λ 0,039",
  racking_strap: "Zavětrovací páska",
  tie_rod: "Táhlo ø14",
  slope_light: "Bodovka na šikmině",
  pocket_frame: "Pouzdro",
  wall_gkf: "GKF sádrokarton",
  glazing: "Zasklení",
  slope_naturheld_140: "NaturHeld 140",
  slope_gkf: "GKF sádrokarton",
  slope_cd: "Profil R-CD 60/27",
  slope_zaves_krokvovy: "Závěs krokvový 150 mm",
  slope_nastavec: "Krokvový nástavec 230 mm",
  slope_trmen: "Stavěcí třmen 65 mm",
  slope_foil: "Jutafol N AL 170 Speciál",
  eave_ud: "UD 28/27 na pozednici",
  vapour_brake_tape: "Lepicí páska parozábrany",
  eave_acrylic: "Akrylový tmel (řez)",
  joint_screw: "Šrouby",
  slope_direct_hanger: "Přímý závěs 200",
  slope_nonius: "Nonius 440",
  slope_batten: "Dřevěná lať 60/40",
  false_rafter: "Podkrokevnice KVH C24 100/100",
  subframe_plate: "Příložka OSB/3 22, 400 mm",
  top_joint_plate: "Spojovací příložka OSB/3 22, cca 100×300",
  seat_bearer: "Opěrný hranol 80/140",
  side_board: "Příložná fošna 60/240",
  soffit_naturheld_140: "NaturHeld 140",
  soffit_mineral_wool: "Minerální vata λ 0,039",
  soffit_ud: "UD profil",
  soffit_gkf: "SDK RF 12,5 pod OSB záklopem",
  soffit_osb: "OSB 18 – záklop podhledu",
  soffit_gkb: "GKB sádrokarton (spodek podhledu)",
  soffit_rail: "Hranol smrk 45×70 – horní práh podhledu",
  soffit_rib: "Hranol smrk 40×60 – žebro podhledu",
  soffit_sill: "Hranol smrk 40×60 – spodní práh podhledu",
  kitchen_prewall_pouzdra: "Předstěna kuchyně (pouzdra)",
  kitchen_prewall_bass: "Předstěna kuchyně (basstrap)",
  soffit_cd: "CD Rigips 60×27",
  soffit_nonius: "Nonius 440",
  soffit_duct: "Spiro Ø160",
  bass_mineral_wool: "Minerální vata λ 0,039",
  bass_gkb: "GKB sádrokarton",
  bass_cw: "CW stojka",
  bass_uw: "UW profil",
  bass_strut: "CW vzpěra do zdi",
  bass_angle: "Úhelník do zdi",
  bass_anchor: "Hmoždinka do zdiva",
  bass_tape: "Těsnicí páska",
  bass_acrylic: "Akrylový spoj",
  bathroom: "Koupelna 1.20",
  tile: "Dlažba",
  grout: "Spáry",
  drain: "Podlahová vpusť",
  fixture: "Zařizovací předmět",
  prewall: "Přízdívka",
  screen: "Sprchové sklo",
  profile: "Spádová lišta",
  vanity: "Skříňka umyvadla",
};

const UI_EN = {
  "ui.view": "View",
  "ui.sections": "Cuts",
  "ui.parts": "Parts",
  "ui.materials": "Materials",
  "ui.edges": "Edges",
  "ui.language": "Language",
  "ui.solid": "Solid",
  "ui.shaded": "Shaded",
  "ui.realistic": "Realistic",
  "ui.edgesNone": "None",
  "ui.edgesTransparent": "Transparent",
  "ui.edgesOpaque": "Opaque",
  "ui.iso": "Iso",
  "ui.front": "Front",
  "ui.side": "Side",
  "ui.top": "Top",
  "ui.fov": "FOV",
  "ui.sync": "Sync",
  "ui.resetVisibility": "Reset visibility",
  "ui.lock": "Lock",
  "ui.unlock": "Unlock",
  "ui.lockedByGroup": "Locked by its group",
  "ui.measure": "Measure",
  "ui.walk": "Walk",
  "ui.edit": "Edit",
  "panelSchematic.open2d": "Open 2D schematic",
  "panelSchematic.title": "Electrical panel",
  "edit.title": "Fixtures",
  "edit.tabFixtures": "Fixtures",
  "edit.tabCables": "Cables",
  "edit.showCables": "Cables",
  "edit.colRoute": "Route",
  "edit.colEnds": "From → to",
  "edit.colScheduleLength": "Soupis m",
  "edit.soupis": "Soupis",
  "edit.colModelled": "Model m",
  "edit.colVertices": "Pts",
  "edit.segment": "Segment",
  "edit.vertex": "Vertex",
  "edit.prev": "Previous",
  "edit.next": "Next",
  "edit.insertVertex": "Insert vertex",
  "edit.deleteVertex": "Delete vertex",
  "edit.resetRoute": "Reset route",
  "edit.segmentHint": "Arrows slide the whole segment; its neighbours stretch or grow a short jog, so the run stays straight.",
  "edit.vertexHint": "Arrows move this bend; both segments at it follow.",
  "edit.cableEndHint": "The ends belong to the board and the box. Move the fixture to move them.",
  "edit.leadHint": "From the box on:",
  "edit.search": "Filter: room, cable, id, name…",
  "edit.export": "Export",
  "edit.exportHint": "Your edits stay on this device. Share or copy them to Cody, who commits it to the repo.",
  "edit.share": "Share",
  "edit.shareFile": "Share file",
  "edit.shared": "Shared",
  "edit.shareFailed": "Sharing failed. Copy the text instead",
  "edit.copy": "Copy",
  "edit.copied": "Copied",
  "edit.copyManual": "Select the text and copy it",
  "edit.download": "Download",
  "edit.discard": "Discard all",
  "edit.discardConfirm": "Discard every edit on this device?",
  "edit.colRoom": "Room",
  "edit.colCable": "Cable",
  "edit.colDevice": "Device",
  "edit.colId": "Fixture",
  "edit.colName": "Name",
  "edit.colSpec": "Spec",
  "edit.colLength": "Length",
  "edit.colPanel": "Panel",
  "edit.colNote": "Note",
  "edit.prop.CableNumber": "Cable no.",
  "edit.prop.DeviceCode": "Device code",
  "edit.prop.CableSpec": "Cable spec",
  "edit.prop.CableLength": "Length (m)",
  "edit.prop.Panel": "Panel",
  "edit.prop.Note": "Note",
  "edit.snap": "Snap",
  "edit.snapOff": "Off",
  "edit.toWall": "To wall",
  "edit.noWall": "No wall within 80 cm",
  "edit.schedule": "Cable schedule",
  "edit.duplicate": "Add copy on cable",
  "edit.delete": "Delete",
  "edit.remove": "Remove",
  "edit.restore": "Restore",
  "edit.revert": "Revert",
  "edit.inHost": "Inside the box of",
  "edit.state.edited": "edited",
  "edit.state.added": "new",
  "edit.state.deleted": "deleted",
  "ui.personHeight": "Height",
  "walk.hintClick": "Click to look around · W A S D or arrows to walk · Shift to run",
  "walk.hintLocked": "Click acts on the dot · Esc frees the mouse, Esc again leaves",
  "walk.hintDrag": "Drag to look · W A S D or arrows to walk · Esc leaves",
  "walk.hintTouch": "Joystick to walk · drag to look · tap doors and switches",
  "walk.noSpot": "No free floor here to stand on",
  "ui.ar": "AR",
  "ui.cut": "Cut",
  "ui.removeSection": "Remove",
  "ui.hideControls": "Hide controls",
  "ui.showControls": "Show controls",
  "ui.dragSheet": "Drag controls sheet",
  "ui.drawing": "Drawing",
  "ui.labels": "Labels",
  "ui.inspector": "Inspector",
  "ui.menu": "Menu",
  "ui.showAll": "Show all",
  "ui.hideThis": "Hide this",
  "ui.unhideThis": "Unhide this",
  "ui.hideOthers": "Hide all others",
  "ui.unhideOthers": "Unhide all others",
  "ui.expand": "Expand",
  "ui.collapse": "Collapse",
  "ui.globalId": "GlobalId",
  "ui.id": "Id",
  "ui.type": "Type",
  "ui.name": "Name",
  "ui.storey": "Storey",
  "ui.space": "Space",
  "ui.dimensions": "Dimensions",
  "ui.note": "Note",
  "ui.reveal": "Show in inspector",
  "ui.frame": "Frame",
  "ui.noIfc": "No IFC record",
  "ui.open": "Open",
  "ui.close": "Close",
  "ui.turnOn": "Turn on",
  "ui.turnOff": "Turn off",
  "ui.press": "Press",
  "ui.spatial": "Spatial",
  "ui.groups": "Groups",
  "ui.info": "Info",
  "ui.parentGroups": "Parent groups",
  "ui.childGroups": "Child groups",
  "ui.childElements": "Child elements",
  "home.title": "Home",
  "home.live": "Live",
  "home.off": "Off",
  "home.on": "On",
  "home.statusOff": "Offline model. Taps only change this view.",
  "home.statusConnecting": "Connecting to Home…",
  "home.statusLive": "Live: state from Home. Taps send commands.",
  "home.statusLiveNoSim": "Live: state from Home. Rocker presses are off on this server.",
  "home.statusUnreachable": "Home unreachable. Showing the offline model; retrying.",
  "home.failed": "Home refused the command",
  "home.deviceOffline": "Device offline (last known state)",
  "home.unknown": "Unknown",
  "home.level": "Level",
  "home.warm": "Warm",
  "home.cool": "Cool",
  "home.lastEvent": "Last event",
  "home.noEvents": "No presses yet",
  "home.contactClosed": "Closed (contact)",
  "home.contactOpen": "Open (no contact)",
  "home.occupied": "Occupied",
  "home.vacant": "Vacant",
  "home.closedPct": "Closed",
  "home.up": "Up",
  "home.down": "Down",
  "home.stop": "Stop",
  "home.switchMachine": "Switch logic",
  "home.switchDiagram": "Switch state diagram",
  "home.lightMode": "Light mode",
  "home.blindMode": "Blind mode",
  "home.currentState": "State",
  "home.recentActions": "Recent actions",
  "home.noSwitchActions": "No actions yet",
  "home.outbox": "Outbox",
  "home.outboxEmpty": "Empty",
  "home.outboxOffline": "offline, kept local",
  "home.outboxPending": "pending",
  "home.outboxSent": "sent",
  "home.outboxFailed": "failed",
  "scene.soffit": "Podhled",
  "scene.gable": "Štít",
  "scene.sikmina-lattice": "Šikmina — rošt",
  "scene.sikmina-section": "Šikmina — řez",
  "scene.bass-kitchen": "Basová past — kuchyň",
  "scene.bass-living": "Basová past — obývák",
  "scene.bass-kitchen-elevation": "Kuchyň — pohled",
  "scene.bass-kitchen-section": "Kuchyň — řez",
  "scene.bass-living-elevation": "Obývák — pohled",
  "scene.bass-living-section": "Obývák — řez",
  "scene.ties-front": "Táhla a světla — pohled",
  "scene.ties-plan": "Táhla a světla — půdorys",
  "scene.ties-section": "Táhlo — řez",
  "scene.living-kitchen": "Obývák ke kuchyni",
  "scene.bathroom-floor": "1.20 floor tiles",
  "scene.bathroom": "1.20 room",
  "scene.bathroom-door": "1.20 door and slope",
};

const UI_CS = {
  "ui.view": "Pohled",
  "ui.sections": "Řezy",
  "ui.parts": "Díly",
  "ui.materials": "Materiály",
  "ui.edges": "Hrany",
  "ui.language": "Jazyk",
  "ui.solid": "Plné",
  "ui.shaded": "Stínované",
  "ui.realistic": "Realistické",
  "ui.edgesNone": "Žádné",
  "ui.edgesTransparent": "Průhledné",
  "ui.edgesOpaque": "Neprůhledné",
  "ui.iso": "Iso",
  "ui.front": "Čelo",
  "ui.side": "Bok",
  "ui.top": "Půdorys",
  "ui.fov": "FOV",
  "ui.sync": "Sjednotit",
  "ui.resetVisibility": "Obnovit viditelnost",
  "ui.lock": "Zamknout",
  "ui.unlock": "Odemknout",
  "ui.lockedByGroup": "Zamčeno skupinou",
  "ui.measure": "Měření",
  "ui.walk": "Chůze",
  "ui.edit": "Upravit",
  "panelSchematic.open2d": "Otevřít 2D schéma",
  "panelSchematic.title": "Rozvaděč",
  "edit.title": "Prvky",
  "edit.tabFixtures": "Prvky",
  "edit.tabCables": "Kabely",
  "edit.showCables": "Kabely",
  "edit.colRoute": "Trasa",
  "edit.colEnds": "Odkud → kam",
  "edit.colScheduleLength": "Soupis m",
  "edit.soupis": "Soupis",
  "edit.colModelled": "Model m",
  "edit.colVertices": "Body",
  "edit.segment": "Úsek",
  "edit.vertex": "Bod",
  "edit.prev": "Předchozí",
  "edit.next": "Další",
  "edit.insertVertex": "Vložit bod",
  "edit.deleteVertex": "Smazat bod",
  "edit.resetRoute": "Vrátit trasu",
  "edit.segmentHint": "Šipky posunou celý úsek; sousední úseky se protáhnou nebo dostanou krátký ohyb, takže trasa zůstane rovná.",
  "edit.vertexHint": "Šipky posunou tento ohyb; oba úseky se přizpůsobí.",
  "edit.cableEndHint": "Konce patří rozvaděči a krabici. Posuň prvek a konec se posune s ním.",
  "edit.leadHint": "Z krabice dál:",
  "edit.search": "Filtr: místnost, kabel, id, název…",
  "edit.export": "Export",
  "edit.exportHint": "Úpravy zůstávají v tomto zařízení. Nasdílej je nebo zkopíruj Codymu, ten je uloží do repa.",
  "edit.share": "Sdílet",
  "edit.shareFile": "Sdílet soubor",
  "edit.shared": "Sdíleno",
  "edit.shareFailed": "Sdílení selhalo, zkopíruj text",
  "edit.copy": "Kopírovat",
  "edit.copied": "Zkopírováno",
  "edit.copyManual": "Označ text a zkopíruj ho",
  "edit.download": "Stáhnout",
  "edit.discard": "Zahodit vše",
  "edit.discardConfirm": "Zahodit všechny úpravy v tomto zařízení?",
  "edit.colRoom": "Místnost",
  "edit.colCable": "Kabel",
  "edit.colDevice": "Zařízení",
  "edit.colId": "Prvek",
  "edit.colName": "Název",
  "edit.colSpec": "Specifikace",
  "edit.colLength": "Délka",
  "edit.colPanel": "Rozvaděč",
  "edit.colNote": "Poznámka",
  "edit.prop.CableNumber": "Číslo kabelu",
  "edit.prop.DeviceCode": "Zařízení",
  "edit.prop.CableSpec": "Specifikace",
  "edit.prop.CableLength": "Délka (m)",
  "edit.prop.Panel": "Rozvaděč",
  "edit.prop.Note": "Poznámka",
  "edit.snap": "Krok",
  "edit.snapOff": "Vyp.",
  "edit.toWall": "Ke zdi",
  "edit.noWall": "Do 80 cm není zeď",
  "edit.schedule": "Soupis kabelů",
  "edit.duplicate": "Přidat kopii na kabel",
  "edit.delete": "Smazat",
  "edit.remove": "Odebrat",
  "edit.restore": "Obnovit",
  "edit.revert": "Vrátit",
  "edit.inHost": "V krabici prvku",
  "edit.state.edited": "upraveno",
  "edit.state.added": "nový",
  "edit.state.deleted": "smazáno",
  "ui.personHeight": "Výška",
  "walk.hintClick": "Klikněte a rozhlížejte se myší · W A S D nebo šipky pro chůzi · Shift pro běh",
  "walk.hintLocked": "Klik ovládá, na co míří tečka · Esc uvolní myš, další Esc ukončí chůzi",
  "walk.hintDrag": "Tažením se rozhlížíte · W A S D nebo šipky pro chůzi · Esc ukončí",
  "walk.hintTouch": "Joystickem chodíte · tažením se rozhlížíte · klepnutím ovládáte dveře a vypínače",
  "walk.noSpot": "Tady není volná podlaha, kam se postavit",
  "ui.ar": "AR",
  "ui.cut": "Řez",
  "ui.removeSection": "Odstranit",
  "ui.hideControls": "Skrýt ovládání",
  "ui.showControls": "Zobrazit ovládání",
  "ui.dragSheet": "Přetáhnout panel",
  "ui.drawing": "Výkres",
  "ui.labels": "Popisky",
  "ui.inspector": "Inspektor",
  "ui.menu": "Nabídka",
  "ui.showAll": "Zobrazit vše",
  "ui.hideThis": "Skrýt toto",
  "ui.unhideThis": "Zobrazit toto",
  "ui.hideOthers": "Skrýt ostatní",
  "ui.unhideOthers": "Zobrazit ostatní",
  "ui.expand": "Rozbalit",
  "ui.collapse": "Sbalit",
  "ui.globalId": "GlobalId",
  "ui.id": "Id",
  "ui.type": "Typ",
  "ui.name": "Název",
  "ui.storey": "Podlaží",
  "ui.space": "Místnost",
  "ui.dimensions": "Rozměry",
  "ui.note": "Poznámka",
  "ui.reveal": "Zobrazit v inspektoru",
  "ui.frame": "Přejít k prvku",
  "ui.noIfc": "Bez IFC záznamu",
  "ui.open": "Otevřít",
  "ui.close": "Zavřít",
  "ui.turnOn": "Zapnout",
  "ui.turnOff": "Vypnout",
  "ui.press": "Stisknout",
  "ui.spatial": "Prostor",
  "ui.groups": "Skupiny",
  "ui.info": "Info",
  "ui.parentGroups": "Nadřazené skupiny",
  "ui.childGroups": "Podskupiny",
  "ui.childElements": "Prvky",
  "home.title": "Dům",
  "home.live": "Živě",
  "home.off": "Vyp.",
  "home.on": "Zap.",
  "home.statusOff": "Offline model. Klepnutí mění jen tento pohled.",
  "home.statusConnecting": "Připojuji se k Home…",
  "home.statusLive": "Živě: stav z Home. Klepnutí posílají příkazy.",
  "home.statusLiveNoSim": "Živě: stav z Home. Stisky vypínačů jsou na tomto serveru vypnuté.",
  "home.statusUnreachable": "Home nedostupný. Zobrazuji offline model a zkouším znovu.",
  "home.failed": "Home příkaz odmítl",
  "home.deviceOffline": "Zařízení offline (poslední známý stav)",
  "home.unknown": "Neznámý",
  "home.level": "Jas",
  "home.warm": "Teplá",
  "home.cool": "Studená",
  "home.lastEvent": "Poslední událost",
  "home.noEvents": "Zatím bez stisku",
  "home.contactClosed": "Zavřeno (kontakt)",
  "home.contactOpen": "Otevřeno (bez kontaktu)",
  "home.occupied": "Obsazeno",
  "home.vacant": "Volno",
  "home.closedPct": "Zavřeno",
  "home.up": "Nahoru",
  "home.down": "Dolů",
  "home.stop": "Stop",
  "home.switchMachine": "Logika vypínače",
  "home.switchDiagram": "Diagram stavů vypínače",
  "home.lightMode": "Režim světel",
  "home.blindMode": "Režim žaluzií",
  "home.currentState": "Stav",
  "home.recentActions": "Nedávné akce",
  "home.noSwitchActions": "Zatím žádné akce",
  "home.outbox": "Outbox",
  "home.outboxEmpty": "Prázdný",
  "home.outboxOffline": "offline, ponecháno lokálně",
  "home.outboxPending": "čeká",
  "home.outboxSent": "odesláno",
  "home.outboxFailed": "selhalo",
  "scene.soffit": "Podhled",
  "scene.gable": "Štít",
  "scene.sikmina-lattice": "Šikmina — rošt",
  "scene.sikmina-section": "Šikmina — řez",
  "scene.bass-kitchen": "Basová past — kuchyň",
  "scene.bass-living": "Basová past — obývák",
  "scene.bass-kitchen-elevation": "Kuchyň — pohled",
  "scene.bass-kitchen-section": "Kuchyň — řez",
  "scene.bass-living-elevation": "Obývák — pohled",
  "scene.bass-living-section": "Obývák — řez",
  "scene.ties-front": "Táhla a světla — pohled",
  "scene.ties-plan": "Táhla a světla — půdorys",
  "scene.ties-section": "Táhlo — řez",
  "scene.living-kitchen": "Obývák ke kuchyni",
  "scene.bathroom-floor": "1.20 dlažba",
  "scene.bathroom": "1.20 koupelna",
  "scene.bathroom-door": "1.20 práh a spád",
};

/** @type {Record<Locale, Record<string, string>>} */
const DICTS = {
  en: { ...UI_EN, ...PART_EN },
  cs: { ...UI_CS, ...PART_CS },
};

/** @type {Locale} */
let currentLocale = detectDeviceLocale();

/** @type {Set<() => void>} */
const listeners = new Set();

/**
 * @returns {Locale}
 */
export function detectDeviceLocale() {
  try {
    const nav = typeof navigator !== "undefined" ? navigator.language || "" : "";
    if (String(nav).toLowerCase().startsWith("cs")) return "cs";
  } catch {
    /* ignore */
  }
  return "en";
}

/**
 * @returns {Locale}
 */
export function loadLocale() {
  try {
    const raw = localStorage.getItem(LOCALE_KEY);
    if (raw === "en" || raw === "cs") return raw;
  } catch {
    /* ignore */
  }
  return detectDeviceLocale();
}

/**
 * @param {Locale} locale
 */
export function saveLocale(locale) {
  try {
    localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    /* ignore */
  }
}

/**
 * @returns {Locale}
 */
export function getLocale() {
  return currentLocale;
}

/**
 * @param {Locale} locale
 */
export function setLocale(locale) {
  if (locale !== "en" && locale !== "cs") return;
  if (locale === currentLocale) return;
  currentLocale = locale;
  saveLocale(locale);
  for (const fn of listeners) {
    try {
      fn();
    } catch {
      /* ignore */
    }
  }
}

/**
 * @param {() => void} fn
 * @returns {() => void} unsubscribe
 */
export function onLocaleChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * Initialize locale from storage / device. Call once at viewer mount.
 * @returns {Locale}
 */
export function initLocale() {
  currentLocale = loadLocale();
  return currentLocale;
}

/**
 * @param {string} id
 * @returns {string}
 */
export function t(id) {
  const dict = DICTS[currentLocale] || DICTS.en;
  if (Object.prototype.hasOwnProperty.call(dict, id)) return dict[id];
  const en = DICTS.en;
  if (Object.prototype.hasOwnProperty.call(en, id)) return en[id];
  if (id.startsWith("scene.")) return id.slice("scene.".length);
  return id;
}

/**
 * Czech IFC Name prefixes → English (docs/electrical/PlanNotes.md cable codes).
 * The yaml `id` (C10-V) is the findable tag; Name is often still Czech in the model.
 */
const ELEMENT_NAME_EN = [
  [/^Vypínač\s+/i, "Wall button "],
  [/^Dvojvypínač\s+/i, "Double button "],
  [/^Světlo\s+/i, "Light "],
  [/^Zásuvka\s+/i, "Socket "],
];

/**
 * @param {string | null | undefined} name
 * @param {Locale} [locale]
 */
export function localizeElementName(name, locale = currentLocale) {
  const raw = String(name || "").trim();
  if (!raw || locale !== "en") return raw;
  let out = raw;
  for (const [re, rep] of ELEMENT_NAME_EN) out = out.replace(re, rep);
  return out.trim();
}

/**
 * Inspector / tree label: yaml id (C10-V) first so tags are findable, then the
 * localized Name. docs/electrical/Naming.md — id is the current scheme.
 * @param {object | null | undefined} element
 */
export function elementLabel(element) {
  if (!element) return "";
  const tag = String(element.id || element.tag || "").trim();
  const name = localizeElementName(element.name);
  if (tag && name && name !== tag) return `${tag} · ${name}`;
  return tag || name || element.type || "";
}

/**
 * Apply data-i18n / data-i18n-aria / data-i18n-title on elements under root.
 * @param {ParentNode} [root]
 */
export function applyStaticI18n(root) {
  const scope = root || document;
  scope.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key) el.textContent = t(key);
  });
  scope.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria");
    if (key) el.setAttribute("aria-label", t(key));
  });
  scope.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const key = el.getAttribute("data-i18n-title");
    if (key) el.setAttribute("title", t(key));
  });
}
