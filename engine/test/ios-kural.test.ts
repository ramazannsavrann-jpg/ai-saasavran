import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const oku = (p: string) => readFileSync(new URL(`../../web/${p}`, import.meta.url), "utf8");

// Apple derleme 9'u 2.5.2 ile reddetti (22 Aralık): uygulama onaydan sonra uzaktan kod indirip değişemez.
test("iPhone uygulamasında uzaktan kod güncelleyici ve uzak sayfa adresi yok", () => {
  for (const p of ["package.json", "package-lock.json", "capacitor.config.json", "ios/App/CapApp-SPM/Package.swift"])
    assert.doesNotMatch(oku(p), /capacitor-updater|CapacitorUpdater|live-update|code-?push/i, p);
  assert.equal(JSON.parse(oku("capacitor.config.json")).server?.url, undefined);
});
