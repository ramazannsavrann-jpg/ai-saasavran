// iPhone uygulama içi güncelleme (sahip isteği 22 Aralık): ekran, yazı ve hata düzeltmeleri App Store onayı beklemeden gelir.
// Apple kuralı (2.5.2, geliştirici sözleşmesi 3.3.1): yalnız web kodu iner, uygulamanın amacı ve ana özellikleri değişmez.
// Paket yalnız aisaasavran.com'dan gelir, SHA-256 özetiyle doğrulanır; eklentinin kendi sunucularına hiçbir istek gitmez (config:
// autoUpdate off, statsUrl/channelUrl boş). Yeni paket 10 saniyede açıldığını bildirmezse eklenti önceki sürüme kendisi döner.
// Yayınlama: web/MOBIL_GUNCELLEME sayısı artırılır (mobil-guncelleme.yml). Yerel (Swift) parça değişirse IOS_SURUM artırılır; kanal sürüme özeldir.
import { Capacitor, CapacitorHttp } from "@capacitor/core";
import { App } from "@capacitor/app";
import { CapacitorUpdater } from "@capgo/capacitor-updater";
import { indirilmeli } from "./guncelle-kural";

const IOS = Capacitor.getPlatform() === "ios" && Capacitor.isNativePlatform();
const BU = Number(import.meta.env.VITE_PAKET_NO ?? 0);
const URL_ = import.meta.env.VITE_GUNCELLEME_URL || "https://aisaasavran.com/api/app-update";
const BEKLE_MS = Number(import.meta.env.VITE_GUNCELLEME_BEKLE ?? 600_000); // en az bu kadar uzak kalınınca uygulanır
const KEY = "guncelleme-deneme", HAZIR = "guncelleme-hazir";
const oku = <T,>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? "null") as T | null; } catch { return null; } };
const yaz = (k: string, v: unknown) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* yok say */ } };

let son = 0, suruyor = false;
async function bak() {
  if (suruyor || Date.now() - son < 30 * 60_000) return;
  suruyor = true;
  try {
    const { version } = await App.getInfo();
    const r = await CapacitorHttp.get({ url: URL_, params: { p: "ios", v: version }, connectTimeout: 10_000, readTimeout: 10_000 });
    if (r.status !== 200) return; // son güncellenmez: bağlantı gelince (uygulamaya dönüşte) yeniden denenir
    const m = (typeof r.data === "string" ? JSON.parse(r.data || "{}") : r.data) as { no?: number; sha256?: string };
    const d = oku<{ no: number; kez: number }>(KEY), no = Number(m?.no);
    if (!/^[0-9a-f]{64}$/.test(m?.sha256 ?? "") || !indirilmeli(no, BU, d) || oku<{ no: number }>(HAZIR)?.no === no) { son = Date.now(); return; }
    const b = await CapacitorUpdater.download({ url: `${URL_}?p=ios&v=${encodeURIComponent(version)}&zip=${no}`, version: `${version}-${no}`, checksum: m.sha256 });
    son = Date.now();
    yaz(KEY, { no, kez: d?.no === no ? d.kez + 1 : 1 });
    yaz(HAZIR, { no, id: b.id });
  } finally { suruyor = false; }
}
/** İndirilmiş paketi uygular (ekran yeniden yüklenir). Yalnız açılışta ya da uzun aradan dönüşte çağrılır; kullanım sırasında asla. */
async function uygula(): Promise<void> {
  const h = oku<{ no: number; id: string }>(HAZIR);
  if (!h) return;
  yaz(HAZIR, null); // önce silinir: paket açılmazsa eklenti geri döner, aynı paket döngüye girmez
  if (h.no > BU) await CapacitorUpdater.set({ id: h.id });
}

/** Uygulama açılır açılmaz çağrılır; hata olursa uygulama eldeki paketle çalışmaya devam eder. */
export function guncellemeBaslat() {
  if (!IOS) return;
  void CapacitorUpdater.notifyAppReady().catch(() => undefined).then(uygula).catch(() => undefined);
  setTimeout(() => void bak().catch(() => undefined), 4000);
  let ayrildi = 0;
  void App.addListener("pause", () => { ayrildi = Date.now(); });
  void App.addListener("resume", () => void (ayrildi && Date.now() - ayrildi >= BEKLE_MS ? uygula() : Promise.resolve()).catch(() => undefined).then(bak).catch(() => undefined));
}
