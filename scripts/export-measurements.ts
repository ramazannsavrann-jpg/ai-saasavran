// Ölçüm sayfaları (18 Kasım, görünürlük düzeni): Growth Lab'in gerçek ölçümlerini sitede yayımlanacak özet veriye çevirir.
// Çıktı: web/site/data/measurements.json (depoya girer; yalnız sayılar ve marka adları — cevap metni, kaynak adresi, müşteri verisi yok).
// Kurallar: yalnız Growth Lab (hide_from_examples=false), simülasyon yok, soruda marka adı geçenler yok,
// her soru için motor ve ölçüm türü başına SON ölçüm; en az 4 cevap ve en az 2 marka.
import { allRows, allRowsIn } from "../engine/src/paging.ts";
import { createClient } from "@supabase/supabase-js";
import { mkdirSync, writeFileSync } from "node:fs";

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) { console.log("ATLANDI: Supabase anahtarı yok"); process.exit(0); }
const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const must = <T>(r: { data: T | null; error: { message: string } | null }) => { if (r.error) throw new Error(r.error.message); return r.data as T; };

const ws = (must(await db.from("workspaces").select("id").eq("kind", "growth_lab").eq("hide_from_examples", false)) as { id: string }[]).map((w) => w.id);
const brands = must(await db.from("brands").select("id,name,aliases,is_competitor,owner_brand_id,country").in("workspace_id", ws)) as any[];
const prompts = await allRows<any>((a, z) => db.from("prompts").select("id,text,brand_id,active", { count: "exact" }).in("workspace_id", ws).order("id").range(a, z));
const since = new Date(Date.now() - 60 * 86400_000).toISOString();

const named = (t: string) => brands.some((b) => [b.name, ...(b.aliases ?? [])].some((n: string) => n && n.length >= 3 && !n.startsWith("parent:") && t.toLocaleLowerCase("tr-TR").includes(n.toLocaleLowerCase("tr-TR"))));
const slugify = (t: string) => t.toLocaleLowerCase("tr-TR").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u")
  .normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-").slice(0, 70).replace(/-$/, "");
const isTr = (t: string) => /[çğışöüÇĞİŞÖÜ]/.test(t) || /\b(hangi|nedir|nasıl|önerir|en iyi)\b/i.test(t);

const out: any[] = [];
for (const p of prompts) {
  if (named(p.text)) continue;
  const resp = must(await db.from("responses").select("id,run_id,provider,measurement_type,created_at,data_origin")
    .eq("prompt_id", p.id).gte("created_at", since).neq("data_origin", "simulated").order("created_at", { ascending: false }).limit(200)) as any[];
  if (!resp.length) continue;
  // motor × ölçüm türü başına son ölçüm
  const lastRun = new Map<string, string>();
  for (const r of resp) { const k = `${r.provider}|${r.measurement_type}`; if (!lastRun.has(k)) lastRun.set(k, r.run_id); }
  const use = resp.filter((r) => lastRun.get(`${r.provider}|${r.measurement_type}`) === r.run_id);
  const ment = await allRowsIn<any>(use.map((r) => r.id), (c, a, z) => db.from("mentions").select("response_id,brand_id,mentioned,recommended,rank", { count: "exact" }).in("response_id", c).order("response_id").order("brand_id").range(a, z));
  const engines: any[] = [];
  for (const [k] of lastRun) {
    const [provider, mtype] = k.split("|");
    const rs = use.filter((r) => r.provider === provider && r.measurement_type === mtype);
    const ids = new Set(rs.map((r) => r.id));
    const per = new Map<string, { recommended: number; mentioned: number; first: number }>();
    for (const m of ment) {
      if (!ids.has(m.response_id)) continue;
      const b = brands.find((x) => x.id === m.brand_id); if (!b) continue;
      const e = per.get(b.name) ?? { recommended: 0, mentioned: 0, first: 0 };
      if (m.mentioned) e.mentioned++; if (m.recommended) e.recommended++; if (m.recommended && m.rank === 1) e.first++;
      per.set(b.name, e);
    }
    const list = [...per.entries()].filter(([, v]) => v.mentioned > 0).map(([name, v]) => ({ name, ...v })).sort((a, b) => b.recommended - a.recommended || b.mentioned - a.mentioned || a.name.localeCompare(b.name));
    if (rs.length >= 2 && list.length >= 2) engines.push({ provider, measurement_type: mtype, answers: rs.length, at: rs.map((r) => r.created_at).sort().at(-1), brands: list.slice(0, 10) });
  }
  const answers = engines.reduce((a, e) => a + e.answers, 0);
  if (answers < 4 || !engines.length) continue;
  const owner = brands.find((b) => b.id === p.brand_id);
  out.push({
    slug: slugify(p.text), question: p.text, lang: isTr(p.text) ? "tr" : "en", country: owner?.country ?? null,
    at: engines.map((e) => e.at).sort().at(-1), answers,
    engines: engines.sort((a, b) => (a.measurement_type === b.measurement_type ? a.provider.localeCompare(b.provider) : a.measurement_type === "live_search" ? -1 : 1)),
  });
}
// aynı slug iki kez olmasın
const seen = new Set<string>();
const final = out.sort((a, b) => b.at.localeCompare(a.at)).filter((m) => (seen.has(m.slug) ? false : (seen.add(m.slug), true)));
mkdirSync("web/site/data", { recursive: true });
writeFileSync("web/site/data/measurements.json", JSON.stringify({ updated: new Date().toISOString().slice(0, 10), items: final }, null, 1) + "\n");
console.log(`Ölçüm sayfaları: ${final.length} soru (${final.filter((m) => m.lang === "tr").length} TR, ${final.filter((m) => m.lang === "en").length} EN)`);

// ---------- Kendi markamızın son ölçümü → web/site/data/self.json (ana sayfa kutusu ve karşılaştırma tablosu; web/site/self.mjs) ----------
// Yalnız markasız sorular (soruda "saasavran" geçmeyenler), son bitmiş canlı aramalı ölçüm. Bulunamazsa dosya değiştirilmez.
{
  const SELF_BRAND = "1d757724-5db7-45f8-962c-dc6c87f395be";
  const ENG: Record<string, string> = { openai: "ChatGPT", claude: "Claude", perplexity: "Perplexity", gemini: "Gemini" };
  const run = (await db.from("runs").select("id,finished_at,created_at").eq("brand_id", SELF_BRAND).eq("status", "done")
    .eq("measurement_type", "live_search").order("created_at", { ascending: false }).limit(1)).data?.[0];
  if (run) {
    const ps = (must(await db.from("prompts").select("id,text").eq("brand_id", SELF_BRAND)) as any[]).filter((p) => !/saasavran/i.test(p.text));
    const pids = new Set(ps.map((p) => p.id));
    const rs = (must(await db.from("responses").select("id,prompt_id,provider,data_origin").eq("run_id", run.id)) as any[])
      .filter((r) => pids.has(r.prompt_id) && r.data_origin !== "simulated");
    if (rs.length >= 6) {
      const ms = await allRowsIn<any>(rs.map((r) => r.id), (c, a, z) => db.from("mentions").select("response_id,brand_id,recommended", { count: "exact" }).in("response_id", c).order("response_id").order("brand_id").range(a, z));
      const names = new Map((must(await db.from("brands").select("id,name").in("id", [...new Set(ms.map((m) => m.brand_id))])) as any[]).map((b) => [b.id, b.name]));
      const rec = new Map<string, number>();
      for (const m of ms) if (m.recommended && m.brand_id !== SELF_BRAND) { const n = names.get(m.brand_id); if (n) rec.set(n, (rec.get(n) ?? 0) + 1); }
      const ours = ms.filter((m) => m.recommended && m.brand_id === SELF_BRAND).length;
      const self = {
        at: String(run.finished_at ?? run.created_at).slice(0, 10), questions: new Set(rs.map((r) => r.prompt_id)).size, answers: rs.length,
        engines: [...new Set(rs.map((r) => ENG[r.provider] ?? r.provider))].sort((a, b) => Object.values(ENG).indexOf(a) - Object.values(ENG).indexOf(b)), ours,
        brands: [...rec.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 8),
      };
      writeFileSync("web/site/data/self.json", JSON.stringify(self, null, 1) + "\n");
      console.log(`Kendi ölçümümüz: ${self.answers} cevabın ${ours} tanesinde önerildik (${self.at}).`);
    } else console.log("Kendi ölçümümüz: yeterli cevap yok; self.json değişmedi.");
  } else console.log("Kendi ölçümümüz: bitmiş canlı ölçüm yok; self.json değişmedi.");
}
