// Üçüncü taraf yapay zekâya veri gönderme onayı (App Store kuralı 5.1.2(i), Kasım 2025): ölçüm, kullanıcının yazdığı işletme
// bilgilerini ve soruları ChatGPT, Gemini, Claude ve Perplexity'ye gönderir. Uygulama ilk açılışta bunu açıkça söyler ve
// onay ister; onay bu telefonda saklanır, giriş yapılmışsa hesaba da yazılır (ai_consent_at). Onay olmadan uygulama açılmaz,
// çünkü uygulamanın tek işi bu ölçümdür.
import { useEffect, useState, type ReactNode } from "react";
import { useApp } from "../../lib/app";
import { sb } from "../../lib/supabase";
import { SITE_ORIGIN } from "../../lib/env";
import { L } from "../../lib/i18n";

const KEY = "yz-onay-v1";
const given = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };

/** Onayı geri alma (5.1.1(ii)): önce haftalık otomatik ölçüm kapanır, sonra onay kaydı hesaptan ve telefondan silinir. */
export async function withdrawAiConsent(workspaces: string[]) {
  if (workspaces.length) {
    const { error } = await sb().from("brands").update({ auto_weekly: false }).in("workspace_id", workspaces).eq("auto_weekly", true);
    if (error) throw error;
  }
  const { error } = await sb().auth.updateUser({ data: { ai_consent_at: null } });
  if (error) throw error;
  try { localStorage.removeItem(KEY); } catch { /* yok say */ }
}

export function AiConsentGate({ children }: { children: ReactNode }) {
  const { session } = useApp();
  const [ok, setOk] = useState(given);
  // Onay telefonda verildiyse ve hesapta yoksa hesaba da yazılır (başka cihazda giriş yapınca kanıt kalsın)
  useEffect(() => {
    if (!ok || !session) return;
    if (session.user.user_metadata?.ai_consent_at) return;
    void sb().auth.updateUser({ data: { ai_consent_at: new Date().toISOString() } }).catch(() => undefined);
  }, [ok, session?.user.id]);
  if (ok) return <>{children}</>;
  return (
    <div className="app">
      <div className="screen" style={{ gap: 14 }}>
        <h1 style={{ fontSize: 26 }}>{L("Yapay zekâ ile ölçüm hakkında", "About measuring with AI")}</h1>
        <p className="m0">{L("AI SaaSavran, markanızın yapay zekâ cevaplarında ne kadar göründüğünü ölçer. Bunun için yazdığınız bilgileri aşağıdaki yapay zekâ hizmetlerine göndeririz:", "AI SaaSavran measures how visible your brand is in AI answers. To do that, we send the information you enter to these AI services:")}</p>
        <ul className="m0" style={{ paddingLeft: 20, display: "flex", flexDirection: "column", gap: 4 }}>
          <li>ChatGPT (OpenAI)</li>
          <li>Gemini (Google)</li>
          <li>Claude (Anthropic)</li>
          <li>Perplexity</li>
        </ul>
        <p className="m0"><b>{L("Gönderilenler:", "What is sent:")}</b> {L("işletme ya da marka adı, web sitesi, şehir ve sektör, rakip adları ve ölçüm soruları. E-posta adresiniz ve şifreniz gönderilmez.", "business or brand name, website, city and sector, competitor names and the measurement questions. Your email address and password are not sent.")}</p>
        <p className="m0 muted small">{L("Bu hizmetlerin cevapları ölçüm sonucunuz olarak hesabınızda saklanır. Ayrıntılar Gizlilik Bildirimi'nde.", "Their answers are stored in your account as your measurement results. Details are in the Privacy Notice.")}{" "}
          <a href={`${SITE_ORIGIN}${L("/gizlilik", "/privacy/")}`} target="_blank" rel="noreferrer">{L("Gizlilik Bildirimi", "Privacy Notice")}</a></p>
        <div className="sp" />
        <button className="btn btn-primary btn-lg" onClick={() => { try { localStorage.setItem(KEY, "1"); } catch { /* yok say */ } setOk(true); }}>
          {L("Onaylıyorum, devam et", "I agree, continue")}
        </button>
        <p className="muted small m0" style={{ textAlign: "center" }}>{L("Onay vermezseniz ölçüm yapılamaz; uygulamayı kapatabilirsiniz.", "Without your agreement no measurement can run; you can close the app.")}</p>
      </div>
    </div>
  );
}
