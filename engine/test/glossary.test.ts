// Zor kelimelerin "?" açıklamaları (20 Aralık): web/src/lib/glossary.json uygulama, panel ve sitede ortak.
// Her terim TR + EN, günlük dil, 1-2 kısa cümle; koddaki her <Term k="..."> ve sitedeki termBtn sözlükte olmalı.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
// @ts-ignore: düz JavaScript (statik site)
import { termBtn } from "../../web/site/sample-report.mjs";

const ROOT = new URL("../../web/", import.meta.url).pathname;
const G = JSON.parse(readFileSync(join(ROOT, "src/lib/glossary.json"), "utf8")).terms as Record<string, Record<"tr" | "en", [string, string]>>;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? files(p) : [p];
});

test("her terim iki dilde, başlık + 1-2 kısa cümle, uzun tire yok", () => {
  assert.ok(Object.keys(G).length >= 10);
  for (const [k, v] of Object.entries(G)) {
    for (const lang of ["tr", "en"] as const) {
      const [title, body] = v[lang] ?? [];
      assert.ok(title && body, `${k}.${lang} eksik`);
      assert.ok(body.length <= 190, `${k}.${lang} uzun (${body.length})`);
      const sentences = body.split(/(?<=[.!?])\s+(?=[A-ZÇĞİÖŞÜ✓"])/u).filter(Boolean);
      assert.ok(sentences.length <= 2, `${k}.${lang}: ${sentences.length} cümle`);
      assert.ok(!/[—–]/.test(title + body), `${k}.${lang}: uzun tire`);
    }
  }
});

test("koddaki her <Term k> ve sitedeki termBtn sözlükte var", () => {
  const used = new Set<string>();
  for (const f of files(join(ROOT, "src")).filter((f) => /\.tsx?$/.test(f))) {
    for (const m of readFileSync(f, "utf8").matchAll(/<Term k="([a-z]+)"|\bterm="([a-z]+)"/g)) used.add(m[1] ?? m[2]);
  }
  for (const m of readFileSync(join(ROOT, "site/sample-report.mjs"), "utf8").matchAll(/termBtn\("([a-z]+)"/g)) used.add(m[1]);
  assert.ok(used.size >= 10, `yalnız ${used.size} terim kullanılıyor`);
  for (const k of used) assert.ok(G[k], `sözlükte yok: ${k}`);
});

test("site düğmesi: site.js yoksa gizli, metin kaçışlı, erişilebilir ad", () => {
  const tr = termBtn("anilma", false, esc);
  assert.match(tr, /^<button type="button" class="term-q" hidden aria-expanded="false"/);
  assert.match(tr, /aria-label="“Adınız geçti” ne demek\?"/);
  assert.ok(!tr.includes('"X de var'), "tırnak kaçmalı");
  assert.match(tr, /&quot;X de var ama pahalı&quot;/);
  assert.match(termBtn("harita", true, esc), /aria-label="What does “Question map” mean\?"/);
});
