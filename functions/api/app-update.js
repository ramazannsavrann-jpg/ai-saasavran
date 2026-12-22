// iPhone uygulama içi güncelleme: paket bilgisi ve paketin kendisi. Dosyalar GitHub sürümlerinde durur (mobil-guncelleme.yml);
// uygulama GitHub'a değil yalnız bu adrese bağlanır. Kullanıcı bilgisi alınmaz, kaydedilmez.
import { json } from "./store/_google.js";
const DEPO = "https://github.com/ramazannsavrann-jpg/ai-saasavran/releases/download";

export async function appUpdate(url, fetchFn = fetch) {
  const p = url.searchParams.get("p"), v = url.searchParams.get("v") ?? "", zip = url.searchParams.get("zip");
  if (p !== "ios" || !/^\d{1,3}(\.\d{1,3}){1,2}$/.test(v) || (zip !== null && !/^[1-9]\d{0,6}$/.test(zip))) return json({ error: "bad_input" }, 400);
  if (zip) {
    const r = await fetchFn(`${DEPO}/mobil-ios-${v}-${zip}/paket.zip`);
    if (!r.ok) return json({ error: "not_found" }, 404);
    return new Response(r.body, { headers: { "content-type": "application/zip", "cache-control": "public, max-age=86400" } });
  }
  const r = await fetchFn(`${DEPO}/mobil-kanal/ios-${v}.json`, { cf: { cacheTtl: 60 } });
  if (!r.ok) return json({ no: 0 });
  const m = await r.json().catch(() => null);
  return json(Number.isInteger(m?.no) && /^[0-9a-f]{64}$/.test(m?.sha256 ?? "") ? { no: m.no, sha256: m.sha256 } : { no: 0 });
}
export const onRequestGet = ({ request }) => appUpdate(new URL(request.url)).catch(() => json({ no: 0 }));
