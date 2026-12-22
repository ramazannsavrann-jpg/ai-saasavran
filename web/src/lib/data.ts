// Veri tipleri ve sorgular. Tüm erişim kullanıcının oturumuyla yapılır; izolasyonu veritabanı (RLS) sağlar.
import { sb } from "./supabase";
import { API_BASE } from "./env";
import { L } from "./i18n";
import { allRows, allRowsIn } from "../../../engine/src/paging.ts";
import type { VisClusters } from "../../../engine/src/insights.ts";

export type MeasurementType = "live_search" | "model_knowledge" | "simulated";
export type WorkspaceKind = "business" | "agency" | "demo_lab" | "growth_lab";

/** Doğru bilgi kartı üst sınırı: veritabanı kısıtıyla aynı (0079). 1 Aralık: arayüz 3000'de kesiyordu. */
export const FACT_CARD_MAX = 5000;

export interface Workspace { id: string; name: string; kind: WorkspaceKind; plan: string; status: "active" | "paused"; paused_reason: string | null; paid_live_allowed: boolean }
export interface Brand {
  id: string; workspace_id: string; name: string; aliases: string[]; website: string | null;
  sector: string | null; city: string | null; country: string | null; is_competitor: boolean; owner_brand_id: string | null; data_origin: string;
  auto_weekly: boolean; audit_requested_at: string | null; reanalyze_requested_at: string | null;
  /** Paylaşılan rapor için ilk 3 öneri (0054) */
  top_actions?: { title: string; action: string; id?: string; lang?: string }[] | null; top_actions_at?: string | null;
  fact_card?: string | null; fact_card_updated_at?: string | null; track_key?: string;
  /** Ne satıyor / hangi hizmeti veriyor (0059) */
  offering?: string | null;
  /** Ajans: markanın bağlı olduğu müşteri (0067); yalnız gruplama, yetki vermez */
  client_name?: string | null;
}
export interface Prompt { id: string; brand_id: string; text: string; intent: Intent; segment: string | null; active: boolean; created_at: string }
export type Intent = "informational" | "comparison" | "purchase" | "local" | "post_purchase";
export interface Run {
  id: string; brand_id: string; status: "queued" | "running" | "done" | "failed" | "budget_blocked";
  measurement_type: MeasurementType; provider: string | null; model: string | null;
  stop_reason: string | null; error_class: string | null; error: string | null;
  calls_ok: number; calls_failed: number; prompts_total: number; created_at: string; finished_at: string | null;
  trigger: "manual" | "weekly" | "seed";
  /** Yöntem kaydı (0051); eski ölçümlerde null */
  method_version?: string | null; prompt_set_hash?: string | null; engines?: string[] | null;
  /** Kısa haftalık ölçüm (0072): ChatGPT + Gemini, tek tekrar; tam ölçümle doğrudan kıyaslanmaz */
  light?: boolean;
}
export interface Quota { hybrid: boolean; total: number; weekly_cap: number; weekly_used: number; manual_cap: number; manual_used: number; manual_left: number }
export interface Usage {
  plan_id: string; plan_name: string; status: "active" | "paused"; paused_reason: string | null;
  engine_calls: number; engine_call_limit: number; free_calls: number; paid_cost_usd: number; paid_cap_usd: number;
  brands_used: number; brand_limit: number; prompt_limit: number; competitor_limit: number; live_search_enabled: boolean;
}
export interface VisRow {
  run_id: string; run_at: string; provider: string; model: string; brand_id: string; brand_name: string;
  is_target: boolean; n: number; mentioned: number; recommended: number; cited: number;
  /** Farklı soru sayısı (0050); eski satırlarda yok */
  prompts?: number | null;
  /** Soru bazlı toplamlar (0087); aralık hesabı için */
  cl?: VisClusters | null;
}
export interface PromptResult {
  prompt_id: string; prompt_text: string; intent: Intent; answers: number; target_mentioned: number;
  target_recommended: number; best_rank: number | null; top_competitor: string | null; top_competitor_recs: number;
}

export interface SiteAudit {
  id: string; brand_id: string; url: string; status: "ok" | "unreachable"; created_at: string;
  checks: { id: string; ok: boolean; severity: "high" | "medium" | "low" | "info"; title: string; detail: string; title_en?: string; detail_en?: string }[];
  /** Sitenin schema.org işletme bilgisinden çıkarılan bilgi kartı taslağı (0080) */
  fact_draft?: string | null;
}

export interface BrandAction { id: string; brand_id: string; title: string; note: string | null; done_on: string; created_at: string; rec_id: string | null; tasks: { t: string; done: boolean }[] | null }

export interface Product { id: string; brand_id: string; name: string; price: string | null; facts: string | null; rival_of: string | null; rival_brand: string | null; check_requested_at: string | null; shopping_query: string | null; shopping_requested_at: string | null; created_at: string; facts_updated_at?: string | null }
export interface ApiKey { id: string; name: string; prefix: string; created_at: string; last_used_at: string | null }
export interface TeamMember { user_id: string; email: string; role: string; joined_at: string; is_me: boolean }
export interface Invite { id: string; token: string; email: string; role: string; expires_at: string }
export interface MyInvite { id: string; token: string; workspace_name: string; role: string; expires_at: string }
export interface ReportBranding { report_brand_name: string | null; report_logo: string | null; report_accent: string | null }
export interface ReportShare { id: string; token: string; created_at: string; expires_at: string; revoked_at: string | null }
export interface AdminWorkspace {
  id: string; name: string; kind: string; plan: string; status: string; subscription_status: string | null; comped: boolean; comped_until: string | null;
  has_paddle: boolean; owner_email: string | null; brands: number; created_at: string;
}
export interface ShoppingCheck {
  id: string; product_id: string; query: string; country: string; own_position: number | null; own_price: string | null; own_seller: string | null; own_count: number;
  rivals: { id: string; position: number; price: string | null; seller: string | null }[];
  items: { position: number; title: string; source: string | null; price: string | null; link: string | null; match: { id: string; kind: "own" | "rival" } | null }[]; created_at: string;
}
export interface ProductCheck {
  id: string; product_id: string; model: string; question: string; answer_text: string; cited_urls: string[];
  recognized: boolean | null; claims: { claim: string; status: "correct" | "wrong" | "unverifiable"; fact: string }[]; judge: string | null; created_at: string;
}

export const INTENT_LABEL: Record<Intent, string> = {
  local: L("Yerel işletme arıyor", "Looking for a local business"),
  comparison: L("Karşılaştırıyor", "Comparing options"),
  purchase: L("Satın almaya hazırlanıyor", "Ready to buy"),
  post_purchase: L("Satın aldıktan sonra soruyor", "After buying"),
  informational: L("Bilgi arıyor", "Researching"),
};

function must<T>(r: { data: T | null; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message || "request_failed");
  return r.data as T;
}

/** Kurulum rehberi gibi bileşenlerin veriyi yeniden okuması için: soru, rakip ya da ölçüm değişti. */
export const CHANGED = "aisv:changed";
const changed = () => { try { window.dispatchEvent(new Event(CHANGED)); } catch { /* tarayıcı dışı */ } };

export const api = {
  async workspaces(): Promise<Workspace[]> {
    return must(await sb().from("workspaces").select("id,name,kind,plan,status,paused_reason,paid_live_allowed").order("created_at"));
  },
  async createWorkspace(name: string, kind: "business" | "agency"): Promise<string> {
    return must(await sb().rpc("create_workspace", { p_name: name, p_kind: kind }));
  },
  /** Abonelik kaynağı ve durumu (0074: sitede Paddle ya da uygulamada mağaza). */
  async billingState(ws: string): Promise<{ subscription_status: string | null; billing_source: string; current_period_end: string | null; plan: string }> {
    return must(await sb().from("workspaces").select("subscription_status,billing_source,current_period_end,plan").eq("id", ws).single());
  },
  /** Alanda ölçülen yapay zekâlar ve seçim hakkı; abone değilse null (0088). */
  async engines(ws: string): Promise<{ engines: string[]; max_engines: number; can_change: boolean; next_change: string } | null> {
    const rows = must(await sb().rpc("my_engines", { p_workspace: ws })) as { engines: string[]; max_engines: number; can_change: boolean; next_change: string }[];
    return rows[0] ?? null;
  },
  async setEngines(ws: string, engines: string[]) { must(await sb().rpc("set_workspace_engines", { p_workspace: ws, p_engines: engines })); changed(); },
  async canBuyQuotaPack(ws: string): Promise<boolean> {
    return !!must(await sb().rpc("can_buy_quota_pack", { p_workspace: ws }));
  },
  /** Soru hakkı (0072): abonede kota %30 haftalık otomatik + %70 istek üzerine. */
  async quota(ws: string): Promise<Quota | null> {
    const rows = must(await sb().rpc("my_quota", { p_workspace: ws })) as Quota[];
    return rows[0] ?? null;
  },
  /** Paketin aylık ölçüm sınırı (plans.monthly_runs; null = sınırsız). Ücretsiz paket için ekranda "hak bitti" durumu. */
  async monthlyRuns(planId: string): Promise<number | null> {
    const rows = must(await sb().from("plans").select("monthly_runs").eq("id", planId).limit(1)) as { monthly_runs: number | null }[];
    return rows[0]?.monthly_runs ?? null;
  },
  async usage(ws: string): Promise<Usage | null> {
    const rows = must(await sb().rpc("workspace_usage", { p_workspace: ws })) as Usage[];
    return rows[0] ?? null;
  },
  async brands(ws: string): Promise<Brand[]> {
    return must(await sb().from("brands").select("*").eq("workspace_id", ws).order("created_at"));
  },
  async brand(id: string): Promise<Brand> {
    return must(await sb().from("brands").select("*").eq("id", id).single());
  },
  async competitors(brandId: string): Promise<Brand[]> {
    return must(await sb().from("brands").select("*").eq("owner_brand_id", brandId).eq("is_competitor", true).order("created_at"));
  },
  async addBrand(b: Partial<Brand> & { workspace_id: string; name: string; data_origin?: string }) {
    const row = must(await sb().from("brands").insert(b).select("*").single()) as Brand; changed(); return row;
  },
  async updateBrand(id: string, patch: Partial<Brand>) {
    must(await sb().from("brands").update(patch).eq("id", id));
  },
  /** days: 30 = güncel özet; düzelme takibi için 90 */
  async truthChecks(brandId: string, days = 30): Promise<{ provider: string; created_at: string; failed: boolean; prompt_id: string | null; claims: { claim: string; status: "correct" | "wrong" | "outdated" | "unverifiable"; fact: string; quote: string; topic?: "company" | "lineup" | "spec" | "support" | "price" | "availability" | "other"; src?: string }[] }[]> {
    const since = new Date(Date.now() - days * 86_400_000).toISOString();
    return allRows((a, z) => sb().from("truth_checks").select("provider,created_at,failed,claims,prompt_id", { count: "exact" }).eq("brand_id", brandId).gte("created_at", since).order("created_at", { ascending: false }).order("id").range(a, z));
  },
  async engineConflicts(brandId: string): Promise<{ created_at: string; failed: boolean; conflicts: { topic: string; sides: { provider: string; quote: string }[] }[] }[]> {
    const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
    return must(await sb().from("engine_conflicts").select("created_at,failed,conflicts").eq("brand_id", brandId).gte("created_at", since).order("created_at", { ascending: false }).limit(100));
  },
  async aiVisits(brandId: string): Promise<{ day: string; source: "chatgpt" | "perplexity" | "gemini" | "claude" | "copilot" | "deepseek" | "grok" | "meta" | "other_ai"; path: string; visits: number }[]> {
    const since = new Date(Date.now() - 60 * 86_400_000).toISOString().slice(0, 10);
    return must(await sb().from("ai_visits").select("day,source,path,visits").eq("brand_id", brandId).gte("day", since).limit(5000));
  },
  async aiBots(brandId: string): Promise<{ day: string; bot: string; path: string; hits: number; verified: number; errors: number }[]> {
    const since = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10);
    return must(await sb().from("ai_bot_hits").select("day,bot,path,hits,verified,errors").eq("brand_id", brandId).gte("day", since).limit(5000));
  },
  async deleteBrand(id: string) { must(await sb().from("brands").delete().eq("id", id)); changed(); },
  async prompts(brandId: string): Promise<Prompt[]> {
    return must(await sb().from("prompts").select("*").eq("brand_id", brandId).order("created_at"));
  },
  async addPrompt(p: { workspace_id: string; brand_id: string; text: string; intent: Intent; segment?: string | null }) {
    must(await sb().from("prompts").insert(p)); changed();
  },
  async promptSuggestions(brandId: string): Promise<{ id: string; text: string; source: "paa" | "related"; seed: string }[]> {
    return must(await sb().from("prompt_suggestions").select("id,text,source,seed").eq("brand_id", brandId).eq("dismissed", false).order("created_at", { ascending: false }).limit(60));
  },
  async dismissSuggestion(id: string) { must(await sb().from("prompt_suggestions").update({ dismissed: true }).eq("id", id)); },
  async discoveryRuns(brandId: string): Promise<{ requested_at: string; done_at: string | null; found: number | null; error: string | null }[]> {
    return must(await sb().from("discovery_runs").select("requested_at,done_at,found,error").eq("brand_id", brandId).order("requested_at", { ascending: false }).limit(5));
  },
  async requestDiscovery(brandId: string) { must(await sb().rpc("request_prompt_discovery", { p_brand: brandId })); },
  async contentBriefs(brandId: string): Promise<{ id: string; prompt_id: string; status: "queued" | "done" | "failed"; brief: { title: string; angle: string; outline: string[]; mustInclude: { item: string; verify: boolean }[]; faq: string[]; sites: string[]; winners: string[] } | null; error: string | null; created_at: string }[]> {
    return must(await sb().from("content_briefs").select("id,prompt_id,status,brief,error,created_at").eq("brand_id", brandId).order("created_at", { ascending: false }).limit(60));
  },
  async requestBrief(brandId: string, promptId: string) { must(await sb().rpc("request_content_brief", { p_brand: brandId, p_prompt: promptId })); },
  async setPromptActive(id: string, active: boolean) { must(await sb().from("prompts").update({ active }).eq("id", id)); changed(); },
  async updatePrompt(id: string, patch: { text?: string; intent?: Intent; segment?: string | null }) { must(await sb().from("prompts").update(patch).eq("id", id)); },
  /** Bir ölçümdeki ham yapay zekâ cevapları (soru başına). */
  async answers(runId: string): Promise<{ id: string; prompt_id: string; repetition: number; answer_text: string; model: string; provider: string; cited_urls: string[]; search_queries: string[] | null }[]> {
    return allRows((a, z) => sb().from("responses").select("id,prompt_id,repetition,answer_text,model,provider,cited_urls,search_queries", { count: "exact" }).eq("run_id", runId).order("repetition").order("id").range(a, z));
  },
  /** Süren bir ölçümde cevabı gelmiş soruların kimlikleri (bekleme ekranında soru soru ilerleme; cevap metni okunmaz). */
  async askedPrompts(runId: string): Promise<string[]> {
    const rows = await allRows<{ prompt_id: string }>((a, z) => sb().from("responses").select("prompt_id", { count: "exact" }).eq("run_id", runId).order("id").range(a, z));
    return [...new Set(rows.map((r) => r.prompt_id))];
  },
  /** Bir ölçümdeki cevap başına marka sonuçları (kaynak fırsatları için). */
  async mentionsFor(responseIds: string[]): Promise<{ response_id: string; brand_id: string; recommended: boolean; mentioned: boolean; rank: number | null; perception?: unknown }[]> {
    return allRowsIn(responseIds, (ids, a, z) => sb().from("mentions").select("response_id,brand_id,recommended,mentioned,rank,perception", { count: "exact" }).in("response_id", ids).order("response_id").order("brand_id").range(a, z));
  },
  async deletePrompt(id: string) { must(await sb().from("prompts").delete().eq("id", id)); changed(); },
  async runs(brandId: string): Promise<Run[]> {
    return must(await sb().from("runs").select("*").eq("brand_id", brandId).order("created_at", { ascending: false }).limit(30));
  },
  async requestRun(brandId: string, live = false): Promise<string> {
    const id = must(await sb().rpc("request_run", { p_brand: brandId, p_live: live })) as string;
    // Ölçüm işçisini hemen tetikle (ayarlıysa); değilse ölçüm saatlik sırada işlenir. Sonuç, bekleme metni için saklanır.
    let fast = false;
    try {
      const { data } = await sb().auth.getSession();
      const r = await fetch(`${API_BASE}/api/kick`, { method: "POST", headers: { Authorization: `Bearer ${data.session?.access_token ?? ""}` } });
      fast = r.ok && (await r.json().catch(() => ({}))).started === true;
    } catch { /* tetikleme başarısızsa ölçüm yine sırada */ }
    try { sessionStorage.setItem("aisv-fast-run", fast ? "1" : "0"); } catch { /* yok say */ }
    changed();
    return id;
  },
  async paidBudget(ws: string): Promise<{ allowed: boolean; cap_usd: number; spent_usd: number } | null> {
    const rows = must(await sb().rpc("paid_budget", { p_workspace: ws })) as { allowed: boolean; cap_usd: number; spent_usd: number }[];
    return rows[0] ?? null;
  },
  async visibility(brandId: string, type: MeasurementType): Promise<VisRow[]> {
    // Marka × motor × ölçüm satırı; geçmiş uzayınca 1.000'i aşar ve sıralama eskiden yeniye olduğu için en yeni ölçüm kesilirdi
    return allRows<VisRow>((a, z) => sb().rpc("brand_visibility", { p_brand: brandId, p_type: type }, { count: "exact" })
      .order("run_at").order("brand_name").order("run_id").order("brand_id").order("provider").order("model").range(a, z));
  },
  /** Güven puanı girdileri (0066): motor bazında cevap, soru, tekrar grubu ve tutarlı grup sayısı. */
  async runConfidence(runId: string): Promise<{ provider: string; answers: number; prompts: number; repeat_groups: number; consistent_groups: number }[]> {
    return must(await sb().rpc("run_confidence", { p_run: runId }));
  },
  async promptResults(runId: string, provider?: string | null): Promise<PromptResult[]> {
    return must(await sb().rpc("run_prompt_results", provider ? { p_run: runId, p_provider: provider } : { p_run: runId }));
  },
  async latestAudit(brandId: string): Promise<SiteAudit | null> {
    const rows = must(await sb().from("site_audits").select("*").eq("brand_id", brandId).order("created_at", { ascending: false }).limit(1)) as SiteAudit[];
    return rows[0] ?? null;
  },
  async requestAudit(brandId: string) { must(await sb().rpc("request_site_audit", { p_brand: brandId })); },
  async actions(brandId: string): Promise<BrandAction[]> {
    return must(await sb().from("brand_actions").select("id,brand_id,title,note,done_on,created_at,rec_id,tasks").eq("brand_id", brandId).order("done_on", { ascending: false }).limit(50));
  },
  async addAction(a: { workspace_id: string; brand_id: string; title: string; note: string | null; done_on: string; rec_id?: string; tasks?: { t: string; done: boolean }[] }) { must(await sb().from("brand_actions").insert(a)); },
  async updateActionTasks(id: string, tasks: { t: string; done: boolean }[]) { must(await sb().from("brand_actions").update({ tasks }).eq("id", id)); },
  async deleteAction(id: string) { must(await sb().from("brand_actions").delete().eq("id", id)); },
  async products(brandId: string): Promise<Product[]> {
    return must(await sb().from("products").select("id,brand_id,name,price,facts,rival_of,rival_brand,check_requested_at,shopping_query,shopping_requested_at,created_at,facts_updated_at").eq("brand_id", brandId).order("created_at"));
  },
  async addProduct(p: { workspace_id: string; brand_id: string; name: string; price: string | null; facts: string }) { must(await sb().from("products").insert(p)); },
  async addRival(p: { workspace_id: string; brand_id: string; name: string; rival_of: string; rival_brand: string | null }) { must(await sb().from("products").insert(p)); },
  async deleteProduct(id: string) { must(await sb().from("products").delete().eq("id", id)); },
  async requestProductCheck(id: string) { must(await sb().rpc("request_product_check", { p_product: id })); },
  async productChecks(productIds: string[]): Promise<ProductCheck[]> {
    if (!productIds.length) return [];
    return must(await sb().from("product_checks").select("id,product_id,model,question,answer_text,cited_urls,recognized,claims,judge,created_at").in("product_id", productIds).order("created_at", { ascending: false }).limit(40));
  },
  async shoppingChecks(productIds: string[]): Promise<ShoppingCheck[]> {
    if (!productIds.length) return [];
    return must(await sb().from("shopping_checks").select("id,product_id,query,country,own_position,own_price,own_seller,own_count,rivals,items,created_at").in("product_id", productIds).order("created_at", { ascending: false }).limit(60));
  },
  async requestShoppingCheck(id: string) { must(await sb().rpc("request_shopping_check", { p_product: id })); },
  async setShoppingQuery(id: string, q: string | null) { must(await sb().from("products").update({ shopping_query: q }).eq("id", id)); },
  async adminWorkspaces(): Promise<AdminWorkspace[]> { return must(await sb().rpc("admin_workspaces")); },
  async adminFreeChecks(): Promise<{ created_at: string; lang: string; brand: string; category: string; city: string | null; visitor_kind: "browser" | "bot" | "script" | "test" | null; country: string | null; total: number | null; mentioned: number | null; recommended: number | null; repeat_visitor: boolean }[]> {
    return must(await sb().rpc("admin_free_checks"));
  },
  async adminSetPlan(workspaceId: string, plan: string, until: string | null) { must(await sb().rpc("admin_set_plan", { p_workspace: workspaceId, p_plan: plan, p_until: until })); },
  async reportShares(brandId: string): Promise<ReportShare[]> {
    return must(await sb().from("report_shares").select("id,token,created_at,expires_at,revoked_at").eq("brand_id", brandId).is("revoked_at", null).gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false }));
  },
  async createReportShare(brandId: string, days: number): Promise<string> { return must(await sb().rpc("create_report_share", { p_brand: brandId, p_days: days })); },
  async reportBranding(ws: string): Promise<ReportBranding> {
    return must(await sb().from("workspaces").select("report_brand_name,report_logo,report_accent").eq("id", ws).single());
  },
  async setReportBranding(ws: string, name: string, logo: string, accent: string) {
    must(await sb().rpc("set_report_branding", { p_workspace: ws, p_name: name, p_logo: logo, p_accent: accent }));
  },
  async revokeReportShare(id: string) { must(await sb().rpc("revoke_report_share", { p_share: id })); },
  async team(workspaceId: string): Promise<TeamMember[]> { return must(await sb().rpc("workspace_team", { p_workspace: workspaceId })); },
  async invites(workspaceId: string): Promise<Invite[]> {
    return must(await sb().from("workspace_invites").select("id,token,email,role,expires_at").eq("workspace_id", workspaceId).is("accepted_at", null).is("revoked_at", null).gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false }));
  },
  async createInvite(workspaceId: string, email: string, role: string): Promise<string> { return must(await sb().rpc("create_invite", { p_workspace: workspaceId, p_email: email, p_role: role })); },
  async revokeInvite(id: string) { must(await sb().rpc("revoke_invite", { p_invite: id })); },
  async myInvites(): Promise<MyInvite[]> { return must(await sb().rpc("my_invites")); },
  async acceptInvite(token: string): Promise<string> { return must(await sb().rpc("accept_invite", { p_token: token })); },
  async setMemberRole(workspaceId: string, userId: string, role: string) { must(await sb().rpc("set_member_role", { p_workspace: workspaceId, p_user: userId, p_role: role })); },
  async removeMember(workspaceId: string, userId: string) { must(await sb().rpc("remove_member", { p_workspace: workspaceId, p_user: userId })); },
  async apiKeys(workspaceId: string): Promise<ApiKey[]> {
    return must(await sb().from("api_keys").select("id,name,prefix,created_at,last_used_at").eq("workspace_id", workspaceId).is("revoked_at", null).order("created_at", { ascending: false }));
  },
  async createApiKey(workspaceId: string, name: string): Promise<string> { return must(await sb().rpc("create_api_key", { p_workspace: workspaceId, p_name: name })); },
  async revokeApiKey(id: string) { must(await sb().rpc("revoke_api_key", { p_key: id })); },
  async isPlatformAdmin(): Promise<boolean> {
    return must(await sb().rpc("is_platform_admin"));
  },
};
