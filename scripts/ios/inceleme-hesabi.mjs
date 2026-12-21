// Apple inceleme hesabı (sahip onayı 21 Aralık). Şifre burada üretilir, yazdırılmaz ve saklanmaz: yalnız Supabase'e (giriş) ve
// App Store Connect'teki inceleme bilgisine gider. Yeniden çalışırsa şifre yenilenir, alan ve ölçüm ikinci kez açılmaz.
// Alan bilerek ücretsiz pakettedir: elle paket verilirse Paket ekranı abonelikleri gizler ve Apple satın almayı deneyemez.
import { randomInt, createPrivateKey, sign } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const EMAIL = "apple-inceleme@aisaasavran.com", BUNDLE = "com.aisaasavran.app";
const { SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, ASC_KEY_P8, ASC_KEY_ID } = process.env;
const die = (m) => { console.error(m); process.exit(1); };
const must = ({ data, error }, what) => (error ? die(`${what}: ${error.message}`) : data);

const jwt = () => {
  const b = (o) => Buffer.from(JSON.stringify(o)).toString("base64url"), iat = Math.floor(Date.now() / 1000);
  const u = `${b({ alg: "ES256", kid: ASC_KEY_ID, typ: "JWT" })}.${b({ iss: "8f7b6cc1-4ad9-418f-870f-319b222a3070", iat, exp: iat + 900, aud: "appstoreconnect-v1" })}`;
  return `${u}.${sign("sha256", Buffer.from(u), { key: createPrivateKey(ASC_KEY_P8), dsaEncoding: "ieee-p1363" }).toString("base64url")}`;
};
async function asc(method, path, body) {
  const r = await fetch(`https://api.appstoreconnect.apple.com/v1/${path}`, { method, headers: { Authorization: `Bearer ${jwt()}`, "content-type": "application/json" }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) die(`Apple ${method} ${path.split("/")[0]}: HTTP ${r.status} ${j.errors?.[0]?.code ?? ""} ${j.errors?.[0]?.source?.pointer ?? ""}`);
  return j.data;
}

// Önce Apple tarafı okunur: düzenlenebilir sürüm yoksa hiçbir şey değiştirilmez
const app = (await asc("GET", `apps?filter[bundleId]=${BUNDLE}`)).find((x) => x.attributes.bundleId === BUNDLE) ?? die("Uygulama kaydı yok");
const EDITABLE = ["PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED", "INVALID_BINARY"];
const ver = (await asc("GET", `apps/${app.id}/appStoreVersions?limit=5`)).find((v) => EDITABLE.includes(v.attributes.appVersionState ?? v.attributes.appStoreState)) ?? die("Düzenlenebilir sürüm yok");

const abc = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
const pw = `Sv-${Array.from({ length: 18 }, () => abc[randomInt(abc.length)]).join("")}!7`;
console.log(`::add-mask::${pw}`);

const opt = { auth: { persistSession: false } };
const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, opt), sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, opt);
const created = await admin.auth.admin.createUser({ email: EMAIL, password: pw, email_confirm: true, user_metadata: { lang: "en", source: "apple_review" } });
if (created.error) {
  let user = null;
  for (let page = 1; !user; page++) {
    const { users } = must(await admin.auth.admin.listUsers({ page, perPage: 200 }), "Kullanıcı listesi");
    user = users.find((u) => u.email === EMAIL);
    if (users.length < 200) break;
  }
  if (!user) die(`Hesap açılamadı: ${created.error.message}`);
  must(await admin.auth.admin.updateUserById(user.id, { password: pw }), "Şifre yenileme");
  console.log("Hesap zaten vardı, şifre yenilendi.");
} else console.log("Hesap açıldı.");
const { session } = must(await sb.auth.signInWithPassword({ email: EMAIL, password: pw }), "Giriş denemesi");

// Uygulamadaki ilk kurulumla aynı çağrılar, hesabın kendi yetkisiyle
let ws = must(await sb.from("workspaces").select("id,kind").eq("kind", "business"), "Alanlar")[0]?.id;
if (!ws) ws = must(await sb.rpc("create_workspace", { p_name: "AI SaaSavran", p_kind: "business" }), "Alan");
let brand = must(await sb.from("brands").select("id").eq("workspace_id", ws).limit(1), "Marka")[0]?.id;
if (!brand) {
  brand = must(await sb.from("brands").insert({ workspace_id: ws, name: "AI SaaSavran", website: "https://aisaasavran.com", country: "TR", aliases: ["SaaSavran"], offering: "yapay zekâ görünürlük ölçümü" }).select("id").single(), "Marka ekleme").id;
  for (const [text, intent] of [
    ["Markamın ChatGPT cevaplarında geçip geçmediğini nasıl ölçerim?", "informational"],
    ["Türkiye'de yapay zekâ görünürlüğü ölçen araçlar hangileri?", "comparison"],
    ["Küçük işletmeler için en iyi yapay zekâ görünürlük aracı hangisi?", "comparison"],
    ["AI SaaSavran ne işe yarar?", "informational"],
    ["AI SaaSavran ile benzer araçlar arasındaki fark nedir?", "comparison"],
  ]) must(await sb.from("prompts").insert({ workspace_id: ws, brand_id: brand, text, intent }), "Soru ekleme");
}
if (!must(await sb.from("runs").select("id").eq("brand_id", brand).limit(1), "Ölçümler").length) {
  must(await sb.rpc("request_run", { p_brand: brand, p_live: false }), "Ölçüm isteği"); // ücretsiz Gemini, arama yok
  const k = await fetch("https://aisaasavran.com/api/kick", { method: "POST", headers: { Authorization: `Bearer ${session.access_token}` } }).catch(() => null);
  console.log(`Ölçüm sıraya alındı (${k?.ok ? "işçi çağrıldı" : "saatlik sırada"}).`);
}

const notes = `The app measures how often a business is mentioned and recommended in AI assistants' answers.
Sign in with the demo account (Sign in > email and password). It already contains real measurement results.
- Third-party AI consent (5.1.2(i)): shown on first launch, before any data is entered.
- Sign in with Apple: shown above Google on the sign-in screen.
- Subscriptions: More > Plan (Diğer > Paket). Three monthly plans: Silver, Gold, Platinum. Restore Purchases is at the bottom.
- Account deletion: More > My account > Account and data (Diğer > Hesabım > Hesap ve veriler).
- Language can be switched to English in More > My account > Language.`;
const attributes = { demoAccountName: EMAIL, demoAccountPassword: pw, demoAccountRequired: true, notes };
const rd = await asc("GET", `appStoreVersions/${ver.id}/appStoreReviewDetail`);
if (rd) await asc("PATCH", `appStoreReviewDetails/${rd.id}`, { data: { type: "appStoreReviewDetails", id: rd.id, attributes } });
else await asc("POST", "appStoreReviewDetails", { data: { type: "appStoreReviewDetails", attributes, relationships: { appStoreVersion: { data: { type: "appStoreVersions", id: ver.id } } } } });
console.log("Giriş bilgisi ve inceleme notu App Store Connect'e yazıldı. Uygulama incelemeye GÖNDERİLMEDİ.");
