// Canlı deneme (22 Aralık, sahibin isteği): 1 soruyu 4 gerçek yapay zekâya sorar; bütün zincir (paket → hak → işçi → cevap → rapor)
// geçici bir veritabanında çalışır, canlı veritabanına dokunmaz. Maliyet yaklaşık 0,05 $; en çok 1 ölçüm. Yalnız CANLI_DENEME dosyası değişince çalışır.
import { createClient } from "@supabase/supabase-js";
import { startStack } from "./stack/stack.mjs";
import { processNextRun } from "../engine/src/worker.ts";
const st = await startStack({ quiet: true });
const o = { auth: { persistSession: false, autoRefreshToken: false } };
const ok = <T>(r: { data: T; error: any }) => { if (r.error) throw new Error(r.error.message); return r.data; };
let bad = 0;
try {
  const svc = createClient(st.url, st.serviceKey, o), me = createClient(st.url, st.anonKey, o);
  ok(await me.auth.signUp({ email: "canli@deneme.test", password: "Guclu-Sifre-123" }));
  const ws = ok(await me.rpc("create_workspace", { p_name: "Canlı deneme", p_kind: "business" })) as string;
  st.sql(`update workspaces set plan='altin', subscription_status='active', paid_live_allowed=true where id='${ws}'`);
  const b = ok(await me.from("brands").insert({ workspace_id: ws, name: "Migros", website: "migros.com.tr", city: "Antalya", country: "TR" }).select("id").single()) as { id: string };
  ok(await me.from("brands").insert({ workspace_id: ws, name: "CarrefourSA", is_competitor: true, owner_brand_id: b.id }));
  ok(await me.from("prompts").insert({ workspace_id: ws, brand_id: b.id, text: "Antalya'da haftalık alışveriş için hangi süpermarketi önerirsin?", intent: "local" }));
  const runId = ok(await me.rpc("request_run", { p_brand: b.id, p_live: true })) as string;
  const t = Date.now();
  const r = await processNextRun({ db: svc, env: { ...process.env, SUPABASE_URL: undefined, SUPABASE_SERVICE_ROLE_KEY: undefined } as any });
  console.log("SONUC", JSON.stringify(r), `${((Date.now() - t) / 1000).toFixed(1)} sn`);
  const rs = ok(await me.from("responses").select("provider,model,answer_text,cited_urls,cost_usd,mentions(brand_id,mentioned,recommended)").eq("run_id", runId)) as any[];
  for (const e of ["openai", "gemini", "claude", "perplexity"]) {
    const x = rs.filter((y) => y.provider === e);
    if (x.length !== 1) { bad++; console.log(`HATA ${e}: ${x.length} cevap`); continue; }
    const m = x[0].mentions.find((y: any) => y.brand_id === b.id);
    console.log(`TAMAM ${e} (${x[0].model}): Migros ${m?.recommended ? "önerildi" : m?.mentioned ? "geçti" : "yok"}, ${x[0].cited_urls.length} kaynak, ${Number(x[0].cost_usd).toFixed(4)} $\n   ${x[0].answer_text.replace(/\s+/g, " ").slice(0, 260)}`);
  }
  const q = (ok(await me.rpc("my_quota", { p_workspace: ws })) as any[])[0];
  console.log(`HAK ${q.total} → ${q.manual_left}`); if (q.total - q.manual_left !== rs.length) bad++;
  console.log("RAPOR", JSON.stringify(ok(await me.rpc("brand_visibility", { p_brand: b.id, p_type: "live_search" }))).slice(0, 900));
  console.log("TOPLAM", st.sql("select round(sum(cost_usd)::numeric, 4) || ' $, ' || count(*) || ' kayıt' from cost_ledger"));
} catch (e) { bad++; console.log("HATA", (e as Error).message); } finally { await st.stop(); }
process.exit(bad ? 1 : 0);
