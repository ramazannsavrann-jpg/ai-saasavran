// Kuyruktaki ölçümleri işler. GitHub Actions zamanlanmış iş olarak çalışır.
// Gerekli: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. İsteğe bağlı: GEMINI_API_KEY.
// Ücretli API'ler ALLOW_PAID_API=true olmadan asla kullanılmaz.
import { createClient } from "@supabase/supabase-js";
import { backfillPerception, processContentBriefs, processEngineConflicts, processPromptDiscovery, processTruthChecks, maintain, processAudits, processProductChecks, processQueue, processShoppingChecks, processReanalysis, scheduleWeekly } from "../engine/src/worker.ts";
import { seedLabs } from "../engine/src/labs.ts";
import { sendWeeklyDigests, sendWelcomeEmails } from "../engine/src/email.ts";
import { processDropAlerts } from "../engine/src/alerts.ts";
import { processRunPushes } from "../engine/src/push.ts";
import { syncStoreSubscriptions } from "../engine/src/store-sync.ts";
import { scheduleRecovery, sendRecoveryEmails } from "../engine/src/recovery.ts";

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.log("ATLANDI: SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY tanımlı değil (Supabase projesi henüz bağlanmadı).");
  process.exit(0);
}
const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const deps = { db, env: process.env };
// Laboratuvarlar yoksa oluştur (idempotent; yönetici siteye giriş yaptıktan sonraki ilk çalışmada devreye girer).
if (process.env.PLATFORM_ADMIN_EMAIL) {
  try { await seedLabs(db, process.env.PLATFORM_ADMIN_EMAIL); } catch (e) { console.log("Laboratuvar hazırlığı atlandı:", (e as Error).message); }
}
// Bakım: yarıda kalan ölçümler ve yeni ayda açılacak alanlar (0012). Hata verirse iş durmaz.
let maintenance: unknown;
try { maintenance = await maintain(deps); } catch (e) { maintenance = `hata: ${(e as Error).message}`; }
const scheduled = await scheduleWeekly(deps);
// Telafi: geçici hatayla sonuçsuz kalan müşteri ölçümleri 30 dk sonra yeniden sıraya girer (0044)
let recoveryQueued: unknown;
try { recoveryQueued = await scheduleRecovery(db); } catch (e) { recoveryQueued = `hata: ${(e as Error).message}`; }
const audits = await processAudits(deps);
let productChecks: unknown;
try { productChecks = await processProductChecks(deps); } catch (e) { productChecks = `hata: ${(e as Error).message}`; }
let shoppingChecks: unknown;
try { shoppingChecks = await processShoppingChecks(deps); } catch (e) { shoppingChecks = `hata: ${(e as Error).message}`; }
const reanalyzed = await processReanalysis(deps);
const results = await processQueue(deps, Number(process.env.WORKER_MAX_RUNS || 20), Number(process.env.WORKER_BUDGET_MIN || 25) * 60_000);
// Haftalık e-posta özeti (Pazartesi 09:00 İstanbul sonrası; kullanıcı başına haftada bir)
let digests: unknown = "RESEND_API_KEY yok";
if (process.env.RESEND_API_KEY) {
  try { digests = await sendWeeklyDigests(db, process.env.RESEND_API_KEY); } catch (e) { digests = `hata: ${(e as Error).message}`; }
}
// Hoş geldin e-postası (e-postasını doğrulayan yeni kullanıcıya bir kez)
let welcome: unknown;
try { welcome = await sendWelcomeEmails(db, process.env.RESEND_API_KEY); } catch (e) { welcome = `hata: ${(e as Error).message}`; }
// Marka algısı: eski canlı cevaplar için geriye dönük doldurma (toplam tavanlı, küçük model)
let perception: unknown;
try { perception = await backfillPerception(deps); } catch (e) { perception = `hata: ${(e as Error).message}`; }
// TruthGuard: bilgi kartıyla doğruluk kontrolü (ücretli paketler)
let truth: unknown;
try { truth = await processTruthChecks(deps); } catch (e) { truth = `hata: ${(e as Error).message}`; }
let conflicts: unknown;
try { conflicts = await processEngineConflicts(deps); } catch (e) { conflicts = `hata: ${(e as Error).message}`; }
// Gerçek soru keşfi (SerpApi, yalnız istenince)
let discovery: unknown;
try { discovery = await processPromptDiscovery(deps); } catch (e) { discovery = `hata: ${(e as Error).message}`; }
// İçerik planları (yalnız istenince)
let briefs: unknown;
try { briefs = await processContentBriefs(deps); } catch (e) { briefs = `hata: ${(e as Error).message}`; }
// Düşüş uyarısı: biten her ölçüm önceki ölçümle bir kez karşılaştırılır (ek API yok)
let dropAlerts: unknown;
try { dropAlerts = await processDropAlerts(db, process.env.RESEND_API_KEY); } catch (e) { dropAlerts = `hata: ${(e as Error).message}`; }
// Telefon bildirimi: biten ölçüm için bir kez (FCM hizmet hesabı yoksa kapalı)
let pushes: unknown;
try { pushes = await processRunPushes(db, process.env.FCM_SERVICE_ACCOUNT); } catch (e) { pushes = `hata: ${(e as Error).message}`; }
// Google Play abonelikleri: Google'a yeniden sor (hizmet hesabı yoksa kapalı)
let storeSync: unknown;
try { storeSync = await syncStoreSubscriptions(db, process.env.GOOGLE_PLAY_SERVICE_ACCOUNT, fetch, process.env); } catch (e) { storeSync = `hata: ${(e as Error).message}`; }
// Telafi ölçümü bitince müşteriye "sonuçlarınız hazır" e-postası (bir kez)
let recoveryEmails: unknown;
try { recoveryEmails = await sendRecoveryEmails(db, process.env.RESEND_API_KEY); } catch (e) { recoveryEmails = `hata: ${(e as Error).message}`; }
console.log(JSON.stringify({ maintenance, recoveryQueued, recoveryEmails, dropAlerts, pushes, storeSync, perception, truth, conflicts, discovery, briefs, productChecks, shoppingChecks, weeklyScheduled: scheduled, audits, reanalyzed, digests, welcome, processed: results.length, results }, null, 2));
if (results.some((r) => r.stop === "worker_error")) process.exit(1);
