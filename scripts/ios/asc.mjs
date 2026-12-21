// App Store Connect API yardımcıları (magaza-*.mjs ortak kullanır). Anahtar yalnız ortam değişkeninden.
import { createPrivateKey, sign } from "node:crypto";
export const BUNDLE = "com.aisaasavran.app";
const jwt = () => {
  const b = (o) => Buffer.from(JSON.stringify(o)).toString("base64url"), iat = Math.floor(Date.now() / 1000);
  const u = `${b({ alg: "ES256", kid: process.env.ASC_KEY_ID, typ: "JWT" })}.${b({ iss: "8f7b6cc1-4ad9-418f-870f-319b222a3070", iat, exp: iat + 900, aud: "appstoreconnect-v1" })}`;
  return `${u}.${sign("sha256", Buffer.from(u), { key: createPrivateKey(process.env.ASC_KEY_P8), dsaEncoding: "ieee-p1363" }).toString("base64url")}`;
};
/** İstek; hata fırlatır (soft: null döner ve yazar). Tam JSON döner. */
export async function asc(method, path, body, { soft = false } = {}) {
  const url = path.startsWith("http") ? path : `https://api.appstoreconnect.apple.com/${/^v\d/.test(path) ? "" : "v1/"}${path}`;
  const r = await fetch(url, { method, headers: { Authorization: `Bearer ${jwt()}`, "content-type": "application/json" }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const m = `${method} ${url.replace(/^https:\/\/[^/]+\//, "").slice(0, 110)} → ${r.status} ${(j.errors ?? []).map((e) => `${e.code}: ${e.detail} ${e.source?.pointer ?? ""}`).join(" | ").slice(0, 600)}`;
    if (soft) { console.log("  ! " + m); return null; }
    throw new Error(m);
  }
  return j;
}
export const res = (type, attributes, relationships, id) => ({ data: { type, ...(id && { id }), ...(attributes && { attributes }), ...(relationships && { relationships: Object.fromEntries(Object.entries(relationships).map(([k, [t, i]]) => [k, { data: Array.isArray(i) ? i.map((x) => ({ type: t, id: x })) : { type: t, id: i } }])) }) } });
export async function appAndVersion() {
  const app = (await asc("GET", `apps?filter[bundleId]=${BUNDLE}`)).data.find((x) => x.attributes.bundleId === BUNDLE);
  const ver = (await asc("GET", `apps/${app.id}/appStoreVersions?limit=5`)).data.find((v) => (v.attributes.appVersionState ?? v.attributes.appStoreState) === "PREPARE_FOR_SUBMISSION");
  if (!ver) throw new Error("Hazırlık aşamasında sürüm yok; hiçbir şey değiştirilmedi");
  return { app, ver };
}
