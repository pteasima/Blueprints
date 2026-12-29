/**
 * Locale helpers and dictionary coverage for the viewer chrome.
 *
 *   node src/blueprints/viewer/i18n.test.mjs
 */
import assert from "node:assert/strict";
import {
  LOCALE_KEY,
  getLocale,
  initLocale,
  loadLocale,
  localizeElementName,
  saveLocale,
  setLocale,
  t,
} from "./i18n.js";

// Fake localStorage for Node (navigator is not writable on this runtime).
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};

store.clear();
saveLocale("en");
assert.equal(store.get(LOCALE_KEY), "en");
assert.equal(loadLocale(), "en");

initLocale();
assert.equal(getLocale(), "en");
assert.equal(t("home.live"), "Live");
assert.equal(t("missing.key.falls.through"), "missing.key.falls.through");
assert.equal(t("scene.bedroom-1.11"), "bedroom-1.11");

setLocale("cs");
assert.equal(getLocale(), "cs");
assert.equal(t("home.live"), "Živě");
assert.ok(typeof t("home.off") === "string" && t("home.off").length > 0);

assert.equal(localizeElementName("Vypínač C10", "en"), "Wall button C10");
assert.equal(localizeElementName("Dvojvypínač C32", "en"), "Double button C32");
assert.equal(localizeElementName("Vypínač C10", "cs"), "Vypínač C10");
assert.equal(localizeElementName(null, "en"), "");
assert.equal(localizeElementName("", "en"), "");

setLocale("en");
assert.equal(getLocale(), "en");

// Reject unknown locales without changing the current one.
setLocale("de");
assert.equal(getLocale(), "en");

console.log("i18n.test.mjs: ok");
