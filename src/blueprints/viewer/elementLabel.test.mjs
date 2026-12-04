/**
 * Run: node elementLabel.test.mjs
 */
import assert from "node:assert/strict";
import { elementLabel, localizeElementName, setLocale } from "./i18n.js";

setLocale("en");
assert.equal(localizeElementName("Vypínač 10"), "Wall button 10");
assert.equal(localizeElementName("Dvojvypínač 107"), "Double button 107");
assert.equal(elementLabel({ id: "C10-V", name: "Vypínač 10" }), "C10-V · Wall button 10");
assert.equal(elementLabel({ id: "C10-V", name: "C10-V" }), "C10-V");

setLocale("cs");
assert.equal(localizeElementName("Vypínač 10"), "Vypínač 10");
assert.equal(elementLabel({ id: "C10-V", name: "Vypínač 10" }), "C10-V · Vypínač 10");

console.log("elementLabel.test.mjs: ok");
