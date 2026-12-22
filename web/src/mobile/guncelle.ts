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
const BEKLE_MS = String(import.meta.env.VITE_GUNCELLEME_BEKLE ?? 600_000); // arka planda bu kadar kalınca uygulanır
const KEY = "guncelleme-deneme";

let son = 0;
async function bak() {
  if (Date.now() - son < 30 * 60_000) return;
  son = Date.now();
  const { version } = await App.getInfo();
  const r = await CapacitorHttp.get({ url: URL_, params: { p: "ios", v: version }, connectTimeout: 10_000, readTimeout: 10_000 });
  const m = (typeof r.data === "string" ? JSON.parse(r.data || "{}") : r.data) as { no?: number; sha256?: string };
  let d: { no: number; kez: number } | null = null;
  try { d = JSON.parse(localStorage.getItem(KEY) ?? "null"); } catch { /* yok say */ }
  const no = Number(m?.no);
  if (r.status !== 200 || !/^[0-9a-f]{64}$/.test(m?.sha256 ?? "") || !indirilmeli(no, BU, d)) return;
  const b = await CapacitorUpdater.download({ url: `${URL_}?p=ios&v=${encodeURIComponent(version)}&zip=${no}`, version: `${version}-${no}`, checksum: m.sha256 });
  try { localStorage.setItem(KEY, JSON.stringify({ no, kez: d?.no === no ? d.kez + 1 : 1 })); } catch { /* yok say */ }
  await CapacitorUpdater.setMultiDelay({ delayConditions: [{ kind: "background", value: BEKLE_MS }] });
  await CapacitorUpdater.next({ id: b.id });
}

/** Uygulama açılır açılmaz çağrılır; hata olursa uygulama eldeki paketle çalışmaya devam eder. */
export function guncellemeBaslat() {
  if (!IOS) return;
  void CapacitorUpdater.notifyAppReady().catch(() => undefined);
  setTimeout(() => void bak().catch(() => undefined), 4000);
  void App.addListener("resume", () => void bak().catch(() => undefined));
}
