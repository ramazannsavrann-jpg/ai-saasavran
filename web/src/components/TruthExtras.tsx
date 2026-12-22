// TruthGuard ek parçaları (22 Aralık): boşluk soruları, yanlışın yanındaki kaynak, düzelme takibi. Web paneli ve uygulama ortak kullanır.
// Kartı biz doldurmayız (sahibin kararı): ölçümlerde çıkan boşluğu sorarız, cevabı marka yazar.
import { useState, type FormEvent } from "react";
import { appendGapAnswer, gapQuestions, sameIssue, sourceAdvice, trackText, truthHistory, type TruthClaim, type TruthTrack } from "../../../engine/src/truth.ts";
import { api, FACT_CARD_MAX, type Brand } from "../lib/data";
import { isEn, L } from "../lib/i18n";
import { providerLabel } from "../lib/report";

type Checks = Awaited<ReturnType<typeof api.truthChecks>>;
const lang = () => (isEn() ? "en" : "tr") as "en" | "tr";
export const DAY30 = 30 * 86_400_000;
/** 90 günlük kayıttan son 30 gün (güncel özet) */
export const recentChecks = (all: Checks | null | undefined) => (all ?? []).filter((c) => Date.now() - new Date(c.created_at).getTime() < DAY30);

/** Yanlış ya da eski bilginin altında: ne kadardır sürüyor, yanında hangi sayfa var, önce ne yapılmalı */
export function ClaimFollowUp({ claim, tracks, website }: { claim: TruthClaim; tracks: TruthTrack[]; website: string | null }) {
  const t = tracks.find((x) => sameIssue(x, claim));
  const src = claim.src ?? t?.src, adv = sourceAdvice(src, website, lang());
  if (!t && !adv) return null;
  return (
    <p className="src-sup truth-follow">
      {t && <strong>{trackText(t, lang())}</strong>}{t && adv ? " " : ""}
      {adv && <>{adv.text} <a href={src} target="_blank" rel="noopener noreferrer nofollow">{L("Sayfayı aç", "Open the page")}</a></>}
    </p>
  );
}

/** Artık söylenmeyen yanlışlar */
export function FixedClaims({ tracks }: { tracks: TruthTrack[] }) {
  const done = tracks.filter((t) => t.state !== "ongoing").slice(0, 5);
  if (!done.length) return null;
  return (
    <div className="truth-fixed">
      <h3 className="label">{L("Düzelenler", "Fixed")}</h3>
      <ul className="src-dom list">
        {done.map((t) => (
          <li key={t.claim + t.lastAt} className="truth-item row truth-fixed-row">
            <span>{t.state === "fixed" ? "✓ " : ""}{t.claim}</span>
            <span className="muted small">{trackText(t, lang())} {providerLabel(t.provider)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
export const tracksOf = (all: Checks | null | undefined, card: string | null | undefined) => truthHistory(all ?? [], card);

/** Boşluk sorusunda zaten sorulan iddialar "Bunlar doğru mu?" listesinde ikinci kez sorulmaz */
export function notAsked<T extends TruthClaim & { count: number }>(items: T[]): T[] {
  const asked = new Set(gapQuestions(items, lang()).flatMap((q) => q.claims));
  return items.filter((x) => !asked.has(x.claim));
}

/** "Yapay zekâlar garantinizi 9 kez anlattı. Doğrusu nedir?" */
export function GapQuestions({ brand, items, onSaved }: { brand: Brand; items: (TruthClaim & { count: number })[]; onSaved?: () => void }) {
  const [card, setCard] = useState(brand.fact_card ?? "");
  const [done, setDone] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const qs = gapQuestions(items, lang()).filter((q) => !done.includes(q.key));
  async function save(e: FormEvent<HTMLFormElement>, key: string, label: string) {
    e.preventDefault();
    const next = appendGapAnswer(card, label, String(new FormData(e.currentTarget).get("cevap") ?? ""), FACT_CARD_MAX);
    if (next === null) { setMsg(L("Kaydedilemedi: cevap boş ya da doğru bilgileriniz dolu (en çok 5.000 karakter).", "Not saved: the answer is empty or your facts are full (max 5,000 characters).")); return; }
    setBusy(true); setMsg(null);
    try {
      await api.updateBrand(brand.id, { fact_card: next });
      setCard(next); setDone([...done, key]); onSaved?.();
      setMsg(L("Doğru bilgilerinize eklendi. Son cevaplar yeni bilgilerle yeniden kontrol edilecek.", "Added to your facts. Recent answers will be re-checked."));
    } catch { setMsg(L("Kaydedilemedi. Bağlantınızı kontrol edip tekrar deneyin.", "Couldn't save. Check your connection and try again.")); }
    finally { setBusy(false); }
  }
  if (!qs.length && !msg) return null;
  return (
    <div className="truth-gaps">
      {qs.length > 0 && <h3 className="label">{L("Doğrusunu siz yazın", "Tell us what's correct")}</h3>}
      {qs.map((q) => (
        <form key={q.key} className="card truth-gap" onSubmit={(e) => void save(e, q.key, q.label)}>
          <strong>{q.question}</strong>
          <span className="muted small">{L("Söyledikleri: ", "What they said: ")}{q.examples.slice(0, 2).map((x) => `“${x}”`).join(" · ")}</span>
          <label className="field"><span className="sr-only">{q.label}</span><input name="cevap" maxLength={300} required placeholder={L("Doğrusunu yazın", "Write the correct version")} /></label>
          <button className="btn btn-primary" disabled={busy}>{L("Kaydet", "Save")}</button>
        </form>
      ))}
      {msg && <p className="src-sup small" role="status">{msg}</p>}
    </div>
  );
}
