// Telefon bildirimleri: izin, cihaz kaydı, bildirime dokununca ilgili ekrana gitme.
// Yalnız Firebase ayarı (google-services.json) eklenmiş derlemede açılır: VITE_PUSH=1. Aksi halde hiçbir şey yapılmaz.
import { Capacitor } from "@capacitor/core";
import { PushNotifications } from "@capacitor/push-notifications";
import { sb } from "../lib/supabase";
import { getLang } from "../lib/i18n";

export const PUSH_AVAILABLE = import.meta.env.VITE_PUSH === "1" && Capacitor.isNativePlatform();
const KEY = "mobil-push-token";

export type PushState = "unavailable" | "on" | "off" | "denied";

export async function pushState(): Promise<PushState> {
  if (!PUSH_AVAILABLE) return "unavailable";
  const p = await PushNotifications.checkPermissions();
  if (p.receive === "denied") return "denied";
  let tok: string | null = null;
  try { tok = localStorage.getItem(KEY); } catch { /* yok say */ }
  return p.receive === "granted" && tok ? "on" : "off";
}

/** İzin ister ve cihazı kaydeder. true: bildirimler açık. */
export async function enablePush(): Promise<boolean> {
  if (!PUSH_AVAILABLE) return false;
  let p = await PushNotifications.checkPermissions();
  if (p.receive === "prompt" || p.receive === "prompt-with-rationale") p = await PushNotifications.requestPermissions();
  if (p.receive !== "granted") return false;
  await PushNotifications.createChannel({ id: "olcumler", name: getLang() === "en" ? "Measurements" : "Ölçümler", importance: 3 }).catch(() => undefined);
  // Dinleyiciler her seferinde kaldırılır (birikmesin)
  const hs: Promise<{ remove: () => Promise<void> }>[] = [];
  const token = await new Promise<string>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("push_timeout")), 15_000);
    hs.push(PushNotifications.addListener("registration", (x) => { clearTimeout(t); resolve(x.value); }));
    hs.push(PushNotifications.addListener("registrationError", (e) => { clearTimeout(t); reject(new Error(e.error)); }));
    void PushNotifications.register();
  }).finally(() => { for (const h of hs) void h.then((x) => x.remove()).catch(() => undefined); });
  const { error } = await sb().rpc("register_push_device", { p_token: token, p_platform: Capacitor.getPlatform() === "ios" ? "ios" : "android", p_lang: getLang() });
  if (error) throw new Error(error.message);
  try { localStorage.setItem(KEY, token); } catch { /* yok say */ }
  return true;
}

export async function disablePush(): Promise<void> {
  let tok: string | null = null;
  try { tok = localStorage.getItem(KEY); localStorage.removeItem(KEY); } catch { /* yok say */ }
  if (tok) await sb().rpc("unregister_push_device", { p_token: tok });
  if (PUSH_AVAILABLE) await PushNotifications.unregister().catch(() => undefined);
}

/** Uygulama açılışında (bir kez): izin önceden verildiyse anahtarı tazeler; bildirime dokununca yönlendirir. Dönen: temizlik. */
export function initPush(go: (path: string) => void, selectWorkspace?: (id: string) => void): (() => void) | undefined {
  if (!PUSH_AVAILABLE) return undefined;
  const h = PushNotifications.addListener("pushNotificationActionPerformed", (a) => {
    const d = (a.notification.data ?? {}) as { path?: string; run?: string };
    const path = String(d.path ?? "/ana");
    const open = () => go(path.startsWith("/") ? path : "/ana");
    // 1 Aralık: bildirim bir markanın ölçümünü anlatır ("Ali Usta: ölçüm bitti"); uygulama o markayı ve çalışma alanını seçsin
    // (önce son seçili marka açılıyordu). Ölçüm okunamazsa yine ana sayfa açılır.
    if (!d.run) { open(); return; }
    void Promise.resolve(sb().from("runs").select("brand_id,workspace_id").eq("id", d.run).maybeSingle())
      .then(({ data }) => {
        const r = data as { brand_id?: string; workspace_id?: string } | null;
        if (r?.brand_id) { try { localStorage.setItem("mobil-marka", r.brand_id); } catch { /* yok say */ } window.dispatchEvent(new CustomEvent("mobil-marka", { detail: r.brand_id })); }
        if (r?.workspace_id && selectWorkspace) selectWorkspace(r.workspace_id);
      })
      .catch(() => undefined)
      .finally(open);
  });
  void pushState().then((s) => { if (s === "on") void enablePush().catch(() => undefined); }).catch(() => undefined);
  return () => { void h.then((x) => x.remove()).catch(() => undefined); };
}
